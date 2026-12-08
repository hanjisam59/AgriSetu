import asyncio
import hashlib
import json
import logging
import math
import os
import warnings
from contextlib import asynccontextmanager
from io import BytesIO
from pathlib import Path
from typing import Any

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile, Request
from fastapi.responses import JSONResponse
from PIL import Image, UnidentifiedImageError


logging.basicConfig(level=logging.INFO)
LOGGER = logging.getLogger("agrisetu.ml")
SERVICE_DIR = Path(__file__).resolve().parent
MODEL_PATH = SERVICE_DIR / "crop_quality_model.keras"
MARKET_MODEL_PATH = SERVICE_DIR / "market_price_model.cbm"
METADATA_PATH = SERVICE_DIR / "metadata" / "model_metadata.json"
CLASS_NAMES_PATH = SERVICE_DIR / "metadata" / "class_names.json"
MAX_UPLOAD_BYTES = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 40_000_000
ALLOWED_FORMATS = {
    "JPEG": {"image/jpeg", "image/jpg"},
    "PNG": {"image/png"},
    "WEBP": {"image/webp"},
}
RESAMPLING_FILTERS = {
    "nearest": Image.Resampling.NEAREST,
    "bilinear": Image.Resampling.BILINEAR,
    "bicubic": Image.Resampling.BICUBIC,
    "lanczos": Image.Resampling.LANCZOS,
    "box": Image.Resampling.BOX,
    "hamming": Image.Resampling.HAMMING,
}

# CatBoost model feature order — confirmed from market_price_model.cbm binary:
# model.feature_names_ == ['Commodity', 'Market', 'District', 'lag_1', 'lag_2',
#   'lag_3', 'lag_7', 'lag_14', 'lag_30', 'rolling_mean_7', 'rolling_mean_30',
#   'month', 'day_of_week', 'day_of_year', 'year']
MARKET_MODEL_FEATURES = [
    "Commodity", "Market", "District",
    "lag_1", "lag_2", "lag_3", "lag_7", "lag_14", "lag_30",
    "rolling_mean_7", "rolling_mean_30",
    "month", "day_of_week", "day_of_year", "year",
]
MARKET_MODEL_CAT_FEATURES = ["Commodity", "Market", "District"]

MARKET_MODEL_DISCLAIMER = (
    "EXPERIMENTAL — This CatBoost model performed at or below the persistence "
    "baseline during evaluation and has not been validated for multi-day forecasting. "
    "Treat these figures as indicative only. The last-known price is shown as the "
    "default (persistence baseline) when the model is unavailable."
)


def _read_json(path: Path) -> dict[str, Any] | None:
    try:
        with path.open(encoding="utf-8") as file:
            value = json.load(file)
    except (OSError, json.JSONDecodeError):
        LOGGER.exception("Could not read metadata file %s", path.name)
        return None

    if not isinstance(value, dict):
        LOGGER.error("Metadata file %s must contain a JSON object", path.name)
        return None
    return value


def _metadata_blockers(
    metadata: dict[str, Any] | None,
    class_file: dict[str, Any] | None,
) -> list[str]:
    blockers: list[str] = []
    class_mapping = metadata.get("class_mapping", {}) if metadata else {}
    preprocessing = metadata.get("preprocessing", {}) if metadata else {}
    if not isinstance(class_mapping, dict):
        class_mapping = {}
    if not isinstance(preprocessing, dict):
        preprocessing = {}
    resize = preprocessing.get("resize", {})
    decode = preprocessing.get("source_image_decode", {})
    pixel_transform = preprocessing.get("external_pixel_transform", {})
    if not isinstance(resize, dict):
        resize = {}
    if not isinstance(decode, dict):
        decode = {}
    if not isinstance(pixel_transform, dict):
        pixel_transform = {}

    if not metadata or metadata.get("inference_enabled") is not True:
        blockers.append(
            "Inference has not been explicitly enabled in verified model metadata."
        )
    if preprocessing.get("fully_verified_for_external_inference") is not True:
        blockers.append(
            "The complete external inference preprocessing contract is not verified."
        )

    labels = class_file.get("classes") if class_file else None
    labels_verified = (
        class_file is not None
        and class_file.get("verified") is True
        and isinstance(labels, list)
        and len(labels) == 28
        and all(isinstance(label, str) and label.strip() for label in labels)
        and len(set(labels)) == 28
        and class_mapping.get("verified") is True
    )
    if not labels_verified:
        blockers.append(
            "The exact ordered 28-class mapping is unverified. Recover the "
            "original class_names.json used by the saved model."
        )

    if not (
        isinstance(decode, dict)
        and decode.get("verified") is True
        and decode.get("channel_order") in {"RGB", "BGR"}
    ):
        blockers.append(
            "Training-time image decoding and RGB/BGR channel order are "
            "unverified. Recover them from the saved model's training pipeline."
        )

    if not (
        isinstance(resize, dict)
        and resize.get("interpolation_verified") is True
        and resize.get("target_height") == 224
        and resize.get("target_width") == 224
        and str(resize.get("interpolation", "")).lower() in RESAMPLING_FILTERS
    ):
        blockers.append(
            "The training-time image resize interpolation is unverified. "
            "Recover the exact resize method from the training pipeline."
        )

    if not (
        isinstance(pixel_transform, dict)
        and pixel_transform.get("verified") is True
        and isinstance(pixel_transform.get("scale"), (int, float))
        and isinstance(pixel_transform.get("offset"), (int, float))
        and math.isfinite(pixel_transform["scale"])
        and math.isfinite(pixel_transform["offset"])
    ):
        blockers.append(
            "External pixel scaling/normalization is unverified. Confirm the "
            "training pipeline's transform before enabling inference."
        )

    return blockers


def _load_model():
    if not MODEL_PATH.is_file():
        raise FileNotFoundError("The configured crop-quality model file is missing.")

    metadata = _read_json(METADATA_PATH)
    model_metadata = metadata.get("model", {}) if metadata else {}
    if not isinstance(model_metadata, dict):
        model_metadata = {}
    expected_hash = model_metadata.get("sha256")
    if not isinstance(expected_hash, str):
        raise ValueError("The model metadata does not contain its verified SHA-256.")

    digest = hashlib.sha256()
    with MODEL_PATH.open("rb") as model_file:
        for chunk in iter(lambda: model_file.read(1024 * 1024), b""):
            digest.update(chunk)
    if digest.hexdigest() != expected_hash:
        raise ValueError(
            "The model file does not match the SHA-256 recorded in model_metadata.json."
        )

    try:
        from keras.src.layers.core.dense import Dense
        orig_from_config = Dense.from_config
        def _patched_dense_from_config(cls, config):
            if isinstance(config, dict):
                config.pop('quantization_config', None)
            return orig_from_config(config)
        Dense.from_config = classmethod(_patched_dense_from_config)
    except Exception as e:
        LOGGER.warning("Dense deserialization patch could not be applied: %s", e)

    import tensorflow as tf

    return tf.keras.models.load_model(MODEL_PATH, compile=False)


def _load_market_model():
    """Load the CatBoost market price model. Returns (model, error_message)."""
    if not MARKET_MODEL_PATH.is_file():
        return None, f"Market price model not found at {MARKET_MODEL_PATH.name}"
    try:
        from catboost import CatBoost
        model = CatBoost()
        model.load_model(str(MARKET_MODEL_PATH))
        LOGGER.info("CatBoost market model loaded. Features: %s", model.feature_names_)
        return model, None
    except Exception as e:
        LOGGER.exception("Failed to load CatBoost market model")
        return None, f"CatBoost market model could not be loaded: {e}"


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model = None
    app.state.model_load_error = None
    app.state.metadata = _read_json(METADATA_PATH)
    app.state.class_file = _read_json(CLASS_NAMES_PATH)

    try:
        app.state.model = _load_model()
    except Exception:
        LOGGER.exception("Crop-quality model could not be loaded")
        app.state.model_load_error = (
            "The crop-quality model could not be loaded. Check the ML service "
            "logs and verify its TensorFlow runtime and model path."
        )

    # Load CatBoost market model
    app.state.market_model, app.state.market_model_error = _load_market_model()

    yield


app = FastAPI(title="AgriSetu Crop Quality ML Service", lifespan=lifespan)


async def _read_and_validate_image(upload: UploadFile) -> tuple[bytes, tuple[int, int]]:
    content_type = (upload.content_type or "").lower()
    declared_types = {mime for allowed in ALLOWED_FORMATS.values() for mime in allowed}
    if content_type not in declared_types:
        raise HTTPException(
            status_code=415,
            detail="Unsupported image type. Upload a JPEG, PNG, or WebP image.",
        )

    content = await upload.read(MAX_UPLOAD_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds the 5 MB upload limit.",
        )

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(content)) as probe:
                image_format = probe.format
                probe.verify()

            if image_format not in ALLOWED_FORMATS:
                raise HTTPException(
                    status_code=415,
                    detail="Unsupported image type. Upload a JPEG, PNG, or WebP image.",
                )
            if content_type not in ALLOWED_FORMATS[image_format]:
                raise HTTPException(
                    status_code=415,
                    detail="The uploaded image content does not match its declared type.",
                )

            with Image.open(BytesIO(content)) as image:
                width, height = image.size
                if width < 1 or height < 1 or width * height > MAX_IMAGE_PIXELS:
                    raise HTTPException(
                        status_code=400,
                        detail="Image dimensions are invalid or exceed the supported safety limit.",
                    )
                image.load()
    except HTTPException:
        raise
    except (
        UnidentifiedImageError,
        OSError,
        ValueError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ) as error:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a readable, supported image.",
        ) from error

    return content, (width, height)


def _validate_model_shape(model) -> None:
    input_shape = tuple(model.input_shape)
    output_shape = tuple(model.output_shape)
    if input_shape != (None, 224, 224, 3) or output_shape != (None, 28):
        raise RuntimeError(
            "Loaded model input/output shapes do not match the verified model metadata."
        )


def _prepare_image(content: bytes, metadata: dict[str, Any]) -> np.ndarray:
    preprocessing = metadata["preprocessing"]
    resize = preprocessing["resize"]
    decode = preprocessing["source_image_decode"]
    pixel_transform = preprocessing["external_pixel_transform"]
    resampling = RESAMPLING_FILTERS[resize["interpolation"].lower()]

    with Image.open(BytesIO(content)) as image:
        converted = image.convert("RGB")
        resized = converted.resize(
            (resize["target_width"], resize["target_height"]),
            resample=resampling,
        )
        values = np.asarray(resized, dtype=np.float32)

    if decode["channel_order"] == "BGR":
        values = values[:, :, ::-1].copy()

    values = values * float(pixel_transform["scale"]) + float(pixel_transform["offset"])
    return np.expand_dims(values, axis=0)


def _predict(model, batch: np.ndarray, labels: list[str]) -> dict[str, Any]:
    output = np.asarray(model.predict(batch, verbose=0))
    if output.shape != (1, 28):
        raise RuntimeError("The model returned an unexpected output shape.")
    probabilities = output[0]
    if (
        not np.isfinite(probabilities).all()
        or np.any(probabilities < 0)
        or np.any(probabilities > 1)
        or not np.isclose(float(probabilities.sum()), 1.0, atol=1e-3)
    ):
        raise RuntimeError("The model returned invalid softmax probabilities.")

    class_index = int(np.argmax(probabilities))
    return {
        "success": True,
        "predicted_class": labels[class_index],
        "prediction": labels[class_index],
        "confidence": float(probabilities[class_index]),
    }


# ─── Market forecast helpers ─────────────────────────────────────────────────

def _build_forecast_features(history: list[dict], predict_date: str,
                              commodity: str, market: str, district: str) -> dict | None:
    """
    Build the feature row for a single prediction date.
    history must be a list of dicts sorted by date ascending:
      [{"date": "YYYY-MM-DD", "modal_price": float}, ...]
    Returns None if there is insufficient history for lag_30.
    """
    import pandas as pd

    if len(history) < 1:
        return None

    prices = [h["modal_price"] for h in history]
    n = len(prices)

    def lag(k):
        idx = n - k
        return float(prices[idx]) if idx >= 0 else None

    lag_1  = lag(1)
    lag_2  = lag(2)
    lag_3  = lag(3)
    lag_7  = lag(7)
    lag_14 = lag(14)
    lag_30 = lag(30)

    rolling_mean_7  = float(np.mean(prices[-7:]))  if n >= 1 else None
    rolling_mean_30 = float(np.mean(prices[-30:])) if n >= 1 else None

    # Use most recent available lag values for any missing
    latest_price = float(prices[-1])
    lag_1  = lag_1  if lag_1  is not None else latest_price
    lag_2  = lag_2  if lag_2  is not None else latest_price
    lag_3  = lag_3  if lag_3  is not None else latest_price
    lag_7  = lag_7  if lag_7  is not None else latest_price
    lag_14 = lag_14 if lag_14 is not None else latest_price
    lag_30 = lag_30 if lag_30 is not None else latest_price
    rolling_mean_7  = rolling_mean_7  if rolling_mean_7  is not None else latest_price
    rolling_mean_30 = rolling_mean_30 if rolling_mean_30 is not None else latest_price

    d = pd.Timestamp(predict_date)
    return {
        "lag_1":          lag_1,
        "lag_2":          lag_2,
        "lag_3":          lag_3,
        "lag_7":          lag_7,
        "lag_14":         lag_14,
        "lag_30":         lag_30,
        "rolling_mean_7":  rolling_mean_7,
        "rolling_mean_30": rolling_mean_30,
        "month":          int(d.month),
        "year":           int(d.year),
        "day_of_week":    int(d.dayofweek),
        "day_of_year":    int(d.dayofyear),
        "Commodity":      str(commodity),
        "Market":         str(market),
        "District":       str(district),
    }


def _add_days(iso_date: str, n: int) -> str:
    import pandas as pd
    return (pd.Timestamp(iso_date) + pd.Timedelta(days=n)).strftime("%Y-%m-%d")


@app.get("/v1/models")
async def list_models_v1():
    models = []
    if app.state.market_model is not None:
        models.append({
            "id": "market-price-catboost",
            "object": "model",
            "owned_by": "agrisetu",
            "type": "market_forecast",
            "name": "CatBoost Market Price Model",
            "path": str(MARKET_MODEL_PATH.name),
            "loaded": True,
        })
    if app.state.model is not None:
        models.append({
            "id": "crop-quality-keras",
            "object": "model",
            "owned_by": "agrisetu",
            "type": "crop_quality",
            "name": "Crop Quality Classifier",
            "path": str(MODEL_PATH.name),
            "loaded": True,
        })
    return {"object": "list", "data": models}


@app.get("/models")
async def list_models():
    return await list_models_v1()


@app.get("/health")
async def health():
    metadata = app.state.metadata
    class_file = app.state.class_file
    blockers = _metadata_blockers(metadata, class_file)
    model = app.state.model
    model_loaded = model is not None

    return {
        "success": True,
        "service": "AgriSetu Crop Quality ML Service",
        "model_loaded": model_loaded,
        "prediction_enabled": model_loaded and not blockers,
        "market_model_loaded": app.state.market_model is not None,
        "market_model_error": app.state.market_model_error,
        "message": (
            "Model loaded and verified for inference."
            if model_loaded and not blockers
            else app.state.model_load_error
            if not model_loaded
            else "Predictions are disabled until the original class mapping and preprocessing are verified."
        ),
        "metadata_blockers": blockers,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        content, _ = await _read_and_validate_image(file)
    finally:
        await file.close()

    metadata = app.state.metadata
    class_file = app.state.class_file
    blockers = _metadata_blockers(metadata, class_file)
    if blockers:
        raise HTTPException(
            status_code=503,
            detail=(
                "Prediction is safely disabled. Verify which image preprocessing "
                "path was used to train and save this exact model, then update "
                "ML_service/metadata/model_metadata.json. "
                + " ".join(blockers)
            ),
        )

    model = app.state.model
    if model is None:
        raise HTTPException(
            status_code=503,
            detail=app.state.model_load_error
            or "The crop-quality model is unavailable. Check the ML service logs.",
        )

    try:
        _validate_model_shape(model)
        labels = class_file["classes"]
        batch = _prepare_image(content, metadata)
        return _predict(model, batch, labels)
    except Exception as error:
        LOGGER.exception("Crop-quality inference failed")
        raise HTTPException(
            status_code=500,
            detail="Crop-quality inference failed. Check the ML service logs.",
        ) from error


@app.post("/analyze")
async def analyze_alias(
    request: Request,
    file: UploadFile = File(None),
):
    if file is not None and file.filename:
        return await predict(file)

    try:
        data = await request.json()
    except Exception:
        data = None

    if isinstance(data, dict) and "image_path" in data:
        img_path = Path(data["image_path"])
        if not img_path.is_file():
            raise HTTPException(status_code=404, detail=f"Image not found at {img_path}")
        content = img_path.read_bytes()
        metadata = app.state.metadata
        class_file = app.state.class_file
        blockers = _metadata_blockers(metadata, class_file)
        if blockers:
            raise HTTPException(status_code=503, detail="Prediction is safely disabled.")
        model = app.state.model
        if model is None:
            raise HTTPException(status_code=503, detail=app.state.model_load_error or "Model unavailable")
        _validate_model_shape(model)
        labels = class_file["classes"]
        batch = _prepare_image(content, metadata)
        return _predict(model, batch, labels)

    raise HTTPException(status_code=400, detail="Please provide an image file or JSON image_path")


@app.post("/market-forecast")
async def market_forecast(request: Request):
    """
    Generate a price forecast for a commodity+market+district combination
    using the trained CatBoost model (market_price_model.cbm).
    """
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body")

    commodity = str(body.get("commodity", "")).strip()
    market = str(body.get("market", "")).strip()
    district = str(body.get("district", "")).strip()
    history = body.get("history", [])
    days = min(int(body.get("days", 7)), 30)

    if not commodity:
        raise HTTPException(status_code=400, detail="commodity is required")
    if not isinstance(history, list) or len(history) == 0:
        raise HTTPException(status_code=400, detail="history must be a non-empty list")

    try:
        history_sorted = sorted(history, key=lambda h: h["date"])
    except (KeyError, TypeError):
        raise HTTPException(status_code=400, detail="Each history item must have 'date' and 'modal_price'")

    last_date = history_sorted[-1]["date"]
    last_price = float(history_sorted[-1]["modal_price"])

    market_model = app.state.market_model
    if market_model is None:
        raise HTTPException(
            status_code=503,
            detail=f"CatBoost model (market_price_model.cbm) not loaded: {app.state.market_model_error}",
        )

    if len(history_sorted) < 30:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient history for CatBoost forecasting. Need at least 30 historical observations (have {len(history_sorted)}).",
        )

    try:
        import pandas as pd

        running_history = [{"date": h["date"], "modal_price": float(h["modal_price"])}
                           for h in history_sorted]
        forecast = []

        for i in range(days):
            predict_date = _add_days(last_date, i + 1)
            features = _build_forecast_features(
                running_history, predict_date, commodity, market, district
            )
            if features is None:
                raise HTTPException(
                    status_code=400,
                    detail="Unable to construct required features for CatBoost inference from provided history.",
                )

            row_df = pd.DataFrame([{k: features[k] for k in MARKET_MODEL_FEATURES}])
            predicted_price = float(market_model.predict(row_df)[0])
            if predicted_price < 0 or not math.isfinite(predicted_price):
                raise HTTPException(status_code=500, detail="Invalid prediction produced by CatBoost model")
            forecast.append({"date": predict_date, "price": round(predicted_price)})

            running_history.append({"date": predict_date, "modal_price": predicted_price})

        return {
            "forecast": forecast,
            "method": "catboost",
            "model": "market_price_model.cbm",
            "disclaimer": MARKET_MODEL_DISCLAIMER,
            "last_observed_date": last_date,
            "last_observed_price": round(last_price),
            "unit": "INR/quintal",
        }

    except HTTPException:
        raise
    except Exception as exc:
        LOGGER.exception("CatBoost market forecast failed")
        raise HTTPException(status_code=500, detail=f"CatBoost inference failed: {exc}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=os.environ.get("ML_SERVICE_HOST", "127.0.0.1"),
        port=int(os.environ.get("ML_SERVICE_PORT", "8000")),
    )

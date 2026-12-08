
import csv
import getpass
import json
import time
from pathlib import Path
from urllib.parse import urlparse

import requests

# ============================================================
# CONFIGURATION
# ============================================================

RESOURCE_ID = "35985678-0d79-46b4-9ed6-6f13308a1d24"

OUT_DIR = Path.home() / "AgriSetu_Maharashtra"
OUT_FILE = OUT_DIR / "maharashtra_mandi_prices.csv"
CHECKPOINT_FILE = OUT_DIR / "maharashtra_download_checkpoint.json"

OUT_DIR.mkdir(parents=True, exist_ok=True)

PAGE_SIZE = 100
MAX_RETRIES = 6
CONNECT_TIMEOUT = 20
READ_TIMEOUT = 180

api_key = getpass.getpass("Enter your regenerated data.gov.in API key: ")

session = requests.Session()
session.headers.update({
    "User-Agent": "AgriSetu-Mandi-Downloader/2.0",
    "Accept": "application/json",
})

# ============================================================
# API ROUTES
# ============================================================

routes = [
    (
        f"https://api.data.gov.in/resource/{RESOURCE_ID}",
        {
            "api-key": api_key,
            "format": "json",
            "limit": 1,
            "offset": 0,
            "filters[State]": "Maharashtra",
        },
    ),
    (
        "https://data.gov.in/api/datastore/resource.json",
        {
            "resource_id": RESOURCE_ID,
            "api-key": api_key,
            "format": "json",
            "limit": 1,
            "offset": 0,
            "filters[State]": "Maharashtra",
        },
    ),
]

working_url = None
working_params = None

print("\nTesting API routes...")

for url, params in routes:
    print("Testing host:", urlparse(url).netloc)

    try:
        response = session.get(
            url,
            params=params,
            timeout=(CONNECT_TIMEOUT, READ_TIMEOUT),
        )

        print("HTTP status:", response.status_code)

        if not response.ok:
            print("Route unavailable; trying next route.")
            continue

        try:
            payload = response.json()
        except ValueError:
            print("Response was not JSON.")
            continue

        if isinstance(payload.get("records"), list):
            working_url = url
            working_params = params

            print("API route accepted.")
            print("Response keys:", list(payload.keys()))
            print("Test records:", len(payload["records"]))
            break

        print("No records array in response.")

    except requests.RequestException as exc:
        print("Connection error:", type(exc).__name__)

if working_url is None:
    raise SystemExit(
        "\nNo usable API route found. Existing CSV and checkpoint "
        "have not been deleted."
    )

# ============================================================
# RESUME STATE
# ============================================================

offset = 0
total_written = 0
fieldnames = None
header_written = False

if CHECKPOINT_FILE.exists():
    try:
        checkpoint = json.loads(
            CHECKPOINT_FILE.read_text(encoding="utf-8")
        )
        offset = int(checkpoint.get("next_offset", 0))
        total_written = int(checkpoint.get("rows_saved", 0))
        fieldnames = checkpoint.get("fieldnames")

        if OUT_FILE.exists() and offset > 0:
            header_written = True

        print("\nResuming from checkpoint:")
        print("Next offset:", offset)
        print("Previously saved rows:", total_written)

    except (ValueError, OSError, TypeError) as exc:
        raise SystemExit(
            "Checkpoint could not be read safely. "
            "Please inspect the checkpoint before continuing."
        ) from exc

elif OUT_FILE.exists():
    # Recover the next offset from the existing CSV made by the old script.
    # This is safe only if it contains one row per API record from offset 0.
    print("\nExisting CSV found without a checkpoint.")
    print("Checking its header and row count before resuming...")

    with OUT_FILE.open("r", newline="", encoding="utf-8-sig") as f:
        reader = csv.reader(f)
        existing_header = next(reader, None)
        existing_rows = sum(1 for _ in reader)

    if not existing_header:
        raise SystemExit(
            "Existing CSV has no header. Move it aside for inspection "
            "before starting a new download."
        )

    if existing_rows % PAGE_SIZE != 0:
        raise SystemExit(
            f"Existing CSV contains {existing_rows} data rows, which is "
            f"not a multiple of page size {PAGE_SIZE}. To avoid skipping "
            "records, inspect the CSV first or move it aside and restart."
        )

    fieldnames = existing_header
    offset = existing_rows
    total_written = existing_rows
    header_written = True

    print("Recovered next offset:", offset)
    print("Existing rows:", existing_rows)
    print("If this CSV was filtered locally, verify its rows match API "
          "offsets before continuing.")

# ============================================================
# REQUEST WITH RETRIES
# ============================================================

def get_page(params, page_offset):
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = session.get(
                working_url,
                params=params,
                timeout=(CONNECT_TIMEOUT, READ_TIMEOUT),
            )
            response.raise_for_status()

            payload = response.json()

            if not isinstance(payload.get("records"), list):
                raise ValueError(
                    "API response did not contain a records list."
                )

            return payload

        except (requests.RequestException, ValueError) as exc:
            print(
                f"Offset {page_offset}: attempt "
                f"{attempt}/{MAX_RETRIES} failed "
                f"({type(exc).__name__})."
            )

            if attempt == MAX_RETRIES:
                raise

            wait_seconds = min(10 * attempt, 60)
            print(f"Retrying in {wait_seconds} seconds...")
            time.sleep(wait_seconds)

# ============================================================
# DOWNLOAD MAHARASHTRA RECORDS
# ============================================================

print("\nStarting Maharashtra download...")
print("Output:", OUT_FILE)

while True:
    params = dict(working_params)
    params["limit"] = PAGE_SIZE
    params["offset"] = offset

    payload = get_page(params, offset)
    raw_records = payload.get("records", [])

    if not raw_records:
        print("No more records returned.")
        break

    # Keep only records whose state explicitly matches Maharashtra.
    page_records = [
        row for row in raw_records
        if str(row.get("State", row.get("state", "")))
        .strip().casefold() == "maharashtra"
    ]

    # Confirm that the expected price-resource fields exist.
    if page_records:
        keys = set(page_records[0].keys())
        state_key = next(
            (k for k in keys if k.casefold() == "state"), None
        )

        if state_key is None:
            raise SystemExit(
                "Records do not contain a State field. "
                "Download stopped to prevent writing unverified data."
            )

        if fieldnames is None:
            fieldnames = list(page_records[0].keys())

    if page_records:
        mode = "a" if header_written else "w"

        with OUT_FILE.open(
            mode, newline="", encoding="utf-8-sig"
        ) as f:
            writer = csv.DictWriter(
                f,
                fieldnames=fieldnames,
                extrasaction="ignore",
            )

            if not header_written:
                writer.writeheader()
                header_written = True

            writer.writerows(page_records)
            f.flush()

        total_written += len(page_records)

    batch_size = len(raw_records)
    next_offset = offset + batch_size

    # Save checkpoint only after the CSV page has been written.
    checkpoint = {
        "resource_id": RESOURCE_ID,
        "state_filter": "Maharashtra",
        "next_offset": next_offset,
        "rows_saved": total_written,
        "fieldnames": fieldnames,
        "page_size": PAGE_SIZE,
        "output_file": str(OUT_FILE),
    }

    CHECKPOINT_FILE.write_text(
        json.dumps(checkpoint, indent=2),
        encoding="utf-8",
    )

    print(
        f"Fetched offset {offset}; "
        f"API records {batch_size}; "
        f"Maharashtra rows saved {total_written}; "
        f"next offset {next_offset}"
    )

    offset = next_offset

    api_total = payload.get("total")
    if api_total is not None:
        try:
            if offset >= int(api_total):
                print("Reached API-reported total.")
                break
        except (ValueError, TypeError):
            pass

    if batch_size < PAGE_SIZE:
        print("Last page returned fewer records than requested.")
        break

    time.sleep(0.5)

# ============================================================
# FINAL REPORT
# ============================================================

print("\nDOWNLOAD SESSION FINISHED")
print("Rows saved this session and earlier:", total_written)
print("CSV:", OUT_FILE)
print("Checkpoint:", CHECKPOINT_FILE)

if OUT_FILE.exists():
    print("File size (MB):", round(OUT_FILE.stat().st_size / 1e6, 2))

print(
    "\nImportant: this is the number of API records retrieved and "
    "retained by the script. Check the CSV's date range, districts, "
    "markets, and commodity fields before treating it as a complete "
    "Maharashtra historical dataset."
)

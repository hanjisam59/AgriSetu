const BuyerRequirement = require("../models/BuyerRequirement");
const Notification = require("../models/Notification");
const CropLot = require("../models/CropLot");
const User = require("../models/User");

// ---- Helpers ----

// Base unit for quantity comparison is kilograms.
const UNIT_TO_KG = { kg: 1, quintals: 100, tonnes: 1000 };

const toKilograms = (quantity, unit) =>
  (Number(quantity) || 0) * (UNIT_TO_KG[unit] || 1);

// Case-insensitive, whitespace-trimmed comparison value.
const normalize = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

// Anchored, case-insensitive equality matcher for a trimmed string value.
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const caseInsensitiveExact = (value) =>
  new RegExp(`^${escapeRegExp(value)}$`, "i");

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
};

const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

// Deadlines are stored as calendar dates (midnight UTC). Treating them as exact
// instants wrongly rejects a lot whose deadline is "today". Normalize to the end
// of the deadline day so a date-only deadline stays valid for that whole day.
const endOfDay = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCHours(23, 59, 59, 999);
  return date;
};

// Display name for a buyer account.
const buyerDisplayName = (user) =>
  user?.businessName || user?.contactPerson || user?.fullName || "A buyer";

// Find published crop lots that satisfy a requirement.
const findMatchingLots = async (requirement) => {
  const requiredKg = toKilograms(requirement.quantity, requirement.unit);
  const requiredCrop = normalize(requirement.crop);
  const requiredVariety = normalize(requirement.variety);

  const lots = await CropLot.find({ status: "published" }).lean();

  return lots.filter((lot) => {
    if (normalize(lot.crop) !== requiredCrop) return false;

    if (requiredVariety && normalize(lot.variety) !== requiredVariety) {
      return false;
    }

    if (toKilograms(lot.quantity, lot.unit) < requiredKg) return false;

    const deadline = lot.sellingDeadline ? endOfDay(lot.sellingDeadline) : null;
    if (deadline && deadline < new Date()) return false;

    return true;
  });
};

const notifyMatchingFarmers = async (requirement, lots, buyerName) => {
  const byFarmer = new Map();

  lots.forEach((lot) => {
    const farmerId = (lot.farmer && lot.farmer.toString()) || null;
    if (!farmerId) return;
    if (!byFarmer.has(farmerId)) byFarmer.set(farmerId, lot);
  });

  if (byFarmer.size === 0) return 0;

  const varietyText = requirement.variety ? ` (${requirement.variety})` : "";
  const priceText =
    requirement.targetPrice != null
      ? ` Target ₹${requirement.targetPrice}/q.`
      : "";

  const operations = [...byFarmer.entries()].map(([farmerId, lot]) => ({
    updateOne: {
      filter: {
        user: farmerId,
        requirement: requirement._id,
        type: "NEW BUYER REQUIREMENT",
      },
      update: {
        $setOnInsert: {
          user: farmerId,
          role: "farmer",
          category: "Buyer Requirements",
          type: "NEW BUYER REQUIREMENT",
          title: "New Buyer Requirement",
          message: `${buyerName} is looking for ${requirement.quantity} ${requirement.unit} of ${requirement.crop}${varietyText} near ${requirement.location}.${priceText}`,
          icon: "requirement",
          read: false,
          requirement: requirement._id,
          cropLot: lot._id,
        },
      },
      upsert: true,
    },
  }));

  await Notification.bulkWrite(operations, { ordered: false });

  return byFarmer.size;
};

// ---- Controllers ----

// POST /api/requirements
exports.createRequirement = async (req, res) => {
  try {
    const body = req.body || {};

    const crop = normalizeText(body.crop);
    const variety = normalizeText(body.variety);
    const unit = normalizeText(body.unit) || "tonnes";
    const quality = normalizeText(body.quality) || "Grade A";
    const location = normalizeText(body.location);
    const requiredBy = normalizeText(body.requiredBy);
    const additionalRequirements = normalizeText(body.additionalRequirements);
    const quantity = toNumber(body.quantity);
    const targetPrice = toNumber(body.targetPrice);

    if (!crop) return sendError(res, 400, "Crop name is required");
    if (!location) return sendError(res, 400, "Preferred location is required");
    if (!requiredBy) return sendError(res, 400, "Required-by value is required");
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return sendError(res, 400, "Quantity must be greater than 0");
    }
    if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
      return sendError(res, 400, "Target price must be greater than 0");
    }
    if (!BuyerRequirement.REQUIREMENT_UNITS.includes(unit)) {
      return sendError(res, 400, "Select a valid unit");
    }

    const duplicateWindow = new Date(Date.now() - 20 * 1000);
    const duplicate = await BuyerRequirement.findOne({
      buyer: req.user.id,
      crop: caseInsensitiveExact(crop),
      variety: caseInsensitiveExact(variety),
      quantity,
      unit,
      location: caseInsensitiveExact(location),
      targetPrice,
      status: "ACTIVE",
      createdAt: { $gte: duplicateWindow },
    });

    if (duplicate) {
      return res.status(200).json({
        success: true,
        message: "Requirement already posted",
        data: duplicate,
      });
    }

    const requirement = await BuyerRequirement.create({
      buyer: req.user.id,
      crop,
      variety,
      quantity,
      unit,
      quality,
      location,
      state: "Maharashtra",
      targetPrice,
      requiredBy,
      additionalRequirements,
      status: "ACTIVE",
    });

    const buyer = await User.findById(req.user.id);
    const matchingLots = await findMatchingLots(requirement);
    const notifiedCount = await notifyMatchingFarmers(
      requirement,
      matchingLots,
      buyerDisplayName(buyer)
    );

    if (notifiedCount > 0) {
      requirement.matchCount = notifiedCount;
      await requirement.save();
    }

    return res.status(201).json({
      success: true,
      message: "Requirement posted successfully",
      data: requirement,
      matchCount: notifiedCount,
    });
  } catch (error) {
    console.error("Create requirement error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// GET /api/requirements/my
exports.getMyRequirements = async (req, res) => {
  try {
    const requirements = await BuyerRequirement.find({ buyer: req.user.id }).sort(
      "-createdAt"
    );

    return res.status(200).json({
      success: true,
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    console.error("Get my requirements error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// GET /api/requirements/active
exports.getActiveRequirements = async (req, res) => {
  try {
    const requirements = await BuyerRequirement.find({ status: "ACTIVE" })
      .populate("buyer", "fullName businessName contactPerson businessLocation district state buyerType mobile email")
      .sort("-createdAt");

    return res.status(200).json({
      success: true,
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    console.error("Get active requirements error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// GET /api/requirements/:id
exports.getRequirement = async (req, res) => {
  try {
    const requirement = await BuyerRequirement.findById(req.params.id)
      .populate("buyer", "fullName businessName contactPerson businessLocation district state buyerType mobile email");

    if (!requirement) {
      return sendError(res, 404, "Requirement not found");
    }

    const isOwner = requirement.buyer?._id?.toString() === req.user.id || requirement.buyer?.toString() === req.user.id;
    const isFarmerViewingActive =
      req.user.role === "farmer" && requirement.status === "ACTIVE";

    if (!isOwner && !isFarmerViewingActive) {
      return sendError(res, 401, "Not authorized to view this requirement");
    }

    return res.status(200).json({
      success: true,
      data: requirement,
    });
  } catch (error) {
    console.error("Get requirement error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// PATCH /api/requirements/:id
exports.updateRequirement = async (req, res) => {
  try {
    const requirement = await BuyerRequirement.findById(req.params.id);

    if (!requirement) {
      return sendError(res, 404, "Requirement not found");
    }

    if (requirement.buyer.toString() !== req.user.id) {
      return sendError(res, 401, "Not authorized to update this requirement");
    }

    const body = req.body || {};
    const updates = {};

    if (body.crop !== undefined) {
      const crop = normalizeText(body.crop);
      if (!crop) return sendError(res, 400, "Crop name is required");
      updates.crop = crop;
    }
    if (body.variety !== undefined) updates.variety = normalizeText(body.variety);
    if (body.quality !== undefined) updates.quality = normalizeText(body.quality);
    if (body.location !== undefined) {
      const location = normalizeText(body.location);
      if (!location) return sendError(res, 400, "Preferred location is required");
      updates.location = location;
    }
    if (body.requiredBy !== undefined) {
      updates.requiredBy = normalizeText(body.requiredBy);
    }
    if (body.additionalRequirements !== undefined) {
      updates.additionalRequirements = normalizeText(body.additionalRequirements);
    }
    if (body.unit !== undefined) {
      const unit = normalizeText(body.unit);
      if (!BuyerRequirement.REQUIREMENT_UNITS.includes(unit)) {
        return sendError(res, 400, "Select a valid unit");
      }
      updates.unit = unit;
    }
    if (body.quantity !== undefined) {
      const quantity = toNumber(body.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return sendError(res, 400, "Quantity must be greater than 0");
      }
      updates.quantity = quantity;
    }
    if (body.targetPrice !== undefined) {
      const targetPrice = toNumber(body.targetPrice);
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
        return sendError(res, 400, "Target price must be greater than 0");
      }
      updates.targetPrice = targetPrice;
    }
    if (body.status !== undefined) {
      const status = normalizeText(body.status).toUpperCase();
      if (!BuyerRequirement.REQUIREMENT_STATUSES.includes(status)) {
        return sendError(res, 400, "Invalid status");
      }
      updates.status = status;
    }

    Object.assign(requirement, updates);
    await requirement.save();

    return res.status(200).json({
      success: true,
      message: "Requirement updated successfully",
      data: requirement,
    });
  } catch (error) {
    console.error("Update requirement error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// DELETE /api/requirements/:id
exports.cancelRequirement = async (req, res) => {
  try {
    const requirement = await BuyerRequirement.findById(req.params.id);

    if (!requirement) {
      return sendError(res, 404, "Requirement not found");
    }

    if (requirement.buyer.toString() !== req.user.id) {
      return sendError(res, 401, "Not authorized to cancel this requirement");
    }

    requirement.status = "CANCELLED";
    await requirement.save();

    return res.status(200).json({
      success: true,
      message: "Requirement cancelled successfully",
      data: requirement,
    });
  } catch (error) {
    console.error("Cancel requirement error:", error.message);
    return sendError(res, 400, error.message);
  }
};

module.exports.findMatchingLots = findMatchingLots;
module.exports.notifyMatchingFarmers = notifyMatchingFarmers;

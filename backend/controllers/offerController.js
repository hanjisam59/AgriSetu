const mongoose = require("mongoose");
const Offer = require("../models/Offer");
const CropLot = require("../models/CropLot");
const Notification = require("../models/Notification");
const User = require("../models/User");

// ---- Helpers ----

const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const UNITS = ["tonnes", "quintals", "kg"];
const ROLE_FOR_STATUS = ["Pending", "Negotiating", "Accepted", "Rejected", "Completed"];

// Quintals are the billing unit for pricePerQuintal.
// 1 tonne = 10 quintals, 1 kg = 0.01 quintals.
const toQuintals = (quantity, unit) => {
  const value = Number(quantity) || 0;
  if (unit === "kg") return value / 100;
  if (unit === "tonnes") return value * 10;
  return value;
};

// Human-readable display name for a user account.
const displayName = (user, role) => {
  if (!user) return role === "buyer" ? "A buyer" : "A farmer";
  if (role === "buyer") {
    return user.businessName || user.contactPerson || user.fullName || "A buyer";
  }
  return user.fullName || "A farmer";
};

// Contact details of the counterparty, shown to the user who acts on an
// offer so they can follow up on the deal. Credentials are never included
// (the password field is select:false and is not requested here).
const contactDetails = (user, role) => {
  if (!user) return "not available";
  if (role === "buyer") {
    const parts = [
      user.businessName,
      user.contactPerson ? `Contact: ${user.contactPerson}` : null,
      user.mobile ? `Mobile: ${user.mobile}` : null,
      user.businessLocation,
      user.district,
    ];
    return parts.filter(Boolean).join(", ") || "not available";
  }
  const parts = [
    user.fullName,
    user.mobile ? `Mobile: ${user.mobile}` : null,
    user.village,
    user.district,
  ];
  return parts.filter(Boolean).join(", ") || "not available";
};

// Idempotent notification write: the partial unique index on
// (user, offer, type) guarantees at most one notification per offer event,
// so retries and concurrent requests cannot create duplicates.
const notify = async (offerId, userId, role, { type, title, message, category, cropLot }) => {
  await Notification.updateOne(
    { user: userId, offer: offerId, type },
    {
      $setOnInsert: {
        user: userId,
        offer: offerId,
        role,
        category,
        type,
        title,
        message,
        icon: "offer",
        read: false,
        cropLot: cropLot || undefined,
      },
    },
    { upsert: true }
  );
};

// ---- Controllers ----

// POST /api/offers
// Buyer-initiated offers must reference a crop lot; the recipient farmer is
// always derived from that lot's owner, never from a client-supplied id.
exports.createOffer = async (req, res) => {
  try {
    const {
      cropLotId,
      quantity,
      unit,
      pricePerQuintal,
      quality,
      deliveryDate,
      deliveryLocation,
      message,
      toId,
    } = req.body;

    const offeredQuantity = Number(quantity);
    const price = Number(pricePerQuintal);

    if (!Number.isFinite(offeredQuantity) || offeredQuantity <= 0) {
      return sendError(res, 400, "A valid offered quantity is required");
    }
    if (!Number.isFinite(price) || price < 0) {
      return sendError(res, 400, "A valid price per quintal is required");
    }

    const senderId = req.user.id;
    const senderRole = req.user.role;

    let cropLot = null;
    let recipientId;
    let recipientRole;

    if (senderRole === "buyer" && !cropLotId) {
      // A buyer offer is only meaningful against a real listing; the recipient
      // is derived from that listing, so there is nothing to fall back to.
      return sendError(res, 400, "A crop lot is required to send an offer");
    }

    if (cropLotId) {
      if (!isValidId(cropLotId)) {
        return sendError(res, 400, "Invalid crop lot id");
      }

      cropLot = await CropLot.findById(cropLotId);
      if (!cropLot) {
        return sendError(res, 404, "Crop lot not found");
      }

      // Authoritative recipient: the crop lot's actual owner.
      recipientId = cropLot.farmer.toString();
      recipientRole = "farmer";

      if (recipientId === senderId) {
        return sendError(res, 400, "You cannot send an offer on your own crop lot");
      }
    } else {
      // Farmer responding to a buyer: recipient must be an existing user.
      if (!toId || !isValidId(toId)) {
        return sendError(res, 400, "A valid recipient is required");
      }
      const recipient = await User.findById(toId).select("_id role");
      if (!recipient) {
        return sendError(res, 404, "Recipient not found");
      }
      if (recipient._id.toString() === senderId) {
        return sendError(res, 400, "You cannot send an offer to yourself");
      }
      recipientId = recipient._id.toString();
      recipientRole = recipient.role;
    }

    // Prefer the unit the client sent, otherwise fall back to the listing's own
    // unit so an offer never silently changes the meaning of the quantity.
    const resolvedUnit = UNITS.includes(unit)
      ? unit
      : cropLot && UNITS.includes(cropLot.unit)
        ? cropLot.unit
        : "tonnes";
    const totalValue = Math.round(toQuintals(offeredQuantity, resolvedUnit) * price);

    const offer = await Offer.create({
      cropLot: cropLot ? cropLot._id : cropLotId,
      from: senderId,
      fromRole: senderRole,
      to: recipientId,
      toRole: recipientRole,
      crop: cropLot ? cropLot.crop : req.body.crop,
      variety: cropLot ? cropLot.variety : req.body.variety,
      quality: quality || (cropLot ? cropLot.quality : undefined),
      quantity: offeredQuantity,
      unit: resolvedUnit,
      pricePerQuintal: price,
      totalValue,
      deliveryDate,
      deliveryLocation,
      message,
      status: "Pending",
      negotiation:
        message
          ? [
              {
                role: senderRole,
                author: "",
                message,
                price,
                quantity: offeredQuantity,
                timestamp: new Date().toLocaleString("en-IN"),
              },
            ]
          : [],
    });

    const sender = await User.findById(senderId).select(
      "fullName businessName contactPerson role"
    );
    const senderName = displayName(sender, senderRole);
    const cropLabel = offer.crop || "a crop";

    await notify(offer._id, recipientId, recipientRole, {
      type: "NEW OFFER",
      category: "Offers",
      title: senderRole === "buyer" ? "New Buyer Offer" : "New Farmer Offer",
      message: `${senderName} offered ₹${price}/q for ${offeredQuantity} ${resolvedUnit} of ${cropLabel}.`,
      cropLot: cropLot ? cropLot._id : undefined,
    });

    const populated = await Offer.findById(offer._id)
      .populate("from", "fullName businessName contactPerson role")
      .populate("to", "fullName businessName contactPerson role")
      .populate("cropLot", "crop variety quality location status unit");

    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error("Create offer error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// GET /api/offers/my — offers the authenticated user sent or received.
exports.getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({
      $or: [{ to: req.user.id }, { from: req.user.id }],
    })
      .populate("from", "fullName businessName contactPerson role")
      .populate("to", "fullName businessName contactPerson role")
      .populate("cropLot", "crop variety quality location status unit")
      .sort("-createdAt");

    return res.status(200).json({
      success: true,
      count: offers.length,
      data: offers,
    });
  } catch (error) {
    console.error("Get my offers error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// GET /api/offers/:id — participants only.
exports.getOffer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid offer id");
    }

    const offer = await Offer.findById(req.params.id)
      .populate("from", "fullName businessName contactPerson role")
      .populate("to", "fullName businessName contactPerson role")
      .populate("cropLot", "crop variety quality location status unit");

    if (!offer) {
      return sendError(res, 404, "Offer not found");
    }

    const isParticipant =
      offer.from._id.toString() === req.user.id ||
      offer.to._id.toString() === req.user.id;

    if (!isParticipant) {
      return sendError(res, 403, "Not authorized to view this offer");
    }

    return res.status(200).json({ success: true, data: offer });
  } catch (error) {
    console.error("Get offer error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// PATCH /api/offers/:id/status
// Accept / Reject / Complete are restricted to the recipient; either
// participant may move an offer into Negotiating.
exports.updateOfferStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!ROLE_FOR_STATUS.includes(status)) {
      return sendError(res, 400, "Invalid offer status");
    }

    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid offer id");
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return sendError(res, 404, "Offer not found");
    }

    const isRecipient = offer.to.toString() === req.user.id;
    const isSender = offer.from.toString() === req.user.id;

    if (!isRecipient && !isSender) {
      return sendError(res, 403, "Not authorized to update this offer");
    }

    if (["Accepted", "Rejected", "Completed"].includes(status) && !isRecipient) {
      return sendError(res, 403, "Only the recipient can update this offer's status");
    }

    offer.status = status;
    await offer.save();

    // If the offer is accepted, close the linked crop lot so it disappears
    // from the market and the farmer's active listings.
    if (status === "Accepted" && offer.cropLot) {
      await CropLot.findByIdAndUpdate(offer.cropLot, { status: "closed" });
    }

    // Notify the other participant. The sender is told about the outcome;
    // the recipient is never notified of their own action.
    const otherId = isRecipient ? offer.from.toString() : offer.to.toString();
    const otherRole = isRecipient ? offer.fromRole : offer.toRole;
    const cropLabel = offer.crop || "your crop";
    const actor = await User.findById(req.user.id).select(
      "fullName businessName contactPerson role"
    );
    const actorName = displayName(actor, req.user.role);

    const messages = {
      Accepted: `${actorName} accepted your offer for ${offer.quantity} ${offer.unit} of ${cropLabel}.`,
      Rejected: `${actorName} rejected your offer for ${offer.quantity} ${offer.unit} of ${cropLabel}.`,
      Completed: `The deal for ${offer.quantity} ${offer.unit} of ${cropLabel} was marked completed.`,
      Negotiating: `There is a new counter offer for ${offer.quantity} ${offer.unit} of ${cropLabel}.`,
      Pending: `The offer for ${offer.quantity} ${offer.unit} of ${cropLabel} was reset to pending.`,
    };

    await notify(offer._id, otherId, otherRole, {
      type: `OFFER ${status.toUpperCase()}`,
      category: status === "Accepted" ? "Transactions" : "Offers",
      title: `Offer ${status}`,
      message: messages[status],
      cropLot: offer.cropLot,
    });

    // When the recipient accepts, send them the counterparty's contact details
    // so they can act on the confirmed deal. Distinct type keeps it separate
    // from the outcome notification sent to the other participant.
    if (status === "Accepted" && isRecipient) {
      const counterparty = await User.findById(otherId).select(
        "role fullName village businessName contactPerson businessLocation district mobile"
      );
      const details = contactDetails(counterparty, otherRole);

      await notify(offer._id, req.user.id, req.user.role, {
        type: "OFFER ACCEPTED DETAILS",
        category: "Transactions",
        title: "Offer Accepted",
        message: `You accepted the offer for ${offer.quantity} ${offer.unit} of ${cropLabel}. ${otherRole === "buyer" ? "Buyer" : "Farmer"} details — ${details}.`,
        cropLot: offer.cropLot,
      });
    }

    return res.status(200).json({ success: true, data: offer });
  } catch (error) {
    console.error("Update offer status error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// PATCH /api/offers/:id/counter
// Appends a negotiation entry and moves the offer into Negotiating.
exports.addCounterOffer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid offer id");
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return sendError(res, 404, "Offer not found");
    }

    const isRecipient = offer.to.toString() === req.user.id;
    const isSender = offer.from.toString() === req.user.id;

    if (!isRecipient && !isSender) {
      return sendError(res, 403, "Not authorized to counter this offer");
    }

    const { price, quantity, message } = req.body;
    const author = await User.findById(req.user.id).select(
      "fullName businessName contactPerson"
    );

    offer.negotiation.push({
      role: req.user.role,
      author: displayName(author, req.user.role),
      message:
        message ||
        `Counter: ₹${price}/q for ${quantity} ${offer.unit}`,
      price: Number(price) || undefined,
      quantity: Number(quantity) || undefined,
      timestamp: new Date().toLocaleString("en-IN"),
    });
    offer.status = "Negotiating";
    await offer.save();

    const otherId = isRecipient ? offer.from.toString() : offer.to.toString();
    const otherRole = isRecipient ? offer.fromRole : offer.toRole;

    await notify(offer._id, otherId, otherRole, {
      type: "OFFER COUNTER",
      category: "Offers",
      title: "New Counter Offer",
      message: `${displayName(author, req.user.role)} sent a counter offer for ${offer.quantity} ${offer.unit} of ${offer.crop || "a crop"}.`,
      cropLot: offer.cropLot,
    });

    return res.status(200).json({ success: true, data: offer });
  } catch (error) {
    console.error("Add counter offer error:", error.message);
    return sendError(res, 400, error.message);
  }
};

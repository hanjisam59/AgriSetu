const Notification = require("../models/Notification");

const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

// GET /api/notifications/my — the authenticated user's persistent notifications.
exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort(
      "-createdAt"
    );

    const unreadCount = notifications.filter((n) => !n.read).length;

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// PATCH /api/notifications/:id/read — mark one owned notification as read.
exports.markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return sendError(res, 404, "Notification not found");
    }

    if (notification.user.toString() !== req.user.id) {
      return sendError(res, 401, "Not authorized to update this notification");
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error.message);
    return sendError(res, 400, error.message);
  }
};

// PATCH /api/notifications/read-all — mark every owned notification as read.
exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error.message);
    return sendError(res, 400, error.message);
  }
};

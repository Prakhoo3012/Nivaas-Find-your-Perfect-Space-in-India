import { Notification } from "../models/notification.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const FEED_SIZE = 50;

const getNotifications = asyncHandler(async (req, res) => {
    const user = req.user._id;
    const [items, unread] = await Promise.all([
        Notification.find({ user }).sort({ createdAt: -1 }).limit(FEED_SIZE),
        Notification.countDocuments({ user, read: false }),
    ]);
    return res.status(200).json(new ApiResponse(200, { items, unread }, "Notifications found"));
});

const markAllRead = asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
    return res.status(200).json(new ApiResponse(200, {}, "All marked as read"));
});

const markRead = asyncHandler(async (req, res) => {
    await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { $set: { read: true } });
    return res.status(200).json(new ApiResponse(200, {}, "Marked as read"));
});

export { getNotifications, markAllRead, markRead };

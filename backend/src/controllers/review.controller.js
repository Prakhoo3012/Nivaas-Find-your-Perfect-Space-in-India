import Booking from "../models/booking.model.js";
import Review from "../models/review.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const CATEGORIES = ["cleanliness", "location", "value", "amenities"];

// The shape the frontend works with
const toReviewJSON = (review) => {
    const rated = CATEGORIES.filter((key) => review.ratings[key]);
    return {
        _id: review._id,
        tenant: review.tenant,
        rating: review.ratings.overall,
        text: review.comment,
        categories: rated.length > 0
            ? Object.fromEntries(rated.map((key) => [key, review.ratings[key]]))
            : undefined,
        createdAt: review.createdAt,
    };
}

const createReview = asyncHandler(async (req, res) => {
    const { bookingId, propertyId, rating, text, categories } = req.body ?? {};

    // The property review page only knows the property, so look for a stay that has no review yet
    const stays = await Booking.find({
        tenant: req.user._id,
        status: "completed",
        ...(bookingId ? { _id: String(bookingId) } : { property: String(propertyId) }),
    }).sort({ checkOut: -1 });
    if (stays.length === 0) {
        throw new ApiError(403, "You can only review a property after completing a stay there")
    }

    const reviewed = await Review.distinct("booking", { booking: { $in: stays.map((b) => b._id) } });
    const booking = stays.find((b) => !reviewed.some((id) => id.equals(b._id)));
    if (!booking) {
        throw new ApiError(409, "You have already reviewed this stay")
    }

    const ratings = { overall: rating };
    for (const key of CATEGORIES) {
        if (categories?.[key]) ratings[key] = categories[key];
    }

    const review = await Review.create({
        property: booking.property,
        tenant: req.user._id,
        booking: booking._id,
        ratings,
        comment: text,
    });
    await review.populate("tenant", "fullName avatar");

    return res.status(201).json(new ApiResponse(201, toReviewJSON(review), "Review submitted"))
})

const getPropertyReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({ property: req.params.id, status: "active" })
        .sort({ createdAt: -1 })
        .populate("tenant", "fullName avatar");

    return res.status(200).json(new ApiResponse(200, reviews.map(toReviewJSON), "Reviews found"))
})

export { createReview, getPropertyReviews, toReviewJSON }

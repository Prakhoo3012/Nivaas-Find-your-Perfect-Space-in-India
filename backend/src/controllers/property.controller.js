import { AMENITIES, AVAILABILITY_STATUS, FURNISHING_STATUS, GENDER, PRICE_TYPE, PROPERTY_TYPE, PUBLIC_USER_FIELDS } from "../constants.js";
import Booking from "../models/booking.model.js";
import  Property  from "../models/property.model.js";
import Review from "../models/review.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getBookedRanges, HOLDING_STATUSES, withPropertyLock } from "../utils/availability.js";
import { todayInIndia } from "../utils/dates.js";
import { MAX_IMAGES } from "../middlewares/multer.middleware.js";
import { deleteFromCloudinary, uploadMultipleOnCloudinary } from "../utils/cloudinary.js";
import geocoder from "../utils/geocoder.js";
import { notifyBooking } from "../utils/notify.js";
import { toReviewJSON } from "./review.controller.js";

const isBlank = (value) => value === undefined || value === null || String(value).trim() === "";

const validateProperty = ({ title, description, pricing, propertyType, furnishingStatus, gender, location, amenities, availability, status }) => {
    const required = [
        title, description, pricing?.basePrice,
        location?.address, location?.city, location?.state, location?.country, location?.pincode,
    ];
    if (required.some(isBlank)) {
        throw new ApiError(400, "Title, description, price, address, city, state, country and pincode are required")
    }

    const enums = [
        ["Price Type", pricing.priceType, PRICE_TYPE],
        ["Property Type", propertyType, PROPERTY_TYPE],
        ["Furnishing Status", furnishingStatus, FURNISHING_STATUS],
        ["Gender", gender, GENDER],
        // Deleting has its own route, which checks for upcoming bookings first
        ["Status", status, AVAILABILITY_STATUS.filter((s) => s !== "deleted")],
    ];
    for (const [label, value, allowed] of enums) {
        if (value && !allowed.includes(value)) {
            throw new ApiError(400, `Invalid ${label}. Allowed values: ${allowed.join(", ")}`)
        }
    }

    const invalidAmenities = (amenities ?? []).filter((a) => !AMENITIES.includes(a));
    if (invalidAmenities.length > 0) {
        throw new ApiError(400, `Invalid amenities: ${invalidAmenities.join(", ")}`)
    }

    const { minimumStay, maximumStay } = availability ?? {};
    for (const stay of [minimumStay, maximumStay]) {
        if (!isBlank(stay) && !(Number.isInteger(Number(stay)) && Number(stay) >= 1)) {
            throw new ApiError(400, "Minimum and maximum stay must be whole numbers of 1 or more")
        }
    }
    if (!isBlank(minimumStay) && !isBlank(maximumStay) && Number(maximumStay) < Number(minimumStay)) {
        throw new ApiError(400, "Maximum stay cannot be shorter than minimum stay")
    }
}

// Small localities are often missing from OpenStreetMap, so fall back to the city
const geocodeLocation = async ({ address, city, state, country }) => {
    for (const query of [[address, city, state, country], [city, state, country]]) {
        const [match] = await geocoder.geocode(query.join(", "));
        if (match) {
            // GeoJSON order is [longitude, latitude]
            return { type: "Point", coordinates: [match.longitude, match.latitude] };
        }
    }
    throw new ApiError(400, "Location not found")
}

const pickLocation = ({ address, city, state, country, pincode, landmark }) => ({ address, city, state, country, pincode, landmark })

const getOwnedProperty = async (id, userId) => {
    const property = await Property.findById(id);
    if (!property || property.status === "deleted") {
        throw new ApiError(404, "Property not found")
    }
    if (!property.owner.equals(userId)) {
        throw new ApiError(403, "You can only edit your own properties")
    }
    return property;
}

const registerProperty = asyncHandler(async (req, res) => {
    let data;
    try {
        data = JSON.parse(req.body.data);
    } catch {
        throw new ApiError(400, "Invalid property data")
    }

    validateProperty(data ?? {});

    const localImagePaths = (req.files ?? []).map((file) => file.path);
    if (localImagePaths.length === 0) {
        throw new ApiError(400, "Images are required")
    }

    const coordinates = await geocodeLocation(data.location);

    const uploadedImages = await uploadMultipleOnCloudinary(localImagePaths);
    if (uploadedImages.length === 0) {
        throw new ApiError(502, "Image upload failed, please try again")
    }

    const { title, description, pricing, propertyType, furnishingStatus, gender, roomInfo, amenities, rules, nearbyPlaces, availability, status } = data;
    const property = await Property.create({
        title,
        description,
        pricing,
        propertyType,
        furnishingStatus,
        gender,
        roomInfo,
        location: { ...pickLocation(data.location), coordinates },
        amenities,
        rules,
        nearbyPlaces,
        availability,
        images: uploadedImages,
        status,
        owner: req.user._id
    })

    // Listing a property makes a tenant an owner
    if (req.user.role === "tenant") {
        await User.findByIdAndUpdate(req.user._id, { $set: { role: "owner" } });
    }

    // The frontend checks for statusCode 200 in the body
    return res.status(201).json(
        new ApiResponse(200, property, "Property Registered !!")
    )
})

const getAllProperties = asyncHandler(async (req, res) => {
    // Inactive, rented and deleted listings stay hidden from tenants
    const properties = await Property.find({ status: "active" }).sort({ createdAt: -1 }); // Newest to oldest

    return res.status(200).json(new ApiResponse(200, properties, "Fetched all properties"));
})

const getPropertyById = asyncHandler(async(req, res) => {
    const property = await Property.findById(req.params.id).populate("owner", PUBLIC_USER_FIELDS)

    if(!property || property.status === "deleted") {
        throw new ApiError(404, "Property not found")
    }

    const [reviews, bookedRanges, ownerListings] = await Promise.all([
        Review.find({ property: property._id, status: "active" })
            .sort({ createdAt: -1 })
            .populate("tenant", "fullName avatar"),
        getBookedRanges(property),
        Property.countDocuments({ owner: property.owner, status: "active" }),
    ]);

    return res.status(200).json(
        new ApiResponse(200, { ...property.toJSON(), reviews: reviews.map(toReviewJSON), bookedRanges, ownerListings }, "Property Found")
    )
})

const updatePropertyInfo = asyncHandler(async (req, res) => {
    const property = await getOwnedProperty(req.params.id, req.user._id);
    const data = req.body ?? {};

    validateProperty(data);

    const location = pickLocation(data.location);
    const moved = ["address", "city", "state", "country"].some((key) => location[key] !== property.location[key]);
    const coordinates = moved
        ? await geocodeLocation(location)
        : property.toObject().location.coordinates;

    const editable = ["title", "description", "pricing", "propertyType", "furnishingStatus", "gender", "roomInfo", "amenities", "rules", "availability", "nearbyPlaces", "status"];
    for (const field of editable) {
        if (data[field] !== undefined) property[field] = data[field];
    }
    property.location = { ...location, coordinates };

    await property.save();

    return res
    .status(200)
    .json(new ApiResponse(200, property, "Property Updated Successfully"))
})

const updatePropertyImages = asyncHandler(async(req, res) => {
    const property = await getOwnedProperty(req.params.id, req.user._id);

    // `keep` lists the ids of the current photos to keep, in display order. Without it, all stay.
    const current = property.toObject().images;
    let kept = current;
    if(req.body?.keep !== undefined) {
        let ids;
        try {
            ids = JSON.parse(req.body.keep);
        } catch {
            ids = null;
        }
        if(!Array.isArray(ids)) {
            throw new ApiError(400, "keep must be a list of photo ids")
        }
        kept = [...new Set(ids)].map((id) => current.find((img) => img._id.equals(id)));
        if(kept.includes(undefined)) {
            throw new ApiError(400, "A photo to keep does not belong to this listing")
        }
    }

    const newImages = (req.files ?? []).map((file) => file.path)
    const total = kept.length + newImages.length;
    if(total < 1 || total > MAX_IMAGES) {
        throw new ApiError(400, `A listing needs between 1 and ${MAX_IMAGES} photos`)
    }

    // Upload first, so a failed upload never loses the photos being replaced
    const uploadedImages = await uploadMultipleOnCloudinary(newImages);
    if(uploadedImages.length < newImages.length) {
        await deleteFromCloudinary(uploadedImages);
        throw new ApiError(502, "Image upload failed, please try again")
    }

    property.images = [...kept, ...uploadedImages];
    await property.save();
    // Sample listings use photos that are not on Cloudinary
    await deleteFromCloudinary(current.filter((img) => img.public_id && !kept.includes(img)));

    return res
    .status(200)
    .json(new ApiResponse(200, property, "Photos updated"))
})

// Bookings and reviews still refer to the listing, so it is hidden rather than erased
const deleteProperty = asyncHandler(async(req, res) => {
    const { _id } = await getOwnedProperty(req.params.id, req.user._id);

    await withPropertyLock(_id, async () => {
        const upcoming = await Booking.exists({
            property: _id,
            status: { $in: HOLDING_STATUSES },
            checkOut: { $gt: new Date(todayInIndia()) },
        });
        if(upcoming) {
            throw new ApiError(409, "This listing has a confirmed booking. Cancel it or wait until the stay ends, then delete the listing.")
        }
        await Property.updateOne({ _id }, { $set: { status: "deleted" } });
    });
    const requests = await Booking.find({ property: _id, status: "pending" });
    await Booking.updateMany({ _id: { $in: requests }, status: "pending" }, { $set: { status: "rejected" } });
    await Promise.all(requests.map((booking) => notifyBooking(booking, "rejected", req.user)));
    await User.updateMany({ wishlist: _id }, { $pull: { wishlist: _id } });

    return res.status(200).json(new ApiResponse(200, { _id }, "Listing deleted"))
})

const getMyListings = asyncHandler(async(req, res) => {
    const myListings = await Property.find({owner: req.user._id, status: { $ne: "deleted" }}).sort({createdAt: -1})

    return res
    .status(200)
    .json(new ApiResponse(200, myListings, "Properties Found"))
})

export {
    registerProperty,
    getAllProperties,
    getPropertyById,
    updatePropertyInfo,
    updatePropertyImages,
    deleteProperty,
    getMyListings,
}

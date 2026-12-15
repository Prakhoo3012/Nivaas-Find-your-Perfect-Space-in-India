import { AMENITIES, AVAILABILITY_STATUS, FURNISHING_STATUS, GENDER, PRICE_TYPE, PROPERTY_TYPE, PUBLIC_USER_FIELDS } from "../constants.js";
import  Property  from "../models/property.model.js";
import Review from "../models/review.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadMultipleOnCloudinary } from "../utils/clodinaryMultipleFiles.js";
import { deleteFromCloudinary } from "../utils/cloudinaryDeleteM_Files.js";
import geocoder from "../utils/geocoder.js";
import { toReviewJSON } from "./review.controller.js";

const isBlank = (value) => value === undefined || value === null || String(value).trim() === "";

const validateProperty = ({ title, description, pricing, propertyType, furnishingStatus, gender, location, amenities, status }) => {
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
        ["Status", status, AVAILABILITY_STATUS],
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
    if (!property) {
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

    if(!property) {
        throw new ApiError(404, "Property not found")
    }

    const reviews = await Review.find({ property: property._id, status: "active" })
        .sort({ createdAt: -1 })
        .populate("tenant", "fullName avatar");

    return res.status(200).json(
        new ApiResponse(200, { ...property.toJSON(), reviews: reviews.map(toReviewJSON) }, "Property Found")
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

    const newImages = (req.files ?? []).map((file) => file.path)
    if(newImages.length === 0) {
        throw new ApiError(400, "Images are required")
    }

    // Upload first, so a failed upload never leaves the listing without photos
    const uploadedImages = await uploadMultipleOnCloudinary(newImages);
    if(uploadedImages.length === 0) {
        throw new ApiError(502, "Image upload failed, please try again")
    }

    const oldImages = property.toObject().images;
    property.images = uploadedImages;
    await property.save();
    await deleteFromCloudinary(oldImages);

    return res
    .status(200)
    .json(new ApiResponse(200, property, "Images are uploaded Successfully"))
})

const getMyListings = asyncHandler(async(req, res) => {
    const myListings = await Property.find({owner: req.user._id}).sort({createdAt: -1})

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
    getMyListings,
}

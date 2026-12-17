import Booking from "../models/booking.model.js";
import { Property } from "../models/property.model.js";
import Review from "../models/review.model.js";
import { CONTACT_USER_FIELDS } from "../constants.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertDatesFree, assertStayAllowed, withPropertyLock } from "../utils/availability.js";
import { DAYS_PER_MONTH, MS_PER_DAY, toDay, todayInIndia } from "../utils/dates.js";
import { notifyBooking } from "../utils/notify.js";
import { toReviewJSON } from "./review.controller.js";

const createBooking = asyncHandler(async(req, res) => {
    const {propertyId, checkIn, checkOut, adults, children, specialRequests} = req.body ?? {}

    const property = await Property.findById(propertyId);
    if(!property) {
        throw new ApiError(404, "Property Not Found")
    }
    if(property.status !== "active") {
        throw new ApiError(400, "This property is not available for booking")
    }
    if(property.owner.equals(req.user._id)) {
        throw new ApiError(400, "You cannot book your own property")
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if(!checkIn || !checkOut || isNaN(start) || isNaN(end)) {
        throw new ApiError(400, "Valid check-in and check-out dates are required")
    }
    if(end <= start) {
        throw new ApiError(400, "Check-out date must be after check-in date")
    }
    if(toDay(start) < todayInIndia()) {
        throw new ApiError(400, "Check-in date cannot be in the past")
    }
    assertStayAllowed(property, start, end);
    await assertDatesFree(property, start, end, "These dates are already booked. Please choose other dates.");

    // The price always comes from the listing, never from the request.
    // Part months are pro-rated by day, the same as on the property page.
    const {basePrice, priceType, securityDeposit, maintenanceCharges} = property.pricing
    const days = Math.round((end - start) / MS_PER_DAY);
    const isMonthly = priceType === "per_month";
    const baseAmount = Math.round(isMonthly ? (days / DAYS_PER_MONTH) * basePrice : days * basePrice);
    const maintenance = isMonthly ? maintenanceCharges : 0;

    const booking = await Booking.create({
        property: property._id,
        tenant: req.user._id,
        owner: property.owner,
        bookingType: priceType,
        checkIn: start,
        checkOut: end,
        guests: { adults, children },
        priceBreakdown: {
            basePrice,
            baseAmount,
            numberOfMonths: isMonthly ? Number((days / DAYS_PER_MONTH).toFixed(2)) : undefined,
            numberOfNights: isMonthly ? undefined : days,
            securityDeposit,
            maintenanceCharges: maintenance,
            discount: 0,
            totalAmount: baseAmount + securityDeposit + maintenance
        },
        specialRequests
    })
    await notifyBooking(booking, "requested", req.user);

    return res
    .status(201)
    .json(new ApiResponse(201, booking, "Booking Initiated"))
})

const getAllBooking = asyncHandler(async(req, res) => {
    const filter = req.user.role === "admin"
        ? {}
        : { $or: [{ tenant: req.user._id }, { owner: req.user._id }] };
    const bookings = await Booking.find(filter).sort({createdAt: -1})

    return res.status(200).json(new ApiResponse(200, bookings, "All Booking Found"))
})

const getBookingById = asyncHandler(async(req, res) => {
    const booking = await Booking.findById(req.params.id)
    if(!booking) {
        throw new ApiError(404, "Booking not found")
    }
    const isParty = booking.tenant.equals(req.user._id) || booking.owner.equals(req.user._id);
    if(!isParty && req.user.role !== "admin") {
        throw new ApiError(403, "You do not have access to this booking")
    }

    await booking.populate([
        { path: "property" },
        { path: "tenant", select: CONTACT_USER_FIELDS },
        { path: "owner", select: CONTACT_USER_FIELDS },
    ]);
    const review = await Review.findOne({ booking: booking._id }).populate("tenant", "fullName avatar");

    return res.status(200).json(
        new ApiResponse(200, { ...booking.toJSON(), review: review ? toReviewJSON(review) : null }, "Booking Found")
    )
})

// Who may move a booking to each status, and from which statuses
const TRANSITIONS = {
    confirmed:    { by: ["owner"],           from: ["pending"] },
    rejected:     { by: ["owner"],           from: ["pending"] },
    cancelled:    { by: ["owner", "tenant"], from: ["pending", "confirmed"] },
    payment_done: { by: ["owner", "tenant"], from: ["confirmed"] },
    completed:    { by: ["owner", "tenant"], from: ["confirmed", "payment_done"] },
};

// Several tenants may ask for the same dates, so check again when the owner picks one
const confirmBooking = (bookingId, propertyId) => withPropertyLock(propertyId, async () => {
    const [booking, property] = await Promise.all([Booking.findById(bookingId), Property.findById(propertyId)]);
    if(booking.status !== "pending") {
        throw new ApiError(409, `A ${booking.status} booking cannot be changed to confirmed`)
    }
    if(!property || property.status === "deleted") {
        throw new ApiError(409, "This listing has been deleted")
    }
    await assertDatesFree(property, booking.checkIn, booking.checkOut, "You have already confirmed another booking for these dates");
    booking.status = "confirmed";
    return booking.save();
})

const updateStatus = asyncHandler(async(req, res) => {
    const {status, paymentStatus} = req.body ?? {};
    let booking = await Booking.findById(req.params.id);
    if(!booking) {
        throw new ApiError(404, "Booking not found")
    }

    const isOwner = booking.owner.equals(req.user._id);
    const isTenant = booking.tenant.equals(req.user._id);
    if(!isOwner && !isTenant) {
        throw new ApiError(403, "You do not have access to this booking")
    }

    if(!status && paymentStatus === "paid") {
        // Owner recording a payment received outside the app
        if(!isOwner) {
            throw new ApiError(403, "Only the owner can mark a booking as paid")
        }
        if(!["confirmed", "completed"].includes(booking.status)) {
            throw new ApiError(409, `A ${booking.status} booking cannot be marked as paid`)
        }
        booking.paymentStatus = "paid";
        if(booking.status === "confirmed") booking.status = "payment_done";
    } else {
        const rule = typeof status === "string" && Object.hasOwn(TRANSITIONS, status) ? TRANSITIONS[status] : null;
        if(!rule) {
            throw new ApiError(400, "Invalid status")
        }
        if(!rule.by.includes(isOwner ? "owner" : "tenant")) {
            throw new ApiError(403, `Only the ${rule.by[0]} can do this`)
        }
        if(!rule.from.includes(booking.status)) {
            throw new ApiError(409, `A ${booking.status} booking cannot be changed to ${status}`)
        }
        if(status === "completed" && toDay(booking.checkOut) > todayInIndia()) {
            throw new ApiError(409, "A stay can only be completed after check-out")
        }

        if(status === "confirmed") {
            booking = await confirmBooking(booking._id, booking.property);
        } else {
            booking.status = status;
        }
        // TODO: payments are simulated. Before going live, set this only after verifying
        // the payment with a gateway (e.g. the Razorpay signature), not on the tenant's word.
        if(status === "payment_done") booking.paymentStatus = "paid";
        if(status === "cancelled") {
            booking.cancellation = { cancelledAt: new Date(), cancelledBy: req.user._id };
        }
    }

    await booking.save();
    // Without a status, this was the owner recording a payment
    await notifyBooking(booking, status || "payment_done", req.user);

    return res.status(200).json(
        new ApiResponse(200, { _id: booking._id, status: booking.status, paymentStatus: booking.paymentStatus }, "Status Updated")
    )
})

export {
    createBooking,
    getBookingById,
    getAllBooking,
    updateStatus,
}

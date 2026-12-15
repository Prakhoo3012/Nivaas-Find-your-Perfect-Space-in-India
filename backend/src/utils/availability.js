import crypto from "crypto";
import Booking from "../models/booking.model.js";
import { Property } from "../models/property.model.js";
import { ApiError } from "./ApiError.js";
import { addMonths, DAYS_PER_MONTH, MS_PER_DAY, toDay, todayInIndia } from "./dates.js";

// Bookings in these statuses hold a room. A pending request does not.
export const HOLDING_STATUSES = ["confirmed", "payment_done"];

// PGs and hostels rent out rooms one by one. For the other types
// availableRooms counts bedrooms, and the whole place goes to one tenant.
const roomsToLet = (property) =>
    ["pg", "hostel"].includes(property.propertyType) ? Math.max(1, property.roomInfo?.availableRooms ?? 1) : 1;

// Date ranges in which every room is taken
export const getBookedRanges = async (property) => {
    const stays = await Booking.find({
        property: property._id,
        status: { $in: HOLDING_STATUSES },
        checkOut: { $gt: new Date(todayInIndia()) },
    }).select("checkIn checkOut");

    // Check-outs come first on a shared day, so a new stay can start the day another ends
    const changes = stays
        .flatMap((stay) => [{ at: stay.checkIn, rooms: 1 }, { at: stay.checkOut, rooms: -1 }])
        .sort((a, b) => a.at - b.at || a.rooms - b.rooms);

    const capacity = roomsToLet(property);
    const ranges = [];
    let taken = 0;
    let fullSince = null;
    for (const { at, rooms } of changes) {
        taken += rooms;
        if (taken >= capacity && !fullSince) fullSince = at;
        if (taken < capacity && fullSince) {
            ranges.push({ checkIn: fullSince, checkOut: at });
            fullSince = null;
        }
    }
    return ranges;
};

export const assertDatesFree = async (property, checkIn, checkOut, message) => {
    const ranges = await getBookedRanges(property);
    if (ranges.some((range) => range.checkIn < checkOut && range.checkOut > checkIn)) {
        throw new ApiError(409, message);
    }
};

// The owner's stay rules. They count months on monthly listings and nights on the others.
// Keep in step with checkStay in frontend/src/utils/stay.js
export const assertStayAllowed = (property, checkIn, checkOut) => {
    const { availableFrom, minimumStay, maximumStay } = property.availability ?? {};
    if (availableFrom && toDay(checkIn) < toDay(availableFrom)) {
        throw new ApiError(400, `This property is available from ${toDay(availableFrom)}`);
    }

    const isMonthly = property.pricing.priceType === "per_month";
    const unit = (count) => `${count} ${isMonthly ? "month" : "night"}${count === 1 ? "" : "s"}`;
    const days = Math.round((checkOut - checkIn) / MS_PER_DAY);

    // A month is either a calendar month or 30 days, whichever suits the tenant
    const tooShort = minimumStay && (isMonthly
        ? checkOut < addMonths(checkIn, minimumStay) && days < minimumStay * DAYS_PER_MONTH
        : days < minimumStay);
    if (tooShort) {
        throw new ApiError(400, `The minimum stay is ${unit(minimumStay)}`);
    }

    const tooLong = maximumStay && (isMonthly
        ? checkOut > addMonths(checkIn, maximumStay) && days > maximumStay * DAYS_PER_MONTH
        : days > maximumStay);
    if (tooLong) {
        throw new ApiError(400, `The maximum stay is ${unit(maximumStay)}`);
    }
};

const LOCK_MS = 10_000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs one availability change at a time for a property, so two confirmations
// arriving together cannot both see the dates as free. The lock lives in the
// database and expires by itself if the server stops half-way.
export const withPropertyLock = async (propertyId, work) => {
    const token = crypto.randomUUID();
    const deadline = Date.now() + LOCK_MS;

    while (true) {
        const { matchedCount } = await Property.updateOne(
            {
                _id: propertyId,
                $or: [{ "bookingLock.token": null }, { "bookingLock.expiresAt": { $lt: new Date() } }],
            },
            { $set: { bookingLock: { token, expiresAt: new Date(Date.now() + LOCK_MS) } } },
            { timestamps: false },
        );
        if (matchedCount === 1) break;
        if (Date.now() > deadline) {
            throw new ApiError(409, "This property is being updated. Please try again.");
        }
        await wait(50);
    }

    try {
        return await work();
    } finally {
        await Property.updateOne(
            { _id: propertyId, "bookingLock.token": token },
            { $unset: { bookingLock: 1 } },
            { timestamps: false },
        );
    }
};

import { Notification } from "../models/notification.model.js";
import { Property } from "../models/property.model.js";

const date = (value) =>
    new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

// What the other person is told: [type, title, body]
const MESSAGES = {
    requested: ({ actor, title, booking }) =>
        ["booking", "New booking request", `${actor} wants to book ${title} from ${date(booking.checkIn)} to ${date(booking.checkOut)}.`],
    confirmed: ({ title }) =>
        ["booking", "Booking accepted", `The owner accepted your request for ${title}. You can pay now.`],
    rejected: ({ title }) =>
        ["booking", "Booking rejected", `The owner could not accept your request for ${title}.`],
    cancelled: ({ actor, title }) =>
        ["booking", "Booking cancelled", `${actor} cancelled the booking for ${title}.`],
    payment_done: ({ actor, title }) =>
        ["payment", "Payment recorded", `${actor} marked the payment for ${title} as done.`],
    completed: ({ title }) =>
        ["booking", "Stay completed", `The stay at ${title} is complete.`],
};

// Asks the realtime app to show the notification now. The booking does not wait
// for this: if it fails, the notification is still there on the next page load.
const push = (notification) => {
    const { REALTIME_URL, REALTIME_SECRET } = process.env;
    if (!REALTIME_URL) return;

    fetch(`${REALTIME_URL}/internal/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${REALTIME_SECRET}` },
        body: JSON.stringify({ userId: notification.user, notification }),
        signal: AbortSignal.timeout(5000),
    })
        .then((res) => {
            if (!res.ok) console.error(`Live notification refused: ${res.status}`);
        })
        .catch((error) => console.error("Live notification not sent:", error.message));
};

// Tells the other person in a booking what `actor` just did
export const notifyBooking = async (booking, event, actor) => {
    try {
        const property = await Property.findById(booking.property).select("title");
        const [type, title, body] = MESSAGES[event]({
            actor: actor.fullName,
            title: property?.title ?? "a property",
            booking,
        });
        const user = booking.tenant.equals(actor._id) ? booking.owner : booking.tenant;
        push(await Notification.create({ user, type, title, body, booking: booking._id }));
    } catch (error) {
        // The booking itself has already been saved
        console.error("Notification not saved:", error);
    }
};

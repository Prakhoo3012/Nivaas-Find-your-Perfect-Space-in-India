import { fmt } from "./helpers";

const READ_KEY = "nivaas_notifications_read_at";

const timeAgo = (date) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date)) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
};

const MESSAGES = {
  pending: (b) => ["booking", "Booking request sent", `Your request for ${b.title} is waiting for the owner.`],
  confirmed: (b) => ["payment", "Booking confirmed, payment due", `${b.amount} is due for ${b.title}.`],
  payment_done: (b) => ["payment", "Payment recorded", `${b.amount} for ${b.title} is marked as paid.`],
  completed: (b) => ["booking", "Stay completed", `How was ${b.title}? Leave a review to help others.`],
  rejected: (b) => ["booking", "Booking rejected", `The owner could not accept your request for ${b.title}.`],
  cancelled: (b) => ["booking", "Booking cancelled", `Your booking for ${b.title} was cancelled.`],
};

/** One notification per booking, describing its current status. */
export function bookingNotifications(bookings, readAt) {
  return bookings
    .filter((b) => MESSAGES[b.status])
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .map((b) => {
      const [type, title, desc] = MESSAGES[b.status]({
        title: b.property?.title ?? "a property",
        amount: fmt(b.priceBreakdown?.totalAmount ?? 0),
      });
      return {
        _id: b._id,
        type,
        title,
        desc,
        time: timeAgo(b.updatedAt),
        unread: new Date(b.updatedAt) > readAt,
      };
    });
}

export const getReadAt = () => new Date(localStorage.getItem(READ_KEY) ?? 0);

export const markAllRead = () => {
  const now = new Date();
  localStorage.setItem(READ_KEY, now.toISOString());
  return now;
};

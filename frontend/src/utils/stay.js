import { fmtDate } from "./helpers";

// Monthly listings count their stay rules in months, the others in nights
export const stayUnit = (priceType) => (priceType === "per_month" ? "month" : "night");

export const stayLabel = (count, priceType) =>
  `${count} ${stayUnit(priceType)}${Number(count) === 1 ? "" : "s"}`;

// Same as addMonths in backend/src/utils/dates.js: 31 Jan + 1 month is the end of February
const addMonths = (date, months) => {
  const [y, m, d] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
};

const day = (value) => value.slice(0, 10);

/**
 * Why these dates cannot be booked, or null when they can.
 * Dates are YYYY-MM-DD. Keep in step with backend/src/utils/availability.js,
 * which makes the final decision.
 */
export function checkStay(listing, checkIn, checkOut) {
  const { availableFrom, minimumStay, maximumStay } = listing.availability ?? {};
  const { priceType } = listing.pricing;

  if (checkIn && availableFrom && checkIn < day(availableFrom)) {
    return `Available from ${fmtDate(availableFrom)}`;
  }
  if (!checkIn || !checkOut) return null;
  if (checkOut <= checkIn) return "Check-out must be after check-in";

  const isMonthly = stayUnit(priceType) === "month";
  const days = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
  const tooShort = minimumStay && (isMonthly
    ? checkOut < addMonths(checkIn, minimumStay) && days < minimumStay * 30
    : days < minimumStay);
  if (tooShort) return `Minimum stay is ${stayLabel(minimumStay, priceType)}`;

  const tooLong = maximumStay && (isMonthly
    ? checkOut > addMonths(checkIn, maximumStay) && days > maximumStay * 30
    : days > maximumStay);
  if (tooLong) return `Maximum stay is ${stayLabel(maximumStay, priceType)}`;

  const clash = (listing.bookedRanges ?? []).some(
    (range) => day(range.checkIn) < checkOut && day(range.checkOut) > checkIn,
  );
  return clash ? "These dates are already booked" : null;
}

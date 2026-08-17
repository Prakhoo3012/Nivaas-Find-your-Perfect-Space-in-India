import { useState, useMemo } from "react";

// ─── helpers ────────────────────────────────────────────────────────────────

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

function daysBetween(a, b) {
  if (!a || !b) return 0;
  const diff = new Date(b) - new Date(a);
  return diff > 0 ? Math.round(diff / 86400000) : 0;
}

/**
 * Core calculation — no UI state, pure function.
 * Automatically uses monthlyPrice when totalDays >= 30 (if set).
 */
function calcBooking({ basePrice, monthlyPrice, cleaningFee = 0, totalDays }) {
  if (!totalDays) return null;

  const useMonthly = monthlyPrice && totalDays >= 30;

  let subtotal, breakdown;

  if (useMonthly) {
    const wholeMonths = Math.floor(totalDays / 30);
    const remDays = totalDays % 30;
    const monthsPart = wholeMonths * monthlyPrice;
    const dayRate = monthlyPrice / 30;
    const remPart = remDays * dayRate;
    subtotal = monthsPart + remPart;

    breakdown = [
      wholeMonths > 0 && {
        label: `${fmt(monthlyPrice)} × ${wholeMonths} month${wholeMonths !== 1 ? "s" : ""}`,
        amount: monthsPart,
      },
      remDays > 0 && {
        label: `${fmt(Math.round(dayRate))} × ${remDays} day${remDays !== 1 ? "s" : ""} (pro-rated)`,
        amount: remPart,
      },
    ].filter(Boolean);
  } else {
    subtotal = basePrice * totalDays;
    breakdown = [
      {
        label: `${fmt(basePrice)} × ${totalDays} night${totalDays !== 1 ? "s" : ""}`,
        amount: subtotal,
      },
    ];
  }

  if (cleaningFee > 0) {
    breakdown.push({ label: "Cleaning fee", amount: cleaningFee });
  }

  return {
    breakdown,
    subtotal,
    total: subtotal + cleaningFee,
    usingMonthly: useMonthly,
  };
}

// ─── component ──────────────────────────────────────────────────────────────

export default function BookingCard({ listing, onBook }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  const {
    basePrice = 0,
    monthlyPrice,
    cleaningFee = 0,
  } = listing.pricing ?? {};
  const maxGuests = listing.roomInfo?.maxGuests ?? 10;
  const totalDays = daysBetween(checkIn, checkOut);

  const calc = useMemo(
    () => calcBooking({ basePrice, monthlyPrice, cleaningFee, totalDays }),
    [basePrice, monthlyPrice, cleaningFee, totalDays],
  );

  // Label shown in the price header — changes based on stay length
  const priceLabel = calc?.usingMonthly
    ? `${fmt(monthlyPrice)} / month`
    : `${fmt(basePrice)} / night`;

  async function handleBook() {
    if (!checkIn || !checkOut || !calc) return;
    setBooking(true);
    await onBook?.({ checkIn, checkOut, guests, total: calc.total });
    setBooking(false);
    setBooked(true);
  }

  // ── booked state ──────────────────────────────────────────────────────────
  if (booked) {
    return (
      <div className="booking-card">
        <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(94,114,82,0.1)",
              border: "2px solid rgba(94,114,82,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--sage)"
              strokeWidth="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <div
            style={{
              fontFamily: "Cormorant Garamond,serif",
              fontSize: "1.5rem",
              color: "var(--charcoal)",
              marginBottom: "0.5rem",
            }}
          >
            Request sent!
          </div>
          <p style={{ fontSize: "0.82rem", color: "var(--stone)" }}>
            The owner will respond{" "}
            {listing.owner?.responseTime
              ? `within ${listing.owner.responseTime}`
              : "shortly"}
            .
          </p>
          <p style={{ fontSize: "0.82rem", color: "var(--stone)" }}>
            Visit your dashboard
          </p>

          <button
            style={{
              marginTop: "1.25rem",
              padding: "0.6rem 1.25rem",
              borderRadius: 9,
              border: "1.5px solid var(--border)",
              background: "transparent",
              cursor: "pointer",
              fontFamily: "DM Sans,sans-serif",
              fontSize: "0.82rem",
            }}
            onClick={() => setBooked(false)}
          >
            Modify dates
          </button>
        </div>
      </div>
    );
  }

  // ── booking form ──────────────────────────────────────────────────────────
  return (
    <div className="booking-card">
      {/* price header — auto-switches label */}
      <div className="booking-price-row">
        <span className="booking-price">{priceLabel}</span>
        {calc?.usingMonthly && monthlyPrice && (
          <span className="booking-price-alt">
            ({fmt(basePrice)} / night for short stays)
          </span>
        )}
      </div>

      {/* dates */}
      <div className="booking-dates">
        <div className="date-row">
          <div className="date-field">
            <div className="date-field-label">Check in</div>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div className="date-field">
            <div className="date-field-label">Check out</div>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* guests */}
      <div className="guests-field">
        <div>
          <div className="guests-field-label">Guests</div>
          <div style={{ fontSize: "0.875rem", color: "var(--charcoal)" }}>
            {guests} guest{guests > 1 ? "s" : ""}
          </div>
        </div>
        <div className="guests-counter">
          <button
            className="counter-btn"
            disabled={guests <= 1}
            onClick={() => setGuests((g) => g - 1)}
          >
            −
          </button>
          <span className="counter-val">{guests}</span>
          <button
            className="counter-btn"
            disabled={guests >= maxGuests}
            onClick={() => setGuests((g) => g + 1)}
          >
            +
          </button>
        </div>
      </div>

      {/* price breakdown — only when dates are selected */}
      {calc ? (
        <div className="price-breakdown">
          {calc.breakdown.map((row, i) => (
            <div className="breakdown-row" key={i}>
              <span>{row.label}</span>
              <span>{fmt(row.amount)}</span>
            </div>
          ))}
          <div className="breakdown-row total">
            <span>Total</span>
            <span>{fmt(calc.total)}</span>
          </div>
        </div>
      ) : (
        <div className="breakdown-placeholder">
          Add dates to see the total price
        </div>
      )}

      {/* monthly badge — subtle nudge when stay is long */}
      {calc?.usingMonthly && (
        <div className="monthly-badge">
          Monthly rate applied — you save{" "}
          {fmt(basePrice * totalDays - calc.subtotal)} vs nightly
        </div>
      )}

      <button
        className="book-btn"
        onClick={handleBook}
        disabled={booking || !calc}
      >
        {booking ? (
          <>
            <div
              style={{
                width: 16,
                height: 16,
                border: "2px solid rgba(255,255,255,0.3)",
                borderTopColor: "#fff",
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
              }}
            />
            Processing…
          </>
        ) : (
          "Request to book"
        )}
      </button>
      <p className="book-note">You won't be charged yet</p>

      {listing.pricing?.securityDeposit > 0 && (
        <div
          style={{
            marginTop: "1rem",
            padding: "0.75rem",
            background: "var(--cream)",
            borderRadius: 10,
            fontSize: "0.75rem",
            color: "var(--stone)",
          }}
        >
          Security deposit of{" "}
          <strong style={{ color: "var(--charcoal)" }}>
            {fmt(listing.pricing.securityDeposit)}
          </strong>{" "}
          collected at check-in. Fully refundable.
        </div>
      )}
    </div>
  );
}

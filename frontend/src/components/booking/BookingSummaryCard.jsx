import { fmtDate } from "../../utils/helpers";
import { StatusBadge, Card } from "./primitives";

export default function BookingSummaryCard({
  booking,
  duration,
  paymentDone,
  onPay,
}) {
  const daysToGo = Math.max(
    0,
    Math.round((new Date(booking.checkIn) - new Date()) / 86400000),
  );

  return (
    <Card delay={0}>
      {booking.status === "confirmed" && !paymentDone && (
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            background: "rgba(200,169,110,0.07)",
            border: "1px solid rgba(200,169,110,0.28)",
            borderRadius: 12,
            padding: "0.9rem 1.1rem",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.84rem",
                fontWeight: 500,
                color: "var(--d-text)",
                marginBottom: 2,
              }}
            >
              Payment pending
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--d-text3)" }}>
              Booking confirmed. Complete payment to secure your stay.
            </div>
          </div>
          <button
            onClick={onPay}
            style={{
              padding: "0.55rem 1.25rem",
              borderRadius: 9,
              background: "var(--gold)",
              border: "none",
              color: "#1a1500",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Pay Now
          </button>
        </div>
      )}
      <div style={{ padding: "1.5rem 1.5rem 1.35rem" }}>
        {/* Property badge + title */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
            marginBottom: "1.35rem",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                fontSize: "0.6rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--terracotta)",
                background: "rgba(192,90,40,0.08)",
                border: "1px solid rgba(192,90,40,0.18)",
                borderRadius: 20,
                padding: "2px 10px",
                display: "inline-block",
                marginBottom: 8,
              }}
            >
              {booking.property?.propertyType}
            </span>

            <h1
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "1.65rem",
                fontWeight: 400,
                color: "var(--d-text)",
                lineHeight: 1.15,
                margin: "0 0 6px",
                letterSpacing: "-0.01em",
              }}
            >
              {booking.property?.title}
            </h1>

            <div
              style={{
                fontSize: "0.76rem",
                color: "var(--d-text3)",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {[
                booking.property?.location?.area,
                booking.property?.location?.city,
                booking.property?.location?.state,
              ]
                .filter(Boolean)
                .join(", ")}
            </div>
          </div>
          <StatusBadge status={booking.status} large />
        </div>

        {/* Date strip */}
        <div
          className="booking-dates-row"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 60px 1fr 1px 120px",
            alignItems: "center",
            gap: "0.5rem",
            background: "var(--d-bg3)",
            borderRadius: 12,
            padding: "1rem 1.25rem",
            border: "1px solid var(--d-border)",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.6rem",
                color: "var(--d-text3)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 5,
              }}
            >
              Check-in
            </div>
            <div
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "1.2rem",
                color: "var(--d-text)",
              }}
            >
              {fmtDate(booking.checkIn)}
            </div>
            <div
              style={{
                fontSize: "0.68rem",
                color: "var(--d-text3)",
                marginTop: 2,
              }}
            >
              {new Date(booking.checkIn).toLocaleDateString("en-IN", {
                weekday: "short",
              })}
            </div>
          </div>

          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "0.62rem",
                color: "var(--d-text3)",
                marginBottom: 4,
              }}
            >
              {duration}
            </div>
            <div
              style={{
                height: 1,
                background: "var(--d-border)",
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%,-50%)",
                  fontSize: "0.55rem",
                  color: "var(--d-text3)",
                  background: "var(--d-bg3)",
                  padding: "0 4px",
                }}
              >
                →
              </span>
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: "0.6rem",
                color: "var(--d-text3)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 5,
              }}
            >
              Check-out
            </div>
            <div
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "1.2rem",
                color: "var(--d-text)",
              }}
            >
              {fmtDate(booking.checkOut)}
            </div>
            <div
              style={{
                fontSize: "0.68rem",
                color: "var(--d-text3)",
                marginTop: 2,
              }}
            >
              {new Date(booking.checkOut).toLocaleDateString("en-IN", {
                weekday: "short",
              })}
            </div>
          </div>

          <div style={{ height: 36, background: "var(--d-border)" }} />

          <div style={{ textAlign: "right", paddingLeft: "0.75rem" }}>
            <div
              style={{
                fontSize: "0.6rem",
                color: "var(--d-text3)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 5,
              }}
            >
              Guests
            </div>
            <div
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "1.2rem",
                color: "var(--d-text)",
              }}
            >
              {booking.guests?.adults ?? 1} adult
              {(booking.guests?.adults ?? 1) > 1 ? "s" : ""}
            </div>
            {booking.guests?.children > 0 && (
              <div
                style={{
                  fontSize: "0.68rem",
                  color: "var(--d-text3)",
                  marginTop: 2,
                }}
              >
                +{booking.guests.children} child
                {booking.guests.children > 1 ? "ren" : ""}
              </div>
            )}
          </div>
        </div>

        {/* Countdown chip */}
        {booking.status === "confirmed" && daysToGo > 0 && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(192,90,40,0.07)",
              border: "1px solid rgba(192,90,40,0.18)",
              borderRadius: 10,
              padding: "0.6rem 1rem",
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--terracotta)"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span
              style={{
                fontSize: "0.76rem",
                color: "var(--terracotta)",
                fontWeight: 500,
              }}
            >
              {daysToGo} day{daysToGo > 1 ? "s" : ""} until check-in
            </span>
          </div>
        )}

        {/* Completed banner */}
        {booking.status === "completed" && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(78,124,95,0.07)",
              border: "1px solid rgba(78,124,95,0.2)",
              borderRadius: 10,
              padding: "0.6rem 1rem",
            }}
          >
            <span
              style={{
                fontSize: "0.78rem",
                color: "#6abf85",
                fontWeight: 500,
              }}
            >
              ✓ Stay completed — we hope you had a wonderful experience!
            </span>
          </div>
        )}

        {/* Cancelled banner */}
        {booking.status === "cancelled" && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(139,64,64,0.07)",
              border: "1px solid rgba(139,64,64,0.2)",
              borderRadius: 10,
              padding: "0.6rem 1rem",
            }}
          >
            <span
              style={{
                fontSize: "0.76rem",
                color: "#e07070",
                fontWeight: 500,
              }}
            >
              This booking has been cancelled.
            </span>
          </div>
        )}

        {/* Rejected banner */}
        {booking.status === "rejected" && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(139,64,64,0.07)",
              border: "1px solid rgba(139,64,64,0.2)",
              borderRadius: 10,
              padding: "0.6rem 1rem",
            }}
          >
            <span
              style={{
                fontSize: "0.76rem",
                color: "#e07070",
                fontWeight: 500,
              }}
            >
              This booking request was rejected by the owner.
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}

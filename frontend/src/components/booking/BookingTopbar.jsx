import { useNavigate } from "react-router-dom";
import { StatusBadge } from "./primitives";

export default function BookingTopbar({
  booking,
  canOwnerAct,
  actionLoading,
  onAccept,
  onReject,
}) {
  const navigate = useNavigate();

  return (
    <div
      className="booking-topbar"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        height: 58,
        borderBottom: "1px solid var(--d-border)",
        background: "rgba(14,15,13,0.95)",
        backdropFilter: "blur(18px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 2rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button
          onClick={() => navigate("/smart-dashboard")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "1px solid var(--d-border)",
            borderRadius: 8,
            padding: "0.32rem 0.8rem",
            color: "var(--d-text2)",
            cursor: "pointer",
            fontSize: "0.76rem",
            fontFamily: "DM Sans, sans-serif",
            transition: "all 0.15s",
          }}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Dashboard
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{ width: 1, height: 16, background: "var(--d-border)" }}
          />
          <span
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.05rem",
              color: "var(--d-text)",
              letterSpacing: "0.01em",
            }}
          >
            Booking Details
          </span>
          {booking && (
            <span
              style={{
                fontSize: "0.7rem",
                color: "var(--d-text3)",
                fontFamily: "monospace",
                background: "var(--d-bg3)",
                border: "1px solid var(--d-border)",
                borderRadius: 5,
                padding: "1px 7px",
              }}
            >
              #{booking._id?.slice(-8).toUpperCase()}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* ── Inline owner action buttons in topbar for quick access ── */}
        {canOwnerAct && (
          <>
            <button
              onClick={onReject}
              disabled={actionLoading !== null}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "0.3rem 0.9rem",
                borderRadius: 8,
                background: "rgba(139,64,64,0.1)",
                border: "1px solid rgba(139,64,64,0.28)",
                color: "#e07070",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.76rem",
                fontWeight: 500,
                cursor: actionLoading !== null ? "not-allowed" : "pointer",
                opacity: actionLoading !== null ? 0.6 : 1,
                transition: "all 0.15s",
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Reject
            </button>
            <button
              onClick={onAccept}
              disabled={actionLoading !== null}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "0.3rem 0.9rem",
                borderRadius: 8,
                background:
                  actionLoading === "confirmed"
                    ? "var(--d-bg4)"
                    : "rgba(78,124,95,0.88)",
                border: "none",
                color:
                  actionLoading === "confirmed" ? "var(--d-text3)" : "#fff",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.76rem",
                fontWeight: 500,
                cursor: actionLoading !== null ? "not-allowed" : "pointer",
                transition: "all 0.15s",
              }}
            >
              {actionLoading === "confirmed" ? (
                "Accepting…"
              ) : (
                <>
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Accept
                </>
              )}
            </button>
          </>
        )}
        {booking && <StatusBadge status={booking.status} />}
      </div>
    </div>
  );
}

// Shown to the owner while a request waits for an answer
export default function OwnerActionBanner({
  booking,
  actionLoading,
  onAccept,
  onReject,
}) {
  return (
    <div
      style={{
        background: "rgba(139,107,46,0.07)",
        border: "1px solid rgba(139,107,46,0.22)",
        borderRadius: 14,
        padding: "1rem 1.25rem",
        marginBottom: "1.25rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        animation: "fadeUp 0.35s ease both",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: "rgba(196,145,42,0.12)",
            border: "1px solid rgba(196,145,42,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            flexShrink: 0,
          }}
        >
          ◎
        </div>
        <div>
          <div
            style={{
              fontSize: "0.84rem",
              fontWeight: 500,
              color: "var(--d-text)",
              marginBottom: 2,
            }}
          >
            Awaiting your response
          </div>
          <div style={{ fontSize: "0.72rem", color: "var(--d-text3)" }}>
            {booking.tenant?.fullName} has requested to book this property.
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        <button
          onClick={onReject}
          disabled={actionLoading !== null}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0.55rem 1.1rem",
            borderRadius: 9,
            background: "rgba(139,64,64,0.08)",
            border: "1px solid rgba(139,64,64,0.22)",
            color: "#e07070",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "0.8rem",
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
            padding: "0.55rem 1.25rem",
            borderRadius: 9,
            background:
              actionLoading === "confirmed"
                ? "var(--d-bg4)"
                : "rgba(78,124,95,0.88)",
            border: "none",
            color: actionLoading === "confirmed" ? "var(--d-text3)" : "#fff",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "0.8rem",
            fontWeight: 500,
            cursor: actionLoading !== null ? "not-allowed" : "pointer",
            transition: "all 0.15s",
            boxShadow:
              actionLoading !== "confirmed"
                ? "0 2px 12px rgba(78,124,95,0.25)"
                : "none",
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
              Accept booking
            </>
          )}
        </button>
      </div>
    </div>
  );
}

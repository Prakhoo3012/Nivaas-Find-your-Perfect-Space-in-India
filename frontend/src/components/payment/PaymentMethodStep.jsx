const METHODS = [
  {
    id: "upi",
    label: "UPI",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    id: "card",
    label: "Card",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
  },
  {
    id: "netbanking",
    label: "Net Banking",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    ),
  },
  {
    id: "wallet",
    label: "Wallet",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M21 12V7H5a2 2 0 010-4h14v4" />
        <path d="M3 5v14a2 2 0 002 2h16v-5" />
        <path d="M18 12a2 2 0 000 4h4v-4z" />
      </svg>
    ),
  },
];

export default function PaymentMethodStep({
  method,
  setMethod,
  onBack,
  children,
}) {
  return (
    <div style={{ animation: "fadeUp 0.35s ease both" }}>
      <div className="d-section">
        <div
          style={{
            padding: "1.25rem 1.5rem",
            borderBottom: "1px solid var(--d-border)",
            background: "var(--d-bg3)",
          }}
        >
          <div
            style={{
              fontSize: "0.65rem",
              color: "var(--d-text3)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              marginBottom: 4,
            }}
          >
            Step 2
          </div>
          <div
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.3rem",
              color: "var(--d-text)",
            }}
          >
            Choose Payment Method
          </div>
        </div>

        {/* Method tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid var(--d-border)",
            overflow: "hidden",
          }}
        >
          {METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                padding: "0.9rem 0.5rem",
                background:
                  method === m.id ? "rgba(200,169,110,0.06)" : "transparent",
                border: "none",
                borderBottom:
                  method === m.id
                    ? "2px solid var(--gold)"
                    : "2px solid transparent",
                color: method === m.id ? "var(--gold)" : "var(--d-text3)",
                cursor: "pointer",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.72rem",
                fontWeight: method === m.id ? 500 : 400,
                transition: "all 0.15s",
              }}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ padding: "1.5rem" }}>{children}</div>
      </div>

      <button
        onClick={onBack}
        style={{
          marginTop: "0.5rem",
          background: "none",
          border: "none",
          color: "var(--d-text3)",
          fontSize: "0.78rem",
          cursor: "pointer",
          fontFamily: "DM Sans, sans-serif",
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: 0,
        }}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to review
      </button>
    </div>
  );
}

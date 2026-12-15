import { fmt } from "../../utils/helpers";

export default function OrderSummary({ invoice }) {
  const total = invoice.amount;

  return (
    <div
      style={{
        background: "var(--d-bg2)",
        border: "1px solid var(--d-border)",
        borderRadius: 14,
        overflow: "hidden",
        position: "sticky",
        top: 24,
      }}
    >
      {/* Header */}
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
          Payment Summary
        </div>
        <div
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1.4rem",
            color: "var(--d-text)",
            fontWeight: 400,
          }}
        >
          {invoice.id}
        </div>
      </div>

      {/* Property info */}
      <div
        style={{
          padding: "1.25rem 1.5rem",
          borderBottom: "1px solid var(--d-border)",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "rgba(200,169,110,0.1)",
              border: "1px solid rgba(200,169,110,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="1.8"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: 500,
                color: "var(--d-text)",
                marginBottom: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {invoice.property}
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--d-text3)" }}>
              Tenant: {invoice.tenant}
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--d-text3)" }}>
              Period: {invoice.period}
            </div>
          </div>
        </div>
      </div>

      {/* Line items */}
      <div style={{ padding: "1.25rem 1.5rem" }}>
        {[{ label: `Rent — ${invoice.period}`, val: fmt(invoice.amount) }].map(
          (row) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.75rem",
                fontSize: "0.82rem",
                color: "var(--d-text2)",
              }}
            >
              <span>{row.label}</span>
              <span
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontSize: "0.95rem",
                }}
              >
                {row.val}
              </span>
            </div>
          ),
        )}

        <div
          style={{
            borderTop: "1px solid var(--d-border)",
            paddingTop: "0.875rem",
            marginTop: "0.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "0.8rem",
              fontWeight: 500,
              color: "var(--d-text)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Total Due
          </span>
          <span
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.7rem",
              color: "var(--gold)",
              fontWeight: 400,
            }}
          >
            {fmt(total)}
          </span>
        </div>

        <div
          style={{
            marginTop: "0.75rem",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.68rem",
            color: "var(--d-text3)",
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
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          Demo payment: no money is taken
        </div>
      </div>

      {invoice.dueDate && (
        <div
          style={{
            padding: "0.75rem 1.5rem",
            borderTop: "1px solid var(--d-border)",
            background: "rgba(139,64,64,0.05)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C06060"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span style={{ fontSize: "0.72rem", color: "#C06060" }}>
            Due by {invoice.dueDate}
          </span>
        </div>
      )}
    </div>
  );
}

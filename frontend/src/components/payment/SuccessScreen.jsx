import { useState } from "react";
import { fmt } from "../../utils/helpers";

export default function SuccessScreen({ invoice, navigate }) {
  const total = invoice.amount;
  const [txnId] = useState(() => `TXN${Date.now().toString().slice(-10)}`);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        textAlign: "center",
        animation: "fadeUp 0.5s ease both",
      }}
    >
      {/* Success icon */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "rgba(78,124,95,0.15)",
          border: "2px solid var(--d-green)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "1.5rem",
          animation: "fadeUp 0.4s ease both",
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--d-green)"
          strokeWidth="2"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div
        style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "2rem",
          color: "var(--d-text)",
          fontWeight: 400,
          marginBottom: "0.5rem",
        }}
      >
        Payment Successful
      </div>
      <div
        style={{
          fontSize: "0.85rem",
          color: "var(--d-text3)",
          marginBottom: "2rem",
        }}
      >
        Your rent payment has been processed.
      </div>

      {/* Receipt box */}
      <div
        style={{
          background: "var(--d-bg2)",
          border: "1px solid var(--d-border)",
          borderRadius: 14,
          padding: "1.75rem 2rem",
          width: "100%",
          maxWidth: 420,
          marginBottom: "1.5rem",
          textAlign: "left",
        }}
      >
        {[
          { label: "Transaction ID", val: txnId, mono: true },
          { label: "Invoice", val: invoice.id },
          { label: "Property", val: invoice.property },
          { label: "Period", val: invoice.period },
          { label: "Amount paid", val: fmt(total), accent: true },
        ].map((row) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "0.75rem",
              marginBottom: "0.75rem",
              borderBottom: "1px solid var(--d-border)",
              gap: 12,
            }}
          >
            <span
              style={{
                fontSize: "0.72rem",
                color: "var(--d-text3)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              {row.label}
            </span>
            <span
              style={{
                fontSize: row.accent ? "1.1rem" : "0.82rem",
                fontFamily: row.accent
                  ? "Cormorant Garamond, serif"
                  : row.mono
                    ? "monospace"
                    : "DM Sans, sans-serif",
                color: row.accent ? "var(--gold)" : "var(--d-text)",
                textAlign: "right",
                wordBreak: "break-all",
              }}
            >
              {row.val}
            </span>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.72rem",
            color: "var(--d-green)",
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
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Verified & confirmed
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <button
          className="billing-btn-secondary"
          onClick={() => window.print()}
          style={{ display: "flex", alignItems: "center", gap: 7 }}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print receipt
        </button>
        <button
          className="btn-primary-dash"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default function ReviewStep({ invoice, onNext }) {
  return (
    <div style={{ animation: "fadeUp 0.35s ease both" }}>
      <div className="d-section" style={{ marginBottom: "1.5rem" }}>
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
            Step 1
          </div>
          <div
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.3rem",
              color: "var(--d-text)",
            }}
          >
            Review Invoice Details
          </div>
        </div>
        <div style={{ padding: "1.5rem" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.25rem",
            }}
          >
            {[
              { label: "Invoice ID", val: invoice.id },
              { label: "Status", val: invoice.status },
              { label: "Tenant", val: invoice.tenant },
              { label: "Period", val: invoice.period },
              { label: "Property", val: invoice.property, full: true },
              { label: "Due Date", val: invoice.dueDate || "—" },
            ].map((f) => (
              <div
                key={f.label}
                style={{ gridColumn: f.full ? "1 / -1" : undefined }}
              >
                <div
                  style={{
                    fontSize: "0.65rem",
                    color: "var(--d-text3)",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    marginBottom: 4,
                  }}
                >
                  {f.label}
                </div>
                <div
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--d-text)",
                    fontWeight: 400,
                  }}
                >
                  {f.label === "Status" ? (
                    <span className={`status-pill status-${f.val}`}>
                      {f.val}
                    </span>
                  ) : (
                    f.val
                  )}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: "1.5rem",
              padding: "1rem",
              borderRadius: 10,
              background: "rgba(200,169,110,0.05)",
              border: "1px solid rgba(200,169,110,0.15)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span style={{ fontSize: "0.78rem", color: "var(--d-text2)" }}>
              Please verify the invoice details before proceeding to payment.
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          className="btn-primary-dash"
          onClick={onNext}
          style={{ padding: "0.65rem 1.5rem", fontSize: "0.875rem" }}
        >
          Proceed to Payment
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function CardSection({ card, setCard, onPay, loading }) {
  const set = (k, v) => setCard((c) => ({ ...c, [k]: v }));

  const formatCard = (v) =>
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  };

  const valid =
    card.number.replace(/\s/g, "").length === 16 &&
    card.name.trim().length > 2 &&
    /^\d{2}\/\d{2}$/.test(card.expiry) &&
    card.cvv.length === 3;

  // Detect card type
  const raw = card.number.replace(/\s/g, "");
  const cardType = raw.startsWith("4")
    ? "Visa"
    : raw.startsWith("5")
      ? "Mastercard"
      : raw.startsWith("6")
        ? "RuPay"
        : null;

  return (
    <div>
      {/* Fake card preview */}
      <div
        style={{
          height: 140,
          borderRadius: 14,
          background: "linear-gradient(135deg, var(--d-bg4) 0%, #1a1800 100%)",
          border: "1px solid rgba(200,169,110,0.2)",
          padding: "1.25rem 1.5rem",
          marginBottom: "1.5rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -30,
            right: -30,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "rgba(200,169,110,0.05)",
            border: "1px solid rgba(200,169,110,0.08)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 20,
            width: 60,
            height: 60,
            borderRadius: "50%",
            background: "rgba(200,169,110,0.04)",
            border: "1px solid rgba(200,169,110,0.06)",
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "auto",
          }}
        >
          <div
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1rem",
              color: "var(--gold)",
              letterSpacing: "0.05em",
            }}
          >
            Nivaas
          </div>
          {cardType && (
            <div
              style={{
                fontSize: "0.75rem",
                color: "var(--d-text2)",
                fontWeight: 500,
              }}
            >
              {cardType}
            </div>
          )}
        </div>
        <div
          style={{
            fontFamily: "monospace",
            fontSize: "1.1rem",
            color: "var(--d-text)",
            letterSpacing: "0.2em",
            marginTop: "1.5rem",
            marginBottom: "0.5rem",
          }}
        >
          {card.number || "•••• •••• •••• ••••"}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div
            style={{
              fontSize: "0.68rem",
              color: "var(--d-text3)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {card.name || "Card Holder"}
          </div>
          <div style={{ fontSize: "0.68rem", color: "var(--d-text3)" }}>
            {card.expiry || "MM/YY"}
          </div>
        </div>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
      >
        <div style={{ gridColumn: "1 / -1" }}>
          <label className="billing-label">Card number</label>
          <input
            className="billing-input"
            placeholder="1234 5678 9012 3456"
            value={card.number}
            onChange={(e) => set("number", formatCard(e.target.value))}
            maxLength={19}
            style={{ fontFamily: "monospace", letterSpacing: "0.05em" }}
          />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label className="billing-label">Cardholder name</label>
          <input
            className="billing-input"
            placeholder="As on card"
            value={card.name}
            onChange={(e) => set("name", e.target.value.toUpperCase())}
          />
        </div>
        <div>
          <label className="billing-label">Expiry</label>
          <input
            className="billing-input"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => set("expiry", formatExpiry(e.target.value))}
            maxLength={5}
          />
        </div>
        <div>
          <label className="billing-label">CVV</label>
          <input
            className="billing-input"
            placeholder="•••"
            type="password"
            value={card.cvv}
            onChange={(e) =>
              set("cvv", e.target.value.replace(/\D/g, "").slice(0, 3))
            }
            maxLength={3}
          />
        </div>
      </div>

      <button
        className="btn-primary-dash"
        disabled={!valid || loading}
        style={{
          width: "100%",
          justifyContent: "center",
          marginTop: "1.5rem",
          padding: "0.75rem",
          opacity: valid && !loading ? 1 : 0.4,
          cursor: valid && !loading ? "pointer" : "not-allowed",
          fontSize: "0.875rem",
        }}
        onClick={onPay}
      >
        {loading ? (
          <>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ animation: "spin 0.8s linear infinite" }}
            >
              <path d="M21 12a9 9 0 11-6.219-8.56" />
            </svg>
            Processing…
          </>
        ) : (
          <>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            Pay securely
          </>
        )}
      </button>
    </div>
  );
}

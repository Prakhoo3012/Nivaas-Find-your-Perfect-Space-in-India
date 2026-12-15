export default function UpiSection({ upiId, setUpiId, onPay, loading }) {
  const valid = /^[\w.-]+@[\w]+$/.test(upiId);
  return (
    <div>
      <p
        style={{
          fontSize: "0.82rem",
          color: "var(--d-text2)",
          marginBottom: "1.25rem",
          lineHeight: 1.6,
        }}
      >
        Enter your UPI ID to pay instantly. Supported: PhonePe, Google Pay,
        Paytm, BHIM & more.
      </p>
      <label
        style={{
          fontSize: "0.68rem",
          color: "var(--d-text3)",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          display: "block",
          marginBottom: 6,
        }}
      >
        UPI ID
      </label>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="billing-input"
          style={{ flex: 1 }}
          placeholder="yourname@okicici"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
        />
        <button
          className="btn-primary-dash"
          disabled={!valid || loading}
          style={{
            opacity: valid && !loading ? 1 : 0.4,
            cursor: valid && !loading ? "pointer" : "not-allowed",
            padding: "0 1.25rem",
            flexShrink: 0,
          }}
          onClick={onPay}
        >
          {loading ? "Verifying…" : "Pay now"}
        </button>
      </div>
      {upiId && !valid && (
        <div style={{ fontSize: "0.72rem", color: "#C06060", marginTop: 6 }}>
          Enter a valid UPI ID (e.g. name@okicici)
        </div>
      )}

      {/* UPI apps row */}
      <div
        style={{
          display: "flex",
          gap: "0.6rem",
          marginTop: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        {[
          { name: "PhonePe", icon: "📱", color: "#6739B7" },
          { name: "GPay", icon: "🎨", color: "#1A73E8" },
          { name: "Paytm", icon: "💙", color: "#00BAF2" },
          { name: "BHIM", icon: "🇮🇳", color: "#00875A" },
        ].map((app) => (
          <div
            key={app.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "0.45rem 0.9rem",
              borderRadius: 8,
              border: "1px solid var(--d-border)",
              background: "var(--d-bg3)",
              cursor: "pointer",
              transition: "all 0.15s",
              fontSize: "0.75rem",
              color: "var(--d-text2)",
            }}
            onClick={() => setUpiId(`yourname@ok${app.name.toLowerCase()}`)}
          >
            <span>{app.icon}</span>
            {app.name}
          </div>
        ))}
      </div>
    </div>
  );
}

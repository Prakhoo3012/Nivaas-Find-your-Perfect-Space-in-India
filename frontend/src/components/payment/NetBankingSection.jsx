export default function NetBankingSection({ bank, setBank, onPay, loading }) {
  const banks = [
    { id: "sbi", name: "State Bank of India", abbr: "SBI" },
    { id: "hdfc", name: "HDFC Bank", abbr: "HDFC" },
    { id: "icici", name: "ICICI Bank", abbr: "ICICI" },
    { id: "axis", name: "Axis Bank", abbr: "AXIS" },
    { id: "kotak", name: "Kotak Mahindra", abbr: "KMB" },
    { id: "pnb", name: "Punjab National Bank", abbr: "PNB" },
  ];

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
        Select your bank to continue. This is a demo, so no bank is contacted.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "0.6rem",
          marginBottom: "1.5rem",
        }}
      >
        {banks.map((b) => (
          <button
            key={b.id}
            onClick={() => setBank(b.id)}
            style={{
              padding: "0.9rem 0.75rem",
              borderRadius: 10,
              border:
                bank === b.id
                  ? "1.5px solid var(--gold)"
                  : "1px solid var(--d-border)",
              background:
                bank === b.id ? "rgba(200,169,110,0.08)" : "var(--d-bg3)",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background:
                  bank === b.id ? "rgba(200,169,110,0.15)" : "var(--d-bg4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 700,
                color: bank === b.id ? "var(--gold)" : "var(--d-text2)",
                fontFamily: "DM Sans, sans-serif",
                letterSpacing: "0.04em",
              }}
            >
              {b.abbr}
            </div>
            <span
              style={{
                fontSize: "0.68rem",
                color: bank === b.id ? "var(--gold)" : "var(--d-text3)",
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              {b.name}
            </span>
          </button>
        ))}
      </div>
      <button
        className="btn-primary-dash"
        disabled={!bank || loading}
        style={{
          width: "100%",
          justifyContent: "center",
          padding: "0.75rem",
          opacity: bank && !loading ? 1 : 0.4,
          cursor: bank && !loading ? "pointer" : "not-allowed",
          fontSize: "0.875rem",
        }}
        onClick={onPay}
      >
        {loading ? "Redirecting…" : "Continue to bank"}
      </button>
    </div>
  );
}

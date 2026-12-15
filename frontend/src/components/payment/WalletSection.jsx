export default function WalletSection({ wallet, setWallet, onPay, loading }) {
  const wallets = [
    { id: "paytm", name: "Paytm", balance: "₹2,340", icon: "💙" },
    { id: "phonepe", name: "PhonePe", balance: "₹8,120", icon: "💜" },
    { id: "amazon", name: "Amazon Pay", balance: "₹450", icon: "🟡" },
    { id: "mobikwik", name: "MobiKwik", balance: "₹780", icon: "🔵" },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
          marginBottom: "1.5rem",
        }}
      >
        {wallets.map((w) => (
          <button
            key={w.id}
            onClick={() => setWallet(w.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "0.9rem 1rem",
              borderRadius: 10,
              border:
                wallet === w.id
                  ? "1.5px solid var(--gold)"
                  : "1px solid var(--d-border)",
              background:
                wallet === w.id ? "rgba(200,169,110,0.06)" : "var(--d-bg3)",
              cursor: "pointer",
              transition: "all 0.15s",
              textAlign: "left",
            }}
          >
            <span style={{ fontSize: "1.3rem" }}>{w.icon}</span>
            <span
              style={{
                flex: 1,
                fontSize: "0.85rem",
                fontWeight: 500,
                color: "var(--d-text)",
              }}
            >
              {w.name}
            </span>
            <span style={{ fontSize: "0.78rem", color: "var(--d-text3)" }}>
              Bal: {w.balance}
            </span>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                border:
                  wallet === w.id
                    ? "4px solid var(--gold)"
                    : "1.5px solid var(--d-border)",
                transition: "all 0.15s",
                background: "transparent",
                flexShrink: 0,
              }}
            />
          </button>
        ))}
      </div>
      <button
        className="btn-primary-dash"
        disabled={!wallet || loading}
        style={{
          width: "100%",
          justifyContent: "center",
          padding: "0.75rem",
          opacity: wallet && !loading ? 1 : 0.4,
          cursor: wallet && !loading ? "pointer" : "not-allowed",
          fontSize: "0.875rem",
        }}
        onClick={onPay}
      >
        {loading ? "Processing…" : "Pay from wallet"}
      </button>
    </div>
  );
}

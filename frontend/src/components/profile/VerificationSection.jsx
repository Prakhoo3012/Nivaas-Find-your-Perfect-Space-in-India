import { comingSoon } from "../../utils/comingSoon";

export default function VerificationSection({ isVerified }) {
  const status = isVerified ? "verified" : "unverified";
  const docs = [
    { label: "Email address", status, icon: "✉️" },
    { label: "Phone number", status, icon: "📱" },
    { label: "Aadhaar card", status, icon: "🪪" },
    { label: "PAN card", status, icon: "📄" },
  ];
  const colors = {
    verified: "var(--d-green)",
    unverified: "var(--d-text3)",
  };

  return (
    <div className="up-section">
      <div className="up-section-head">
        <span className="up-section-title">Identity verification</span>
      </div>
      <div className="up-section-body">
        <p
          style={{
            fontSize: "0.82rem",
            color: "var(--d-text2)",
            marginBottom: "1.25rem",
            lineHeight: 1.6,
          }}
        >
          {isVerified
            ? "Your identity is verified."
            : "Verification is not open yet. It will help owners and tenants trust each other."}
        </p>
        {docs.map((doc) => (
          <div key={doc.label} className="up-pref-item">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: "1.1rem" }}>{doc.icon}</span>
              <div>
                <div style={{ fontSize: "0.85rem", color: "var(--d-text)" }}>
                  {doc.label}
                </div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    color: colors[doc.status],
                    textTransform: "capitalize",
                    marginTop: 2,
                  }}
                >
                  {doc.status === "verified" && "✓ "}
                  {doc.status}
                </div>
              </div>
            </div>
            {doc.status !== "verified" && (
              <button
                className="td-btn-sm primary"
                onClick={() => comingSoon(`${doc.label} verification`)}
              >
                Verify now
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

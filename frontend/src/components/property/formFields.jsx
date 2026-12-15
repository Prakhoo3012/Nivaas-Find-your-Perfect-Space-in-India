export function Field({ label, error, children, full, hint }) {
  return (
    <div className={`reg-field${full ? " reg-field-full" : ""}`}>
      <label className="reg-label">{label}</label>
      {hint && <div className="reg-hint">{hint}</div>}
      {children}
      {error && <div className="reg-error">⚠ {error}</div>}
    </div>
  );
}

// Pick one of several cards
export function RadioCardGrid({ options, value, onChange, cols = 3 }) {
  return (
    <div
      className="reg-type-grid"
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
    >
      {options.map((o) => (
        <div
          key={o.v}
          className={`reg-type-card${value === o.v ? " selected" : ""}`}
          onClick={() => onChange(o.v)}
        >
          <div className="reg-type-icon">{o.icon}</div>
          <div className="reg-type-label">{o.label}</div>
          {o.desc && <div className="reg-type-desc">{o.desc}</div>}
        </div>
      ))}
    </div>
  );
}

// Allowed / not allowed switch for a house rule
export function RuleToggle({ label, icon, value, onChange }) {
  return (
    <button
      type="button"
      className={`reg-rule-btn${value ? " allowed" : " denied"}`}
      onClick={() => onChange(!value)}
    >
      <span style={{ fontSize: "1.2rem" }}>{icon}</span>
      <span className="reg-rule-label">{label}</span>
      <span className={`reg-rule-badge${value ? " yes" : " no"}`}>
        {value ? "Allowed" : "Not allowed"}
      </span>
    </button>
  );
}

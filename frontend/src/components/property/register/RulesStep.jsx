import {
  FURNISHING_OPTIONS,
  GENDER_OPTIONS,
} from "../../../constants/propertyOptions";
import { RadioCardGrid, RuleToggle } from "../formFields";

export default function RulesStep({
  form,
  set,
  setRule,
  addRule,
  setAddRule,
  addAdditionalRule,
  removeAdditionalRule,
}) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Furnishing & house rules</h2>
      <p className="reg-card-sub">Help tenants know what to expect</p>

      {/* Furnishing status */}
      <div style={{ marginBottom: "2rem" }}>
        <div className="reg-section-label">Furnishing status</div>
        <RadioCardGrid
          options={FURNISHING_OPTIONS}
          value={form.furnishingStatus}
          onChange={(v) => set("furnishingStatus", v)}
          cols={3}
        />
      </div>

      {/* Gender preference */}
      <div style={{ marginBottom: "2rem" }}>
        <div className="reg-section-label">Preferred tenants</div>
        <RadioCardGrid
          options={GENDER_OPTIONS}
          value={form.gender}
          onChange={(v) => set("gender", v)}
          cols={3}
        />
      </div>

      {/* House rules */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div className="reg-section-label">House rules</div>
        <div className="reg-rules-grid">
          <RuleToggle
            label="Pets"
            icon="🐾"
            value={form.rules.petsAllowed}
            onChange={(v) => setRule("petsAllowed", v)}
          />
          <RuleToggle
            label="Smoking"
            icon="🚬"
            value={form.rules.smokingAllowed}
            onChange={(v) => setRule("smokingAllowed", v)}
          />
          <RuleToggle
            label="Alcohol"
            icon="🍷"
            value={form.rules.alcoholAllowed}
            onChange={(v) => setRule("alcoholAllowed", v)}
          />
          <RuleToggle
            label="Guests"
            icon="👤"
            value={form.rules.guestsAllowed}
            onChange={(v) => setRule("guestsAllowed", v)}
          />
        </div>
      </div>

      {/* Additional rules */}
      <div>
        <div className="reg-section-label">
          Additional rules{" "}
          <span
            style={{
              fontWeight: 400,
              fontSize: "0.75rem",
              color: "var(--stone)",
            }}
          >
            (optional)
          </span>
        </div>
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "0.75rem",
          }}
        >
          <input
            className="reg-input"
            style={{ flex: 1 }}
            placeholder="e.g. No loud music after 10 PM"
            value={addRule}
            onChange={(e) => setAddRule(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addAdditionalRule()}
          />
          <button
            type="button"
            className="reg-btn-secondary"
            style={{ whiteSpace: "nowrap", padding: "0 1rem" }}
            onClick={addAdditionalRule}
          >
            + Add
          </button>
        </div>
        {form.rules.additionalRules.length > 0 && (
          <div className="reg-tag-list">
            {form.rules.additionalRules.map((r, i) => (
              <div key={i} className="reg-tag">
                {r}
                <button
                  type="button"
                  onClick={() => removeAdditionalRule(i)}
                  style={{
                    marginLeft: 6,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--terracotta)",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

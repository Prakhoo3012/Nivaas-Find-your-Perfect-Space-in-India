import { AMENITY_OPTIONS } from "../../../constants/propertyOptions";
import { Field } from "../formFields";
import StayFields from "../StayFields";

export default function PricingStep({ form, errors, set, toggleAmenity }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Pricing & availability</h2>
      <p className="reg-card-sub">
        Set your rent, deposit, and move-in details
      </p>

      <div className="reg-grid-2">
        <Field label="Monthly / nightly price *" error={errors.basePrice}>
          <div className="reg-input-prefix-wrap">
            <span className="reg-input-prefix">₹</span>
            <input
              className={`reg-input reg-input-prefixed${errors.basePrice ? " error" : ""}`}
              type="number"
              placeholder="12000"
              value={form.basePrice}
              onChange={(e) => set("basePrice", e.target.value)}
            />
          </div>
        </Field>
        <Field label="Price type">
          <select
            className="reg-input reg-select"
            value={form.priceType}
            onChange={(e) => set("priceType", e.target.value)}
          >
            <option value="per_month">Per month</option>
            <option value="per_night">Per night</option>
            <option value="per_day">Per day</option>
          </select>
        </Field>
      </div>

      <div className="reg-grid-2">
        <Field label="Security deposit">
          <div className="reg-input-prefix-wrap">
            <span className="reg-input-prefix">₹</span>
            <input
              className="reg-input reg-input-prefixed"
              type="number"
              placeholder="One or two months rent"
              value={form.securityDeposit}
              onChange={(e) => set("securityDeposit", e.target.value)}
            />
          </div>
        </Field>
        <Field
          label="Maintenance charges"
          hint="Monthly society / maintenance fee"
        >
          <div className="reg-input-prefix-wrap">
            <span className="reg-input-prefix">₹</span>
            <input
              className="reg-input reg-input-prefixed"
              type="number"
              placeholder="0"
              value={form.maintenanceCharges}
              onChange={(e) => set("maintenanceCharges", e.target.value)}
            />
          </div>
        </Field>
      </div>

      {/* Pricing preview */}
      {form.basePrice && (
        <div className="reg-price-preview">
          <div className="reg-price-preview-label">Pricing preview</div>
          <div
            style={{
              display: "flex",
              gap: "2rem",
              marginTop: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "Cormorant Garamond,serif",
                  fontSize: "1.8rem",
                  color: "var(--charcoal)",
                }}
              >
                ₹{Number(form.basePrice).toLocaleString("en-IN")}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--stone)" }}>
                /{form.priceType.replace("per_", "")}
              </div>
            </div>
            {form.securityDeposit && (
              <div>
                <div
                  style={{
                    fontFamily: "Cormorant Garamond,serif",
                    fontSize: "1.8rem",
                    color: "var(--stone)",
                  }}
                >
                  ₹{Number(form.securityDeposit).toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--stone)" }}>
                  security deposit
                </div>
              </div>
            )}
            {form.maintenanceCharges && (
              <div>
                <div
                  style={{
                    fontFamily: "Cormorant Garamond,serif",
                    fontSize: "1.8rem",
                    color: "var(--stone)",
                  }}
                >
                  ₹{Number(form.maintenanceCharges).toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--stone)" }}>
                  maintenance / month
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Amenities */}
      <div style={{ marginTop: "1.5rem" }}>
        <div className="reg-section-label" style={{ marginBottom: "0.75rem" }}>
          Amenities
        </div>
        <div className="reg-amenity-grid">
          {AMENITY_OPTIONS.map((a) => (
            <button
              key={a.value}
              type="button"
              className={`reg-amenity-btn${form.amenities.includes(a.value) ? " selected" : ""}`}
              onClick={() => toggleAmenity(a.value)}
            >
              <span className="reg-amenity-icon">{a.icon}</span>
              <span className="reg-amenity-label">{a.label}</span>
              {form.amenities.includes(a.value) && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--terracotta)"
                  strokeWidth="2.5"
                  style={{ position: "absolute", top: 6, right: 6 }}
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div style={{ marginTop: "1.75rem" }}>
        <div className="reg-section-label" style={{ marginBottom: "0.75rem" }}>
          Availability
        </div>
        <StayFields form={form} set={set} />
      </div>
    </div>
  );
}

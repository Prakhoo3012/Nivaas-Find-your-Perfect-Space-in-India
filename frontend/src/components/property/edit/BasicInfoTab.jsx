import { CITIES } from "../../../constants";
import { PROPERTY_TYPES } from "../../../constants/propertyOptions";
import { Field, RadioCardGrid } from "../formFields";

export default function BasicInfoTab({ form, errors, set }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Basic information</h2>
      <p className="reg-card-sub">Property type, title, location</p>

      <div style={{ marginBottom: "1.5rem" }}>
        <div className="reg-section-label" style={{ marginBottom: "0.75rem" }}>
          Property type
        </div>
        <RadioCardGrid
          options={PROPERTY_TYPES}
          value={form.propertyType}
          onChange={(v) => set("propertyType", v)}
          cols={3}
        />
      </div>

      <Field label="Property title *" error={errors.title} full>
        <input
          className={`reg-input${errors.title ? " error" : ""}`}
          placeholder="e.g. Sunlit 2BHK near Metro, Indiranagar"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />
      </Field>

      <Field label="Description *" error={errors.description} full>
        <textarea
          className="reg-input reg-textarea"
          placeholder="Describe your space…"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>

      <div className="reg-grid-2">
        <Field label="City *" error={errors.city}>
          <select
            className={`reg-input reg-select${errors.city ? " error" : ""}`}
            value={form.city}
            onChange={(e) => set("city", e.target.value)}
          >
            <option value="">Select city</option>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </Field>
        <Field label="State *" error={errors.state}>
          <input
            className="reg-input"
            placeholder="Rajasthan"
            value={form.state}
            onChange={(e) => set("state", e.target.value)}
          />
        </Field>
      </div>

      <div className="reg-grid-2">
        <Field label="Area / locality *" error={errors.address}>
          <input
            className={`reg-input${errors.address ? " error" : ""}`}
            placeholder="Malviya Nagar"
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </Field>
        <Field label="Pincode *" error={errors.pincode}>
          <input
            className="reg-input"
            placeholder="302001"
            value={form.pincode}
            onChange={(e) => set("pincode", e.target.value)}
            maxLength={6}
          />
        </Field>
      </div>

      <Field label="Landmark (optional)" full>
        <input
          className="reg-input"
          placeholder="e.g. Near City Mall"
          value={form.landmark}
          onChange={(e) => set("landmark", e.target.value)}
        />
      </Field>
    </div>
  );
}

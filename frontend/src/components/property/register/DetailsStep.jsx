import { Field } from "../formFields";
import NearbyPlaces from "../NearbyPlaces";
import CityStateCombobox from "../CityStateCombobox";

export default function DetailsStep({ form, setForm, errors, set }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Property details</h2>
      <p className="reg-card-sub">Tell tenants about your space</p>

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
          placeholder="Describe your space — highlight unique features, neighbourhood, nearby landmarks…"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>

      <CityStateCombobox
        city={form.city}
        state={form.state}
        onCityChange={(v) => set("city", v)}
        onStateChange={(v) => set("state", v)}
        cityError={errors.city}
        stateError={errors.state}
      />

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
          placeholder="e.g. Near City Mall, Opposite SBI Bank"
          value={form.landmark}
          onChange={(e) => set("landmark", e.target.value)}
        />
      </Field>

      {/* Nearby Places */}
      <NearbyPlaces
        nearbyPlaces={form.nearbyPlaces}
        setForm={setForm}
        pincode={form.pincode}
        address={form.address}
        city={form.city}
      />

      <div className="reg-grid-3">
        {[
          ["totalRooms", "Total rooms", ["1", "2", "3", "4", "5", "6+"]],
          ["bathrooms", "Bathrooms", ["1", "2", "3", "4+"]],
          ["totalFloors", "Total floors", ["1", "2", "3", "4", "5", "6", "7+"]],
        ].map(([k, label, opts]) => (
          <Field key={k} label={label}>
            <select
              className="reg-input reg-select"
              value={form[k]}
              onChange={(e) => set(k, e.target.value)}
            >
              {opts.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
        ))}
      </div>

      <div className="reg-grid-2">
        <Field label="Area (sqft)">
          <input
            className="reg-input"
            type="number"
            placeholder="500"
            value={form.areaSqFt}
            onChange={(e) => set("areaSqFt", e.target.value)}
          />
        </Field>
        <Field label="Floor number">
          <input
            className="reg-input"
            type="number"
            placeholder="0 = Ground"
            value={form.floorNumber}
            onChange={(e) => set("floorNumber", e.target.value)}
          />
        </Field>
      </div>

      {/* Balcony — boolean toggle */}
      <div style={{ marginTop: "0.5rem" }}>
        <div className="reg-label" style={{ marginBottom: "0.6rem" }}>
          Balcony
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              className={`reg-bool-btn${form.balcony === v ? " selected" : ""}`}
              onClick={() => set("balcony", v)}
            >
              {v ? "✅ Yes" : "❌ No"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

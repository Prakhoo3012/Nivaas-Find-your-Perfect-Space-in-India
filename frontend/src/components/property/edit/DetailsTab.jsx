import { NEARBY_PLACE_TYPES } from "../../../constants/propertyOptions";
import { Field } from "../formFields";

export default function DetailsTab({ form, setForm, set }) {
  const addNearbyPlace = () =>
    setForm((f) => ({
      ...f,
      nearbyPlaces: [
        ...f.nearbyPlaces,
        { name: "", type: "metro", distanceInKm: "" },
      ],
    }));
  const updateNearbyPlace = (i, key, val) =>
    setForm((f) => {
      const updated = [...f.nearbyPlaces];
      updated[i] = { ...updated[i], [key]: val };
      return { ...f, nearbyPlaces: updated };
    });
  const removeNearbyPlace = (i) =>
    setForm((f) => ({
      ...f,
      nearbyPlaces: f.nearbyPlaces.filter((_, idx) => idx !== i),
    }));

  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Property details</h2>
      <p className="reg-card-sub">Rooms, floors, nearby places</p>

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

      {/* Nearby places */}
      <div style={{ marginTop: "1.75rem" }}>
        <div className="reg-section-label" style={{ marginBottom: "0.75rem" }}>
          Nearby places{" "}
          <span
            style={{
              fontWeight: 400,
              fontSize: "0.75rem",
              color: "var(--stone)",
              marginLeft: "0.5rem",
            }}
          >
            (optional)
          </span>
        </div>
        {form.nearbyPlaces.map((place, i) => (
          <div
            key={i}
            className="nearby-row"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr auto",
              gap: "0.5rem",
              marginBottom: "0.6rem",
              alignItems: "center",
            }}
          >
            <input
              className="reg-input"
              placeholder="Name e.g. Ajmer Road Metro"
              value={place.name}
              onChange={(e) => updateNearbyPlace(i, "name", e.target.value)}
            />
            <select
              className="reg-input reg-select"
              value={place.type}
              onChange={(e) => updateNearbyPlace(i, "type", e.target.value)}
            >
              {NEARBY_PLACE_TYPES.map((t) => (
                <option key={t.v} value={t.v}>
                  {t.icon} {t.label}
                </option>
              ))}
            </select>
            <div className="reg-input-prefix-wrap">
              <span className="reg-input-prefix">km</span>
              <input
                className="reg-input reg-input-prefixed"
                type="number"
                placeholder="0.5"
                step="0.1"
                min="0"
                value={place.distanceInKm}
                onChange={(e) =>
                  updateNearbyPlace(i, "distanceInKm", e.target.value)
                }
              />
            </div>
            <button
              type="button"
              onClick={() => removeNearbyPlace(i)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--terracotta)",
                fontSize: "1.1rem",
                padding: "0 4px",
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="reg-btn-secondary"
          style={{ fontSize: "0.82rem", padding: "0.4rem 1rem" }}
          onClick={addNearbyPlace}
        >
          + Add nearby place
        </button>
      </div>
    </div>
  );
}

import {
  AVAILABILITY_STATUS_OPTIONS,
  PROPERTY_TYPES,
  FURNISHING_OPTIONS,
} from "../../../constants/propertyOptions";
import { RadioCardGrid } from "../formFields";
import StayFields from "../StayFields";

export default function StatusTab({ form, set }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Availability & status</h2>
      <p className="reg-card-sub">Control who sees your listing and when</p>

      <div style={{ marginBottom: "2rem" }}>
        <div className="reg-section-label" style={{ marginBottom: "0.75rem" }}>
          Listing status
        </div>
        <RadioCardGrid
          options={AVAILABILITY_STATUS_OPTIONS}
          value={form.status}
          onChange={(v) => set("status", v)}
          cols={3}
        />
      </div>

      <StayFields form={form} set={set} />

      {/* Summary card */}
      <div className="reg-summary" style={{ marginTop: "1.5rem" }}>
        <div className="reg-summary-title">Current listing summary</div>
        {[
          [
            "Type",
            PROPERTY_TYPES.find((t) => t.v === form.propertyType)?.label ||
              form.propertyType,
          ],
          ["Title", form.title || "—"],
          ["Location", form.city ? `${form.address}, ${form.city}` : "—"],
          [
            "Furnishing",
            FURNISHING_OPTIONS.find((f) => f.v === form.furnishingStatus)
              ?.label || "—",
          ],
          [
            "Price",
            form.basePrice
              ? `₹${Number(form.basePrice).toLocaleString("en-IN")} / ${form.priceType.replace("per_", "")}`
              : "—",
          ],
          [
            "Amenities",
            form.amenities.length > 0
              ? `${form.amenities.length} selected`
              : "None",
          ],
          [
            "Status",
            AVAILABILITY_STATUS_OPTIONS.find((s) => s.v === form.status)
              ?.label || "Active",
          ],
        ].map(([k, v]) => (
          <div key={k} className="reg-summary-row">
            <span className="reg-summary-key">{k}</span>
            <span className="reg-summary-val">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

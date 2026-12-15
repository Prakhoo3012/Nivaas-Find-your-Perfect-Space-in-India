import { comingSoon } from "../../../utils/comingSoon";
import { stayLabel } from "../../../utils/stay";
import {
  AVAILABILITY_STATUS_OPTIONS,
  PROPERTY_TYPES,
  FURNISHING_OPTIONS,
  GENDER_OPTIONS,
} from "../../../constants/propertyOptions";
import { RadioCardGrid } from "../formFields";

export default function PublishStep({ form, errors, set }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">Review & publish</h2>
      <p className="reg-card-sub">
        Your listing goes live as soon as you publish
      </p>

      {/* Status */}
      <div style={{ marginBottom: "1.5rem" }}>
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

      <div className="reg-summary">
        <div className="reg-summary-title">Listing summary</div>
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
            "Preferred for",
            GENDER_OPTIONS.find((g) => g.v === form.gender)?.label || "—",
          ],
          [
            "Price",
            form.basePrice
              ? `₹${Number(form.basePrice).toLocaleString("en-IN")} / ${form.priceType.replace("per_", "")}`
              : "—",
          ],
          [
            "Deposit",
            form.securityDeposit
              ? `₹${Number(form.securityDeposit).toLocaleString("en-IN")}`
              : "None",
          ],
          [
            "Maintenance",
            form.maintenanceCharges
              ? `₹${Number(form.maintenanceCharges).toLocaleString("en-IN")} / month`
              : "None",
          ],
          [
            "Amenities",
            form.amenities.length > 0
              ? `${form.amenities.length} selected`
              : "None",
          ],
          ["Min stay", stayLabel(form.minimumStay, form.priceType)],
          [
            "Status",
            AVAILABILITY_STATUS_OPTIONS.find((s) => s.v === form.status)
              ?.label || "Active",
          ],
          [
            "Nearby",
            form.nearbyPlaces.length > 0
              ? `${form.nearbyPlaces.length} place(s) added`
              : "None",
          ],
        ].map(([k, v]) => (
          <div key={k} className="reg-summary-row">
            <span className="reg-summary-key">{k}</span>
            <span className="reg-summary-val">{v}</span>
          </div>
        ))}
      </div>

      {errors._form && (
        <div
          style={{
            marginTop: "1rem",
            padding: "0.85rem 1rem",
            background: "rgba(220,60,60,0.06)",
            border: "1px solid rgba(220,60,60,0.2)",
            borderRadius: 10,
            fontSize: "0.82rem",
            color: "#c0392b",
          }}
        >
          ⚠ {errors._form}
        </div>
      )}

      <div
        style={{
          padding: "0.85rem 1rem",
          background: "rgba(94,114,82,0.06)",
          border: "1px solid rgba(94,114,82,0.15)",
          borderRadius: 10,
          fontSize: "0.78rem",
          color: "var(--stone)",
          lineHeight: 1.6,
          marginTop: "1rem",
        }}
      >
        ✅ By publishing, you agree to Nivaas's{" "}
        <a
          href="#"
          style={{ color: "var(--terracotta)" }}
          onClick={(e) => {
            e.preventDefault();
            comingSoon("Listing Terms");
          }}
        >
          Listing Terms
        </a>{" "}
        and confirm the information is accurate.
      </div>
    </div>
  );
}

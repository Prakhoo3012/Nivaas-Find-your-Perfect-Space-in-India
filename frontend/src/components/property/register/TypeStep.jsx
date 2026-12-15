import { PROPERTY_TYPES } from "../../../constants/propertyOptions";
import { RadioCardGrid } from "../formFields";

export default function TypeStep({ form, set }) {
  return (
    <div className="reg-card">
      <h2 className="reg-card-title">What type of property are you listing?</h2>
      <p className="reg-card-sub">
        Choose the option that best describes your space
      </p>
      <RadioCardGrid
        options={PROPERTY_TYPES}
        value={form.propertyType}
        onChange={(v) => set("propertyType", v)}
        cols={3}
      />
    </div>
  );
}

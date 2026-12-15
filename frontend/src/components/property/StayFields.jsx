import { stayLabel, stayUnit } from "../../utils/stay";

const CHOICES = {
  month: [1, 2, 3, 6, 11, 12, 24],
  night: [1, 2, 3, 5, 7, 14, 30],
};

/** Availability fields shared by the add and edit listing forms. */
export default function StayFields({ form, set }) {
  const unit = stayUnit(form.priceType);
  const current = Number(form.minimumStay) || 1;
  // Keep a saved value that is not one of the usual choices
  const choices = [...new Set([...CHOICES[unit], current])].sort((a, b) => a - b);
  const maxTooShort = form.maximumStay && Number(form.maximumStay) < current;

  return (
    <div className="reg-grid-3">
      <div className="reg-field">
        <label className="reg-label">Available from</label>
        <input
          className="reg-input"
          type="date"
          value={form.availableFrom}
          onChange={(e) => set("availableFrom", e.target.value)}
        />
      </div>
      <div className="reg-field">
        <label className="reg-label">Minimum stay ({unit}s)</label>
        <select
          className="reg-input reg-select"
          value={form.minimumStay}
          onChange={(e) => set("minimumStay", e.target.value)}
        >
          {choices.map((n) => (
            <option key={n} value={n}>{stayLabel(n, form.priceType)}</option>
          ))}
        </select>
      </div>
      <div className="reg-field">
        <label className="reg-label">Maximum stay ({unit}s)</label>
        <input
          className={`reg-input${maxTooShort ? " error" : ""}`}
          type="number"
          min="1"
          placeholder="No limit"
          value={form.maximumStay}
          onChange={(e) => set("maximumStay", e.target.value)}
        />
        {maxTooShort && (
          <div className="reg-error">⚠ Must be at least {stayLabel(current, form.priceType)}</div>
        )}
      </div>
    </div>
  );
}

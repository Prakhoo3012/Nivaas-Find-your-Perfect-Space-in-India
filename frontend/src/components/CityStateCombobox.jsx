// src/components/CityStateCombobox.jsx
import { useState, useRef, useEffect } from "react";
import { State, City } from "country-state-city";

// Get all Indian states once
const IN_STATES = State.getStatesOfCountry("IN"); // [{name, isoCode, ...}]

export default function CityStateCombobox({
  city,
  state,
  onCityChange,
  onStateChange,
  cityError,
}) {
  const [cityInput, setCityInput] = useState(city || "");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [selectedStateCode, setSelectedStateCode] = useState("");
  const cityRef = useRef(null);

  // Get cities for selected state, or all Indian cities if no state selected
  const availableCities = selectedStateCode
    ? City.getCitiesOfState("IN", selectedStateCode)
    : City.getCitiesOfCountry("IN");

  const filteredCities =
    cityInput.length > 1
      ? availableCities
          .filter((c) =>
            c.name.toLowerCase().startsWith(cityInput.toLowerCase()),
          )
          .slice(0, 8)
      : [];

  const handleStateChange = (e) => {
    const code = e.target.value;
    setSelectedStateCode(code);
    const stateName = IN_STATES.find((s) => s.isoCode === code)?.name || "";
    onStateChange(stateName);
    // clear city when state changes
    setCityInput("");
    onCityChange("");
  };

  const handleCityInput = (e) => {
    setCityInput(e.target.value);
    onCityChange(e.target.value); // allow free text too
    setShowCitySuggestions(true);
  };

  const selectCity = (cityName) => {
    setCityInput(cityName);
    onCityChange(cityName);
    setShowCitySuggestions(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setShowCitySuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="reg-grid-2">
      {/* State dropdown */}
      <div className="reg-field">
        <label className="reg-label">State</label>
        <select
          className="reg-input reg-select"
          value={selectedStateCode}
          onChange={handleStateChange}
        >
          <option value="">Select state</option>
          {IN_STATES.map((s) => (
            <option key={s.isoCode} value={s.isoCode}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* City combobox */}
      <div className="reg-field" ref={cityRef} style={{ position: "relative" }}>
        <label className="reg-label">City *</label>
        <input
          className={`reg-input${cityError ? " error" : ""}`}
          placeholder="Search or type city..."
          value={cityInput}
          onChange={handleCityInput}
          onFocus={() => cityInput.length > 1 && setShowCitySuggestions(true)}
          autoComplete="off"
        />
        {cityError && <div className="reg-error">⚠ {cityError}</div>}

        {/* Suggestions dropdown */}
        {showCitySuggestions && filteredCities.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "var(--cream, #fff)",
              border: "1px solid rgba(0,0,0,0.1)",
              borderRadius: 10,
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              zIndex: 100,
              maxHeight: 220,
              overflowY: "auto",
            }}
          >
            {filteredCities.map((c, i) => (
              <div
                key={i}
                onMouseDown={() => selectCity(c.name)}
                style={{
                  padding: "0.55rem 1rem",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  borderBottom: "1px solid rgba(0,0,0,0.04)",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.background = "rgba(0,0,0,0.04)")
                }
                onMouseLeave={(e) =>
                  (e.target.style.background = "transparent")
                }
              >
                {c.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

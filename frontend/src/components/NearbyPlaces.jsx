// src/components/NearbyPlaces.jsx
import { useState } from "react";

const NEARBY_PLACE_TYPES = [
  { v: "metro", icon: "🚇", label: "Metro", osmTag: ["station", "subway"] },
  { v: "bus_stop", icon: "🚌", label: "Bus Stop", osmTag: ["bus_stop"] },
  {
    v: "hospital",
    icon: "🏥",
    label: "Hospital",
    osmTag: ["hospital", "clinic"],
  },
  {
    v: "college",
    icon: "🎓",
    label: "College",
    osmTag: ["college", "university"],
  },
  {
    v: "market",
    icon: "🛒",
    label: "Market",
    osmTag: ["marketplace", "supermarket"],
  },
  { v: "restaurant", icon: "🍽️", label: "Restaurant", osmTag: ["restaurant"] },
];

// Map OSM amenity/railway tags → our type
const OSM_TO_TYPE = {
  station: "metro",
  subway_entrance: "metro",
  subway: "metro",
  bus_stop: "bus_stop",
  hospital: "hospital",
  clinic: "hospital",
  college: "college",
  university: "college",
  marketplace: "market",
  supermarket: "market",
  restaurant: "restaurant",
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2);
}

function distanceBadge(km) {
  if (km <= 0.5) return { color: "#4caf50", label: "Very close" };
  if (km <= 2) return { color: "#ff9800", label: "Nearby" };
  return { color: "#f44336", label: "Far" };
}

export default function NearbyPlaces({
  nearbyPlaces,
  setForm,
  pincode,
  address,
  city,
}) {
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState("");
  const [addRule, setAddRule] = useState("");

  // ── GPS detect ──────────────────────────────────────────────────
  const detectNearby = async () => {
    setDetecting(true);
    setDetectError("");

    try {
      let lat, lon;

      // ── Step 1: Try to geocode from pincode/area the user entered ──
      const hasFormLocation =
        pincode?.trim() || address?.trim() || city?.trim();

      if (hasFormLocation) {
        // Build search query from what user has filled
        const searchParts = [address, city, pincode, "India"]
          .filter(Boolean)
          .join(", ");

        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchParts)}&format=json&limit=1`,
          { headers: { "Accept-Language": "en" } },
        );
        const geoData = await geoRes.json();

        if (geoData.length > 0) {
          lat = parseFloat(geoData[0].lat);
          lon = parseFloat(geoData[0].lon);
        } else {
          setDetectError(
            `Couldn't locate "${searchParts}". Try filling in more address details or use GPS.`,
          );
          setDetecting(false);
          return;
        }
      } else {
        // ── Step 2: Fallback to GPS if no address filled ──
        if (!navigator.geolocation) {
          setDetectError(
            "Fill in the pincode or area first, or enable location access.",
          );
          setDetecting(false);
          return;
        }

        const position = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 8000,
          }),
        );
        lat = position.coords.latitude;
        lon = position.coords.longitude;
      }

      // ── Step 3: Fetch nearby places from Overpass ──────────────────
      const radius = 2000;
      const query = `
      [out:json][timeout:10];
      (
        node["railway"~"station|subway_entrance"](around:${radius},${lat},${lon});
        node["highway"="bus_stop"](around:${radius},${lat},${lon});
        node["amenity"~"hospital|clinic|college|university|marketplace|supermarket|restaurant"](around:${radius},${lat},${lon});
      );
      out body 30;
    `;

      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      });
      const data = await res.json();

      const seen = new Set();
      const places = [];

      for (const el of data.elements) {
        const tags = el.tags || {};
        const name = tags.name || tags["name:en"] || null;
        if (!name) continue;

        const osmType = tags.railway || tags.highway || tags.amenity || "";
        const type = OSM_TO_TYPE[osmType] || null;
        if (!type) continue;

        const key = `${type}:${name}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const distanceInKm = haversineKm(lat, lon, el.lat, el.lon);
        places.push({ name, type, distanceInKm: String(distanceInKm) });

        if (places.length >= 10) break;
      }

      if (places.length === 0) {
        setDetectError(
          "No nearby places found for this location. Add them manually.",
        );
      }

      setForm((f) => ({
        ...f,
        nearbyPlaces: [
          ...f.nearbyPlaces,
          ...places.filter(
            (p) => !f.nearbyPlaces.some((x) => x.name === p.name),
          ),
        ],
      }));
    } catch (err) {
      if (err.code === 1) {
        setDetectError(
          "Location permission denied. Fill in pincode/area to search instead.",
        );
      } else {
        setDetectError(
          "Failed to fetch nearby places. Try again or add manually.",
        );
      }
    } finally {
      setDetecting(false);
    }
  };

  const updatePlace = (i, key, val) =>
    setForm((f) => {
      const updated = [...f.nearbyPlaces];
      updated[i] = { ...updated[i], [key]: val };
      return { ...f, nearbyPlaces: updated };
    });

  const removePlace = (i) =>
    setForm((f) => ({
      ...f,
      nearbyPlaces: f.nearbyPlaces.filter((_, idx) => idx !== i),
    }));

  const addManual = (type = "metro") =>
    setForm((f) => ({
      ...f,
      nearbyPlaces: [...f.nearbyPlaces, { name: "", type, distanceInKm: "" }],
    }));

  return (
    <div style={{ marginTop: "1.5rem" }}>
      {/* Header row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.75rem",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <div className="reg-section-label" style={{ marginBottom: 0 }}>
          Nearby places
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

        {/* GPS button */}
        <button
          type="button"
          onClick={detectNearby}
          disabled={detecting}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.4rem 0.9rem",
            borderRadius: 8,
            border: "1px solid var(--terracotta, #c0624a)",
            background: detecting ? "rgba(192,98,74,0.08)" : "transparent",
            color: "var(--terracotta, #c0624a)",
            fontSize: "0.8rem",
            fontWeight: 500,
            cursor: detecting ? "not-allowed" : "pointer",
            transition: "all 0.2s",
          }}
        >
          {detecting ? (
            <>
              <div
                className="reg-spinner"
                style={{ width: 12, height: 12, borderWidth: 2 }}
              />{" "}
              Detecting…
            </>
          ) : pincode || address || city ? (
            <>📍 Find places near entered address</>
          ) : (
            <>📍 Auto-detect via GPS</>
          )}
        </button>
      </div>

      {/* Error */}
      {detectError && (
        <div
          style={{
            fontSize: "0.78rem",
            color: "#c0392b",
            marginBottom: "0.6rem",
            padding: "0.5rem 0.75rem",
            background: "rgba(220,60,60,0.06)",
            borderRadius: 8,
            border: "1px solid rgba(220,60,60,0.15)",
          }}
        >
          ⚠ {detectError}
        </div>
      )}

      {/* Places list */}
      {nearbyPlaces.map((place, i) => {
        const badge = place.distanceInKm
          ? distanceBadge(Number(place.distanceInKm))
          : null;
        return (
          <div
            key={i}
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
              placeholder="e.g. Ajmer Road Metro"
              value={place.name}
              onChange={(e) => updatePlace(i, "name", e.target.value)}
            />
            <select
              className="reg-input reg-select"
              value={place.type}
              onChange={(e) => updatePlace(i, "type", e.target.value)}
            >
              {NEARBY_PLACE_TYPES.map((t) => (
                <option key={t.v} value={t.v}>
                  {t.icon} {t.label}
                </option>
              ))}
            </select>

            {/* Distance input with color badge */}
            <div style={{ position: "relative" }}>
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
                    updatePlace(i, "distanceInKm", e.target.value)
                  }
                  style={{ paddingRight: badge ? "4.5rem" : undefined }}
                />
              </div>
              {badge && (
                <span
                  style={{
                    position: "absolute",
                    right: "0.5rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    color: badge.color,
                    pointerEvents: "none",
                  }}
                >
                  {badge.label}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => removePlace(i)}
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
        );
      })}

      {/* Quick type pills — shown when list is empty */}
      {nearbyPlaces.length === 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "0.75rem",
          }}
        >
          {NEARBY_PLACE_TYPES.map((t) => (
            <button
              key={t.v}
              type="button"
              className="reg-amenity-btn"
              onClick={() => addManual(t.v)}
            >
              <span className="reg-amenity-icon">{t.icon}</span>
              <span className="reg-amenity-label">{t.label}</span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        className="reg-btn-secondary"
        style={{ fontSize: "0.82rem", padding: "0.4rem 1rem" }}
        onClick={() => addManual()}
      >
        + Add manually
      </button>
    </div>
  );
}

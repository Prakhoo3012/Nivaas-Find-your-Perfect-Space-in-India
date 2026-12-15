import { useState } from "react";

export default function StarRating({ value, onChange, size = "1.4rem" }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(null)}
          style={{
            background: "none",
            border: "none",
            cursor: onChange ? "pointer" : "default",
            fontSize: size,
            color: star <= (hovered ?? value) ? "#E8C96E" : "var(--d-bg4)",
            transition: "color 0.12s, transform 0.1s",
            transform: hovered === star ? "scale(1.15)" : "scale(1)",
            padding: "0 1px",
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

import { useState } from "react";

export default function StarRating({
  value,
  onChange,
  size = "2rem",
  readonly = false,
}) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(null)}
          style={{
            background: "none",
            border: "none",
            cursor: readonly ? "default" : "pointer",
            fontSize: size,
            color:
              star <= (hovered ?? value) ? "#E8C96E" : "var(--d-bg4, #2a2a2a)",
            transition: "color 0.12s, transform 0.1s",
            transform:
              !readonly && hovered === star ? "scale(1.2)" : "scale(1)",
            padding: "0 2px",
            lineHeight: 1,
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

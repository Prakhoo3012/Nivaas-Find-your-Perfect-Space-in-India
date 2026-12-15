import { fmtDate } from "../../utils/helpers";
import StarRating from "./StarRating";

export default function ReviewCard({ review, index }) {
  const initials = (name = "") =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div
      style={{
        background: "var(--d-bg2, #141414)",
        border: "1px solid var(--d-border, #222)",
        borderRadius: 14,
        padding: "1.25rem 1.5rem",
        animation: `fadeUp 0.4s ease ${index * 0.07}s both`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          marginBottom: "0.85rem",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "rgba(200,169,110,0.1)",
            border: "1.5px solid rgba(200,169,110,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1rem",
            color: "var(--gold, #C8A96E)",
            flexShrink: 0,
          }}
        >
          {initials(review.tenant?.fullName || review.author || "A")}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.88rem",
                  fontWeight: 500,
                  color: "var(--d-text, #f0f0f0)",
                  marginBottom: 2,
                }}
              >
                {review.tenant?.fullName || review.author || "Anonymous"}
              </div>
              <div
                style={{ fontSize: "0.7rem", color: "var(--d-text3, #666)" }}
              >
                {review.createdAt ? fmtDate(review.createdAt) : ""}
              </div>
            </div>
            <StarRating value={review.rating} size="0.95rem" readonly />
          </div>
        </div>
      </div>

      {review.text && (
        <p
          style={{
            fontSize: "0.84rem",
            color: "var(--d-text2, #aaa)",
            lineHeight: 1.7,
            margin: 0,
          }}
        >
          {review.text}
        </p>
      )}

      {/* Category breakdowns if present */}
      {review.categories && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginTop: "0.85rem",
          }}
        >
          {Object.entries(review.categories).map(([k, v]) => (
            <span
              key={k}
              style={{
                fontSize: "0.68rem",
                padding: "3px 10px",
                borderRadius: 20,
                background: "var(--d-bg3, #1a1a1a)",
                border: "1px solid var(--d-border, #222)",
                color: "var(--d-text3, #666)",
              }}
            >
              {k.charAt(0).toUpperCase() + k.slice(1)}: {v}★
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

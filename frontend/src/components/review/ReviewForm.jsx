import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";
import CategoryRow from "./CategoryRow";

export default function ReviewForm({
  user,
  rating,
  setRating,
  text,
  setText,
  categories,
  setCategories,
  submitting,
  onSubmit,
}) {
  const navigate = useNavigate();
  const ratingLabel =
    ["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating] || "";

  return (
    <div
      style={{
        background: "var(--d-bg2, #141414)",
        border: "1px solid var(--d-border, #222)",
        borderRadius: 14,
        overflow: "hidden",
        animation: "fadeUp 0.4s ease 0.1s both",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1rem 1.5rem",
          borderBottom: "1px solid var(--d-border, #222)",
          background: "var(--d-bg3, #1a1a1a)",
        }}
      >
        <div
          style={{
            fontSize: "0.6rem",
            color: "var(--d-text3, #666)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            marginBottom: 3,
          }}
        >
          Share your experience
        </div>
        <div
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1.25rem",
            color: "var(--d-text, #f0f0f0)",
          }}
        >
          Write a Review
        </div>
      </div>

      <div style={{ padding: "1.25rem 1.5rem" }}>
        {/* Overall rating */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              fontSize: "0.68rem",
              color: "var(--d-text3, #666)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 10,
            }}
          >
            Overall rating *
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <StarRating value={rating} onChange={setRating} size="1.75rem" />
            {ratingLabel && (
              <span
                style={{
                  fontSize: "0.78rem",
                  color: "var(--gold, #C8A96E)",
                  fontWeight: 500,
                  transition: "opacity 0.2s",
                }}
              >
                {ratingLabel}
              </span>
            )}
          </div>
        </div>

        {/* Category ratings */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              fontSize: "0.68rem",
              color: "var(--d-text3, #666)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 6,
            }}
          >
            Rate by category
          </div>
          <CategoryRow
            label="Cleanliness"
            value={categories.cleanliness}
            onChange={(v) => setCategories((c) => ({ ...c, cleanliness: v }))}
          />
          <CategoryRow
            label="Location"
            value={categories.location}
            onChange={(v) => setCategories((c) => ({ ...c, location: v }))}
          />
          <CategoryRow
            label="Value for money"
            value={categories.value}
            onChange={(v) => setCategories((c) => ({ ...c, value: v }))}
          />
          <CategoryRow
            label="Amenities"
            value={categories.amenities}
            onChange={(v) => setCategories((c) => ({ ...c, amenities: v }))}
          />
        </div>

        {/* Review text */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div
            style={{
              fontSize: "0.68rem",
              color: "var(--d-text3, #666)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 8,
            }}
          >
            Your review *
          </div>
          <textarea
            className="review-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share what you loved, what could be better, and tips for future guests…"
            rows={5}
            style={{
              width: "100%",
              padding: "0.75rem 0.9rem",
              background: "var(--d-bg3, #1a1a1a)",
              border: "1px solid var(--d-border, #222)",
              borderRadius: 10,
              color: "var(--d-text, #f0f0f0)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.84rem",
              resize: "vertical",
              boxSizing: "border-box",
              lineHeight: 1.65,
              transition: "border-color 0.15s, box-shadow 0.15s",
            }}
          />
          <div
            style={{
              fontSize: "0.68rem",
              color: text.length > 480 ? "#e07070" : "var(--d-text3, #666)",
              textAlign: "right",
              marginTop: 4,
            }}
          >
            {text.length}/500
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={onSubmit}
          disabled={submitting || !rating || !text.trim()}
          style={{
            width: "100%",
            padding: "0.75rem",
            borderRadius: 10,
            background:
              submitting || !rating || !text.trim()
                ? "var(--d-bg3, #1a1a1a)"
                : "var(--gold, #C8A96E)",
            border: "none",
            color:
              submitting || !rating || !text.trim()
                ? "var(--d-text3, #666)"
                : "#1a1200",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 600,
            cursor:
              submitting || !rating || !text.trim() ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {submitting ? (
            <>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ animation: "spin 0.8s linear infinite" }}
              >
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
              Submitting…
            </>
          ) : (
            <>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
              Submit Review
            </>
          )}
        </button>

        {!user && (
          <p
            style={{
              fontSize: "0.72rem",
              color: "var(--d-text3, #666)",
              textAlign: "center",
              marginTop: "0.75rem",
            }}
          >
            You'll be asked to{" "}
            <span
              style={{ color: "var(--gold, #C8A96E)", cursor: "pointer" }}
              onClick={() => navigate("/auth")}
            >
              sign in
            </span>{" "}
            before submitting.
          </p>
        )}
      </div>
    </div>
  );
}

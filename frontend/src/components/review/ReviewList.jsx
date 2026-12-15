import Skeleton from "../common/Skeleton";
import StarRating from "./StarRating";
import ReviewCard from "./ReviewCard";

export default function ReviewList({ reviews, avgRating, loading }) {
  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.25rem",
        }}
      >
        <div
          style={{
            fontSize: "0.65rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--d-text3, #666)",
          }}
        >
          {loading
            ? "Loading reviews…"
            : `${reviews.length} Review${reviews.length !== 1 ? "s" : ""}`}
        </div>

        {avgRating && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <StarRating value={Math.round(avgRating)} size="1rem" readonly />
            <span
              style={{ fontSize: "0.82rem", color: "var(--d-text2, #aaa)" }}
            >
              {avgRating} avg
            </span>
          </div>
        )}
      </div>

      {/* Reviews */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                background: "var(--d-bg2, #141414)",
                border: "1px solid var(--d-border, #222)",
                borderRadius: 14,
                padding: "1.25rem 1.5rem",
              }}
            >
              <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                <Skeleton h={40} w={40} r={50} />
                <div style={{ flex: 1 }}>
                  <Skeleton h={13} w="40%" style={{ marginBottom: 6 }} />
                  <Skeleton h={10} w="25%" />
                </div>
              </div>
              <Skeleton h={11} w="100%" style={{ marginBottom: 6 }} />
              <Skeleton h={11} w="80%" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div
          style={{
            background: "var(--d-bg2, #141414)",
            border: "1px solid var(--d-border, #222)",
            borderRadius: 14,
            padding: "3rem 2rem",
            textAlign: "center",
            animation: "fadeUp 0.4s ease both",
          }}
        >
          <div
            style={{ fontSize: "2.5rem", marginBottom: "1rem", opacity: 0.4 }}
          >
            ✦
          </div>
          <div
            style={{
              fontSize: "0.95rem",
              fontWeight: 500,
              color: "var(--d-text, #f0f0f0)",
              marginBottom: 6,
            }}
          >
            No reviews yet
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--d-text3, #666)" }}>
            Be the first to share your experience.
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {reviews.map((r, i) => (
            <ReviewCard key={r._id || i} review={r} index={i} />
          ))}
        </div>
      )}
    </>
  );
}

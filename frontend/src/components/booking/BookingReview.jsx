import { Card, CardHeader, CardBody } from "./primitives";
import StarRating from "./StarRating";

export function ReviewPrompt({ onWrite }) {
  return (
    <Card delay={0.2}>
      <CardBody>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.88rem",
                fontWeight: 500,
                color: "var(--d-text)",
                marginBottom: 3,
              }}
            >
              How was your stay?
            </div>
            <div
              style={{
                fontSize: "0.74rem",
                color: "var(--d-text3)",
              }}
            >
              Your review helps other renters make informed decisions.
            </div>
          </div>
          <button
            onClick={onWrite}
            style={{
              padding: "0.5rem 1.1rem",
              borderRadius: 8,
              flexShrink: 0,
              background: "rgba(200,169,110,0.1)",
              border: "1px solid rgba(200,169,110,0.22)",
              color: "var(--gold)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.8rem",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Write review
          </button>
        </div>
      </CardBody>
    </Card>
  );
}

export function ReviewForm({
  review,
  setReview,
  submitting,
  onSubmit,
  onClose,
}) {
  return (
    <Card delay={0}>
      <CardHeader
        title="Leave a review"
        right={
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--d-text3)",
              cursor: "pointer",
              fontSize: "0.9rem",
              padding: "0 2px",
            }}
          >
            ✕
          </button>
        }
      />
      <CardBody>
        <div style={{ marginBottom: "1.1rem" }}>
          <div
            style={{
              fontSize: "0.7rem",
              color: "var(--d-text3)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 8,
            }}
          >
            Rating
          </div>
          <StarRating
            value={review.rating}
            onChange={(r) => setReview((prev) => ({ ...prev, rating: r }))}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <div
            style={{
              fontSize: "0.7rem",
              color: "var(--d-text3)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginBottom: 8,
            }}
          >
            Your review
          </div>
          <textarea
            value={review.text}
            onChange={(e) =>
              setReview((prev) => ({
                ...prev,
                text: e.target.value,
              }))
            }
            placeholder="Share your experience — what did you love, what could be better?"
            rows={4}
            style={{
              width: "100%",
              padding: "0.75rem 0.9rem",
              background: "var(--d-bg3)",
              border: "1px solid var(--d-border)",
              borderRadius: 9,
              color: "var(--d-text)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.84rem",
              outline: "none",
              resize: "vertical",
              boxSizing: "border-box",
              lineHeight: 1.6,
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "0.65rem",
              borderRadius: 8,
              background: "var(--d-bg3)",
              border: "1px solid var(--d-border)",
              color: "var(--d-text2)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={submitting || !review.text.trim()}
            style={{
              flex: 2,
              padding: "0.65rem",
              borderRadius: 8,
              background:
                submitting || !review.text.trim()
                  ? "var(--d-bg3)"
                  : "var(--gold)",
              border: "none",
              color:
                submitting || !review.text.trim()
                  ? "var(--d-text3)"
                  : "#1a1500",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.82rem",
              fontWeight: 500,
              cursor:
                submitting || !review.text.trim() ? "not-allowed" : "pointer",
            }}
          >
            {submitting ? "Submitting…" : "Submit review"}
          </button>
        </div>
      </CardBody>
    </Card>
  );
}

export function SubmittedReview({ review }) {
  return (
    <Card delay={0.2}>
      <CardHeader
        title="Your review"
        right={<StarRating value={review.rating} size="1rem" />}
      />
      <CardBody>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--d-text2)",
            lineHeight: 1.65,
            margin: 0,
          }}
        >
          {review.text}
        </p>
      </CardBody>
    </Card>
  );
}

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/common/Toast";
import Skeleton from "../components/common/Skeleton";
import ReviewList from "../components/review/ReviewList";
import ReviewForm from "../components/review/ReviewForm";

export default function PropertyReviewPage() {
  const { id } = useParams(); // /review/:id  (propertyId)
  const navigate = useNavigate();
  const { user } = useAuth();

  // ── Property info ────────────────────────────────────────────
  const [property, setProperty] = useState(null);
  const [propLoading, setPropLoading] = useState(true);

  // ── Existing reviews ─────────────────────────────────────────
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // ── Form state ───────────────────────────────────────────────
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [categories, setCategories] = useState({
    cleanliness: 0,
    location: 0,
    value: 0,
    amenities: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ── Toast ────────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch property ───────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setPropLoading(true);
      try {
        const res = await api.get(`/properties/get-property/${id}`);
        setProperty(res.data?.data ?? res.data);
      } catch {
        // silently fallback — property info is decorative
      } finally {
        setPropLoading(false);
      }
    };
    load();
  }, [id]);

  // ── Fetch existing reviews ────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setReviewsLoading(true);
      try {
        const res = await api.get(`/review/property/${id}`);
        const data = res.data?.data ?? res.data;
        setReviews(Array.isArray(data) ? data : []);
      } catch {
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };
    load();
  }, [id]);

  // ── Avg rating ───────────────────────────────────────────────
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : null;

  // ── Submit ───────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!rating) return showToast("Please select an overall rating ★", "error");
    if (!text.trim()) return showToast("Please write a short review", "error");
    if (!user) {
      navigate("/auth");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        propertyId: id,
        rating,
        text: text.trim(),
        categories: Object.values(categories).some((v) => v > 0) ? categories : undefined,
      };
      const res = await api.post("/review/create", payload);
      const newReview = res.data?.data ?? { ...payload, tenant: { fullName: user.fullName }, createdAt: new Date().toISOString() };
      setReviews((prev) => [newReview, ...prev]);
      setSubmitted(true);
      showToast("Review submitted! Thank you 🎉");
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to submit review.", "error");
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--d-bg, #0E0F0D)",
        color: "var(--d-text, #F0EDE6)",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          from { background-position: -400px 0; }
          to   { background-position: 400px 0; }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes popIn {
          0%   { transform: scale(0.7); opacity: 0; }
          70%  { transform: scale(1.08); }
          100% { transform: scale(1); opacity: 1; }
        }
        .review-textarea:focus { outline: none; border-color: rgba(200,169,110,0.5) !important; box-shadow: 0 0 0 3px rgba(200,169,110,0.08); }
        .review-textarea::placeholder { color: var(--d-text3, #555); }
      `}</style>

      {/* ── Topbar ──────────────────────────────────────────────── */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          height: 58,
          borderBottom: "1px solid var(--d-border, #222)",
          background: "rgba(14,15,13,0.95)",
          backdropFilter: "blur(18px)",
          display: "flex",
          alignItems: "center",
          padding: "0 2rem",
          gap: 14,
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "1px solid var(--d-border, #222)",
            borderRadius: 8,
            padding: "0.32rem 0.8rem",
            color: "var(--d-text2, #aaa)",
            cursor: "pointer",
            fontSize: "0.76rem",
            fontFamily: "DM Sans, sans-serif",
            transition: "all 0.15s",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>

        <div style={{ width: 1, height: 16, background: "var(--d-border, #222)" }} />

        <span
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1.05rem",
            color: "var(--d-text, #f0f0f0)",
          }}
        >
          Reviews
        </span>

        {property && (
          <>
            <div style={{ width: 1, height: 16, background: "var(--d-border, #222)" }} />
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--d-text3, #666)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: 220,
              }}
            >
              {property.title}
            </span>
          </>
        )}

        <div style={{ flex: 1 }} />

        {avgRating && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.78rem",
              color: "var(--gold, #C8A96E)",
              fontWeight: 500,
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>★</span>
            {avgRating}
            <span style={{ color: "var(--d-text3, #666)", fontWeight: 400 }}>
              ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
            </span>
          </div>
        )}
      </div>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div
        className="stack-phone"
        style={{
          maxWidth: 980,
          margin: "0 auto",
          padding: "2.5rem 1.75rem 6rem",
          display: "grid",
          gridTemplateColumns: "1fr 360px",
          gap: "2rem",
          alignItems: "start",
        }}
      >

        {/* ══ LEFT — existing reviews ══ */}
        <div>
          {/* Property header */}
          <div style={{ marginBottom: "2rem", animation: "fadeUp 0.4s ease both" }}>
            {propLoading ? (
              <>
                <Skeleton h={14} w="40%" style={{ marginBottom: 10 }} />
                <Skeleton h={28} w="75%" style={{ marginBottom: 8 }} />
                <Skeleton h={12} w="35%" />
              </>
            ) : property ? (
              <>
                <span
                  style={{
                    fontSize: "0.6rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--terracotta, #C05A28)",
                    background: "rgba(192,90,40,0.08)",
                    border: "1px solid rgba(192,90,40,0.18)",
                    borderRadius: 20,
                    padding: "2px 10px",
                    display: "inline-block",
                    marginBottom: 10,
                  }}
                >
                  {property.propertyType}
                </span>
                <h1
                  style={{
                    fontFamily: "Cormorant Garamond, serif",
                    fontSize: "2rem",
                    fontWeight: 400,
                    color: "var(--d-text, #f0f0f0)",
                    lineHeight: 1.15,
                    margin: "0 0 8px",
                  }}
                >
                  {property.title}
                </h1>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.76rem", color: "var(--d-text3, #666)" }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {[property.location?.area, property.location?.city, property.location?.state].filter(Boolean).join(", ")}
                </div>
              </>
            ) : null}
          </div>

          <ReviewList reviews={reviews} avgRating={avgRating} loading={reviewsLoading} />
        </div>

        {/* ══ RIGHT — write a review ══ */}
        <div style={{ position: "sticky", top: 72 }}>
          {submitted ? (
            /* Success state */
            <div
              style={{
                background: "var(--d-bg2, #141414)",
                border: "1px solid var(--d-border, #222)",
                borderRadius: 14,
                padding: "2.5rem 1.75rem",
                textAlign: "center",
                animation: "fadeUp 0.4s ease both",
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "rgba(78,124,95,0.12)",
                  border: "2px solid rgba(78,124,95,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1.25rem",
                  animation: "popIn 0.5s ease both",
                  fontSize: "1.6rem",
                  color: "#6abf85",
                }}
              >
                ✓
              </div>
              <div
                style={{
                  fontFamily: "Cormorant Garamond, serif",
                  fontSize: "1.4rem",
                  color: "var(--d-text, #f0f0f0)",
                  marginBottom: 8,
                }}
              >
                Review submitted!
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--d-text3, #666)", lineHeight: 1.65, marginBottom: "1.5rem" }}>
                Thank you for sharing your experience. Your feedback helps others make informed decisions.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setRating(0);
                  setText("");
                  setCategories({ cleanliness: 0, location: 0, value: 0, amenities: 0 });
                }}
                style={{
                  width: "100%",
                  padding: "0.65rem",
                  borderRadius: 9,
                  background: "var(--d-bg3, #1a1a1a)",
                  border: "1px solid var(--d-border, #222)",
                  color: "var(--d-text2, #aaa)",
                  fontFamily: "DM Sans, sans-serif",
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                Write another review
              </button>
            </div>
          ) : (
            <ReviewForm
              user={user}
              rating={rating}
              setRating={setRating}
              text={text}
              setText={setText}
              categories={categories}
              setCategories={setCategories}
              submitting={submitting}
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

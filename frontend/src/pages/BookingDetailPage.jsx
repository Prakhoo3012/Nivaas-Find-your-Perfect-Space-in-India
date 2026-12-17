import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fmtDate } from "../utils/helpers";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useLiveEvent } from "../hooks/useLiveEvent";
import Toast from "../components/common/Toast";
import { SkeletonCard } from "../components/booking/primitives";
import BookingTopbar from "../components/booking/BookingTopbar";
import OwnerActionBanner from "../components/booking/OwnerActionBanner";
import BookingSummaryCard from "../components/booking/BookingSummaryCard";
import PropertyInfoCard from "../components/booking/PropertyInfoCard";
import BookingTimeline from "../components/booking/BookingTimeline";
import ContactCard from "../components/booking/ContactCard";
import PriceBreakdownCard from "../components/booking/PriceBreakdownCard";
import QuickInfoCard from "../components/booking/QuickInfoCard";
import StatusCard from "../components/booking/StatusCard";
import ActionsCard from "../components/booking/ActionsCard";
import { CancelModal, RejectModal } from "../components/booking/BookingModals";
import {
  ReviewPrompt,
  ReviewForm,
  SubmittedReview,
} from "../components/booking/BookingReview";
import MessageButton from "../components/booking/MessageButton";

// How long the stay is, in the unit it is priced in
function stayLength({ checkIn, checkOut, bookingType, priceBreakdown }) {
  const nights = Math.max(
    1,
    Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000),
  );
  const units =
    bookingType === "per_month"
      ? (priceBreakdown?.numberOfMonths ?? nights / 30)
      : nights;
  const unit = bookingType?.replace("per_", "") ?? "night";
  return {
    units,
    duration: `${Number(units.toFixed(2))} ${unit}${units === 1 ? "" : "s"}`,
  };
}

export default function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // 'confirmed' | 'rejected'
  const [showReview, setShowReview] = useState(false);
  const [review, setReview] = useState({ rating: 5, text: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [toast, setToast] = useState(null);
  // Owners can also book other people's places, so go by this booking, not by account role
  const isTenant = booking?.tenant?._id === user._id;
  const isOwner = booking?.owner?._id === user._id;

  // ── Fetch ────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`booking/get-booking/${id}`);
        const data = res.data?.data ?? res.data;
        if (!cancelled) setBooking(data);
      } catch {
        if (!cancelled) setBooking(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // The other person changed this booking, or the connection came back
  const refresh = () =>
    api
      .get(`booking/get-booking/${id}`)
      .then((res) => setBooking((b) => (b?._id === res.data.data._id ? res.data.data : b)))
      .catch((err) => console.error("Failed to refresh booking:", err));
  useLiveEvent("notification", (n) => {
    if (n.booking === id) refresh();
  });
  useLiveEvent("connect", refresh);

  useEffect(() => {
    if (!booking) return;
    if (booking.status !== "confirmed" && booking.status !== "payment_done")
      return;

    const now = new Date();
    const checkOut = new Date(booking.checkOut);

    if (now >= checkOut) {
      // Auto-complete the booking
      api
        .patch(`booking/update-status/${booking._id}`, { status: "completed" })
        .then(() => {
          setBooking((prev) => ({ ...prev, status: "completed" }));
          showToast("Stay completed. We hope you had a wonderful experience!");
        })
        .catch(() => {
          // Silently fail — backend can handle this via a cron job too
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?._id, booking?.status, booking?.checkOut]);

  // ── Toast ────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Accept / Reject (owner) ──────────────────────────────────
  const handleStatusAction = async (newStatus) => {
    setActionLoading(newStatus);
    try {
      await api.patch(`booking/update-status/${booking._id}`, {
        status: newStatus,
      });
      setBooking((b) => ({ ...b, status: newStatus }));
      showToast(
        newStatus === "confirmed"
          ? "Booking confirmed successfully."
          : "Booking rejected.",
        newStatus === "confirmed" ? "success" : "error",
      );
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          `Failed to ${newStatus === "confirmed" ? "accept" : "reject"} booking.`,
        "error",
      );
    } finally {
      setActionLoading(null);
      setShowReject(false);
    }
  };

  // ── Cancel ───────────────────────────────────────────────────
  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.patch(`/booking/update-status/${booking._id}`, {
        status: "cancelled",
      });
      setBooking((b) => ({ ...b, status: "cancelled" }));
      showToast("Booking cancelled successfully.");
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to cancel booking.",
        "error",
      );
    } finally {
      setCancelling(false);
      setShowCancel(false);
    }
  };

  // ── Review ───────────────────────────────────────────────────
  const handleReviewSubmit = async () => {
    if (!review.text.trim()) return;
    setSubmittingReview(true);
    try {
      await api.post(`/review/create`, {
        bookingId: booking._id,
        propertyId: booking.property._id,
        ...review,
      });
      setBooking((b) => ({ ...b, review }));
      showToast("Review submitted! Thank you.");
      setShowReview(false);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to submit review.",
        "error",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // ── Derived ──────────────────────────────────────────────────
  const status = booking?.status;
  const canOwnerAct = isOwner && status === "pending";
  const paymentDone =
    booking?.paymentStatus === "paid" || status === "payment_done";
  const { units, duration } = booking ? stayLength(booking) : {};

  const goToPayment = () =>
    navigate("/payment", {
      state: {
        invoice: {
          id: `INV-${booking._id.slice(-6).toUpperCase()}`,
          tenant: booking.tenant?.fullName,
          property: booking.property?.title,
          amount: booking.priceBreakdown?.totalAmount ?? 0,
          dueDate: fmtDate(booking.checkIn),
          status: "pending",
          period: `${fmtDate(booking.checkIn)} – ${fmtDate(booking.checkOut)}`,
          bookingId: booking._id,
        },
      },
    });

  const ownerActions = {
    actionLoading,
    onAccept: () => handleStatusAction("confirmed"),
    onReject: () => setShowReject(true),
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--d-bg)",
        color: "var(--d-text)",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      {/* ── Topbar ──────────────────────────────────────────── */}
      <BookingTopbar
        booking={booking}
        canOwnerAct={canOwnerAct}
        {...ownerActions}
      />

      {/* ── Body ────────────────────────────────────────────── */}
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "2rem 1.75rem 6rem",
        }}
      >
        {loading ? (
          <div
            className="stack-phone"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 340px",
              gap: "1.5rem",
            }}
          >
            <div>
              <SkeletonCard lines={5} />
              <SkeletonCard lines={4} />
              <SkeletonCard lines={3} />
            </div>
            <div>
              <SkeletonCard lines={4} />
              <SkeletonCard lines={3} />
            </div>
          </div>
        ) : !booking ? (
          <p
            style={{
              textAlign: "center",
              color: "var(--d-text2)",
              padding: "4rem 0",
            }}
          >
            This booking could not be loaded. It may not exist, or you may not
            have access to it.
          </p>
        ) : (
          <div
            className="stack-phone"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 340px",
              gap: "1.5rem",
              alignItems: "start",
            }}
          >
            {/* ══ LEFT COLUMN ══════════════════════════════════ */}
            <div>
              {canOwnerAct && (
                <OwnerActionBanner booking={booking} {...ownerActions} />
              )}
              <BookingSummaryCard
                booking={booking}
                duration={duration}
                paymentDone={paymentDone}
                onPay={goToPayment}
              />
              <PropertyInfoCard booking={booking} />
              <BookingTimeline
                booking={booking}
                isTenant={isTenant}
                paymentDone={paymentDone}
              />

              {isOwner && booking.tenant && (
                <ContactCard
                  title="Tenant information"
                  person={booking.tenant}
                  role="Tenant"
                  accent="terracotta"
                >
                  {booking.property && <MessageButton booking={booking} isOwner />}
                </ContactCard>
              )}
              {isTenant && booking.property?.owner && (
                <ContactCard
                  title="Property owner"
                  person={booking.owner}
                  role="Property owner"
                  accent="gold"
                >
                  <MessageButton booking={booking} />
                </ContactCard>
              )}

              {isTenant &&
                status === "completed" &&
                !booking.review &&
                !showReview && (
                  <ReviewPrompt onWrite={() => setShowReview(true)} />
                )}
              {showReview && (
                <ReviewForm
                  review={review}
                  setReview={setReview}
                  submitting={submittingReview}
                  onSubmit={handleReviewSubmit}
                  onClose={() => setShowReview(false)}
                />
              )}
              {booking.review && <SubmittedReview review={booking.review} />}
            </div>

            {/* ══ RIGHT COLUMN ═════════════════════════════════ */}
            <div style={{ position: "sticky", top: 72 }}>
              <PriceBreakdownCard
                booking={booking}
                units={units}
                duration={duration}
              />
              <QuickInfoCard booking={booking} duration={duration} />
              <StatusCard status={status} />
              <ActionsCard
                booking={booking}
                canOwnerAct={canOwnerAct}
                canPay={isTenant && status === "confirmed" && !paymentDone}
                canCancel={["pending", "confirmed"].includes(status)}
                onPay={goToPayment}
                onCancel={() => setShowCancel(true)}
                {...ownerActions}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Cancel modal ─────────────────────────────────────── */}
      {showCancel && ["pending", "confirmed"].includes(status) && (
        <CancelModal
          property={booking?.property}
          onConfirm={handleCancel}
          onClose={() => setShowCancel(false)}
          loading={cancelling}
        />
      )}

      {/* ── Reject modal ─────────────────────────────────────── */}
      {showReject && (
        <RejectModal
          property={booking?.property}
          onConfirm={() => handleStatusAction("rejected")}
          onClose={() => setShowReject(false)}
          loading={actionLoading === "rejected"}
        />
      )}

      {/* ── Toast ────────────────────────────────────────────── */}
      <Toast toast={toast} />
    </div>
  );
}

// ─── CancelModal ──────────────────────────────────────────────
export function CancelModal({ property, onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className="bg-[var(--d-bg2)] border border-[var(--d-border)] rounded-[18px] p-8 w-[420px] max-w-full"
        style={{ animation: "fadeUp 0.2s ease both" }}
      >
        {/* Icon */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-lg mb-5"
          style={{
            background: "rgba(139,64,64,0.12)",
            border: "1px solid rgba(139,64,64,0.25)",
          }}
        >
          ✕
        </div>

        <h2
          className="text-[1.5rem] text-[var(--d-text)] mb-2 leading-tight"
          style={{ fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}
        >
          Cancel this booking?
        </h2>
        <p className="text-[0.82rem] text-[var(--d-text2)] leading-relaxed mb-6">
          You are about to cancel your booking at{" "}
          <strong className="text-[var(--d-text)] font-medium">
            {property?.title}
          </strong>
          . This action is permanent and cannot be undone.
        </p>

        {/* Warning box */}
        <div
          className="rounded-[10px] px-4 py-3 mb-6"
          style={{
            background: "rgba(139,64,64,0.07)",
            border: "1px solid rgba(139,64,64,0.15)",
          }}
        >
          <div
            className="text-[0.75rem] font-medium mb-1"
            style={{ color: "#e07070" }}
          >
            ⚠ Cancellation notice
          </div>
          <div className="text-[0.76rem] text-[var(--d-text3)] leading-snug">
            Refunds are subject to the property's cancellation policy. Please
            review the terms before proceeding.
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-[10px] bg-[var(--d-bg3)] border border-[var(--d-border)] text-[var(--d-text2)] text-[0.85rem] cursor-pointer"
            style={{ fontFamily: "DM Sans, sans-serif" }}
          >
            Keep booking
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-[10px] border-none text-[0.85rem] font-medium transition-all duration-150"
            style={{
              fontFamily: "DM Sans, sans-serif",
              background: loading ? "var(--d-bg4)" : "rgba(139,64,64,0.85)",
              color: loading ? "var(--d-text3)" : "#fff",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Cancelling…" : "Yes, cancel booking"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── RejectModal ──────────────────────────────────────────────
export function RejectModal({ property, onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className="bg-[var(--d-bg2)] border border-[var(--d-border)] rounded-[18px] p-8 w-[420px] max-w-full"
        style={{ animation: "fadeUp 0.2s ease both" }}
      >
        {/* Icon */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-lg mb-5"
          style={{
            background: "rgba(139,64,64,0.12)",
            border: "1px solid rgba(139,64,64,0.25)",
            color: "#e07070",
          }}
        >
          ✕
        </div>

        <h2
          className="text-[1.5rem] text-[var(--d-text)] mb-2 leading-tight"
          style={{ fontFamily: "Cormorant Garamond, serif", fontWeight: 400 }}
        >
          Reject this booking?
        </h2>
        <p className="text-[0.82rem] text-[var(--d-text2)] leading-relaxed mb-6">
          You are about to reject the booking request for{" "}
          <strong className="text-[var(--d-text)] font-medium">
            {property?.title}
          </strong>
          . The tenant will be notified of this decision.
        </p>

        {/* Warning box */}
        <div
          className="rounded-[10px] px-4 py-3 mb-6"
          style={{
            background: "rgba(139,64,64,0.07)",
            border: "1px solid rgba(139,64,64,0.15)",
          }}
        >
          <div
            className="text-[0.75rem] font-medium mb-1"
            style={{ color: "#e07070" }}
          >
            ⚠ Note
          </div>
          <div className="text-[0.76rem] text-[var(--d-text3)] leading-snug">
            Rejected bookings cannot be reinstated. The tenant may submit a new
            request if the property remains available.
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-[10px] bg-[var(--d-bg3)] border border-[var(--d-border)] text-[var(--d-text2)] text-[0.85rem] cursor-pointer"
            style={{ fontFamily: "DM Sans, sans-serif" }}
          >
            Go back
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-[10px] border-none text-[0.85rem] font-medium transition-all duration-150"
            style={{
              fontFamily: "DM Sans, sans-serif",
              background: loading ? "var(--d-bg4)" : "rgba(139,64,64,0.85)",
              color: loading ? "var(--d-text3)" : "#fff",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Rejecting…" : "Yes, reject booking"}
          </button>
        </div>
      </div>
    </div>
  );
}

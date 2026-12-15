// Shared layout of the two confirmation popups below
function ActionModal({
  iconColor,
  title,
  children,
  noticeTitle,
  notice,
  closeLabel,
  confirmLabel,
  loadingLabel,
  onConfirm,
  onClose,
  loading,
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.72)",
        backdropFilter: "blur(5px)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        style={{
          background: "var(--d-bg2)",
          border: "1px solid var(--d-border)",
          borderRadius: 18,
          padding: "2rem 1.75rem",
          width: 420,
          maxWidth: "100%",
          animation: "fadeUp 0.2s ease both",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: "rgba(139,64,64,0.12)",
            border: "1px solid rgba(139,64,64,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.25rem",
            fontSize: "1.1rem",
            color: iconColor,
          }}
        >
          ✕
        </div>

        <div
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1.5rem",
            color: "var(--d-text)",
            marginBottom: 8,
            lineHeight: 1.2,
          }}
        >
          {title}
        </div>
        <p
          style={{
            fontSize: "0.82rem",
            color: "var(--d-text2)",
            lineHeight: 1.65,
            marginBottom: "1.5rem",
          }}
        >
          {children}
        </p>

        <div
          style={{
            background: "rgba(139,64,64,0.07)",
            border: "1px solid rgba(139,64,64,0.15)",
            borderRadius: 10,
            padding: "0.75rem 1rem",
            marginBottom: "1.5rem",
          }}
        >
          <div
            style={{
              fontSize: "0.75rem",
              color: "#e07070",
              fontWeight: 500,
              marginBottom: 4,
            }}
          >
            ⚠ {noticeTitle}
          </div>
          <div
            style={{
              fontSize: "0.76rem",
              color: "var(--d-text3)",
              lineHeight: 1.55,
            }}
          >
            {notice}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "0.7rem",
              borderRadius: 10,
              background: "var(--d-bg3)",
              border: "1px solid var(--d-border)",
              color: "var(--d-text2)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            {closeLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              flex: 1,
              padding: "0.7rem",
              borderRadius: 10,
              background: loading ? "var(--d-bg4)" : "rgba(139,64,64,0.85)",
              border: "none",
              color: loading ? "var(--d-text3)" : "#fff",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.85rem",
              fontWeight: 500,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.15s",
            }}
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function PropertyName({ property }) {
  return (
    <strong style={{ color: "var(--d-text)", fontWeight: 500 }}>
      {property?.title}
    </strong>
  );
}

export function CancelModal({ property, ...modal }) {
  return (
    <ActionModal
      {...modal}
      title="Cancel this booking?"
      noticeTitle="Cancellation notice"
      notice="Refunds are subject to the property's cancellation policy. Please review the terms before proceeding."
      closeLabel="Keep booking"
      confirmLabel="Yes, cancel booking"
      loadingLabel="Cancelling…"
    >
      You are about to cancel your booking at{" "}
      <PropertyName property={property} />. This action is permanent and cannot
      be undone.
    </ActionModal>
  );
}

export function RejectModal({ property, ...modal }) {
  return (
    <ActionModal
      {...modal}
      iconColor="#e07070"
      title="Reject this booking?"
      noticeTitle="Note"
      notice="Rejected bookings cannot be reinstated. The tenant may submit a new request if the property remains available."
      closeLabel="Go back"
      confirmLabel="Yes, reject booking"
      loadingLabel="Rejecting…"
    >
      You are about to reject the booking request for{" "}
      <PropertyName property={property} />. The tenant will be notified of this
      decision.
    </ActionModal>
  );
}

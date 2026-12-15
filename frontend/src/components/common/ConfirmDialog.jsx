import { useEffect } from "react";

export default function ConfirmDialog({ title, children, confirmLabel, busy, error, onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="billing-modal-overlay" onClick={onCancel}>
      <div
        className="billing-modal-box"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ width: 420 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontSize: "1.05rem", fontWeight: 500, color: "var(--d-text)", marginBottom: "0.6rem" }}>
          {title}
        </div>
        <div style={{ fontSize: "0.84rem", lineHeight: 1.6, color: "var(--d-text2)" }}>{children}</div>
        {error && <p style={{ fontSize: "0.8rem", color: "#e07070", marginTop: "0.9rem" }}>{error}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "1.4rem" }}>
          <button className="up-btn-cancel" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="up-danger-btn" onClick={onConfirm} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// One message at a time, bottom right. `toast` is { msg, type } or null.
export default function Toast({ toast }) {
  if (!toast) return null;
  const isOk = toast.type !== "error";
  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.75rem",
        right: "1.75rem",
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "0.75rem 1.2rem",
        borderRadius: 11,
        background: isOk ? "rgba(78,124,95,0.96)" : "rgba(139,64,64,0.96)",
        border: `1px solid ${isOk ? "rgba(78,124,95,0.45)" : "rgba(139,64,64,0.45)"}`,
        color: "#fff",
        fontSize: "0.82rem",
        fontWeight: 500,
        boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
        animation: "toastIn 0.3s ease both",
        fontFamily: "DM Sans, sans-serif",
        maxWidth: 320,
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: isOk
            ? "rgba(106,191,133,0.25)"
            : "rgba(224,112,112,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.6rem",
          flexShrink: 0,
        }}
      >
        {isOk ? "✓" : "✕"}
      </span>
      {toast.msg}
    </div>
  );
}

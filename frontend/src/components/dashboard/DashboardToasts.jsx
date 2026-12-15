export default function DashboardToasts({ toasts }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        zIndex: 999,
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0.65rem 1rem",
            borderRadius: 10,
            fontSize: "0.82rem",
            background:
              t.type === "success"
                ? "rgba(78,124,95,0.95)"
                : "rgba(139,64,64,0.95)",
            color: "#fff",
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
            animation: "fadeUp 0.3s ease both",
          }}
        >
          {t.type === "success" ? "✓" : "✕"} {t.msg}
        </div>
      ))}
    </div>
  );
}

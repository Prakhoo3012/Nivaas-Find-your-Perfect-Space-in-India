import { timeAgo } from "../../utils/helpers";

function NotifRow({ notif: n, onOpen }) {
  const icons = {
    booking: "📅",
    payment: "💳",
  };
  return (
    <button
      onClick={() => onOpen(n)}
      style={{
        display: "flex",
        width: "100%",
        gap: "0.75rem",
        padding: "0.75rem 0",
        border: "none",
        borderBottom: "1px solid var(--d-border)",
        fontFamily: "inherit",
        textAlign: "left",
        cursor: "pointer",
        background: !n.read ? "rgba(192,90,40,0.04)" : "transparent",
        borderRadius: !n.read ? 6 : 0,
      }}
    >
      {!n.read && (
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--terracotta)",
            flexShrink: 0,
            marginTop: 6,
          }}
        />
      )}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          background: "var(--d-bg3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: "0.85rem",
        }}
      >
        {icons[n.type] || "📌"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span
            style={{
              fontSize: "0.82rem",
              fontWeight: 500,
              color: "var(--d-text)",
            }}
          >
            {n.title}
          </span>
          <span
            style={{
              fontSize: "0.65rem",
              color: "var(--d-text3)",
              flexShrink: 0,
            }}
          >
            {timeAgo(n.createdAt)}
          </span>
        </div>
        <div
          style={{ fontSize: "0.75rem", color: "var(--d-text3)", marginTop: 2 }}
        >
          {n.body}
        </div>
      </div>
    </button>
  );
}

export {NotifRow}
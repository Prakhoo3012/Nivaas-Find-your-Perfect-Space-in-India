import { initials } from "../../utils/helpers";
import Skeleton from "../common/Skeleton";
import { STATUS_CONFIG } from "../../constants/booking";

export function StatusBadge({ status, large }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: large ? "6px 16px" : "4px 12px",
        borderRadius: 20,
        fontSize: large ? "0.78rem" : "0.68rem",
        fontWeight: 600,
        letterSpacing: "0.07em",
        textTransform: "uppercase",
        background: cfg.bg,
        color: cfg.dot,
        border: `1px solid ${cfg.border}`,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: cfg.dot,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
      {cfg.label}
    </span>
  );
}

export function InfoRow({ label, value, accent, mono }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0.55rem 0",
        borderBottom: "1px solid var(--d-border)",
      }}
    >
      <span
        style={{ fontSize: "0.76rem", color: "var(--d-text3)", flexShrink: 0 }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "0.82rem",
          fontWeight: 500,
          color: accent || "var(--d-text)",
          fontFamily: mono ? "monospace" : "inherit",
          textAlign: "right",
          marginLeft: "1rem",
        }}
      >
        {value}
      </span>
    </div>
  );
}

export function Card({ children, style, delay = 0 }) {
  return (
    <div
      style={{
        background: "var(--d-bg2)",
        border: "1px solid var(--d-border)",
        borderRadius: 14,
        overflow: "hidden",
        marginBottom: "1.25rem",
        animation: `fadeUp 0.4s ease ${delay}s both`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, right, icon }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.9rem 1.25rem",
        borderBottom: "1px solid var(--d-border)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {icon && (
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              background: "var(--d-bg3)",
              border: "1px solid var(--d-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.65rem",
              color: "var(--d-text3)",
            }}
          >
            {icon}
          </span>
        )}
        <span
          style={{
            fontSize: "0.84rem",
            fontWeight: 500,
            color: "var(--d-text)",
            letterSpacing: "0.01em",
          }}
        >
          {title}
        </span>
      </div>
      {right}
    </div>
  );
}

export function CardBody({ children, pad = "1rem 1.25rem" }) {
  return <div style={{ padding: pad }}>{children}</div>;
}

export function SkeletonCard({ lines = 4 }) {
  return (
    <div
      style={{
        background: "var(--d-bg2)",
        border: "1px solid var(--d-border)",
        borderRadius: 14,
        padding: "1.25rem",
        marginBottom: "1.25rem",
      }}
    >
      <Skeleton h={14} w="38%" style={{ marginBottom: 18 }} />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          h={12}
          w={i % 3 === 2 ? "70%" : "100%"}
          style={{ marginBottom: 10 }}
        />
      ))}
    </div>
  );
}

export function Avatar({ name, accent = "gold" }) {
  const colors = {
    gold: {
      bg: "rgba(200,169,110,0.12)",
      border: "rgba(200,169,110,0.28)",
      text: "var(--gold)",
    },
    terracotta: {
      bg: "rgba(192,90,40,0.12)",
      border: "rgba(192,90,40,0.28)",
      text: "var(--terracotta)",
    },
    sage: {
      bg: "rgba(94,114,82,0.12)",
      border: "rgba(94,114,82,0.28)",
      text: "var(--sage2)",
    },
  };
  const c = colors[accent] || colors.gold;
  return (
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: "50%",
        background: c.bg,
        border: `1.5px solid ${c.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "1.1rem",
        color: c.text,
      }}
    >
      {initials(name)}
    </div>
  );
}

export function Divider({ label }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        margin: "0.85rem 0",
      }}
    >
      {label && (
        <span
          style={{
            fontSize: "0.65rem",
            color: "var(--d-text3)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            flexShrink: 0,
          }}
        >
          {label}
        </span>
      )}
      <div style={{ height: 1, flex: 1, background: "var(--d-border)" }} />
    </div>
  );
}

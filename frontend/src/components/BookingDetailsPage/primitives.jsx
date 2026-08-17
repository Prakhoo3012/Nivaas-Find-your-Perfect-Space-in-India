import { useState } from "react";
import { STATUS_CONFIG } from "./BookingDetailsPageConstants/bookingConfig.js";
import { initials } from "./BookingDetailsPageUtils/bookingHelpers.js";

// ─── StatusBadge ──────────────────────────────────────────────
export function StatusBadge({ status, large }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-widest border`}
      style={{
        padding: large ? "6px 16px" : "4px 12px",
        fontSize: large ? "0.78rem" : "0.68rem",
        background: cfg.bg,
        color: cfg.dot,
        border: `1px solid ${cfg.border}`,
      }}
    >
      <span
        className="inline-block flex-shrink-0 rounded-full"
        style={{ width: 6, height: 6, background: cfg.dot }}
      />
      {cfg.label}
    </span>
  );
}

// ─── InfoRow ──────────────────────────────────────────────────
export function InfoRow({ label, value, accent, mono }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-[var(--d-border)]">
      <span className="text-[0.76rem] text-[var(--d-text3)] flex-shrink-0">
        {label}
      </span>
      <span
        className="text-[0.82rem] font-medium text-right ml-4"
        style={{
          color: accent || "var(--d-text)",
          fontFamily: mono ? "monospace" : "inherit",
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────
export function Card({ children, className = "", delay = 0, style = {} }) {
  return (
    <div
      className={`bg-[var(--d-bg2)] border border-[var(--d-border)] rounded-[14px] overflow-hidden mb-5 ${className}`}
      style={{ animation: `fadeUp 0.4s ease ${delay}s both`, ...style }}
    >
      {children}
    </div>
  );
}

// ─── CardHeader ───────────────────────────────────────────────
export function CardHeader({ title, right, icon }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--d-border)]">
      <div className="flex items-center gap-2">
        {icon && (
          <span className="w-6 h-6 rounded-md bg-[var(--d-bg3)] border border-[var(--d-border)] flex items-center justify-center text-[0.65rem] text-[var(--d-text3)]">
            {icon}
          </span>
        )}
        <span className="text-[0.84rem] font-medium text-[var(--d-text)] tracking-[0.01em]">
          {title}
        </span>
      </div>
      {right}
    </div>
  );
}

// ─── CardBody ─────────────────────────────────────────────────
export function CardBody({ children, pad = "1rem 1.25rem" }) {
  return <div style={{ padding: pad }}>{children}</div>;
}

// ─── Skeleton ─────────────────────────────────────────────────
export function Skeleton({ h = 18, w = "100%", r = 6, style = {} }) {
  return (
    <div
      className="animate-[shimmer_1.4s_infinite]"
      style={{
        height: h,
        width: w,
        borderRadius: r,
        background:
          "linear-gradient(90deg,var(--d-bg3) 25%,var(--d-bg4) 50%,var(--d-bg3) 75%)",
        backgroundSize: "400px 100%",
        ...style,
      }}
    />
  );
}

// ─── SkeletonCard ─────────────────────────────────────────────
export function SkeletonCard({ lines = 4 }) {
  return (
    <div className="bg-[var(--d-bg2)] border border-[var(--d-border)] rounded-[14px] p-5 mb-5">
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

// ─── Divider ──────────────────────────────────────────────────
export function Divider({ label }) {
  return (
    <div className="flex items-center gap-2.5 my-3.5">
      {label && (
        <span className="text-[0.65rem] text-[var(--d-text3)] uppercase tracking-widest flex-shrink-0">
          {label}
        </span>
      )}
      <div className="h-px flex-1 bg-[var(--d-border)]" />
    </div>
  );
}

// ─── StarRating ───────────────────────────────────────────────
export function StarRating({ value, onChange, size = "1.4rem" }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(null)}
          className="bg-transparent border-none p-px transition-all duration-100"
          style={{
            cursor: onChange ? "pointer" : "default",
            fontSize: size,
            color: star <= (hovered ?? value) ? "#E8C96E" : "var(--d-bg4)",
            transform: hovered === star ? "scale(1.15)" : "scale(1)",
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────
export function Toast({ toast }) {
  if (!toast) return null;
  const isOk = toast.type !== "error";
  return (
    <div
      className="fixed bottom-7 right-7 z-[999] flex items-center gap-2.5 px-5 py-3 rounded-[11px] text-white text-[0.82rem] font-medium max-w-xs"
      style={{
        background: isOk ? "rgba(78,124,95,0.96)" : "rgba(139,64,64,0.96)",
        border: `1px solid ${isOk ? "rgba(78,124,95,0.45)" : "rgba(139,64,64,0.45)"}`,
        boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
        animation: "toastIn 0.3s ease both",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      <span
        className="w-[18px] h-[18px] rounded-full flex items-center justify-center text-[0.6rem] flex-shrink-0"
        style={{
          background: isOk
            ? "rgba(106,191,133,0.25)"
            : "rgba(224,112,112,0.25)",
        }}
      >
        {isOk ? "✓" : "✕"}
      </span>
      {toast.msg}
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────
export function Avatar({ name }) {
  return (
    <div
      className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-[1.1rem] flex-shrink-0"
      style={{
        background: "rgba(192,90,40,0.12)",
        border: "1.5px solid rgba(192,90,40,0.25)",
        fontFamily: "Cormorant Garamond, serif",
        color: "var(--terracotta)",
      }}
    >
      {initials(name)}
    </div>
  );
}

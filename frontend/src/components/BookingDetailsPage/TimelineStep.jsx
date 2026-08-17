// ─── TimelineStep ─────────────────────────────────────────────
export function TimelineStep({ label, date, done, active, last }) {
  const color = done ? "#6abf85" : active ? "var(--gold)" : "var(--d-text3)";

  return (
    <div className="flex gap-3 relative">
      {/* Left: dot + connector */}
      <div className="flex flex-col items-center flex-shrink-0 w-7">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[0.68rem] font-bold z-10 flex-shrink-0"
          style={{
            background: done
              ? "rgba(78,124,95,0.12)"
              : active
                ? "rgba(200,169,110,0.12)"
                : "var(--d-bg3)",
            border: `1.5px solid ${color}`,
            color,
          }}
        >
          {done ? "✓" : active ? "●" : "○"}
        </div>
        {!last && (
          <div
            className="w-px flex-1 mt-1 min-h-[20px]"
            style={{
              background: done ? "rgba(106,191,133,0.3)" : "var(--d-border)",
            }}
          />
        )}
      </div>

      {/* Right: text */}
      <div className={`pt-1.5 ${last ? "pb-0" : "pb-4"}`}>
        <div
          className="text-[0.82rem]"
          style={{
            fontWeight: done || active ? 500 : 400,
            color,
          }}
        >
          {label}
        </div>
        {date && (
          <div className="text-[0.7rem] text-[var(--d-text3)] mt-0.5">
            {date}
          </div>
        )}
      </div>
    </div>
  );
}

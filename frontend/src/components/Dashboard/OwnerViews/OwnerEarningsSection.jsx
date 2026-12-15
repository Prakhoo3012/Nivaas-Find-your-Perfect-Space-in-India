import { useState, useMemo } from "react";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getRange(filter) {
  const now = new Date();
  if (filter === "thisMonth") {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59),
    };
  }
  if (filter === "lastMonth") {
    return {
      start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      end: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59),
    };
  }
  return { start: new Date(0), end: new Date(8.64e15) };
}

function fmt(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAmount(b) {
  return (
    b.priceBreakdown?.totalAmount ?? b.totalAmount ?? b.total ?? b.amount ?? b.price ?? b.listing?.price ?? 0
  );
}

function statusColor(status) {
  const map = {
    confirmed: "#4ade80",
    payment_done: "#2dd4bf",
    completed: "#22c55e",
    cancelled: "#f87171",
    pending: "#fbbf24",
    rejected: "#ef4444",
  };
  return map[(status || "").toLowerCase()] ?? "#6b7280";
}

function buildChartData(bookings) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      label: d.toLocaleString("en-IN", { month: "short" }),
      year: d.getFullYear(),
      month: d.getMonth(),
      total: 0,
      count: 0,
    };
  });
  bookings
    .filter((b) =>
      ["confirmed", "payment_done", "completed"].includes((b.status || "").toLowerCase()),
    )
    .forEach((b) => {
      const d = new Date(b.createdAt ?? b.checkIn ?? b.startDate ?? 0);
      const slot = months.find(
        (m) => m.month === d.getMonth() && m.year === d.getFullYear(),
      );
      if (slot) {
        slot.total += getAmount(b);
        slot.count += 1;
      }
    });
  return months;
}

// ─── Dark tokens ──────────────────────────────────────────────────────────────
const D = {
  bg: "#0d0f12",
  surface: "#13161b",
  card: "#181c22",
  cardHover: "#1e2330",
  border: "#252a35",
  borderFaint: "#1c2028",
  text: "#e8eaf0",
  muted: "#5a6480",
  dim: "#3a4060",
  accent: "#e8703a",
  accentLo: "rgba(232,112,58,0.12)",
  gold: "#d4a94a",
  goldLo: "rgba(212,169,74,0.12)",
  violet: "#8b7cf8",
  violetLo: "rgba(139,124,248,0.12)",
  amber: "#fbbf24",
  amberLo: "rgba(251,191,36,0.12)",
};

// ─── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent, accentLo }) {
  return (
    <div
      style={{
        background: D.card,
        border: `1px solid ${D.border}`,
        borderRadius: 16,
        padding: "1.3rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: 5,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${accent}, ${accent}88, transparent)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -30,
          right: -20,
          width: 100,
          height: 100,
          background: accentLo,
          borderRadius: "50%",
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />
      <span
        style={{
          fontSize: "0.68rem",
          color: D.muted,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          fontWeight: 700,
          fontFamily: "DM Sans, sans-serif",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "1.65rem",
          fontWeight: 800,
          color: D.text,
          lineHeight: 1.1,
          fontFamily: "DM Sans, sans-serif",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </span>
      {sub && (
        <span
          style={{
            fontSize: "0.73rem",
            color: D.muted,
            fontFamily: "DM Sans, sans-serif",
          }}
        >
          {sub}
        </span>
      )}
    </div>
  );
}

// ─── BarChart ─────────────────────────────────────────────────────────────────
function BarChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <div
      style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 130 }}
    >
      {data.map((d, i) => {
        const isHovered = hovered === i;
        const barH = Math.max((d.total / max) * 100, d.total > 0 ? 6 : 2);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              height: "100%",
              justifyContent: "flex-end",
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              style={{
                fontSize: "0.65rem",
                fontWeight: 700,
                color: D.accent,
                fontFamily: "DM Sans, sans-serif",
                opacity: isHovered && d.total > 0 ? 1 : 0,
                transition: "opacity 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              {fmt(d.total)}
            </div>
            <div
              style={{
                width: "100%",
                height: `${barH}px`,
                background:
                  d.total > 0
                    ? isHovered
                      ? `linear-gradient(180deg, ${D.accent} 0%, ${D.accent}99 100%)`
                      : `linear-gradient(180deg, ${D.accent}cc 0%, ${D.accent}44 100%)`
                    : D.borderFaint,
                borderRadius: "6px 6px 3px 3px",
                transition:
                  "height 0.45s cubic-bezier(.34,1.56,.64,1), background 0.2s",
                boxShadow:
                  isHovered && d.total > 0
                    ? `0 0 16px ${D.accent}55, 0 0 4px ${D.accent}88`
                    : "none",
              }}
            />
            <span
              style={{
                fontSize: "0.63rem",
                color: isHovered ? D.text : D.muted,
                fontWeight: 600,
                fontFamily: "DM Sans, sans-serif",
                transition: "color 0.15s",
              }}
            >
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function OwnerEarningsSection({ allRequests = [] }) {
  // Guests' bookings of this owner's properties, not the owner's own trips
  const bookings = allRequests;
  const [filter, setFilter] = useState("thisMonth");
  const { start, end } = getRange(filter);

  const earned = useMemo(
    () =>
      bookings.filter((b) =>
        ["confirmed", "payment_done", "completed"].includes((b.status || "").toLowerCase()),
      ),
    [bookings],
  );

  const filtered = useMemo(
    () =>
      earned.filter((b) => {
        const d = new Date(b.createdAt ?? b.checkIn ?? b.startDate ?? 0);
        return d >= start && d <= end;
      }),
    [earned, start, end],
  );

  const totalEarned = filtered.reduce((s, b) => s + getAmount(b), 0);
  const allTimeTotal = earned.reduce((s, b) => s + getAmount(b), 0);
  const pendingPayout = allRequests
    .filter((r) => (r.status || "").toLowerCase() === "pending")
    .reduce((s, r) => s + getAmount(r), 0);
  const avgBooking = filtered.length > 0 ? totalEarned / filtered.length : 0;
  const chartData = buildChartData(bookings);

  const recent = [...filtered]
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? b.checkIn ?? 0) -
        new Date(a.createdAt ?? a.checkIn ?? 0),
    )
    .slice(0, 5);

  const filterLabels = {
    thisMonth: "This Month",
    lastMonth: "Last Month",
    allTime: "All Time",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "1.2rem",
              fontWeight: 800,
              color: D.text,
              letterSpacing: "-0.02em",
            }}
          >
            Earnings
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: "0.77rem", color: D.muted }}>
            Revenue from confirmed & completed bookings
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: 4,
            background: D.surface,
            border: `1px solid ${D.border}`,
            borderRadius: 12,
            padding: 4,
          }}
        >
          {Object.entries(filterLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                padding: "0.3rem 0.95rem",
                borderRadius: 8,
                border: "none",
                background:
                  filter === key
                    ? `linear-gradient(135deg, ${D.accent}, ${D.accent}cc)`
                    : "transparent",
                color: filter === key ? "#fff" : D.muted,
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.74rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: filter === key ? `0 2px 12px ${D.accent}55` : "none",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "1rem",
        }}
      >
        <StatCard
          label={`${filterLabels[filter]} Revenue`}
          value={fmt(totalEarned)}
          sub={`${filtered.length} booking${filtered.length !== 1 ? "s" : ""}`}
          accent={D.accent}
          accentLo={D.accentLo}
        />
        <StatCard
          label="All-Time Revenue"
          value={fmt(allTimeTotal)}
          sub={`${earned.length} total bookings`}
          accent={D.gold}
          accentLo={D.goldLo}
        />
        <StatCard
          label="Avg per Booking"
          value={fmt(avgBooking)}
          sub={filterLabels[filter]}
          accent={D.violet}
          accentLo={D.violetLo}
        />
        <StatCard
          label="Pending Requests"
          value={fmt(pendingPayout)}
          sub="Awaiting confirmation"
          accent={D.amber}
          accentLo={D.amberLo}
        />
      </div>

      {/* Chart */}
      <div
        style={{
          background: D.card,
          border: `1px solid ${D.border}`,
          borderRadius: 16,
          padding: "1.4rem 1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1.25rem",
          }}
        >
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: D.muted,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            Revenue — Last 6 Months
          </span>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: D.accent,
              boxShadow: `0 0 8px ${D.accent}`,
            }}
          />
        </div>
        <BarChart data={chartData} />
      </div>

      {/* Table */}
      <div
        style={{
          background: D.card,
          border: `1px solid ${D.border}`,
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "1rem 1.5rem",
            borderBottom: `1px solid ${D.border}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: D.muted,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            Recent Earnings
          </span>
          <span
            style={{
              padding: "0.15rem 0.6rem",
              borderRadius: 20,
              background: D.accentLo,
              color: D.accent,
              fontSize: "0.68rem",
              fontWeight: 700,
            }}
          >
            {filterLabels[filter]}
          </span>
        </div>

        {recent.length === 0 ? (
          <div
            style={{
              padding: "3rem",
              textAlign: "center",
              color: D.dim,
              fontSize: "0.85rem",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: 10 }}>💰</div>
            No confirmed bookings in this period yet.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.82rem",
              }}
            >
              <thead>
                <tr style={{ background: D.surface }}>
                  {[
                    "Listing",
                    "Tenant",
                    "Date",
                    "Duration",
                    "Status",
                    "Amount",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "0.65rem 1rem",
                        textAlign: "left",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        fontSize: "0.68rem",
                        color: D.dim,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((b, i) => {
                  const amount = getAmount(b);
                  const status = b.status ?? "—";
                  const listingName =
                    b.property?.title ?? b.listing?.title ?? b.listingTitle ?? b.propertyName ?? "—";
                  const tenantName = b.tenant?.fullName ?? "—";
                  const date = b.createdAt ?? b.checkIn ?? b.startDate;
                  const checkIn = b.checkIn ?? b.startDate;
                  const checkOut = b.checkOut ?? b.endDate;
                  const nights =
                    checkIn && checkOut
                      ? Math.round(
                          (new Date(checkOut) - new Date(checkIn)) /
                            (1000 * 60 * 60 * 24),
                        )
                      : null;
                  const sc = statusColor(status);

                  return (
                    <tr
                      key={b._id ?? i}
                      style={{
                        borderTop: `1px solid ${D.borderFaint}`,
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = D.cardHover)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <td
                        style={{
                          padding: "0.8rem 1rem",
                          fontWeight: 700,
                          color: D.text,
                          maxWidth: 180,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {listingName}
                      </td>
                      <td style={{ padding: "0.8rem 1rem", color: "#9aa0b8" }}>
                        {tenantName}
                      </td>
                      <td
                        style={{
                          padding: "0.8rem 1rem",
                          color: D.muted,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {date ? fmtDate(date) : "—"}
                      </td>
                      <td style={{ padding: "0.8rem 1rem", color: D.muted }}>
                        {nights != null
                          ? `${nights} night${nights !== 1 ? "s" : ""}`
                          : "—"}
                      </td>
                      <td style={{ padding: "0.8rem 1rem" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "0.22rem 0.7rem",
                            borderRadius: 20,
                            fontSize: "0.68rem",
                            fontWeight: 800,
                            background: `${sc}18`,
                            color: sc,
                            textTransform: "capitalize",
                            border: `1px solid ${sc}33`,
                            letterSpacing: "0.03em",
                          }}
                        >
                          {status}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "0.8rem 1rem",
                          fontWeight: 800,
                          color: D.accent,
                          whiteSpace: "nowrap",
                          fontSize: "0.87rem",
                        }}
                      >
                        {amount > 0 ? fmt(amount) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// components/Dashboard/OwnerViews/OwnerBillingSection.jsx
import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ReceiptModal } from "./ReceiptModal";

// ── API call ──────────────────────────────────────────────────────────────────
async function markRequestPaid(requestId) {
  const res = await fetch(`/api/requests/${requestId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentStatus: "paid" }),
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to update payment status");
  return res.json();
}

// ── Mock payment methods ──────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  {
    id: 1,
    icon: "📱",
    name: "PhonePe UPI",
    detail: "rajesh@okicici",
    isDefault: true,
  },
  {
    id: 2,
    icon: "🏦",
    name: "HDFC Bank",
    detail: "A/C •••• 4521",
    isDefault: false,
  },
  {
    id: 3,
    icon: "💳",
    name: "ICICI Visa",
    detail: "•••• •••• •••• 9832",
    isDefault: false,
  },
];

// ── Derive invoices from requests ─────────────────────────────────────────────
function toInvoices(requests) {
  return requests.map((r, i) => ({
    id: r._id,
    // id: `INV-${String(i + 1).padStart(3, "0")}`,
    requestId: r._id,
    tenant: r.tenantName ?? r.tenant?.fullName ?? "Unknown",
    property:
      r.propertyTitle ?? r.listing?.title ?? r.property?.title ?? "Property",
    period: r.checkIn
      ? new Date(r.checkIn).toLocaleString("en-IN", {
          month: "short",
          year: "numeric",
        })
      : "—",
    dueDate: r.checkIn ? new Date(r.checkIn).toISOString().split("T")[0] : "—",
    amount: r.priceBreakdown.totalAmount ?? r.amount ?? 0,
    status:
      r.paymentStatus === "paid"
        ? "paid"
        : r.checkIn && new Date(r.checkIn) < new Date()
          ? "overdue"
          : "pending",
    raw: r,
  }));
}

// ── Monthly chart data ────────────────────────────────────────────────────────
function buildChartData(invoices) {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const map = {};
  invoices.forEach((inv) => {
    if (!inv.raw.checkIn) return;
    const key = months[new Date(inv.raw.checkIn).getMonth()];
    map[key] = (map[key] || 0) + inv.amount;
  });
  const now = new Date();
  return Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 7 + i, 1);
    const label = months[d.getMonth()];
    return { label, value: map[label] || 0 };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
export function OwnerBillingSection({ allRequests = [] }) {
    console.log("Owner Bill1: ", allRequests)
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [receiptInv, setReceiptInv] = useState(null);
  const [toast, setToast] = useState(null); // { msg, type: "success"|"error" }
  // Local overrides for optimistic status updates
  const [statusOverrides, setStatusOverrides] = useState({}); // { requestId: "paid" }

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Merge real requests with local status overrides
  const patchedRequests = useMemo(
    () =>
      allRequests.map((r) =>
        statusOverrides[r._id]
          ? { ...r, paymentStatus: statusOverrides[r._id] }
          : r,
      ),
    [allRequests, statusOverrides],
  );

  const invoices = useMemo(
    () => toInvoices(patchedRequests),
    [patchedRequests],
  );
  const chartData = useMemo(() => buildChartData(invoices), [invoices]);
  const maxVal = Math.max(...chartData.map((d) => d.value), 1);

  const filtered = useMemo(
    () =>
      invoices.filter((inv) => {
        const matchFilter = filter === "all" || inv.status === filter;
        const matchSearch =
          !search ||
          inv.tenant.toLowerCase().includes(search.toLowerCase()) ||
          inv.property.toLowerCase().includes(search.toLowerCase()) ||
          inv.id.toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchSearch;
      }),
    [invoices, filter, search],
  );
   console.log("Owner Bill2: ", filtered)

  // ── Action handlers ─────────────────────────────────────────────────────────

  const handlePayNow = useCallback(
    (inv) => {
      // Redirect to your existing payment page with the request ID
    //   navigate(`/payment/${inv.requestId}`);
      navigate(`/payment`);
    },
    [navigate],
  );

  const handleMarkPaid = useCallback(
    async (inv) => {
      // Optimistic update immediately
      setStatusOverrides((prev) => ({ ...prev, [inv.requestId]: "paid" }));
      try {
        await markRequestPaid(inv.requestId);
        showToast(`${inv.id} marked as paid`);
      } catch (err) {
        // Rollback on failure
        setStatusOverrides((prev) => {
          const next = { ...prev };
          delete next[inv.requestId];
          return next;
        });
        showToast("Failed to update — please try again", "error");
      }
    },
    [showToast],
  );

  const handleRemind = useCallback(
    (inv) => {
      showToast(`Reminder sent to ${inv.tenant}`);
    },
    [showToast],
  );

  return (
    <>
      {/* Receipt modal */}
      {receiptInv && (
        <ReceiptModal inv={receiptInv} onClose={() => setReceiptInv(null)} />
      )}

      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      <div
        style={{
          fontFamily: "'DM Sans', sans-serif",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        {/* ── Top row: chart + payment methods ─────────────────────────── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 300px",
            gap: "1.25rem",
          }}
        >
          {/* Bar chart */}
          <div style={card}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "0.5rem",
                height: 180,
                padding: "1.25rem 1.25rem 0",
              }}
            >
              {chartData.map((d, i) => {
                const pct = (d.value / maxVal) * 100;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      height: "100%",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.62rem",
                        color: "#9a8c6e",
                        marginBottom: "auto",
                      }}
                    >
                      {d.value > 0
                        ? d.value >= 1000
                          ? `${Math.round(d.value / 1000)}k`
                          : d.value
                        : ""}
                    </span>
                    <div
                      style={{
                        width: "100%",
                        height: `${Math.max(pct, 3)}%`,
                        background:
                          "linear-gradient(180deg, #c9a84c 0%, #7a5c10 100%)",
                        borderRadius: "4px 4px 0 0",
                        boxShadow:
                          d.value > 0
                            ? "0 0 10px rgba(201,168,76,0.2)"
                            : "none",
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                padding: "0.5rem 1.25rem 1.25rem",
              }}
            >
              {chartData.map((d, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: "0.68rem",
                    color: "#5a5040",
                  }}
                >
                  {d.label}
                </div>
              ))}
            </div>
          </div>

          {/* Payment methods */}
          <div
            style={{
              ...card,
              padding: "1.1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
            }}
          >
            {PAYMENT_METHODS.map((pm) => (
              <div key={pm.id} style={pmRow}>
                <div style={pmIcon}>{pm.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#e8dfc8",
                    }}
                  >
                    {pm.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: "#5a5040",
                      marginTop: 1,
                    }}
                  >
                    {pm.detail}
                  </div>
                </div>
                {pm.isDefault && <span style={defaultBadge}>Default</span>}
              </div>
            ))}
            <button style={addMethodBtn}>+ Add bank account or card</button>
          </div>
        </div>

        {/* ── Search + filter ───────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div style={searchWrap}>
            <span style={{ color: "#5a5040", fontSize: "0.82rem" }}>🔍</span>
            <input
              placeholder="Search invoices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInput}
            />
          </div>
          <div style={{ display: "flex", gap: "0.35rem" }}>
            {["all", "paid", "pending", "overdue"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  ...filterBtn,
                  ...(filter === f ? filterBtnActive : {}),
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ── Invoice table ─────────────────────────────────────────────── */}
        <div style={{ ...card, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #222018" }}>
                  {[
                    "INVOICE",
                    "TENANT",
                    "PROPERTY",
                    "PERIOD",
                    "DUE DATE",
                    "AMOUNT",
                    "STATUS",
                    "ACTIONS",
                  ].map((h) => (
                    <th key={h} style={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        padding: "3rem",
                        textAlign: "center",
                        color: "#5a5040",
                        fontSize: "0.85rem",
                      }}
                    >
                      🧾 No invoices found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((inv, i) => (
                    <InvoiceRow
                      key={inv.id}
                      inv={inv}
                      isLast={i === filtered.length - 1}
                      onReceipt={() => setReceiptInv(inv)}
                      onPayNow={() => handlePayNow(inv)}
                      onMarkPaid={() => handleMarkPaid(inv)}
                      onRemind={() => handleRemind(inv)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Invoice row ───────────────────────────────────────────────────────────────
function InvoiceRow({
  inv,
  isLast,
  onReceipt,
  onPayNow,
  onMarkPaid,
  onRemind,
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <tr
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderBottom: isLast ? "none" : "1px solid #1a1810",
        background: hovered ? "rgba(201,168,76,0.04)" : "transparent",
        transition: "background 0.15s",
      }}
    >
      <td style={{ ...td, color: "#c9a84c", fontWeight: 600 }}>{inv.id}</td>
      <td style={{ ...td, fontWeight: 600, color: "#e8dfc8" }}>{inv.tenant}</td>
      <td
        style={{
          ...td,
          color: "#9a8c6e",
          maxWidth: 150,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {inv.property}
      </td>
      <td style={{ ...td, color: "#9a8c6e" }}>{inv.period}</td>
      <td style={{ ...td, color: "#9a8c6e" }}>{inv.dueDate}</td>
      <td style={{ ...td, fontWeight: 700, color: "#e8dfc8" }}>
        ₹{inv.amount.toLocaleString("en-IN")}
      </td>
      <td style={td}>
        <StatusBadge status={inv.status} />
      </td>
      <td style={{ ...td, whiteSpace: "nowrap" }}>
        <ActionButtons
          status={inv.status}
          onReceipt={onReceipt}
          onPayNow={onPayNow}
          onMarkPaid={onMarkPaid}
          onRemind={onRemind}
        />
      </td>
    </tr>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    paid: { bg: "rgba(74,222,128,0.12)", color: "#4ade80" },
    overdue: { bg: "rgba(248,113,113,0.12)", color: "#f87171" },
    pending: { bg: "rgba(250,204,21,0.12)", color: "#facc15" },
  };
  const s = map[status] || map.pending;
  return (
    <span
      style={{
        padding: "0.18rem 0.65rem",
        borderRadius: 20,
        fontSize: "0.73rem",
        fontWeight: 600,
        background: s.bg,
        color: s.color,
      }}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// ── Action buttons ────────────────────────────────────────────────────────────
function ActionButtons({ status, onReceipt, onPayNow, onMarkPaid, onRemind }) {
  if (status === "paid") {
    return <Btn label="Receipt" onClick={onReceipt} />;
  }
  return (
    <div style={{ display: "flex", gap: "0.3rem" }}>
      <Btn label="Pay now" accent onClick={onPayNow} />
      <Btn label="Mark paid" onClick={onMarkPaid} />
      <Btn label="Remind" onClick={onRemind} />
      <Btn label="Receipt" onClick={onReceipt} />
    </div>
  );
}

function Btn({ label, accent, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        padding: "0.22rem 0.6rem",
        borderRadius: 6,
        fontSize: "0.71rem",
        fontWeight: 500,
        cursor: "pointer",
        border: accent ? "none" : "1px solid #2e2818",
        background: accent
          ? hov
            ? "#d4b050"
            : "#c9a84c"
          : hov
            ? "#1e1a10"
            : "transparent",
        color: accent ? "#1a1200" : "#c9a84c",
        transition: "all 0.15s",
        fontFamily: "'DM Sans', sans-serif",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type }) {
  const isError = type === "error";
  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 2000,
        background: isError ? "#2a1010" : "#0f1f10",
        border: `1px solid ${isError ? "#f8717155" : "#4ade8055"}`,
        color: isError ? "#f87171" : "#4ade80",
        padding: "0.7rem 1.1rem",
        borderRadius: 10,
        fontSize: "0.82rem",
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 500,
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
        animation: "slideUp 0.2s ease",
      }}
    >
      <span>{isError ? "✕" : "✓"}</span>
      {msg}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const card = {
  background: "#121008",
  border: "1px solid #222018",
  borderRadius: 12,
};

const th = {
  padding: "0.7rem 1rem",
  fontSize: "0.68rem",
  fontWeight: 500,
  color: "#5a5040",
  letterSpacing: "0.07em",
  textAlign: "left",
  whiteSpace: "nowrap",
};

const td = {
  padding: "0.85rem 1rem",
  fontSize: "0.81rem",
  color: "#c8bfa8",
};

const pmRow = {
  display: "flex",
  alignItems: "center",
  gap: "0.65rem",
  padding: "0.6rem 0.75rem",
  background: "#1a1610",
  borderRadius: 10,
  border: "1px solid #222018",
};

const pmIcon = {
  width: 34,
  height: 34,
  borderRadius: 8,
  background: "#252010",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1rem",
  flexShrink: 0,
};

const defaultBadge = {
  fontSize: "0.62rem",
  padding: "0.12rem 0.45rem",
  border: "1px solid #c9a84c",
  borderRadius: 20,
  color: "#c9a84c",
  fontWeight: 600,
  flexShrink: 0,
};

const addMethodBtn = {
  width: "100%",
  padding: "0.55rem",
  border: "1px dashed #2a2418",
  borderRadius: 10,
  background: "transparent",
  color: "#5a5040",
  fontSize: "0.78rem",
  cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
  marginTop: "auto",
};

const searchWrap = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  background: "#121008",
  border: "1px solid #222018",
  borderRadius: 8,
  padding: "0.42rem 0.8rem",
  flex: "0 0 240px",
};

const searchInput = {
  background: "transparent",
  border: "none",
  outline: "none",
  color: "#c8bfa8",
  fontSize: "0.81rem",
  fontFamily: "'DM Sans', sans-serif",
  width: "100%",
};

const filterBtn = {
  padding: "0.38rem 0.85rem",
  borderRadius: 8,
  border: "1px solid #222018",
  background: "transparent",
  color: "#5a5040",
  fontSize: "0.76rem",
  cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
  transition: "all 0.15s",
};

const filterBtnActive = {
  background: "#c9a84c",
  border: "1px solid #c9a84c",
  color: "#1a1200",
  fontWeight: 600,
};

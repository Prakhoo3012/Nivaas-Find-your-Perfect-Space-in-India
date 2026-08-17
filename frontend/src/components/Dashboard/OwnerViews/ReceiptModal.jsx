// components/Dashboard/OwnerViews/ReceiptModal.jsx
import { useRef, useState } from "react";

export function ReceiptModal({ inv, onClose }) {
  const receiptRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        backgroundColor: "#1a1508",
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width / 2, canvas.height / 2],
      });
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`${inv.id}-receipt.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div onClick={handleBackdrop} style={backdrop}>
      <div style={modalWrap}>
        {/* ── Modal shell ── */}
        <div style={modalShell}>
          {/* Header */}
          <div style={modalHeader}>
            <span
              style={{
                fontSize: "0.82rem",
                color: "#9a8c6e",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Payment Receipt
            </span>
            <button onClick={onClose} style={closeBtn}>
              ✕
            </button>
          </div>

          {/* ── Receipt card (this gets captured to PDF) ── */}
          <div ref={receiptRef} style={receiptCard}>
            {/* Brand header */}
            <div style={receiptHeader}>
              <div style={brandRow}>
                <div style={brandIcon}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#c9a84c"
                    strokeWidth="2.2"
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <span style={brandName}>Nivaas</span>
              </div>
              <div style={receiptBadge}>RECEIPT</div>
            </div>

            {/* Divider */}
            <div style={divider} />

            {/* Invoice meta */}
            <div style={metaRow}>
              <div>
                <div style={metaLabel}>Invoice No.</div>
                <div style={metaVal}>{inv.id}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={metaLabel}>Date</div>
                <div style={metaVal}>{inv.dueDate}</div>
              </div>
            </div>

            {/* Parties */}
            <div style={partiesGrid}>
              <div style={partyBox}>
                <div style={partyLabel}>Billed To</div>
                <div style={partyName}>{inv.tenant}</div>
                <div style={partySub}>Tenant</div>
              </div>
              <div style={{ ...partyBox, textAlign: "right" }}>
                <div style={partyLabel}>Property</div>
                <div style={{ ...partyName, fontSize: "0.82rem" }}>
                  {inv.property}
                </div>
                <div style={partySub}>Stay period: {inv.period}</div>
              </div>
            </div>

            {/* Line items */}
            <div style={lineTable}>
              <div style={lineHeader}>
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div style={lineRow}>
                <span style={{ color: "#c8bfa8" }}>Rent — {inv.period}</span>
                <span style={{ color: "#e8dfc8", fontWeight: 600 }}>
                  ₹{inv.amount.toLocaleString("en-IN")}
                </span>
              </div>
              <div style={lineRow}>
                <span style={{ color: "#5a5040" }}>Platform fee</span>
                <span style={{ color: "#5a5040" }}>₹0</span>
              </div>
            </div>

            {/* Total */}
            <div style={totalRow}>
              <span style={{ color: "#9a8c6e", fontSize: "0.82rem" }}>
                Total Paid
              </span>
              <span style={totalAmt}>
                ₹{inv.amount.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Status stamp */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "1.5rem",
              }}
            >
              <div style={paidStamp}>✓ PAID</div>
            </div>

            {/* Footer note */}
            <div style={receiptFooter}>
              Thank you for using Nivaas. This is an auto-generated receipt.
            </div>
          </div>

          {/* ── Download button ── */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            style={{ ...downloadBtn, opacity: downloading ? 0.7 : 1 }}
          >
            {downloading ? (
              <>⏳ Generating PDF...</>
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  style={{ marginRight: 6 }}
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const backdrop = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.75)",
  backdropFilter: "blur(4px)",
  zIndex: 1000,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1rem",
};

const modalWrap = {
  width: "100%",
  maxWidth: 480,
  animation: "fadeUp 0.2s ease",
};

const modalShell = {
  background: "#0e0c06",
  border: "1px solid #2a2418",
  borderRadius: 16,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

const modalHeader = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0.9rem 1.25rem",
  borderBottom: "1px solid #1e1a10",
};

const closeBtn = {
  background: "transparent",
  border: "none",
  color: "#5a5040",
  cursor: "pointer",
  fontSize: "0.9rem",
  padding: "0.2rem 0.4rem",
  borderRadius: 6,
  fontFamily: "'DM Sans', sans-serif",
};

const receiptCard = {
  background: "#1a1508",
  margin: "1rem",
  borderRadius: 12,
  padding: "1.5rem",
  border: "1px solid #2a2418",
};

const receiptHeader = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "1rem",
};

const brandRow = {
  display: "flex",
  alignItems: "center",
  gap: 8,
};

const brandIcon = {
  width: 30,
  height: 30,
  borderRadius: 8,
  background: "#252010",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid #3a3020",
};

const brandName = {
  fontFamily: "Cormorant Garamond, serif",
  fontSize: "1.2rem",
  fontWeight: 500,
  color: "#e8dfc8",
  letterSpacing: "0.03em",
};

const receiptBadge = {
  fontSize: "0.62rem",
  fontWeight: 700,
  letterSpacing: "0.15em",
  color: "#c9a84c",
  border: "1px solid #c9a84c44",
  borderRadius: 4,
  padding: "0.2rem 0.6rem",
  background: "rgba(201,168,76,0.08)",
};

const divider = {
  height: 1,
  background: "linear-gradient(90deg, transparent, #2a2418, transparent)",
  margin: "0.75rem 0",
};

const metaRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "1.25rem",
};

const metaLabel = {
  fontSize: "0.65rem",
  color: "#5a5040",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  marginBottom: 3,
  fontFamily: "'DM Sans', sans-serif",
};

const metaVal = {
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "#c8bfa8",
  fontFamily: "'DM Sans', sans-serif",
};

const partiesGrid = {
  display: "flex",
  justifyContent: "space-between",
  gap: "1rem",
  marginBottom: "1.25rem",
};

const partyBox = {
  flex: 1,
};

const partyLabel = {
  fontSize: "0.62rem",
  color: "#5a5040",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  marginBottom: 4,
  fontFamily: "'DM Sans', sans-serif",
};

const partyName = {
  fontSize: "0.92rem",
  fontWeight: 700,
  color: "#e8dfc8",
  fontFamily: "'DM Sans', sans-serif",
};

const partySub = {
  fontSize: "0.72rem",
  color: "#5a5040",
  marginTop: 2,
  fontFamily: "'DM Sans', sans-serif",
};

const lineTable = {
  background: "#120f06",
  borderRadius: 8,
  border: "1px solid #1e1a10",
  overflow: "hidden",
  marginBottom: "0.75rem",
};

const lineHeader = {
  display: "flex",
  justifyContent: "space-between",
  padding: "0.55rem 0.9rem",
  fontSize: "0.62rem",
  color: "#5a5040",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  borderBottom: "1px solid #1e1a10",
  fontFamily: "'DM Sans', sans-serif",
};

const lineRow = {
  display: "flex",
  justifyContent: "space-between",
  padding: "0.65rem 0.9rem",
  fontSize: "0.82rem",
  borderBottom: "1px solid #1a1610",
  fontFamily: "'DM Sans', sans-serif",
};

const totalRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0.75rem 0",
  borderTop: "1px solid #2a2418",
  marginTop: "0.25rem",
};

const totalAmt = {
  fontSize: "1.35rem",
  fontWeight: 700,
  color: "#c9a84c",
  fontFamily: "'DM Sans', sans-serif",
};

const paidStamp = {
  border: "2px solid #4ade8066",
  color: "#4ade80",
  borderRadius: 8,
  padding: "0.3rem 1.5rem",
  fontSize: "0.85rem",
  fontWeight: 700,
  letterSpacing: "0.12em",
  fontFamily: "'DM Sans', sans-serif",
  background: "rgba(74,222,128,0.06)",
};

const receiptFooter = {
  textAlign: "center",
  fontSize: "0.65rem",
  color: "#3a3020",
  marginTop: "1.25rem",
  fontFamily: "'DM Sans', sans-serif",
};

const downloadBtn = {
  margin: "0 1rem 1rem",
  padding: "0.7rem",
  borderRadius: 10,
  background: "linear-gradient(135deg, #c9a84c, #a8881e)",
  border: "none",
  color: "#1a1200",
  fontWeight: 700,
  fontSize: "0.85rem",
  cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "opacity 0.15s",
};

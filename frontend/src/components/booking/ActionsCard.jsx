import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardBody } from "./primitives";

export default function ActionsCard({
  booking,
  canOwnerAct,
  canPay,
  canCancel,
  actionLoading,
  onAccept,
  onReject,
  onPay,
  onCancel,
}) {
  const navigate = useNavigate();

  return (
    <Card delay={0.2}>
      <CardHeader title="Actions" />
      <CardBody>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            onClick={() =>
              navigate(`/properties/get-property/${booking.property?._id}`)
            }
            style={{
              padding: "0.65rem",
              borderRadius: 9,
              background: "var(--d-bg3)",
              border: "1px solid var(--d-border)",
              color: "var(--d-text)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.82rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              transition: "all 0.15s",
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            View property listing
          </button>

          {/* ── Owner Accept / Reject in Actions sidebar ─── */}
          {canOwnerAct && (
            <>
              <button
                onClick={onAccept}
                disabled={actionLoading !== null}
                style={{
                  padding: "0.65rem",
                  borderRadius: 9,
                  background:
                    actionLoading === "confirmed"
                      ? "var(--d-bg4)"
                      : "rgba(78,124,95,0.12)",
                  border: "1px solid rgba(78,124,95,0.3)",
                  color:
                    actionLoading === "confirmed"
                      ? "var(--d-text3)"
                      : "#6abf85",
                  fontFamily: "DM Sans, sans-serif",
                  fontSize: "0.82rem",
                  fontWeight: 500,
                  cursor: actionLoading !== null ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "all 0.15s",
                }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {actionLoading === "confirmed"
                  ? "Accepting…"
                  : "Accept booking"}
              </button>

              <button
                onClick={onReject}
                disabled={actionLoading !== null}
                style={{
                  padding: "0.65rem",
                  borderRadius: 9,
                  background: "rgba(139,64,64,0.08)",
                  border: "1px solid rgba(139,64,64,0.22)",
                  color: "#e07070",
                  fontFamily: "DM Sans, sans-serif",
                  fontSize: "0.82rem",
                  cursor: actionLoading !== null ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  opacity: actionLoading !== null ? 0.6 : 1,
                  transition: "all 0.15s",
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Reject booking
              </button>
            </>
          )}

          {canPay && (
            <button
              onClick={onPay}
              style={{
                padding: "0.65rem",
                borderRadius: 9,
                background: "var(--gold)",
                border: "none",
                color: "#1a1500",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              Pay Now
            </button>
          )}

          {canCancel && (
            <button
              onClick={onCancel}
              style={{
                padding: "0.65rem",
                borderRadius: 9,
                background: "rgba(139,64,64,0.08)",
                border: "1px solid rgba(139,64,64,0.22)",
                color: "#e07070",
                fontFamily: "DM Sans, sans-serif",
                fontSize: "0.82rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.15s",
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Cancel booking
            </button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

import { STATUS_CONFIG } from "../../constants/booking";
import { Card, CardHeader, CardBody } from "./primitives";

const STATUS_ORDER = [
  "pending",
  "confirmed",
  "payment_done",
  "completed",
  "cancelled",
  "rejected",
];

export default function StatusCard({ status }) {
  return (
    <Card delay={0.15}>
      <CardHeader title="Status" />
      <CardBody>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {STATUS_ORDER.map((s) => {
            const cfg = STATUS_CONFIG[s];
            const active = status === s;
            return (
              <div
                key={s}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "0.55rem 0.75rem",
                  borderRadius: 8,
                  background: active ? cfg.bg : "transparent",
                  border: active
                    ? `1px solid ${cfg.border}`
                    : "1px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: active ? cfg.dot : "var(--d-bg4)",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: "0.78rem",
                    color: active ? cfg.dot : "var(--d-text3)",
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {cfg.label}
                </span>
                {active && (
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: "0.6rem",
                      color: cfg.dot,
                    }}
                  >
                    current
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
}

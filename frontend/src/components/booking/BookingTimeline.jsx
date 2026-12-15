import { fmtDate } from "../../utils/helpers";
import { Card, CardHeader, CardBody } from "./primitives";

function TimelineStep({ label, date, done, active, last }) {
  const color = done ? "#6abf85" : active ? "var(--gold)" : "var(--d-text3)";
  return (
    <div style={{ display: "flex", gap: 12, position: "relative" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flexShrink: 0,
          width: 28,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: done
              ? "rgba(78,124,95,0.12)"
              : active
                ? "rgba(200,169,110,0.12)"
                : "var(--d-bg3)",
            border: `1.5px solid ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.68rem",
            color,
            fontWeight: 700,
            zIndex: 1,
            flexShrink: 0,
          }}
        >
          {done ? "✓" : active ? "●" : "○"}
        </div>
        {!last && (
          <div
            style={{
              width: 1,
              flex: 1,
              minHeight: 20,
              marginTop: 4,
              background: done ? "rgba(106,191,133,0.3)" : "var(--d-border)",
            }}
          />
        )}
      </div>
      <div style={{ paddingTop: 5, paddingBottom: last ? 0 : 16 }}>
        <div
          style={{
            fontSize: "0.82rem",
            fontWeight: done || active ? 500 : 400,
            color,
          }}
        >
          {label}
        </div>
        {date && (
          <div
            style={{
              fontSize: "0.7rem",
              color: "var(--d-text3)",
              marginTop: 3,
            }}
          >
            {date}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingTimeline({ booking, isTenant, paymentDone }) {
  const steps = [
    {
      label: "Booking requested",
      date: fmtDate(booking.createdAt),
      done: true,
      active: false,
    },
    {
      label: "Owner confirmation",
      date: "",
      done: ["confirmed", "payment_done", "completed"].includes(booking.status),
      active: booking.status === "pending",
    },
    {
      label: "Payment",
      date: paymentDone
        ? "Paid ✓"
        : booking.status === "confirmed"
          ? "Awaiting payment"
          : "",
      done: paymentDone,
      active: booking.status === "confirmed" && !paymentDone && isTenant,
    },
    {
      label: "Check-in",
      date: fmtDate(booking.checkIn),
      done:
        ["payment_done", "completed"].includes(booking.status) &&
        new Date() >= new Date(booking.checkIn),
      active:
        booking.status === "payment_done" &&
        new Date() >= new Date(booking.checkIn) &&
        new Date() < new Date(booking.checkOut),
    },
    {
      label: "Stay completed",
      date: fmtDate(booking.checkOut),
      done: booking.status === "completed",
      active:
        booking.status === "payment_done" &&
        new Date() >= new Date(booking.checkIn) &&
        new Date() < new Date(booking.checkOut),
    },
  ];

  return (
    <Card delay={0.1}>
      <CardHeader title="Booking timeline" icon="◈" />
      <CardBody pad="1.1rem 1.25rem">
        {steps.map((step, i) => (
          <TimelineStep key={i} {...step} last={i === steps.length - 1} />
        ))}
      </CardBody>
    </Card>
  );
}

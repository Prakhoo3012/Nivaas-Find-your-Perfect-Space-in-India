import { fmtDate } from "../../utils/helpers";
import { InfoRow, Card, CardHeader, CardBody } from "./primitives";

export default function QuickInfoCard({ booking, duration }) {
  return (
    <Card delay={0.1}>
      <CardHeader title="Quick info" />
      <CardBody>
        <InfoRow label="Booked on" value={fmtDate(booking.createdAt)} />
        <InfoRow
          label="Booking type"
          value={booking.bookingType?.replace("per_", "Per ") || "—"}
        />
        <InfoRow label="Duration" value={duration} />
        <InfoRow
          label="Booking ID"
          value={`#${booking._id?.slice(-8).toUpperCase()}`}
          accent="var(--d-text3)"
          mono
        />
      </CardBody>
    </Card>
  );
}

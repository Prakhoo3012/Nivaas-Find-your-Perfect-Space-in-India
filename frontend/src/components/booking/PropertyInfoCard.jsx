import { AMENITY_LABELS } from "../../constants/booking";
import { InfoRow, Card, CardHeader, CardBody, Divider } from "./primitives";

export default function PropertyInfoCard({ booking }) {
  return (
    <Card delay={0.05}>
      <CardHeader title="Property details" icon="⊡" />
      <CardBody>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0 2rem",
          }}
        >
          <InfoRow
            label="Type"
            value={booking.property?.propertyType?.toUpperCase() || "—"}
          />
          <InfoRow
            label="Booking type"
            value={booking.bookingType?.replace("per_", "Per ") || "—"}
          />
          <InfoRow
            label="Area"
            value={
              booking.property?.roomInfo?.areaSqFt
                ? `${booking.property.roomInfo.areaSqFt} sq ft`
                : "—"
            }
          />
          <InfoRow
            label="Bathrooms"
            value={booking.property?.roomInfo?.bathrooms ?? "—"}
          />
          <InfoRow
            label="Total rooms"
            value={booking.property?.roomInfo?.totalRooms ?? "—"}
          />
        </div>

        {booking.property?.amenities?.length > 0 && (
          <>
            <Divider label="Amenities" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {booking.property.amenities.map((a) => {
                return (
                  <span
                    key={a}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: "0.72rem",
                      padding: "4px 11px",
                      borderRadius: 20,
                      background: "var(--d-bg3)",
                      border: "1px solid var(--d-border)",
                      color: "var(--d-text2)",
                    }}
                  >
                    {AMENITY_LABELS[a] || a}
                  </span>
                );
              })}
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}

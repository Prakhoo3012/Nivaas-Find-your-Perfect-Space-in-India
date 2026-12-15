import { fmt } from "../../utils/helpers";
import { InfoRow, Card, CardHeader, CardBody } from "./primitives";

export default function PriceBreakdownCard({ booking, units, duration }) {
  const isMonthly = booking.bookingType === "per_month";

  return (
    <Card delay={0.05}>
      <CardHeader title="Price breakdown" />
      <CardBody>
        <InfoRow
          label={`${fmt(booking.priceBreakdown?.basePrice ?? 0)} × ${duration}`}
          value={fmt(
            booking.priceBreakdown?.baseAmount ??
              Math.round(units * (booking.priceBreakdown?.basePrice ?? 0)),
          )}
        />
        {isMonthly && booking.priceBreakdown?.maintenanceCharges > 0 && (
          <InfoRow
            label="Maintenance"
            value={fmt(booking.priceBreakdown.maintenanceCharges)}
          />
        )}
        {booking.priceBreakdown?.securityDeposit > 0 && (
          <InfoRow
            label="Security deposit"
            value={fmt(booking.priceBreakdown.securityDeposit)}
            accent="var(--d-text3)"
          />
        )}

        {/* Total */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginTop: "0.85rem",
            paddingTop: "0.85rem",
            borderTop: "1px solid var(--d-border)",
          }}
        >
          <span
            style={{
              fontSize: "0.84rem",
              fontWeight: 500,
              color: "var(--d-text)",
            }}
          >
            Total
          </span>
          <span
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.6rem",
              color: "var(--d-text)",
              letterSpacing: "-0.02em",
            }}
          >
            {fmt(booking.priceBreakdown?.totalAmount ?? 0)}
          </span>
        </div>

        {booking.priceBreakdown?.securityDeposit > 0 && (
          <p
            style={{
              fontSize: "0.67rem",
              color: "var(--d-text3)",
              marginTop: "0.5rem",
              lineHeight: 1.55,
            }}
          >
            * Security deposit is fully refundable upon check-out.
          </p>
        )}
      </CardBody>
    </Card>
  );
}

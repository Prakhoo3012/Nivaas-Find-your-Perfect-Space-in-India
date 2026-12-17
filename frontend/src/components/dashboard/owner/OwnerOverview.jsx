import { fmt } from "../../../utils/helpers";
import { StatCard } from "../StatCard";
import { OwnerBookingsSection } from "./OwnerBookingsSection";
import { OwnerListingsSection } from "./OwnerListingsSection";
import { OwnerRequestsSection } from "./OwnerRequestsSection";

function OwnerOverview({ listings, requests, bookings, onChanged }) {
  const confirmed = Object.values(requests || {}).filter((r) => r.status === "confirmed" || r.status === "payment_done").length;
  const revenue = Object.values(requests || {})
    .filter(b => ["payment_done", "completed"].includes(b.status))
    .reduce((s, b) => s + b.priceBreakdown.totalAmount, 0);
  const pending = Object.values(requests || {}).filter((b) => b.status === "pending").length;

  const reviewCount = listings.reduce((n, l) => n + l.ratings.count, 0);
  const avgRating = listings.reduce((sum, l) => sum + l.ratings.average * l.ratings.count, 0) / reviewCount;

  const thisMonth = listings.filter((l) => {
    const d = new Date(l.createdAt);
    const now = new Date();
    return (
      d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    );
  }).length;

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <StatCard
          label="Total listings"
          value={listings.length}
          sub={
            thisMonth > 0
              ? `+${thisMonth} this month`
              : "No new listings this month"
          }
          icon="🏠"
          accent="var(--gold)"
        />
        <StatCard
          label="Pending requests"
          value={pending}
          sub={`${confirmed} confirmed`}
          icon="📥"
          accent="var(--gold)"
        />
        <StatCard
          label="Revenue"
          value={fmt(revenue)}
          sub="From paid and completed bookings"
          icon="💰"
          accent="var(--gold)"
        />
        <StatCard
          label="Avg. rating"
          value={reviewCount > 0 ? avgRating.toFixed(1) : "—"}
          sub={reviewCount > 0 ? `From ${reviewCount} review${reviewCount === 1 ? "" : "s"}` : "No reviews yet"}
          icon="⭐"
          accent="var(--gold)"
        />
      </div>
      <OwnerListingsSection listings={listings} onDeleted={onChanged} />
      <OwnerRequestsSection allRequests={requests} onChanged={onChanged} />
      <OwnerBookingsSection bookings={bookings} />
    </div>
  );
}

export {OwnerOverview}
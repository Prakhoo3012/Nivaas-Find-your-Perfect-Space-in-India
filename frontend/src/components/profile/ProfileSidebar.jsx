import { useNavigate } from "react-router-dom";
import { fmt } from "../../utils/helpers";
import { comingSoon } from "../../utils/comingSoon";

export default function ProfileSidebar({ profile, bookings }) {
  const navigate = useNavigate();
  const completed = bookings.filter((b) => b.status === "completed").length;
  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "paid")
    .reduce((s, b) => s + b.priceBreakdown.totalAmount, 0);

  return (
    <div>
      <div className="up-quick-card">
        <div className="up-quick-head">Activity summary</div>
        {[
          {
            icon: (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            ),
            label: "Total bookings",
            val: bookings.length,
          },
          {
            icon: (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ),
            label: "Stays completed",
            val: completed,
          },
          {
            icon: (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
            ),
            label: "Total spent",
            val: fmt(totalSpent),
          },
          {
            icon: (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
            ),
            label: "Wishlist items",
            val: profile.wishlist?.length ?? 0,
          },
        ].map((item) => (
          <div key={item.label} className="up-quick-item">
            {item.icon}
            {item.label}
            <strong>{item.val}</strong>
          </div>
        ))}
      </div>

      <div className="up-quick-card">
        <div className="up-quick-head">Account info</div>
        {[
          { label: "Member since", val: profile.createdAt.split("T")[0] },
          { label: "Account type", val: profile.role },
          { label: "Status", val: "Active" },
        ].map((item) => (
          <div key={item.label} className="up-quick-item">
            <span>{item.label}</span>
            <strong>{item.val}</strong>
          </div>
        ))}
      </div>

      <div className="up-quick-card">
        <div className="up-quick-head">Quick actions</div>
        {[
          { label: "Browse listings", action: () => navigate("/") },
          {
            label: "My bookings",
            action: () => navigate("/smart-dashboard?tab=bookings"),
          },
          {
            label: "My wishlist",
            action: () => navigate("/smart-dashboard?tab=wishlist"),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="up-quick-item"
            style={{ cursor: "pointer" }}
            onClick={item.action}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            {item.label}
          </div>
        ))}
      </div>

      {/* Danger zone */}
      <div className="up-danger">
        <div className="up-danger-title">Danger zone</div>
        <div className="up-danger-desc">
          Once you delete your account, there is no going back.
        </div>
        <button
          className="up-danger-btn"
          onClick={() => comingSoon("Deleting your account")}
        >
          Delete account
        </button>
      </div>
    </div>
  );
}

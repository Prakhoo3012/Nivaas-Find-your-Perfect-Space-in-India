import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardData, toggleWishlist } from "../api/listings";
import { bookingNotifications, getReadAt, markAllRead } from "../utils/notifications";
import { Avatar } from "../components/Dashboard/Avatar";
import { Sidebar } from "../components/Dashboard/Sidebar";
import { Section } from "../components/Dashboard/Section";
import { Topbar } from "../components/Dashboard/Topbar";
import { TenantOverview } from "../components/Dashboard/TenantViews/TenantOverview";
import { TenantBookingsTab } from "../components/Dashboard/TenantViews/TenantBookingsTab";
import { TenantWishlistTab } from "../components/Dashboard/TenantViews/TenantWishlistTab";
import { TenantNotificationsTab } from "../components/Dashboard/TenantViews/TenantNotificationsTab";
import { OwnerSettingsTab } from "../components/Dashboard/OwnerViews/OwnerSettings";
import { OwnerOverview } from "../components/Dashboard/OwnerViews/OwnerOverview";
import { OwnerListingsSection } from "../components/Dashboard/OwnerViews/OwnerListingSection";
import { OwnerRequestsSection } from "../components/Dashboard/OwnerViews/OwnerRequestsSection";
import { EmptyState } from "../components/Dashboard/EmptyState";
import { OwnerBookingsSection } from "../components/Dashboard/OwnerViews/OwnerBookingSection";
import { RoleBanner } from "../components/Dashboard/RoleBanner";
import { OwnerBillingSection } from "../components/Dashboard/OwnerViews/OwnerBillingSection";
import { OwnerEarningsSection } from "../components/Dashboard/OwnerViews/OwnerEarningsSection";

// ─── Shared primitives ────────────────────────────────────────────────────────
function Icon({ d, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export default function Dashboard() {
  // ── Auth context — single source of truth for user ───────────────────────
  const { user, isTenant, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [requestedTab, setActiveTab] = useState(searchParams.get("tab") || "overview");
  const [readAt, setReadAt] = useState(getReadAt);
  const [loadError, setLoadError] = useState(false);
  const [userData, setUserData] = useState(null);

  const wishlist = userData?.wishlist ?? [];
  const notifs = bookingNotifications(userData?.allBookings ?? [], readAt);

  const removeFromWishlist = async (id) => {
    try {
      const res = await toggleWishlist(id);
      updateUser({ wishlist: res.data.data });
      setUserData((d) => ({
        ...d,
        wishlist: d.wishlist.filter((p) => p._id !== id),
      }));
    } catch (err) {
      console.error("Failed to update wishlist:", err);
    }
  };

  const load = () =>
    getDashboardData()
      .then((res) => {
        setUserData(res.data.data);
        setLoadError(false);
      })
      .catch((err) => {
        console.error("Failed to load dashboard:", err);
        setLoadError(true);
      });

  useEffect(() => {
    load();
  }, []);

  // ProtectedRoute already handles loading + redirect, so user is always defined here
  const unread = notifs.filter((n) => n.unread).length;

  // ── Nav configs per role ──────────────────────────────────────────────────
  const tenantNav = [
    { id: "overview", label: "Overview", icon: "⊞" },
    { id: "bookings", label: "My Bookings", icon: "📋" },
    { id: "wishlist", label: "Wishlist", icon: "❤️", badge: wishlist.length },
    { id: "notifications", label: "Notifications", icon: "🔔", badge: unread },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const ownerNav = [
    { id: "overview", label: "Overview", icon: "⊞" },
    { id: "listings", label: "Listings", icon: "🏠" },
    { id: "bookings", label: "My Bookings", icon: "📋" },
    {
      id: "requests",
      label: "Booking Requests",
      icon: "📥",
      badge: (userData?.allReq ?? []).filter((r) => r.status === "pending")
        .length,
    },
    { id: "wishlist", label: "Wishlist", icon: "❤️", badge: wishlist.length },
    { id: "earnings", label: "Earnings", icon: "💰" },
    { id: "billing", label: "Billing", icon: "🧾" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const nav = isTenant ? tenantNav : ownerNav;
  const activeTab = nav.some((n) => n.id === requestedTab) ? requestedTab : "overview";

  return (
    <div
      className="dash-shell"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--d-bg)",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      <Sidebar
        user={user}
        nav={nav}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        logout={logout}
      />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <RoleBanner isTenant={isTenant} isVerified={user?.isVerified} />
        <Topbar
          title={nav.find((n) => n.id === activeTab)?.label || "Dashboard"}
          user={user}
          actions={
            isTenant ? (
              <Link to="/">
                <button
                  style={{
                    padding: "0.4rem 1rem",
                    borderRadius: 8,
                    background: "rgba(192,90,40,0.1)",
                    border: "1px solid rgba(192,90,40,0.2)",
                    color: "var(--terracotta)",
                    fontFamily: "DM Sans",
                    fontSize: "0.78rem",
                    cursor: "pointer",
                  }}
                >
                  Browse listings
                </button>
              </Link>
            ) : (
              <button
                style={{
                  padding: "0.4rem 1rem",
                  borderRadius: 8,
                  background: "var(--gold)",
                  border: "none",
                  color: "#1a1500",
                  fontFamily: "DM Sans",
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  fontWeight: 500,
                }}
                onClick={() => navigate("/register-property")}
              >
                + New listing
              </button>
            )
          }
        />

        <div className="dash-body" style={{ flex: 1, padding: "1.75rem", overflowY: "auto" }}>
          {loadError && (
            <p style={{ color: "#e07070", fontSize: "0.85rem", marginBottom: "1rem" }}>
              Could not load your dashboard. Check your connection and refresh.
            </p>
          )}

          {/* ── TENANT VIEWS ─────────────────────────────────── */}
          {isTenant && activeTab === "overview" && (
            <TenantOverview
              bookings={userData?.allBookings ?? []}
              wishlist={wishlist}
              notifications={notifs}
              setTab={setActiveTab}
            />
          )}

          {isTenant && activeTab === "bookings" && (
            <TenantBookingsTab bookings={userData?.allBookings ?? []} />
          )}

          {activeTab === "wishlist" && (
            <TenantWishlistTab
              wishlist={wishlist}
              onRemove={removeFromWishlist}
            />
          )}

          {isTenant && activeTab === "notifications" && (
            <TenantNotificationsTab
              notifications={notifs}
              onMarkAll={() => setReadAt(markAllRead())}
            />
          )}

          {isTenant && activeTab === "settings" && (
            <OwnerSettingsTab user={user} />
          )}

          {/* ── OWNER VIEWS ──────────────────────────────────── */}
          {!isTenant && activeTab === "overview" && (
            <OwnerOverview
              onListingDeleted={load}
              listings={userData?.allListings ?? []}
              requests={userData?.allReq ?? []}
              bookings={userData?.allBookings ?? []}
            />
          )}

          {!isTenant && activeTab === "listings" && (
            <OwnerListingsSection listings={userData?.allListings ?? []} onDeleted={load} />
          )}

          {!isTenant && activeTab === "requests" && (
            <OwnerRequestsSection allRequests={userData?.allReq ?? []} />
          )}

          {!isTenant && activeTab === "earnings" && (
            <OwnerEarningsSection allRequests={userData?.allReq ?? []} />
          )}

          {!isTenant && activeTab === "bookings" && (
            <OwnerBookingsSection bookings={userData?.allBookings ?? []} />
          )}

          {!isTenant && activeTab === "settings" && (
            <OwnerSettingsTab user={user} />
          )}

          {!isTenant && activeTab === "billing" && (
            <OwnerBillingSection allRequests={userData?.allReq ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}

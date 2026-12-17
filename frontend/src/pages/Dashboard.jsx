import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardData, toggleWishlist } from "../api/listings";
import { useRealtime } from "../context/RealtimeContext";
import { useLiveEvent } from "../hooks/useLiveEvent";
import MessagesTab from "../components/chat/MessagesTab";
import { Avatar } from "../components/dashboard/Avatar";
import { Sidebar } from "../components/dashboard/Sidebar";
import { Section } from "../components/dashboard/Section";
import { Topbar } from "../components/dashboard/Topbar";
import { TenantOverview } from "../components/dashboard/tenant/TenantOverview";
import { TenantBookingsTab } from "../components/dashboard/tenant/TenantBookingsTab";
import { TenantWishlistTab } from "../components/dashboard/tenant/TenantWishlistTab";
import { NotificationsTab } from "../components/dashboard/NotificationsTab";
import { SettingsTab } from "../components/dashboard/SettingsTab";
import { OwnerOverview } from "../components/dashboard/owner/OwnerOverview";
import { OwnerListingsSection } from "../components/dashboard/owner/OwnerListingsSection";
import { OwnerRequestsSection } from "../components/dashboard/owner/OwnerRequestsSection";
import { EmptyState } from "../components/dashboard/EmptyState";
import { OwnerBookingsSection } from "../components/dashboard/owner/OwnerBookingsSection";
import { RoleBanner } from "../components/dashboard/RoleBanner";
import { OwnerBillingSection } from "../components/dashboard/owner/OwnerBillingSection";
import { OwnerEarningsSection } from "../components/dashboard/owner/OwnerEarningsSection";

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
  const { notifications, unreadNotifications, markRead, markAllRead, unreadMessages } = useRealtime();
  // The open tab lives in the address, so links and the back button work
  const [searchParams, setSearchParams] = useSearchParams();
  const setActiveTab = (tab) => setSearchParams({ tab });
  const [loadError, setLoadError] = useState(false);
  const [userData, setUserData] = useState(null);

  const wishlist = userData?.wishlist ?? [];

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

  const latestLoad = useRef(0);
  const load = useCallback(() => {
    const request = ++latestLoad.current;
    return getDashboardData()
      .then((res) => {
        // A slower, older answer must not replace a newer one
        if (request !== latestLoad.current) return;
        setUserData(res.data.data);
        setLoadError(false);
      })
      .catch((err) => {
        console.error("Failed to load dashboard:", err);
        if (request === latestLoad.current) setLoadError(true);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Keep bookings and requests up to date without a refresh
  useLiveEvent("notification", load);
  useLiveEvent("connect", load);

  const openNotification = (n) => {
    markRead(n._id);
    navigate(`/booking/get-booking/${n.booking}`);
  };

  // ProtectedRoute already handles loading + redirect, so user is always defined here
  const liveNav = [
    { id: "messages", label: "Messages", icon: "💬", badge: unreadMessages },
    { id: "notifications", label: "Notifications", icon: "🔔", badge: unreadNotifications },
  ];

  // ── Nav configs per role ──────────────────────────────────────────────────
  const tenantNav = [
    { id: "overview", label: "Overview", icon: "⊞" },
    { id: "bookings", label: "My Bookings", icon: "📋" },
    { id: "wishlist", label: "Wishlist", icon: "❤️", badge: wishlist.length },
    ...liveNav,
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
    ...liveNav,
    { id: "wishlist", label: "Wishlist", icon: "❤️", badge: wishlist.length },
    { id: "earnings", label: "Earnings", icon: "💰" },
    { id: "billing", label: "Billing", icon: "🧾" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  const nav = isTenant ? tenantNav : ownerNav;
  const requestedTab = searchParams.get("tab");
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
              notifications={notifications}
              unreadCount={unreadNotifications}
              onOpenNotification={openNotification}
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

          {activeTab === "notifications" && (
            <NotificationsTab
              notifications={notifications}
              unread={unreadNotifications}
              accent={isTenant ? "var(--terracotta)" : "var(--gold)"}
              onOpen={openNotification}
              onMarkAll={markAllRead}
            />
          )}

          {activeTab === "messages" && <MessagesTab />}

          {isTenant && activeTab === "settings" && (
            <SettingsTab user={user} />
          )}

          {/* ── OWNER VIEWS ──────────────────────────────────── */}
          {!isTenant && activeTab === "overview" && (
            <OwnerOverview
              onChanged={load}
              listings={userData?.allListings ?? []}
              requests={userData?.allReq ?? []}
              bookings={userData?.allBookings ?? []}
            />
          )}

          {!isTenant && activeTab === "listings" && (
            <OwnerListingsSection listings={userData?.allListings ?? []} onDeleted={load} />
          )}

          {!isTenant && activeTab === "requests" && (
            <OwnerRequestsSection allRequests={userData?.allReq ?? []} onChanged={load} />
          )}

          {!isTenant && activeTab === "earnings" && (
            <OwnerEarningsSection allRequests={userData?.allReq ?? []} />
          )}

          {!isTenant && activeTab === "bookings" && (
            <OwnerBookingsSection bookings={userData?.allBookings ?? []} />
          )}

          {!isTenant && activeTab === "settings" && (
            <SettingsTab user={user} />
          )}

          {!isTenant && activeTab === "billing" && (
            <OwnerBillingSection allRequests={userData?.allReq ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}

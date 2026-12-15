import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { scrollToSection } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";
import { getDashboardData } from "../api/listings";
import { useToasts } from "../hooks/useToasts";
import ProfileToasts from "../components/profile/ProfileToasts";
import PersonalInfo from "../components/profile/PersonalInfo";
import SecuritySection from "../components/profile/SecuritySection";
import PreferencesSection from "../components/profile/PreferencesSection";
import VerificationSection from "../components/profile/VerificationSection";
import ProfileSidebar from "../components/profile/ProfileSidebar";
import ProfileHero from "../components/profile/ProfileHero";

export default function UserProfilePage() {
  // ProtectedRoute ensures user is always non-null here
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const { toasts, addToast } = useToasts(3500);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    getDashboardData()
      .then((res) => setBookings(res.data.data.allBookings))
      .catch((err) => console.error("Failed to load bookings:", err));
  }, []);

  return (
    <div className="up-root">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <nav className="up-navbar">
        <button
          className="up-back-btn"
          onClick={() => navigate("/smart-dashboard")}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Dashboard
        </button>
        <div className="up-nav-brand">
          <div className="up-brand-icon">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="2.2"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="up-brand-name" onClick={() => navigate("/")}>
            Nivaas
          </span>
        </div>
        <div className="up-nav-actions">
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "0.4rem 0.9rem",
              borderRadius: 8,
              background: "rgba(192,90,40,0.1)",
              border: "1px solid rgba(192,90,40,0.2)",
              color: "var(--terracotta)",
              fontFamily: "DM Sans,sans-serif",
              fontSize: "0.78rem",
              cursor: "pointer",
            }}
          >
            Browse listings
          </button>
        </div>
      </nav>

      <div className="up-body">
        {/* ── Hero card ────────────────────────────────────── */}
        <ProfileHero
          user={user}
          updateUser={updateUser}
          bookings={bookings}
          addToast={addToast}
          onEdit={() => {
            setEditing(true);
            scrollToSection("personal-info");
          }}
        />

        {/* ── Grid ─────────────────────────────────────────── */}
        <div className="up-grid">
          {/* Left column */}
          <div>
            <PersonalInfo
              user={user}
              addToast={addToast}
              updateUser={updateUser}
              editing={editing}
              setEditing={setEditing}
            />
            <SecuritySection addToast={addToast} />
            <VerificationSection isVerified={user.isVerified} />
            <PreferencesSection />
          </div>

          {/* Right sidebar */}
          <div>
            <ProfileSidebar profile={user} bookings={bookings} />
          </div>
        </div>
      </div>

      <ProfileToasts toasts={toasts} />
    </div>
  );
}

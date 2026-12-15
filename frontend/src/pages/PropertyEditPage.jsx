import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosInstance";
import { updateListingPhotos } from "../api/listings";
import { useToasts } from "../hooks/useToasts";
import { useListingForm } from "../hooks/useListingForm";
import { toListingPayload } from "../utils/listingPayload";
import ListingPhotos from "../components/property/ListingPhotos";
import BasicInfoTab from "../components/property/edit/BasicInfoTab";
import DetailsTab from "../components/property/edit/DetailsTab";
import RulesTab from "../components/property/edit/RulesTab";
import PricingTab from "../components/property/edit/PricingTab";
import StatusTab from "../components/property/edit/StatusTab";

const TABS = ["Basic Info", "Details", "Furnishing & Rules", "Pricing", "Photos", "Availability & Status"];
const PHOTOS_TAB = 4;

// The tab each validated field is on, so a save with errors opens the right one
const ERROR_TABS = { basePrice: 3, maximumStay: 5 };

function TabBar({ activeTab, setActiveTab, savedTabs }) {
  return (
    <div style={{
      display: "flex",
      gap: 4,
      borderBottom: "1px solid var(--border)",
      marginBottom: "1.75rem",
      overflowX: "auto",
      paddingBottom: 0,
    }}>
      {TABS.map((tab, i) => {
        const isActive = activeTab === i;
        const isSaved = savedTabs.includes(i);
        return (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            style={{
              padding: "0.65rem 1.1rem",
              border: "none",
              borderBottom: isActive ? "2px solid var(--terracotta)" : "2px solid transparent",
              background: "none",
              color: isActive ? "var(--terracotta)" : "var(--stone)",
              fontFamily: "DM Sans, sans-serif",
              fontSize: "0.82rem",
              fontWeight: isActive ? 500 : 400,
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 6,
              transition: "all 0.15s",
              marginBottom: -1,
            }}
          >
            {isSaved && !isActive && (
              <span style={{ color: "var(--sage)", fontSize: "0.65rem" }}>✓</span>
            )}
            {tab}
          </button>
        );
      })}
    </div>
  );
}

function ToastContainer({ toasts }) {
  return (
    <div style={{
      position: "fixed", bottom: "1.5rem", right: "1.5rem",
      display: "flex", flexDirection: "column", gap: 8, zIndex: 999,
    }}>
      {toasts.map((t) => (
        <div key={t.id} style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "0.75rem 1.25rem", borderRadius: 10, fontSize: "0.82rem",
          background: t.type === "success" ? "var(--sage)" : "var(--terracotta)",
          color: "#fff", boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          animation: "fadeUp 0.3s ease both",
          fontFamily: "DM Sans, sans-serif",
        }}>
          {t.type === "success" ? "✓" : "✕"} {t.msg}
        </div>
      ))}
    </div>
  );
}

export default function PropertyEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab]   = useState(0);
  const [savedTabs, setSavedTabs]   = useState([]);
  const [fetching, setFetching]     = useState(true);
  const [saving, setSaving]         = useState(false);
  const { toasts, addToast } = useToasts(3500);
  const [originalTitle, setOriginalTitle] = useState("");
  const [savedPhotos, setSavedPhotos] = useState([]); // as stored on the server
  const [photos, setPhotos] = useState([]);           // the ones to keep, in order
  const [newFiles, setNewFiles] = useState([]);

  const listing = useListingForm();
  const { form, setForm, setErrors } = listing;


  // ── Fetch existing listing ────────────────────────────────────────
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/properties/get-property/${id}`);
        const p = res.data.data || res.data;
        setOriginalTitle(p.title || "");
        setSavedPhotos(p.images || []);
        setPhotos(p.images || []);

        // Flatten API response into form shape
        setForm({
          propertyType:    p.propertyType      || "flat",
          title:           p.title             || "",
          description:     p.description       || "",
          city:            p.location?.city    || "",
          state:           p.location?.state   || "",
          address:         p.location?.address || "",
          pincode:         p.location?.pincode || "",
          landmark:        p.location?.landmark|| "",
          totalRooms:      String(p.roomInfo?.totalRooms   || 1),
          bathrooms:       String(p.roomInfo?.bathrooms    || 1),
          balcony:         p.roomInfo?.balcony  ?? false,
          floorNumber:     String(p.roomInfo?.floorNumber  || ""),
          totalFloors:     String(p.roomInfo?.totalFloors  || ""),
          areaSqFt:        String(p.roomInfo?.areaSqFt     || ""),
          furnishingStatus: p.furnishingStatus  || "unfurnished",
          gender:           p.gender            || "any",
          rules: {
            petsAllowed:      p.rules?.petsAllowed      ?? false,
            smokingAllowed:   p.rules?.smokingAllowed   ?? false,
            alcoholAllowed:   p.rules?.alcoholAllowed   ?? false,
            guestsAllowed:    p.rules?.guestsAllowed    ?? true,
            additionalRules:  p.rules?.additionalRules  || [],
          },
          basePrice:          String(p.pricing?.basePrice          || ""),
          priceType:          p.pricing?.priceType                 || "per_month",
          securityDeposit:    String(p.pricing?.securityDeposit    || ""),
          maintenanceCharges: String(p.pricing?.maintenanceCharges || ""),
          amenities:          p.amenities   || [],
          availableFrom:      p.availability?.availableFrom
                                ? new Date(p.availability.availableFrom).toISOString().split("T")[0]
                                : "",
          minimumStay:        String(p.availability?.minimumStay || 1),
          maximumStay:        String(p.availability?.maximumStay || ""),
          nearbyPlaces:       (p.nearbyPlaces || []).map((np) => ({
                                name: np.name || "",
                                type: np.type || "metro",
                                distanceInKm: String(np.distanceInKm || ""),
                              })),
          status:             p.status || "active",
        });
      } catch {
        addToast("Failed to load listing. Please go back.", "error");
      } finally {
        setFetching(false);
      }
    };
    fetchListing();
  }, [id, addToast, setForm]);

  // ── Validation ───────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title)     e.title    = "Property title is required";
    if (!form.city)      e.city     = "City is required";
    if (!form.address)   e.address  = "Area / locality is required";
    if (!form.basePrice) e.basePrice= "Price is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.state) e.state = "State is required";
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Enter a 6-digit pincode";
    if (form.maximumStay && Number(form.maximumStay) < Number(form.minimumStay)) e.maximumStay = "Too short";
    setErrors(e);
    return e;
  };

  // ── Save current tab ──────────────────────────────────────────────
  const handleSaveTab = async () => {
    if (activeTab === 0 || activeTab === 2) {
      // basic validation only for critical tabs
      if (activeTab === 0 && (!form.title || !form.city || !form.address)) {
        if (!form.title)   setErrors((e) => ({ ...e, title: "Required" }));
        if (!form.city)    setErrors((e) => ({ ...e, city: "Required" }));
        if (!form.address) setErrors((e) => ({ ...e, address: "Required" }));
        return;
      }
    }
    setSavedTabs((prev) => prev.includes(activeTab) ? prev : [...prev, activeTab]);
    if (activeTab < TABS.length - 1) setActiveTab((t) => t + 1);
  };

  // ── Final save ────────────────────────────────────────────────────
  const handleSaveAll = async () => {
    const [firstError] = Object.keys(validate());
    if (firstError) {
      addToast("Please fix the errors before saving.", "error");
      setActiveTab(ERROR_TABS[firstError] ?? 0);
      return;
    }
    if (photos.length + newFiles.length === 0) {
      addToast("A listing needs at least one photo.", "error");
      setActiveTab(PHOTOS_TAB);
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/properties/update-property-info/${id}`, toListingPayload(form));
      const keep = photos.map((p) => p._id);
      if (newFiles.length > 0 || keep.join() !== savedPhotos.map((p) => p._id).join()) {
        try {
          await updateListingPhotos(id, keep, newFiles);
        } catch (err) {
          const reason = err.response?.data?.message || "Please try again.";
          addToast(`Details saved, but the photos were not: ${reason}`, "error");
          setActiveTab(PHOTOS_TAB);
          return;
        }
      }
      addToast("Listing updated successfully! ✓");
      setTimeout(() => navigate("/smart-dashboard"), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update. Please try again.";
      addToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────────
  if (fetching) {
    return (
      <div className="reg-root" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div className="reg-spinner" style={{ margin: "0 auto 1rem", width: 32, height: 32 }} />
          <p style={{ color: "var(--stone)", fontSize: "0.88rem", fontFamily: "DM Sans, sans-serif" }}>Loading listing…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reg-root">
      {/* ── Navbar ──────────────────────────────────────────────── */}
      <nav className="reg-navbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="reg-back-link" onClick={() => navigate("/smart-dashboard")}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to dashboard
          </button>
          <div className="reg-logo-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F7F3EC" strokeWidth="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="reg-brand-name">Nivaas</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "0.78rem", color: "var(--stone)", fontFamily: "DM Sans, sans-serif" }}>
            Editing listing
          </span>
          <button
            className="reg-btn-primary"
            onClick={handleSaveAll}
            disabled={saving}
            style={{ padding: "0.45rem 1.1rem", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 6 }}
          >
            {saving ? <><div className="reg-spinner" style={{ width: 14, height: 14 }} /> Saving…</> : "Save changes ✓"}
          </button>
        </div>
      </nav>

      <div className="reg-body">
        {/* Header */}
        <div className="reg-header" style={{ marginBottom: "1.5rem" }}>
          <div className="reg-eyebrow"><span />Edit listing</div>
          <h1 className="reg-title" style={{ fontSize: "clamp(1.6rem, 4vw, 2.4rem)" }}>
            {originalTitle || "Your listing"}
          </h1>
          <p className="reg-desc">
            Use the tabs to jump between sections. Nothing changes until you press Save.
          </p>
        </div>

        {/* Tab bar */}
        <TabBar activeTab={activeTab} setActiveTab={setActiveTab} savedTabs={savedTabs} />

        {activeTab === 0 && <BasicInfoTab {...listing} />}

        {activeTab === 1 && <DetailsTab {...listing} />}

        {activeTab === 2 && <RulesTab {...listing} />}

        {activeTab === 3 && <PricingTab {...listing} />}
        {/* ── TAB 4 — Photos. Stays mounted so chosen files survive a tab change ── */}
        <div hidden={activeTab !== PHOTOS_TAB}>
          <ListingPhotos photos={photos} setPhotos={setPhotos} onNewFiles={setNewFiles} />
        </div>

        {activeTab === 5 && <StatusTab {...listing} />}
        {/* ── Bottom navigation ──────────────────────────────────── */}
        <div className="reg-nav-row">
          <button className="reg-btn-secondary" onClick={() => activeTab === 0 ? navigate("/smart-dashboard") : setActiveTab((t) => t - 1)}>
            {activeTab === 0 ? "Cancel" : "← Back"}
          </button>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {activeTab < TABS.length - 1 ? (
              <button className="reg-btn-primary" onClick={handleSaveTab}>
                Next →
              </button>
            ) : (
              <button className="reg-btn-primary" onClick={handleSaveAll} disabled={saving}>
                {saving
                  ? <><div className="reg-spinner" /> Saving…</>
                  : "Save all changes ✓"
                }
              </button>
            )}
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

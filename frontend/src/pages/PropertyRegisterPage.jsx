import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useListingForm } from "../hooks/useListingForm";
import { toListingPayload } from "../utils/listingPayload";
import PhotoUpload from "../components/property/PhotoUpload";
import TypeStep from "../components/property/register/TypeStep";
import DetailsStep from "../components/property/register/DetailsStep";
import RulesStep from "../components/property/register/RulesStep";
import PricingStep from "../components/property/register/PricingStep";
import PublishStep from "../components/property/register/PublishStep";

const STEPS = [
  "Property type",
  "Details",
  "Furnishing & Rules",
  "Pricing",
  "Photos",
  "Publish",
];

function StepBar({ step }) {
  return (
    <div className="reg-steps">
      {STEPS.map((s, i) => (
        <div
          key={i}
          className={`reg-step-item${i === step ? " active" : i < step ? " done" : ""}`}
        >
          <div className="reg-step-num">{i < step ? "✓" : i + 1}</div>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}

export default function PropertyRegisterPage() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const listing = useListingForm();
  const { form, setErrors } = listing;
  const [loading, setLoading] = useState(false);
  const [propertyPhotos, setPropertyPhotos] = useState([]);

  // ── Validation ───────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (step === 1) {
      if (!form.title) e.title = "Property title is required";
      if (!form.city) e.city = "City is required";
      if (!form.address) e.address = "Area / locality is required";
      if (!form.description.trim()) e.description = "Description is required";
      if (!form.state) e.state = "State is required";
      if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Enter a 6-digit pincode";
    }
    if (step === 3) {
      if (!form.basePrice) e.basePrice = "Price is required";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Navigation ───────────────────────────────────────────────────
  const handleNext = async () => {
    if (!validate()) return;
    if (step === STEPS.length - 1) {
      setLoading(true);
      try {
        if (propertyPhotos.length === 0) {
          setErrors((e) => ({
            ...e,
            _form: "Please upload at least one photo.",
          }));
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append("data", JSON.stringify(toListingPayload(form)));
        propertyPhotos.forEach((file) => formData.append("images", file));

        await api.post("/properties/register-property", formData);
        updateUser({ role: "owner" }); // the backend upgrades tenants on their first listing
        navigate("/submission-status", {
          state: { status: "success", live: form.status === "active" },
        });
      } catch (err) {
        const msg =
          err.response?.data?.message || "Failed to publish. Please try again.";
        // Stay on the form so nothing the owner typed is lost
        setErrors((e) => ({ ...e, _form: msg }));
      } finally {
        setLoading(false);
      }
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step === 0) navigate("/");
    else setStep((s) => s - 1);
  };

  return (
    <div className="reg-root">
      {/* ── Navbar ─────────────────────────────────────────────── */}
      <nav className="reg-navbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="reg-back-link" onClick={handleBack}>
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
            {step === 0 ? "Cancel" : "Back"}
          </button>
          <div className="reg-logo-icon">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F7F3EC"
              strokeWidth="2.5"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="reg-brand-name">Nivaas</span>
        </div>
        <div style={{ fontSize: "0.78rem", color: "var(--stone)" }}>
          Step {step + 1} of {STEPS.length}
        </div>
      </nav>

      <div className="reg-body">
        {/* Header */}
        <div className="reg-header">
          <div className="reg-eyebrow">
            <span />
            List your property
          </div>
          <h1 className="reg-title">
            Share your <em>space</em>
            <br />
            with India
          </h1>
          <p className="reg-desc">
            Zero brokerage. You choose who books. Full control.
          </p>
        </div>

        <StepBar step={step} />

        {step === 0 && <TypeStep {...listing} />}

        {step === 1 && <DetailsStep {...listing} />}

        {step === 2 && <RulesStep {...listing} />}

        {step === 3 && <PricingStep {...listing} />}

        {step === 4 && <PhotoUpload onFilesChange={setPropertyPhotos} />}

        {step === 5 && <PublishStep {...listing} />}

        {/* ── Navigation ────────────────────────────────────────── */}
        <div className="reg-nav-row">
          <button
            className="reg-btn-secondary"
            onClick={handleBack}
            disabled={loading}
          >
            {step === 0 ? "Cancel" : "← Back"}
          </button>
          <button
            className="reg-btn-primary"
            onClick={handleNext}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="reg-spinner" />
                Publishing…
              </>
            ) : step === STEPS.length - 1 ? (
              "Publish listing ✓"
            ) : (
              "Continue →"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

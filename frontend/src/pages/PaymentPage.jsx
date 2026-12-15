import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { comingSoon } from "../utils/comingSoon";
import api from "../api/axiosInstance";
import { useToasts } from "../hooks/useToasts";
import OrderSummary from "../components/payment/OrderSummary";
import UpiSection from "../components/payment/UpiSection";
import CardSection from "../components/payment/CardSection";
import NetBankingSection from "../components/payment/NetBankingSection";
import WalletSection from "../components/payment/WalletSection";
import SuccessScreen from "../components/payment/SuccessScreen";
import PaymentSteps from "../components/payment/PaymentSteps";
import ReviewStep from "../components/payment/ReviewStep";
import PaymentMethodStep from "../components/payment/PaymentMethodStep";

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, addToast } = useToasts();

  // Set by the "Pay Now" buttons; missing when the URL is opened directly
  const invoice = location.state?.invoice;

  const [step, setStep] = useState(1); // 1=Review, 2=Payment, 3=Confirm
  const [method, setMethod] = useState("upi");
  const [loading, setLoading] = useState(false);

  // UPI
  const [upiId, setUpiId] = useState("");
  // Card
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });
  // Net banking
  const [bank, setBank] = useState("");
  // Wallet
  const [wallet, setWallet] = useState("");

  if (!invoice?.bookingId) return <Navigate to="/smart-dashboard" replace />;

  const simulatePay = async () => {
    setLoading(true);
    try {
      // TODO: simulated — no money moves. Replace with a real gateway (e.g. Razorpay).
      await new Promise((resolve) => setTimeout(resolve, 2000));

      await api.patch(`booking/update-status/${invoice.bookingId}`, {
        status: "payment_done",
      });

      setStep(3); // Success screen
    } catch (err) {
      addToast(
        err?.response?.data?.message || "Payment failed. Please try again.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--d-bg)",
          fontFamily: "DM Sans, sans-serif",
          color: "var(--d-text)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Minimal topbar */}
        <div
          style={{
            height: 56,
            display: "flex",
            alignItems: "center",
            padding: "0 2rem",
            borderBottom: "1px solid var(--d-border)",
            background: "var(--d-bg2)",
          }}
        >
          <div
            style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "1.25rem",
              color: "var(--gold)",
            }}
          >
            Nivaas
          </div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.72rem",
              color: "var(--d-text3)",
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--d-green)"
              strokeWidth="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            Demo Payment
          </div>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div style={{ width: "100%", maxWidth: 560 }}>
            <PaymentSteps step={3} />
            <SuccessScreen invoice={invoice} navigate={navigate} />
          </div>
        </div>
        <div
          style={{
            height: 48,
            borderTop: "1px solid var(--d-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: "0.68rem", color: "var(--d-text3)" }}>
            Nivaas · Zero brokerage rental platform
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--d-bg)",
        fontFamily: "DM Sans, sans-serif",
        color: "var(--d-text)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Topbar */}
      <div
        style={{
          height: 56,
          display: "flex",
          alignItems: "center",
          padding: "0 2rem",
          borderBottom: "1px solid var(--d-border)",
          background: "var(--d-bg2)",
          gap: 16,
        }}
      >
        <button
          onClick={() => navigate(`/booking/get-booking/${invoice.bookingId}`)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "none",
            color: "var(--d-text3)",
            cursor: "pointer",
            fontSize: "0.78rem",
            fontFamily: "DM Sans, sans-serif",
            padding: 0,
            transition: "color 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--d-text)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--d-text3)")}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Booking
        </button>
        <div style={{ width: 1, height: 16, background: "var(--d-border)" }} />
        <div
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "1.25rem",
            color: "var(--gold)",
          }}
        >
          Nivaas
        </div>
        <div style={{ flex: 1 }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.72rem",
            color: "var(--d-text3)",
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--d-green)"
            strokeWidth="2"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          Demo payment
        </div>
      </div>

      {/* Body */}
      <div
        className="stack-phone"
        style={{
          flex: 1,
          maxWidth: 1000,
          width: "100%",
          margin: "0 auto",
          padding: "2.5rem 1.5rem",
          display: "grid",
          gridTemplateColumns: "1fr 340px",
          gap: "2rem",
          alignItems: "start",
        }}
      >
        {/* Left – main flow */}
        <div>
          <PaymentSteps step={step} />

          {step === 1 && (
            <ReviewStep invoice={invoice} onNext={() => setStep(2)} />
          )}

          {step === 2 && (
            <PaymentMethodStep
              method={method}
              setMethod={setMethod}
              onBack={() => setStep(1)}
            >
              {method === "upi" && (
                <UpiSection
                  upiId={upiId}
                  setUpiId={setUpiId}
                  onPay={simulatePay}
                  loading={loading}
                />
              )}
              {method === "card" && (
                <CardSection
                  card={card}
                  setCard={setCard}
                  onPay={simulatePay}
                  loading={loading}
                />
              )}
              {method === "netbanking" && (
                <NetBankingSection
                  bank={bank}
                  setBank={setBank}
                  onPay={simulatePay}
                  loading={loading}
                />
              )}
              {method === "wallet" && (
                <WalletSection
                  wallet={wallet}
                  setWallet={setWallet}
                  onPay={simulatePay}
                  loading={loading}
                />
              )}
            </PaymentMethodStep>
          )}
        </div>

        {/* Right – Order Summary */}
        <OrderSummary invoice={invoice} />
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: "1px solid var(--d-border)",
          padding: "1rem 2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <span style={{ fontSize: "0.68rem", color: "var(--d-text3)" }}>
          Nivaas · Zero brokerage rental platform
        </span>
        <div style={{ display: "flex", gap: "1rem" }}>
          {["Privacy Policy", "Terms", "Refund Policy"].map((link) => (
            <a
              key={link}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                comingSoon(link);
              }}
              style={{
                fontSize: "0.68rem",
                color: "var(--d-text3)",
                textDecoration: "none",
              }}
            >
              {link}
            </a>
          ))}
        </div>
      </div>

      {/* Toasts */}
      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === "success" ? (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            )}
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}

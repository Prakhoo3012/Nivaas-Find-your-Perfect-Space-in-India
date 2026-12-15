export default function PaymentSteps({ step }) {
  const steps = ["Review", "Payment", "Confirm"];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 0,
        marginBottom: "2rem",
      }}
    >
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = step > idx;
        const active = step === idx;
        return (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              flex: i < steps.length - 1 ? 1 : "none",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  transition: "all 0.3s",
                  background: done
                    ? "var(--d-green)"
                    : active
                      ? "var(--gold)"
                      : "var(--d-bg3)",
                  border: done
                    ? "1.5px solid var(--d-green)"
                    : active
                      ? "1.5px solid var(--gold)"
                      : "1.5px solid var(--d-border)",
                  color: done || active ? "#0E0F0D" : "var(--d-text3)",
                }}
              >
                {done ? (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  idx
                )}
              </div>
              <span
                style={{
                  fontSize: "0.65rem",
                  fontWeight: active ? 600 : 400,
                  color: active
                    ? "var(--gold)"
                    : done
                      ? "var(--d-green)"
                      : "var(--d-text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 1,
                  margin: "0 0.75rem",
                  marginBottom: 22,
                  background: done ? "var(--d-green)" : "var(--d-border)",
                  transition: "background 0.4s",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

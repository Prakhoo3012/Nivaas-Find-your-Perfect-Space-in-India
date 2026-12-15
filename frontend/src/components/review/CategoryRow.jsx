import StarRating from "./StarRating";

export default function CategoryRow({ label, value, onChange }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.65rem 0",
        borderBottom: "1px solid var(--d-border, #222)",
      }}
    >
      <span style={{ fontSize: "0.82rem", color: "var(--d-text2, #aaa)" }}>
        {label}
      </span>
      <StarRating value={value} onChange={onChange} size="1.2rem" />
    </div>
  );
}

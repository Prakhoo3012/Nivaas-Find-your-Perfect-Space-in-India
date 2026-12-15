// Grey shimmering block shown while content loads
export default function Skeleton({ h = 18, w = "100%", r = 6, style }) {
  return (
    <div
      style={{
        height: h,
        width: w,
        borderRadius: r,
        background:
          "linear-gradient(90deg,var(--d-bg3) 25%,var(--d-bg4) 50%,var(--d-bg3) 75%)",
        backgroundSize: "400px 100%",
        animation: "shimmer 1.4s infinite",
        ...style,
      }}
    />
  );
}

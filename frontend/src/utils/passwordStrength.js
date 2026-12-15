export function passwordStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const map = [
    { label: "Weak", color: "#C94040" },
    { label: "Fair", color: "#D4882A" },
    { label: "Good", color: "#4A7C6A" },
    { label: "Strong", color: "#3A6B3A" },
    { label: "Very strong", color: "#2A5B2A" },
  ];
  return { score: s, ...map[s] };
}

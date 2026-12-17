export const fmt     = (n) => "₹" + n.toLocaleString("en-IN");
export const fmtDate = (s) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const initials = (n = "") => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export const timeAgo = (date) => {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
};

// Opens the chat about a listing. Owners also say which tenant.
export const chatLink = (propertyId, tenantId) =>
  `/smart-dashboard?tab=messages&property=${propertyId}${tenantId ? `&tenant=${tenantId}` : ""}`;

// ─── Status config ────────────────────────────────────────────
export const STATUS_CONFIG = {
  confirmed: {
    color: "#3A5F8B",
    label: "Confirmed",
    dot: "#4A8FC8",
    bg: "rgba(58,95,139,0.1)",
    border: "rgba(58,95,139,0.25)",
  },
  pending: {
    color: "#8B6B2E",
    label: "Pending",
    dot: "#C4912A",
    bg: "rgba(139,107,46,0.1)",
    border: "rgba(139,107,46,0.25)",
  },
  completed: {
    color: "#4E7C5F",
    label: "Completed",
    dot: "#6abf85",
    bg: "rgba(78,124,95,0.1)",
    border: "rgba(78,124,95,0.25)",
  },
  cancelled: {
    color: "#8B4040",
    label: "Cancelled",
    dot: "#e07070",
    bg: "rgba(139,64,64,0.1)",
    border: "rgba(139,64,64,0.25)",
  },
  rejected: {
    color: "#8B4040",
    label: "Rejected",
    dot: "#e07070",
    bg: "rgba(139,64,64,0.1)",
    border: "rgba(139,64,64,0.25)",
  },
};

// ─── Amenity metadata ─────────────────────────────────────────
export const AMENITY_META = {
  wifi: { icon: "◈", label: "WiFi" },
  ac: { icon: "❄", label: "AC" },
  parking: { icon: "⊡", label: "Parking" },
  gym: { icon: "◉", label: "Gym" },
  meals_included: { icon: "⊕", label: "Meals" },
  laundry: { icon: "○", label: "Laundry" },
  hot_water: { icon: "◎", label: "Hot Water" },
  power_backup: { icon: "⚡", label: "Power Backup" },
  security: { icon: "◈", label: "Security" },
};

// ─── Mock booking fallback ─────────────────────────────────────
export const MOCK_BOOKING = {
  _id: "664f2a1b3e9c8a001b2c3d4e",
  status: "confirmed",
  bookingType: "per_month",
  checkIn: "2025-09-01",
  checkOut: "2025-09-30",
  createdAt: "2025-08-12T09:15:00Z",
  guests: { adults: 2, children: 1 },
  priceBreakdown: {
    baseAmount: 14000,
    cleaningFee: 800,
    securityDeposit: 7000,
    totalAmount: 21800,
  },
  property: {
    _id: "prop_01",
    title: "Sunlit Studio in Malviya Nagar",
    propertyType: "flat",
    location: { city: "Jaipur", state: "Rajasthan", area: "Malviya Nagar" },
    pricing: { basePrice: 14000, priceType: "per_month" },
    amenities: ["wifi", "ac", "parking", "power_backup", "hot_water"],
    roomInfo: { areaSqFt: 480, bathrooms: 2, bedrooms: 2, totalRooms: 4 },
    owner: {
      fullName: "Anjali Mehra",
      phone: "+91 98765 43210",
      email: "anjali.mehra@example.com",
    },
  },
  tenant: {
    fullName: "Arjun Kumar",
    email: "arjun.kumar@example.com",
    phone: "+91 91234 56789",
  },
  review: null,
};

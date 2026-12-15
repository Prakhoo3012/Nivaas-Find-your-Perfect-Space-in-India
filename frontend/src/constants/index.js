// ─── Cities ────────────────────────────────────────────
// Sirf dropdown options ke liye — icons/counts ab listings se dynamically aate hain
export const CITIES = [
  { name: "Jaipur" },
  { name: "Delhi" },
  { name: "Mumbai" },
  { name: "Bangalore" },
  { name: "Goa" },
  { name: "Pune" },
  { name: "Hyderabad" },
  { name: "Chennai" },
  { name: "Kolkata" },
  { name: "Manali" },
  { name: "Udaipur" },
  { name: "Ahmedabad" },
  { name: "Chandigarh" },
  { name: "Lucknow" },
  {name: "Indore"}
];

// City ke naam se icon map — ek jagah define, har jagah use
export const CITY_ICONS = {
  Jaipur: "🏯",
  Delhi: "🌆",
  Mumbai: "🌊",
  Bangalore: "🌿",
  Goa: "🏖️",
  Pune: "🎓",
  Hyderabad: "🕌",
  Chennai: "🌴",
  Kolkata: "🎨",
  Manali: "🏔️",
  Udaipur: "🏰",
  Ahmedabad: "🏙️",
  Chandigarh: "🌸",
  Lucknow: "🕌",
  Indore: "🌳",
};

// ─── Categories ────────────────────────────────────────
export const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Room", value: "room" },
  { label: "Flat", value: "flat" },
  { label: "PG", value: "pg" },
  { label: "Hostel", value: "hostel" },
  { label: "House", value: "house" },
  { label: "Villa", value: "villa" },
];

// ─── Amenity filters ───────────────────────────────────
export const AMENITY_FILTERS = [
  { label: "WiFi", value: "wifi" },
  { label: "AC", value: "ac" },
  { label: "Parking", value: "parking" },
  { label: "Gym", value: "gym" },
  { label: "Meals", value: "meals_included" },
  { label: "Laundry", value: "laundry" },
  { label: "Hot Water", value: "hot_water" },
];

// ─── Amenity label maps ────────────────────────────────
export const AMENITY_LABEL_MAP = {
  wifi: "WiFi",
  ac: "AC",
  parking: "Parking",
  gym: "Gym",
  meals_included: "Meals",
  laundry: "Laundry",
  hot_water: "Hot Water",
  power_backup: "Power",
  tv: "TV",
  security: "Security",
  terrace: "Terrace",
  garden: "Garden",
};

export const AMENITY_DETAIL_LABELS = {
  wifi: "High-speed WiFi",
  ac: "Air conditioning",
  parking: "Secure parking",
  hot_water: "24h hot water",
  power_backup: "Power backup",
  meals_included: "Meals included",
  laundry: "Laundry service",
  security: "24h security",
  garden: "Private garden",
  terrace: "Rooftop terrace",
  tv: "Television",
  gym: "Gym",
};

// Choices offered when adding or editing a listing

// osmTag: the OpenStreetMap tags that count as this type
export const NEARBY_PLACE_TYPES = [
  { v: "metro", icon: "🚇", label: "Metro", osmTag: ["station", "subway"] },
  { v: "bus_stop", icon: "🚌", label: "Bus Stop", osmTag: ["bus_stop"] },
  {
    v: "hospital",
    icon: "🏥",
    label: "Hospital",
    osmTag: ["hospital", "clinic"],
  },
  {
    v: "college",
    icon: "🎓",
    label: "College",
    osmTag: ["college", "university"],
  },
  {
    v: "market",
    icon: "🛒",
    label: "Market",
    osmTag: ["marketplace", "supermarket"],
  },
  { v: "restaurant", icon: "🍽️", label: "Restaurant", osmTag: ["restaurant"] },
];

export const AVAILABILITY_STATUS_OPTIONS = [
  { v: "active", icon: "✅", label: "Active", desc: "Visible to tenants" },
  {
    v: "inactive",
    icon: "⏸️",
    label: "Inactive",
    desc: "Hidden from listings",
  },
  { v: "rented", icon: "🔑", label: "Rented", desc: "Currently occupied" },
];

export const AMENITY_OPTIONS = [
  { value: "wifi", icon: "📶", label: "WiFi" },
  { value: "ac", icon: "❄️", label: "AC" },
  { value: "parking", icon: "🚗", label: "Parking" },
  { value: "gym", icon: "💪", label: "Gym" },
  { value: "meals_included", icon: "🍽️", label: "Meals" },
  { value: "laundry", icon: "👕", label: "Laundry" },
  { value: "hot_water", icon: "🚿", label: "Hot water" },
  { value: "power_backup", icon: "⚡", label: "Power backup" },
  { value: "security", icon: "🔒", label: "Security" },
  { value: "terrace", icon: "🏙️", label: "Terrace" },
  { value: "garden", icon: "🌿", label: "Garden" },
  { value: "tv", icon: "📺", label: "TV" },
];

export const PROPERTY_TYPES = [
  {
    v: "flat",
    icon: "🏢",
    label: "Flat / Apartment",
    desc: "A self-contained unit",
  },
  { v: "room", icon: "🛏️", label: "Single room", desc: "A private room" },
  {
    v: "pg",
    icon: "🏠",
    label: "PG",
    desc: "Paying guest accommodation",
  },
  {
    v: "house",
    icon: "🏡",
    label: "Independent house",
    desc: "Full house or bungalow",
  },
  {
    v: "villa",
    icon: "🏰",
    label: "Villa / Farmhouse",
    desc: "Premium or luxury property",
  },
  {
    v: "hostel",
    icon: "🏪",
    label: "Hostel",
    desc: "Shared rooms or dormitory",
  },
];

export const FURNISHING_OPTIONS = [
  {
    v: "unfurnished",
    icon: "🪑",
    label: "Unfurnished",
    desc: "Empty space, no furniture",
  },
  {
    v: "semi_furnished",
    icon: "🛋️",
    label: "Semi-furnished",
    desc: "Basic furniture provided",
  },
  {
    v: "fully_furnished",
    icon: "🏠",
    label: "Fully furnished",
    desc: "Everything ready to move in",
  },
];

export const GENDER_OPTIONS = [
  { v: "any", icon: "👥", label: "Any", desc: "Open to all" },
  { v: "male", icon: "👨", label: "Boys only", desc: "Male tenants only" },
  { v: "female", icon: "👩", label: "Girls only", desc: "Female tenants only" },
];

// Starting values of the listing form
export const EMPTY_LISTING = {
  // Step 0
  propertyType: "flat",
  // Step 1
  title: "",
  description: "",
  city: "",
  state: "",
  address: "",
  pincode: "",
  landmark: "",
  totalRooms: "1",
  bathrooms: "1",
  balcony: false,
  floorNumber: "",
  totalFloors: "",
  areaSqFt: "",
  // Step 2
  furnishingStatus: "unfurnished",
  gender: "any",
  rules: {
    petsAllowed: false,
    smokingAllowed: false,
    alcoholAllowed: false,
    guestsAllowed: true,
    additionalRules: [],
  },
  // Step 3
  basePrice: "",
  priceType: "per_month",
  securityDeposit: "",
  maintenanceCharges: "",
  amenities: [],
  // Step 4 — images handled separately
  // Step 5
  availableFrom: "",
  minimumStay: "1",
  maximumStay: "",
  nearbyPlaces: [],
  status: "active",
};

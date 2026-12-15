// Colours and labels for each booking status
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
  payment_done: {
    color: "#2E7D6B",
    label: "Payment done",
    dot: "#4FB89F",
    bg: "rgba(46,125,107,0.1)",
    border: "rgba(46,125,107,0.25)",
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

export const AMENITY_LABELS = {
  wifi: "WiFi",
  ac: "AC",
  parking: "Parking",
  gym: "Gym",
  meals_included: "Meals",
  laundry: "Laundry",
  hot_water: "Hot Water",
  power_backup: "Power Backup",
  security: "Security",
};

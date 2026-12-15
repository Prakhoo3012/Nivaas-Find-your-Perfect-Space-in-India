export const DB_NAME="RoomRental"

export const AMENITIES = [
  "wifi",
  "ac",
  "parking",
  "hot_water",
  "washing_machine",
  "gym",
  "cctv",
  "power_backup",
  "lift",
  "security_guard",
  "meals_included",
  "laundry",
  "kitchen",
  "EV charger",
  "TV",
  "tv",
  "security",
  "terrace",
  "garden",
];

export const PRICE_TYPE = ["per_day", "per_night", "per_month"];

export const PROPERTY_TYPE = ["room", "flat", "pg", "hostel", "house", "villa"];

export const FURNISHING_STATUS = ["unfurnished", "semi_furnished", "fully_furnished"];

export const GENDER = ["male", "female", "any"];

export const AVAILABILITY_STATUS = ["active", "inactive", "rented", "deleted"];

export const NEARBY_PLACES = ["metro", "bus_stop", "hospital", "college", "market", "restaurant"];

export const USER_ROLE = ["tenant", "owner", "admin"];

// Roles a visitor may pick when signing up. Admins must be set in the database.
export const SIGNUP_ROLES = ["tenant", "owner"];

// Owner/tenant fields that are safe to show publicly
export const PUBLIC_USER_FIELDS = "fullName avatar isVerified createdAt";

// Fields the two parties of a booking may see about each other
export const CONTACT_USER_FIELDS = `${PUBLIC_USER_FIELDS} email phone`;

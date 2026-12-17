// Example data for local development.
//   npm run seed          add the demo accounts and listings
//   npm run seed:remove   remove them, along with their bookings, reviews and chats
import mongoose from "mongoose";
import { connectDB } from "../src/db/index.js";
import Booking from "../src/models/booking.model.js";
import { Notification } from "../src/models/notification.model.js";
import Property from "../src/models/property.model.js";
import Review from "../src/models/review.model.js";
import { User } from "../src/models/user.model.js";

// The demo passwords are public, so never put these accounts in a shared database
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(process.env.MONGODB_URI ?? "")) {
  console.error("Refusing to run: MONGODB_URI is not a local database.");
  process.exit(1);
}

const PASSWORD = "demo12345";
const USERS = [
  { username: "demo_owner", fullName: "Priya Sharma", email: "owner@demo.in", phone: "9000000001", role: "owner" },
  { username: "demo_owner2", fullName: "Arjun Nair", email: "owner2@demo.in", phone: "9000000002", role: "owner" },
  { username: "demo_tenant", fullName: "Rahul Verma", email: "tenant@demo.in", phone: "9000000003", role: "tenant" },
];

const PHOTOS = {
  kitchen: "1484154218962-a197022b5858",
  blueSofa: "1493809842364-78817add7ffb",
  plantsRoom: "1502672260266-1c1ef2d93688",
  classicBedroom: "1505693416388-ac5ce068fe85",
  modernVilla: "1512917774080-9991f1c4c750",
  whiteRoom: "1513694203232-719a280e022f",
  studio: "1522708323590-d24dbb6b0267",
  loft: "1536376072261-38c75010e6c9",
  orangeBedroom: "1540518614846-7eded433c457",
  bathroom: "1552321554-5fefe8c9ef14",
  leatherSofa: "1554995207-c18c203602cb",
  bunkBeds: "1555854877-bab0e564b8d5",
  diningRoom: "1560185007-cde436f6a4d0",
  familyRoom: "1560185127-6ed189bf02f4",
  sunnyLounge: "1560448204-e02f11c3d0e2",
  poolHouse: "1564013799919-ab600027ffc6",
  resortPool: "1571896349842-33c89424de2d",
  woodBedroom: "1582719478250-c89cae4dc85b",
  yellowChair: "1586023492125-27b2c045efd7",
  treeHouse: "1600585154340-be6161a56a0c",
  whiteVilla: "1600596542815-ffad4c1539a9",
  darkBedroom: "1616594039964-ae9021a400a0",
  greyBedroom: "1631049307264-da0ec9d70304",
};
const photo = (name) => ({ url: `https://images.unsplash.com/photo-${PHOTOS[name]}?w=1200&q=75&fm=jpg&fit=crop` });

const LISTINGS = [
  {
    title: "Sunlit Studio in Malviya Nagar", propertyType: "flat", furnishingStatus: "fully_furnished", gender: "any",
    description: "A bright, compact studio with large windows and an open kitchen. Walking distance to cafés, a park and the metro.",
    price: [14000, "per_month", 14000, 800], rooms: [1, 1, 3, 5, 420],
    place: ["Malviya Nagar", "Jaipur", "Rajasthan", "302017", 75.815, 26.855],
    amenities: ["wifi", "ac", "hot_water", "power_backup", "tv"],
    nearby: [["Malviya Nagar Metro", "metro", 0.8], ["Gaurav Tower", "market", 1.2]],
    photos: ["studio", "whiteRoom", "bathroom"],
  },
  {
    title: "Spacious 2BHK in Indiranagar", propertyType: "flat", furnishingStatus: "semi_furnished", gender: "any",
    description: "Airy 2BHK on a quiet lane, minutes from 100 Feet Road. Good for a small family or working professionals.",
    price: [28000, "per_month", 56000, 2500], rooms: [2, 2, 2, 4, 1050],
    place: ["Indiranagar", "Bangalore", "Karnataka", "560038", 77.641, 12.972],
    amenities: ["wifi", "parking", "power_backup", "security", "hot_water"],
    nearby: [["Indiranagar Metro", "metro", 0.6], ["CMH Hospital", "hospital", 0.9]],
    photos: ["blueSofa", "kitchen", "greyBedroom"],
  },
  {
    title: "Girls PG near North Campus", propertyType: "pg", furnishingStatus: "fully_furnished", gender: "female",
    description: "Safe and friendly PG for students, with home-style meals, daily housekeeping and a quiet study area.",
    price: [9500, "per_month", 9500, 0], rooms: [8, 4, 1, 3, 160],
    place: ["Kamla Nagar", "Delhi", "Delhi", "110007", 77.204, 28.681],
    amenities: ["wifi", "meals_included", "laundry", "hot_water", "security"],
    nearby: [["Vishwavidyalaya Metro", "metro", 1.1], ["Delhi University", "college", 0.7]],
    photos: ["whiteRoom", "yellowChair", "bathroom"],
  },
  {
    title: "Backpacker Hostel in Colaba", propertyType: "hostel", furnishingStatus: "fully_furnished", gender: "any",
    description: "Clean bunk beds, lockers and a lively common room, close to the Gateway of India. Ideal for short trips.",
    price: [900, "per_night", 500, 0], rooms: [6, 3, 1, 3, 90],
    place: ["Colaba", "Mumbai", "Maharashtra", "400005", 72.831, 18.915],
    amenities: ["wifi", "ac", "laundry", "hot_water"],
    nearby: [["Colaba Causeway", "market", 0.3], ["Leopold Cafe", "restaurant", 0.4]],
    photos: ["bunkBeds", "loft"],
  },
  {
    title: "Private Pool Villa in Anjuna", propertyType: "villa", furnishingStatus: "fully_furnished", gender: "any",
    description: "A modern villa with a private pool and garden, ten minutes from Anjuna beach. Sleeps six comfortably.",
    price: [12500, "per_night", 10000, 0], rooms: [3, 3, 0, 2, 2400],
    place: ["Anjuna", "Goa", "Goa", "403509", 73.742, 15.573],
    amenities: ["wifi", "ac", "parking", "garden", "tv", "power_backup"],
    nearby: [["Anjuna Flea Market", "market", 1.5], ["Curlies", "restaurant", 2]],
    photos: ["whiteVilla", "darkBedroom", "sunnyLounge"],
  },
  {
    title: "Furnished Room in Koregaon Park", propertyType: "room", furnishingStatus: "fully_furnished", gender: "any",
    description: "Private room with an attached bathroom in a shared flat. Easy commute to Kalyani Nagar and Magarpatta.",
    price: [11500, "per_month", 11500, 500], rooms: [1, 1, 4, 7, 220],
    place: ["Koregaon Park", "Pune", "Maharashtra", "411001", 73.894, 18.536],
    amenities: ["wifi", "ac", "laundry", "gym"],
    nearby: [["Osho Garden", "market", 0.8], ["Ruby Hall Clinic", "hospital", 2.1]],
    photos: ["greyBedroom", "bathroom"],
  },
  {
    title: "Lake-view Suite near City Palace", propertyType: "house", furnishingStatus: "fully_furnished", gender: "any",
    description: "A calm, warm suite with wooden interiors and balcony views, a short walk from Lake Pichola.",
    price: [4500, "per_night", 3000, 0], rooms: [2, 2, 1, 2, 780],
    place: ["Lal Ghat", "Udaipur", "Rajasthan", "313001", 73.682, 24.579],
    amenities: ["wifi", "ac", "hot_water", "terrace", "meals_included"],
    nearby: [["Ambrai Restaurant", "restaurant", 0.6], ["Hathi Pol Bazaar", "market", 1]],
    photos: ["woodBedroom", "diningRoom", "bathroom"],
  },
  {
    title: "Hillside Cottage in Old Manali", propertyType: "house", furnishingStatus: "fully_furnished", gender: "any",
    description: "A quiet cottage surrounded by trees, with a lawn and large windows. Good for long stays and remote work.",
    price: [3800, "per_night", 2000, 0], rooms: [2, 2, 0, 2, 950],
    place: ["Old Manali", "Manali", "Himachal Pradesh", "175131", 77.175, 32.254],
    amenities: ["wifi", "parking", "hot_water", "garden", "power_backup"],
    nearby: [["Mall Road Market", "market", 2.4], ["Cafe 1947", "restaurant", 0.7]],
    photos: ["treeHouse", "orangeBedroom", "plantsRoom"],
  },
  {
    title: "3BHK Family Flat in Gachibowli", propertyType: "flat", furnishingStatus: "semi_furnished", gender: "any",
    description: "Large family flat in a gated community with a gym and covered parking, close to the Financial District.",
    price: [30000, "per_month", 60000, 3500], rooms: [3, 3, 9, 14, 1650],
    place: ["Gachibowli", "Hyderabad", "Telangana", "500032", 78.349, 17.44],
    amenities: ["wifi", "parking", "gym", "security", "power_backup"],
    nearby: [["Continental Hospital", "hospital", 2.5], ["IIIT Hyderabad", "college", 2]],
    photos: ["familyRoom", "kitchen", "classicBedroom"],
  },
  {
    title: "Boys PG near IIT Madras", propertyType: "pg", furnishingStatus: "fully_furnished", gender: "male",
    description: "Simple, well-kept rooms with meals and fast WiFi. Popular with students and interns.",
    price: [8000, "per_month", 8000, 0], rooms: [10, 5, 2, 3, 140],
    place: ["Velachery", "Chennai", "Tamil Nadu", "600042", 80.22, 12.979],
    amenities: ["wifi", "meals_included", "laundry", "power_backup"],
    nearby: [["IIT Madras", "college", 2.2], ["Phoenix Marketcity", "market", 1.8]],
    photos: ["bunkBeds", "yellowChair"],
  },
  {
    title: "Art-filled Loft in Ballygunge", propertyType: "flat", furnishingStatus: "fully_furnished", gender: "any",
    description: "High ceilings, a wall of bookshelves and plenty of daylight, in one of the city's most walkable areas.",
    price: [22000, "per_month", 44000, 1500], rooms: [2, 1, 3, 4, 900],
    place: ["Ballygunge", "Kolkata", "West Bengal", "700019", 88.365, 22.528],
    amenities: ["wifi", "ac", "tv", "hot_water"],
    nearby: [["Gariahat Market", "market", 1], ["6 Ballygunge Place", "restaurant", 0.5]],
    photos: ["loft", "leatherSofa", "orangeBedroom"],
  },
  {
    title: "Garden House in Gomti Nagar", propertyType: "house", furnishingStatus: "semi_furnished", gender: "any",
    description: "Independent house with a garden, a pool and parking for two cars. Pets are welcome.",
    price: [29500, "per_month", 59000, 2000], rooms: [4, 3, 0, 2, 2100],
    place: ["Gomti Nagar", "Lucknow", "Uttar Pradesh", "226010", 81.0, 26.855],
    amenities: ["parking", "garden", "security", "power_backup", "hot_water"],
    nearby: [["Indira Gandhi Pratishthan", "bus_stop", 1.3], ["Sahara Hospital", "hospital", 1.9]],
    photos: ["poolHouse", "sunnyLounge", "diningRoom"], pets: true,
  },
];

const toProperty = (l, owner) => {
  const [basePrice, priceType, securityDeposit, maintenanceCharges] = l.price;
  const [totalRooms, bathrooms, floorNumber, totalFloors, areaSqFt] = l.rooms;
  const [address, city, state, pincode, lng, lat] = l.place;
  return {
    title: l.title,
    description: l.description,
    propertyType: l.propertyType,
    furnishingStatus: l.furnishingStatus,
    gender: l.gender,
    pricing: { basePrice, priceType, securityDeposit, maintenanceCharges },
    roomInfo: { totalRooms, availableRooms: totalRooms, bathrooms, balcony: floorNumber > 0, floorNumber, totalFloors, areaSqFt },
    location: { address, city, state, country: "India", pincode, coordinates: { type: "Point", coordinates: [lng, lat] } },
    images: l.photos.map(photo),
    amenities: l.amenities,
    rules: { petsAllowed: Boolean(l.pets), guestsAllowed: true },
    nearbyPlaces: l.nearby.map(([name, type, distanceInKm]) => ({ name, type, distanceInKm })),
    owner,
  };
};

const usernames = USERS.map((u) => u.username);

const remove = async () => {
  const users = await User.find({ username: { $in: usernames } }).distinct("_id");
  const properties = await Property.find({ owner: { $in: users } }).distinct("_id");
  const linked = { $or: [{ property: { $in: properties } }, { tenant: { $in: users } }] };
  await Review.deleteMany(linked);
  const bookings = await Booking.find(linked).distinct("_id");
  await Notification.deleteMany({ booking: { $in: bookings } });
  await Booking.deleteMany(linked);

  // Chats belong to the realtime app, so there is no model for them here
  const { db } = mongoose.connection;
  const chats = (await db.collection("conversations").find(linked).toArray()).map((c) => c._id);
  await db.collection("messages").deleteMany({ conversation: { $in: chats } });
  await db.collection("conversations").deleteMany({ _id: { $in: chats } });

  await User.updateMany({}, { $pull: { wishlist: { $in: properties } } });
  await Property.deleteMany({ _id: { $in: properties } });
  await User.deleteMany({ _id: { $in: users } });
  console.log(`Removed ${users.length} demo accounts and ${properties.length} listings.`);
};

const add = async () => {
  if (await User.exists({ username: { $in: usernames } })) {
    console.log("Demo data is already there. Run `npm run seed:remove` first to start again.");
    return;
  }
  const [owner, owner2] = await User.create(USERS.map((u) => ({ ...u, password: PASSWORD })), { ordered: true });
  // Alternate owners, so each dashboard has some listings
  await Property.create(LISTINGS.map((l, i) => toProperty(l, i % 2 ? owner2._id : owner._id)), { ordered: true });

  console.log(`Added ${LISTINGS.length} listings. Password for every demo account: ${PASSWORD}`);
  console.table(USERS.map(({ username, email, role }) => ({ username, email, role })));
};

await connectDB();
try {
  await (process.argv.includes("--remove") ? remove() : add());
} finally {
  await mongoose.disconnect();
}

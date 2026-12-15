// Starts the real API against a throwaway database on your local MongoDB.
// It never opens the RoomRental database, and nothing is sent to Cloudinary or OpenStreetMap.
import fs from "node:fs";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

Object.assign(process.env, {
  ACCESS_TOKEN_SECRET: "test-access",
  ACCESS_TOKEN_EXPIRY: "1h",
  REFRESH_TOKEN_SECRET: "test-refresh",
  REFRESH_TOKEN_EXPIRY: "1h",
  CORS_ORIGIN: "*",
});
const MONGO = process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017";

const { app } = await import("../src/app.js");
const { User } = await import("../src/models/user.model.js");
const { Property } = await import("../src/models/property.model.js");
const { default: geocoder } = await import("../src/utils/geocoder.js");

export const deletedPhotos = [];
let photo = 0;
cloudinary.uploader.upload = async () => {
  photo += 1;
  return { secure_url: `https://img.test/${photo}.jpg`, public_id: `photo-${photo}` };
};
cloudinary.uploader.destroy = async (id) => {
  deletedPhotos.push(id);
  return { result: "ok" };
};
geocoder.geocode = async () => [{ latitude: 12.97, longitude: 77.59 }];

let server;
let base;

export const start = async () => {
  fs.mkdirSync("public/temp", { recursive: true });
  await mongoose.connect(MONGO, {
    dbName: `RoomRental_test_${process.pid}_${Date.now()}`,
    serverSelectionTimeoutMS: 5000,
  });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
};

export const stop = async () => {
  server?.close();
  server?.closeAllConnections();
  if (mongoose.connection.name?.startsWith("RoomRental_test_")) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
};

export const api = async (method, path, { as, body } = {}) => {
  const isForm = body instanceof FormData;
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(as ? { Authorization: `Bearer ${as.token}` } : {}),
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
    },
    body: isForm ? body : body && JSON.stringify(body),
  });
  const json = await res.json();
  return { status: res.status, data: json.data, message: json.message };
};

let counter = 0;
export const PASSWORD = "correct-horse";

export const makeUser = async (role = "tenant") => {
  counter += 1;
  const user = await User.create({
    fullName: `User ${counter}`,
    username: `user${counter}`,
    email: `user${counter}@example.com`,
    password: PASSWORD,
    role,
  });
  return { id: String(user._id), username: user.username, token: user.generateAccessToken() };
};

export const makeProperty = async (owner, overrides = {}) =>
  Property.create({
    title: "Test home",
    description: "A place used by the tests",
    propertyType: "flat",
    pricing: { basePrice: 10000, priceType: "per_month", securityDeposit: 20000, maintenanceCharges: 500 },
    location: { address: "1 Test Road", city: "Pune", state: "Maharashtra", country: "India", pincode: "411001",
      coordinates: { type: "Point", coordinates: [73.85, 18.52] } },
    images: [
      { url: "https://img.test/a.jpg", public_id: "a" },
      { url: "https://img.test/b.jpg", public_id: "b" },
    ],
    owner: owner.id,
    ...overrides,
  });

export const nightly = { pricing: { basePrice: 1000, priceType: "per_night" } };

// The date `days` from now, as the date inputs send it
export const day = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

export const book = (tenant, property, checkIn, checkOut, extra = {}) =>
  api("POST", "/booking/create-booking", {
    as: tenant,
    body: { propertyId: String(property._id), checkIn, checkOut, adults: 1, ...extra },
  });

export const setStatus = (user, bookingId, body) =>
  api("PATCH", `/booking/update-status/${bookingId}`, {
    as: user,
    body: typeof body === "string" ? { status: body } : body,
  });

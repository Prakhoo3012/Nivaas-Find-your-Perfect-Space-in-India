import mongoose from "mongoose";
import { createApp } from "./app.js";

const missing = ["MONGODB_URI", "ACCESS_TOKEN_SECRET", "REALTIME_SECRET"].filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing in realtime/.env: ${missing.join(", ")}`);
  process.exit(1);
}

// The same database as the backend
await mongoose.connect(process.env.MONGODB_URI, { dbName: "RoomRental" });

const port = process.env.PORT || 8001;
createApp().server.listen(port, () => console.log(`Realtime app running at PORT: ${port}`));

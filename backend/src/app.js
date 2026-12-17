import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// Behind a host's proxy every visitor seems to share one address, which would
// make them share one login limit. Set TRUST_PROXY=1 when deploying there.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));


app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
}))

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())

// Routes
import  userRouter from "./routes/user.routes.js";
import propertyRouter from "./routes/property.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import reviewRouter from "./routes/review.routes.js";
import notificationRouter from "./routes/notification.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";


app.use("/api/users", userRouter)
app.use("/api/properties", propertyRouter)
app.use("/api/booking", bookingRouter)
app.use("/api/review", reviewRouter);
app.use("/api/notifications", notificationRouter);

app.use(errorHandler);

export { app }

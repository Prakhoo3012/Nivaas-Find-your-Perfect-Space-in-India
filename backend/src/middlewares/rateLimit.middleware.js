import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";

const MINUTE = 60 * 1000;

const limiter = (options, message) =>
  rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, message)),
    ...options,
  });

// Only wrong passwords count, so normal use is never blocked
const passwordLimiter = () =>
  limiter(
    { windowMs: 15 * MINUTE, limit: 10, skipSuccessfulRequests: true },
    "Too many wrong attempts. Please try again in 15 minutes.",
  );

export const loginLimiter = passwordLimiter();
export const changePasswordLimiter = passwordLimiter();

export const registerLimiter = limiter(
  { windowMs: 60 * MINUTE, limit: 30 },
  "Too many sign-ups from this network. Please try again later.",
);

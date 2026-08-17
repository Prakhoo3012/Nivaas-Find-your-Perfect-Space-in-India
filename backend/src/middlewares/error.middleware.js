// middlewares/error.middleware.js
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

const errorHandler = (err, req, res, next) => {
  let error = err;

  // If it's not already an ApiError, normalize it into one
  if (!(error instanceof ApiError)) {
    const statusCode =
      error.statusCode || (error instanceof mongoose.Error ? 400 : 500);

    const message = error.message || "Something went wrong";

    error = new ApiError(statusCode, message);
  }

  const response = {
    statusCode: error.statusCode,
    data: error.data,
    message: error.message,
    success: error.success,
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  };

  return res.status(error.statusCode).json(response);
};

export { errorHandler };

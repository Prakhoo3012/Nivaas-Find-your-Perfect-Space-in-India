// middlewares/error.middleware.js
import fs from "fs";
import mongoose from "mongoose";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const toApiError = (err) => {
  if (err instanceof ApiError) return err;
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? "value";
    return new ApiError(409, `This ${field} is already in use`);
  }
  if (err instanceof mongoose.Error || err instanceof multer.MulterError) {
    return new ApiError(400, err.message);
  }
  // Errors from Express itself, such as malformed JSON
  if (err.expose && err.statusCode) return new ApiError(err.statusCode, err.message);

  // Anything else is unexpected: log it, but don't leak internals to the client
  console.error(err);
  return new ApiError(500, "Something went wrong");
};

// Uploaded temp files are left behind when a request fails before reaching Cloudinary
const removeTempFiles = (req) => {
  const files = Array.isArray(req.files)
    ? req.files
    : Object.values(req.files ?? {}).flat();
  if (req.file) files.push(req.file);
  for (const file of files) {
    if (file.path) fs.rm(file.path, { force: true }, () => {});
  }
};

const errorHandler = (err, req, res, next) => {
  removeTempFiles(req);
  if (res.headersSent) return next(err);

  const error = toApiError(err);
  return res.status(error.statusCode).json({
    statusCode: error.statusCode,
    data: error.data,
    message: error.message,
    success: error.success,
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};

export { errorHandler };

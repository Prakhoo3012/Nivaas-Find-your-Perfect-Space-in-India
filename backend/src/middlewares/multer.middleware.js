import crypto from "crypto";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

// Keep in step with MAX_FILES and MAX_MB in frontend/src/components/property/PhotoUpload.jsx
export const MAX_IMAGES = 20;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Accepted types, and the extension each is saved with
const IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp");
  },
  filename: function (req, file, cb) {
    cb(null, crypto.randomUUID() + IMAGE_TYPES[file.mimetype]);
  }
});

const fileFilter = (req, file, cb) => {
  if (IMAGE_TYPES[file.mimetype]) return cb(null, true);
  cb(new ApiError(400, "Only JPG, PNG or WEBP images are allowed"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_IMAGES },
});

import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Uploads one file and removes the local copy either way.
// Resolves to Cloudinary's response, or null if the upload failed.
export const uploadOnCloudinary = async (localFilePath) => {
    if (!localFilePath) return null;

    try {
        return await cloudinary.uploader.upload(localFilePath, { resource_type: "auto" });
    } catch (error) {
        console.error("Cloudinary upload failed:", error.message);
        return null;
    } finally {
        fs.rmSync(localFilePath, { force: true });
    }
};

// Uploads several files. Failed uploads are left out of the result.
export const uploadMultipleOnCloudinary = async (localFilePaths = []) => {
    const uploads = await Promise.all(localFilePaths.map(uploadOnCloudinary));

    return uploads
        .filter(Boolean)
        .map(({ secure_url, public_id }) => ({ url: secure_url, public_id }));
};

// Deletes images by public_id. Each result is "ok", "not found" or "error".
export const deleteFromCloudinary = async (images = []) =>
    Promise.all(
        images.map(async ({ public_id }) => {
            try {
                const { result } = await cloudinary.uploader.destroy(public_id);
                return { public_id, result };
            } catch (error) {
                console.error("Cloudinary delete failed:", error.message);
                return { public_id, result: "error" };
            }
        }),
    );

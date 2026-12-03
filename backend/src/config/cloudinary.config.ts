import { v2 as cloudinary } from "cloudinary";
import { envConfig } from "./index";
import AppError from "../utils/appError";
import status from "http-status";

cloudinary.config({
  cloud_name: envConfig.CLOUDINARY_CLOUD_NAME,
  api_key: envConfig.CLOUDINARY_API_KEY,
  api_secret: envConfig.CLOUDINARY_API_SECRET,
});


export const deleteFileFromCloudinary = async (url: string) => {
  try {
    const parsedUrl = new URL(url);
    const pathSegments = parsedUrl.pathname.split("/");

    // Extract resource type (image, video, raw)
    const resourceType = pathSegments[2] as "image" | "video" | "raw";

    // Find the upload segment
    const uploadIndex = pathSegments.indexOf("upload");

    // Get everything after upload
    const remainingSegments = pathSegments.slice(uploadIndex + 1);

    // Remove version segment (e.g. v1796315045)
    if (/^v\d+$/.test(remainingSegments[0])) {
      remainingSegments.shift();
    }

    let publicId = remainingSegments.join("/");

    // Remove extension for image and video
    if (resourceType !== "raw") {
      publicId = publicId.replace(/\.[^/.]+$/, "");
    }

    if (!publicId) {
      throw new Error("Could not extract Cloudinary public ID");
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    console.log(`File ${publicId} deleted from Cloudinary`);
  } catch (error) {
    console.error("Error deleting file from Cloudinary:", error);

    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      "Failed to delete file from Cloudinary",
    );
  }
};


export const cloudinaryUpload = cloudinary;

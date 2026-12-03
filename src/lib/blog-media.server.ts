import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([a-z0-9+/=\s]+)$/i;

/**
 * Processes an incoming image value from blog upload/edit forms:
 * - If it's a raster data URL and Cloudinary is configured, uploads to Cloudinary and returns secure_url.
 * - If Cloudinary is NOT configured, decodes and persists to public/blog/uploads/<uuid>.<ext>
 *   and returns a standard `/blog/uploads/...` public path so the blog UI always displays it cleanly.
 */
export async function persistBlogImage(rawImage: string): Promise<string> {
  const imageUrl = (rawImage || "").trim();
  if (!imageUrl) return "";

  if (!imageUrl.startsWith("data:")) {
    return imageUrl;
  }

  const match = imageUrl.match(DATA_IMAGE_REGEX);
  if (!match) {
    throw new Error(
      "Unsupported image format. Please upload a PNG, JPG, WEBP, or GIF image."
    );
  }

  // 1. Prefer Cloudinary when configured
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    const uploadResponse = await cloudinary.uploader.upload(imageUrl, {
      folder: "inetz_journals",
    });
    return uploadResponse.secure_url;
  }

  // 2. Fallback: write to local public/blog/uploads so the DB stores a fast `/blog/uploads/...` path
  const subtype = match[1].toLowerCase();
  const ext = subtype === "jpeg" ? "jpg" : subtype;
  const base64Body = match[2].replace(/\s+/g, "");
  const buffer = Buffer.from(base64Body, "base64");

  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "blog", "uploads");
  const targetPath = path.join(uploadsDir, filename);

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(targetPath, buffer);
    return `/blog/uploads/${filename}`;
  } catch (err) {
    // If filesystem is read-only (e.g. serverless without Cloudinary), fall back to compact validated raster data URL
    console.warn(
      "Local disk upload unavailable; preserving validated raster data URL:",
      err
    );
    return `data:image/${subtype};base64,${base64Body}`;
  }
}

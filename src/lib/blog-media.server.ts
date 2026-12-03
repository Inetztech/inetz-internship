import "server-only";
import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([a-z0-9+/=]+)$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function persistBlogImage(rawImage: string): Promise<string> {
  const image = (rawImage || "").trim();
  if (!image || !image.startsWith("data:")) return image;

  const match = image.match(DATA_IMAGE_REGEX);
  if (!match || match[2].length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4) {
    throw new Error("Upload a PNG, JPG, WEBP, or GIF image no larger than 5 MB.");
  }
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES || bytes.toString("base64") !== match[2]) {
    throw new Error("Invalid image data.");
  }
  const subtype = match[1].toLowerCase();
  const validImage = subtype === "png" ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : subtype === "jpeg" || subtype === "jpg" ? bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    : subtype === "gif" ? ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString("ascii"))
    : bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  if (!validImage) throw new Error("Image content does not match its file type.");

  const region = process.env.AWS_BLOGS_REGION;
  const bucket = process.env.AWS_BLOGS_BUCKET;
  const accessKeyId = process.env.AWS_ACCESS_KEY_BLOGS_IMAGES;
  const secretAccessKey = process.env.AWS_SECRET_KEY_BLOGS_IMAGES;
  const cdn = process.env.NEXT_PUBLIC_CDN_URL;
  if (!region || !bucket || !accessKeyId || !secretAccessKey || !cdn) {
    throw new Error("Blog image storage is not configured.");
  }
  const base = new URL(cdn);
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
    throw new Error("Blog image CDN URL is invalid.");
  }

  const extension = subtype === "jpeg" || subtype === "jpg" ? "jpg" : subtype;
  const key = `blog-images/${randomUUID()}.${extension}`;
  const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: bytes,
    ContentType: `image/${extension === "jpg" ? "jpeg" : extension}`,
    CacheControl: "public, max-age=31536000, immutable",
  }));
  return `${base.toString().replace(/\/$/, "")}/${key}`;
}

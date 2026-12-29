export const DEFAULT_BLOG_IMAGE = "/blog/why-internship-training-is-important.png";

const SAFE_RASTER_DATA_URI =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i;

export function isLocalBlogAsset(src: string): boolean {
  return src.startsWith("/") && !src.startsWith("//");
}

export function resolveBlogImageSrc(
  primary?: string | null,
  secondary?: string | null
): string {
  for (const candidate of [primary, secondary]) {
    const src = (candidate || "").trim();
    if (!src) continue;

    if (isLocalBlogAsset(src)) {
      return src;
    }

    if (SAFE_RASTER_DATA_URI.test(src)) {
      return src;
    }

    try {
      const parsed = new URL(src);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
    } catch {
      // Invalid URL — continue to fallback
    }
  }

  return DEFAULT_BLOG_IMAGE;
}

const fallback = "/blog/why-internship-training-is-important.png";
const allowedHosts = new Set(["images.unsplash.com", "lh3.googleusercontent.com", "encrypted-tbn0.gstatic.com", "logo.clearbit.com", "res.cloudinary.com"]);

export function blogImage(...values: (string | undefined | null)[]): string {
  for (const value of values) {
    if (!value) continue;
    if (value.startsWith("/") && !value.startsWith("//")) return value;
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && allowedHosts.has(url.hostname) && (url.hostname !== "lh3.googleusercontent.com" || url.pathname.startsWith("/a/"))) return value;
    } catch { /* Try the next image. */ }
  }
  return fallback;
}

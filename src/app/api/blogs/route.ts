import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import {
  FIRST_BLOG_POST,
  estimateReadTime,
  looksLikeHtml,
  sanitizeBlogHtml,
  slugifyBlogTitle,
} from "@/lib/blog-content";
import { persistBlogImage } from "@/lib/blog-media.server";

export const dynamic = "force-dynamic";

async function getUniqueSlug(baseRaw: string): Promise<string> {
  const base = slugifyBlogTitle(baseRaw) || `blog-${Date.now()}`;
  let candidate = base;
  let counter = 2;
  while (await Blog.exists({ slug: candidate })) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}

export async function GET(req: NextRequest) {
  try {
    const allTypes = req.nextUrl.searchParams.get("all") === "1";
    if (allTypes) {
      const auth = await requireRole("admin", "super_admin");
      if (auth.error) return auth.error;
    }
    if (!process.env.MONGODB_URI) {
      return NextResponse.json([FIRST_BLOG_POST]);
    }
    await connectToDatabase();
    const blogs = await Blog.find(allTypes ? {} : { type: { $ne: "course" } }).sort({ date: -1, createdAt: -1 }).lean();
    if (blogs.length === 0) {
      return NextResponse.json([FIRST_BLOG_POST]);
    }
    return NextResponse.json(blogs);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch blogs";
    console.error("GET /api/blogs Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole("admin", "super_admin");
    if (auth.error) return auth.error;
    await connectToDatabase();

    const body = await req.json();
    if (body.type && !["course", "internship"].includes(body.type)) {
      return NextResponse.json({ error: "Invalid blog type." }, { status: 400 });
    }
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }
    const imageUrl = await persistBlogImage(body.image || "");

    let galleryImages: string[] = Array.isArray(body.galleryImages)
      ? body.galleryImages
      : [];
    if (galleryImages.length > 0) {
      galleryImages = await Promise.all(galleryImages.map(persistBlogImage));
    }

    const requestedSlug = String(body.slug || "").trim() || title;
    const slug = await getUniqueSlug(requestedSlug);
    const rawContent = String(body.content || "");
    const content = looksLikeHtml(rawContent)
      ? sanitizeBlogHtml(rawContent)
      : rawContent;
    const readTime = String(body.readTime || "").trim() || estimateReadTime(content);

    const newBlog = await Blog.create({
      slug,
      title,
      type: body.type || "internship",
      subtitle: body.subtitle || "",
      excerpt: body.excerpt || "",
      content,
      category: body.category || "Internship Guidance",
      tags: Array.isArray(body.tags) ? body.tags : [],
      author: body.author || "iNetz Technologies",
      authorRole:
        body.authorRole || "Technical & Placement Team • Vadapalani, Chennai",
      readTime,
      date: body.date ? new Date(body.date) : new Date(),
      image: imageUrl,
      mediaUrl: body.mediaUrl && body.mediaUrl !== body.image ? await persistBlogImage(body.mediaUrl) : imageUrl,
      isFeatured: Boolean(body.isFeatured),
      isTrending: Boolean(body.isTrending),
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      ctaTitle: body.ctaTitle || "",
      ctaDescription: body.ctaDescription || "",
      ctaButtonText: body.ctaButtonText || "",
      ctaButtonLink: body.ctaButtonLink || "",
      videoUrl: body.videoUrl || "",
      galleryImages,
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    return NextResponse.json(newBlog, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create blog";
    console.error("POST /api/blogs Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

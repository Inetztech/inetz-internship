import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { v2 as cloudinary } from "cloudinary";
import {
  FIRST_BLOG_POST,
  estimateReadTime,
  slugifyBlogTitle,
} from "@/lib/blog-content";

export const dynamic = "force-dynamic";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function maybeUploadImage(imageUrl: string): Promise<string> {
  if (
    imageUrl &&
    imageUrl.startsWith("data:image") &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY
  ) {
    const uploadResponse = await cloudinary.uploader.upload(imageUrl, {
      folder: "inetz_journals",
    });
    return uploadResponse.secure_url;
  }
  return imageUrl;
}

export async function GET() {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json([FIRST_BLOG_POST]);
    }
    await connectToDatabase();
    const blogs = await Blog.find({}).sort({ date: -1, createdAt: -1 }).lean();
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
    const imageUrl = await maybeUploadImage(body.image || "");

    let galleryImages: string[] = Array.isArray(body.galleryImages)
      ? body.galleryImages
      : [];
    if (galleryImages.length > 0) {
      galleryImages = await Promise.all(galleryImages.map(maybeUploadImage));
    }

    const title = String(body.title || "").trim();
    const slug = String(body.slug || "").trim() || slugifyBlogTitle(title);
    const content = String(body.content || "");
    const readTime = String(body.readTime || "").trim() || estimateReadTime(content);

    const newBlog = await Blog.create({
      slug,
      title,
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
      mediaUrl: body.mediaUrl || imageUrl,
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

    return NextResponse.json(newBlog, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create blog";
    console.error("POST /api/blogs Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

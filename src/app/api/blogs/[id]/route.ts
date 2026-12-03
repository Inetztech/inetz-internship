import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { v2 as cloudinary } from "cloudinary";
import { requireRole } from "@/lib/api-auth";
import { estimateReadTime, slugifyBlogTitle } from "@/lib/blog-content";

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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await connectToDatabase();
    const blog = await Blog.findById(resolvedParams.id).lean();
    if (!blog) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(blog);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole("admin", "super_admin");
    if (auth.error) return auth.error;
    const resolvedParams = await params;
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

    const updatedBlog = await Blog.findByIdAndUpdate(
      resolvedParams.id,
      {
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
      },
      { new: true }
    );

    if (!updatedBlog) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(updatedBlog);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole("admin", "super_admin");
    if (auth.error) return auth.error;
    const resolvedParams = await params;
    await connectToDatabase();
    const deleted = await Blog.findByIdAndDelete(resolvedParams.id);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

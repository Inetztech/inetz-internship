import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import {
  estimateReadTime,
  looksLikeHtml,
  sanitizeBlogHtml,
  slugifyBlogTitle,
} from "@/lib/blog-content";
import { persistBlogImage } from "@/lib/blog-media.server";
import { requireRole } from "@/lib/api-auth";

async function getUniqueSlugForUpdate(
  baseRaw: string,
  excludeId: string
): Promise<string> {
  const base = slugifyBlogTitle(baseRaw) || `blog-${Date.now()}`;
  let candidate = base;
  let counter = 2;
  while (await Blog.exists({ slug: candidate, _id: { $ne: excludeId } })) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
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
    const slug = await getUniqueSlugForUpdate(requestedSlug, resolvedParams.id);
    const rawContent = String(body.content || "");
    const content = looksLikeHtml(rawContent)
      ? sanitizeBlogHtml(rawContent)
      : rawContent;
    const readTime = String(body.readTime || "").trim() || estimateReadTime(content);

    const updatedBlog = await Blog.findByIdAndUpdate(
      resolvedParams.id,
      {
        slug,
        title,
        ...(body.type ? { type: body.type } : {}),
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
      },
      { new: true }
    );

    if (!updatedBlog) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    return NextResponse.json(updatedBlog);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole("admin", "super_admin");
    if (auth.error) return auth.error;
    const resolvedParams = await params;
    await connectToDatabase();
    const deleted = await Blog.findByIdAndDelete(resolvedParams.id);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });

    revalidatePath("/blog");
    if (deleted.slug) {
      revalidatePath(`/blog/${deleted.slug}`);
    }

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete blog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

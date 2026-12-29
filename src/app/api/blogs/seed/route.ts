import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { FIRST_BLOG_POST } from "@/lib/blog-content";
import { requireRole } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const auth = await requireRole("admin", "super_admin");
  if (auth.error) return auth.error;
  try {
    await connectToDatabase();
    const created = await Blog.findOneAndUpdate(
      { slug: FIRST_BLOG_POST.slug },
      { $setOnInsert: { ...FIRST_BLOG_POST, type: "internship", date: new Date(FIRST_BLOG_POST.date) } },
      { upsert: true, new: true, runValidators: true },
    );

    revalidatePath("/blog");
    revalidatePath(`/blog/${FIRST_BLOG_POST.slug}`);

    return NextResponse.json(
      {
        message: "First blog post is available; existing posts were preserved.",
        blog: created,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to seed blog";
    console.error("POST /api/blogs/seed Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

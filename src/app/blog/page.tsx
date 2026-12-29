import { Metadata } from "next";
import BlogClient from "./BlogClient";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { BlogRecord, FIRST_BLOG_POST } from "@/lib/blog-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inetz Blog — Tech Articles, Career Tips & Guides | iNetz Technologies",
  description:
    "Discover the latest tech articles, internship career guidance, and programming guides from iNetz Technologies Chennai to stay updated with industry trends.",
  keywords:
    "Internship Training in Chennai, College Student Internships, Java Full Stack, MERN Stack Internship, Python Training, AI ML Internships Chennai, iNetz Technologies Blog",
  openGraph: {
    title: "Inetz Blog — Tech Articles, Career Tips & Guides",
    description:
      "Discover the latest tech articles, career advice, and programming guides from iNetz Technologies Chennai.",
    url: "https://inetztech.com/blog",
    siteName: "iNetz Technologies",
    images: [
      {
        url: "/blog/why-internship-training-is-important.png",
        width: 1200,
        height: 675,
        alt: "iNetz Technologies Blog",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
};

export default async function BlogPage() {
  let initialBlogs: BlogRecord[] = [];
  try {
    if (process.env.MONGODB_URI) {
      await connectToDatabase();
      const docs = await Blog.find({ type: { $ne: "course" } }).sort({ date: -1, createdAt: -1 }).lean();
      initialBlogs =
        docs.length > 0 ? JSON.parse(JSON.stringify(docs)) : [FIRST_BLOG_POST];
    } else {
      initialBlogs = [FIRST_BLOG_POST];
    }
  } catch (error) {
    console.error("BlogPage SSR fetch skipped/failed:", error);
    initialBlogs = [FIRST_BLOG_POST];
  }

  return <BlogClient initialBlogs={initialBlogs} />;
}

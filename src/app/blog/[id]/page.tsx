import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Calendar,
  BookOpen,
  CheckCircle2,
  ListChecks,
  MapPin,
  Phone,
  Sparkles,
  Tag,
  Folder,
  Mail,
} from "lucide-react";
import { FaFacebook, FaLinkedin, FaTwitter, FaInstagram } from "react-icons/fa";
import ShareButtons from "@/components/ShareButtons";
import GalleryViewer from "@/components/GalleryViewer";
import SubscribeForm from "@/components/SubscribeForm";
import BlogFaqAccordion from "@/components/BlogFaqAccordion";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import {
  BLOG_CATEGORIES,
  BlogRecord,
  FIRST_BLOG_POST,
  renderBlogContent,
} from "@/lib/blog-content";
import { isLocalBlogAsset, resolveBlogImageSrc } from "@/lib/blog-image";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

type BlogDbRecord = BlogRecord & {
  _id: mongoose.Types.ObjectId | string;
  createdAt?: string | Date;
};

async function findBlogPost(rawId: string): Promise<BlogDbRecord | null> {
  const decodedId = decodeURIComponent(rawId);

  if (!process.env.MONGODB_URI) {
    if (decodedId === FIRST_BLOG_POST.slug) {
      return { ...FIRST_BLOG_POST, _id: FIRST_BLOG_POST.slug };
    }
    return null;
  }

  try {
    await connectToDatabase();
    let post = (await Blog.findOne({ slug: decodedId, type: { $ne: "course" } }).lean()) as BlogDbRecord | null;
    if (!post && mongoose.Types.ObjectId.isValid(decodedId)) {
      post = (await Blog.findOne({ _id: decodedId, type: { $ne: "course" } }).lean()) as BlogDbRecord | null;
    }
    return post;
  } catch (error) {
    console.error("findBlogPost error:", error);
    if (decodedId === FIRST_BLOG_POST.slug) {
      return { ...FIRST_BLOG_POST, _id: FIRST_BLOG_POST.slug };
    }
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const post = await findBlogPost(resolvedParams.id);

  if (!post) {
    return {
      title: "Post Not Found | iNetz Technologies",
    };
  }

  return {
    title: `${post.title} | iNetz Technologies Blog`,
    description: post.excerpt,
    keywords: post.tags?.length ? post.tags : undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: [resolveBlogImageSrc(post.image, post.mediaUrl)],
    },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const post = await findBlogPost(resolvedParams.id);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 font-sans flex flex-col items-center justify-center text-center px-6 pb-20 pt-24">
        <div className="w-20 h-20 bg-orange-50 text-[#F97316] rounded-full flex items-center justify-center mb-6 border border-orange-200/70">
          <BookOpen className="w-9 h-9" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-[#0B1530] dark:text-white mb-4 tracking-tight">
          Post Not Found
        </h1>
        <p className="text-base text-slate-500 dark:text-zinc-400 mb-8 max-w-md leading-relaxed">
          The article you are looking for does not exist, has been removed, or the link is incorrect.
        </p>
        <Link
          href="/blog"
          className="inline-flex items-center justify-center px-6 py-3 bg-[#0B192C] text-white font-bold rounded-xl hover:bg-[#1C51F9] transition-all shadow-md"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Blogs
        </Link>
      </div>
    );
  }

  const rawAuthor: unknown = post.author;
  const author = typeof rawAuthor === "string" && rawAuthor.trim()
    ? rawAuthor
    : typeof rawAuthor === "object" && rawAuthor !== null && "name" in rawAuthor && typeof rawAuthor.name === "string" && rawAuthor.name.trim()
      ? rawAuthor.name
      : "iNetz Technologies";

  // Fetch recent posts and dynamic category counts
  let recentPosts: BlogDbRecord[] = [];
  let allBlogsForCats: Array<{ category?: string }> = [];
  try {
    if (process.env.MONGODB_URI) {
      await connectToDatabase();
      const query = mongoose.Types.ObjectId.isValid(String(post._id))
        ? { _id: { $ne: post._id }, type: { $ne: "course" } }
        : { type: { $ne: "course" } };
      recentPosts = (await Blog.find(query)
        .sort({ date: -1, createdAt: -1 })
        .limit(4)
        .lean()) as BlogDbRecord[];
      allBlogsForCats = (await Blog.find({ type: { $ne: "course" } }, { category: 1 }).lean()) as Array<{
        category?: string;
      }>;
    } else {
      allBlogsForCats = [{ category: FIRST_BLOG_POST.category }];
    }
  } catch (error) {
    console.error("Error fetching related posts/categories:", error);
  }

  const categoryCounts = BLOG_CATEGORIES.map((name) => ({
    name,
    count: allBlogsForCats.filter(
      (b) => (b.category || "").toLowerCase() === name.toLowerCase()
    ).length,
  })).filter((c) => c.count > 0 || c.name === post.category);

  const { html, headings } = renderBlogContent(post.content || "");
  const formattedDate = new Date(
    post.date || post.createdAt || "2026-12-01T00:00:00.000Z"
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 font-sans text-slate-900 dark:text-zinc-100 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-10">
        {/* Top Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center text-[#0B1530] dark:text-zinc-300 font-bold text-xs uppercase tracking-wider mb-6"
        >
          <ArrowLeft size={15} className="mr-1.5" /> Back to All Articles
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── LEFT COLUMN: MAIN ARTICLE ── */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 p-6 sm:p-10 shadow-xs">
              {/* Category + Badges + Date */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-zinc-400 font-medium mb-4">
                {post.isFeatured && (
                  <span className="px-2.5 py-1 rounded-full bg-[#F97316] text-white text-[10px] font-extrabold uppercase tracking-wider">
                    Featured
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-500/20 text-[10px] font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                  {post.category || "Internship Guidance"}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formattedDate}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime || "12 min read"}
                </span>
              </div>

              {/* Article Headline */}
              <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-[#0B1530] dark:text-white tracking-tight leading-[1.25] mb-3">
                {post.title}
              </h1>

              {/* Subtitle / Excerpt Lead */}
              {(post.subtitle || post.excerpt) && (
                <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 leading-relaxed mb-5">
                  {post.subtitle || post.excerpt}
                </p>
              )}

              {/* Author & Share Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3.5 border-y border-slate-100 dark:border-zinc-800 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0B192C] text-white flex items-center justify-center font-extrabold text-sm shadow-xs shrink-0">
                    {author.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#0B1530] dark:text-white">
                      {author}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      {post.authorRole ||
                        "Technical & Placement Team • Vadapalani, Chennai"}
                    </p>
                  </div>
                </div>
                <ShareButtons title={post.title} />
              </div>

              {/* Hero Cover Image */}
                <div className="relative w-full max-w-[580px] mx-auto aspect-video rounded-2xl overflow-hidden mb-7 border border-slate-200/70 dark:border-zinc-800 shadow-sm">
                  <Image
                    src={resolveBlogImageSrc(post.image, post.mediaUrl)}
                    alt={post.title}
                    fill
                    priority
                    unoptimized={
                      !isLocalBlogAsset(
                        resolveBlogImageSrc(post.image, post.mediaUrl)
                      )
                    }
                    className="object-cover"
                  />
                </div>

              {/* Key Takeaways Box */}
              {Array.isArray(post.highlights) && post.highlights.length > 0 && (
                <div className="rounded-2xl bg-gradient-to-br from-sky-50/90 via-white to-orange-50/60 dark:from-zinc-800/70 dark:via-zinc-900 dark:to-zinc-800/50 border border-sky-200/70 dark:border-zinc-700 p-5 sm:p-6 mb-8">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1530] dark:text-sky-400 mb-3">
                    <Sparkles className="w-4 h-4 text-[#F97316]" />
                    <span>Key Takeaways</span>
                  </div>
                  <ul className="space-y-2.5">
                    {post.highlights.map((item: string, idx: number) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Main Article Body (Markdown & HTML supported) */}
              <article
                className="blog-article-content"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              {/* Tags */}
              {Array.isArray(post.tags) && post.tags.length > 0 && (
                <div className="mt-10 pt-6 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-zinc-400 mr-1">
                    <Tag className="w-3.5 h-3.5" /> Topics:
                  </span>
                  {post.tags.map((tag: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-semibold border border-slate-200/70 dark:border-zinc-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Gallery Viewer */}
            {post.galleryImages && post.galleryImages.length > 0 && (
              <GalleryViewer images={post.galleryImages} />
            )}

            {/* Structured FAQ Accordion */}
            {Array.isArray(post.faqs) && post.faqs.length > 0 && (
              <BlogFaqAccordion faqs={post.faqs} />
            )}

            {/* Bottom Career Action Banner */}
            <div className="mt-10 rounded-3xl bg-gradient-to-br from-[#071224] via-[#0B1D36] to-[#0A2D3B] text-white p-7 sm:p-9 shadow-xl border border-slate-800 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-widest mb-3">
                    Vadapalani, Chennai • 1W / 2W / 1M / 3M Tracks
                  </span>
                  <h2 className="text-2xl font-black tracking-tight mb-2">
                    {post.ctaTitle ||
                      "Start Building Your Career from Semester One"}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {post.ctaDescription ||
                      "Explore practical internship training across 16+ domains at iNetz Technologies, Chennai."}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      9884468682
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-400" />
                      KP Towers, Arcot Road, Opp. Nexus Vijaya Mall
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
                  <Link
                    href={post.ctaButtonLink || "/programs"}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all"
                  >
                    <span>
                      {post.ctaButtonText || "Explore Internship Programs"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/apply"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Apply for Internship
                  </Link>
                </div>
              </div>
            </div>

            {/* Related Posts */}
            {recentPosts.length > 0 && (
              <div className="mt-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-extrabold text-[#0B1530] dark:text-white">
                    You May Also Like
                  </h2>
                  <Link
                    href="/blog"
                    className="text-xs font-extrabold uppercase tracking-wider text-[#F97316] inline-flex items-center gap-1"
                  >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {recentPosts.map((rp) => (
                    <Link
                      key={String(rp._id)}
                      href={`/blog/${rp.slug || String(rp._id)}`}
                      className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all border border-slate-200/80 dark:border-zinc-800 flex flex-col group"
                    >
                      <div className="relative h-36 w-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                        {rp.image || rp.mediaUrl ? (
                          <Image
                            src={resolveBlogImageSrc(rp.image, rp.mediaUrl)}
                            alt={rp.title}
                            fill
                            unoptimized={
                              !isLocalBlogAsset(
                                resolveBlogImageSrc(rp.image, rp.mediaUrl)
                              )
                            }
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="text-slate-300 w-7 h-7" />
                          </div>
                        )}
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F97316] mb-1">
                          {rp.category || "Article"}
                        </span>
                        <h3 className="font-bold text-sm text-[#0B1530] dark:text-white line-clamp-2 leading-snug mb-2">
                          {rp.title}
                        </h3>
                        <span className="mt-auto text-[11px] text-slate-400">
                          {rp.readTime || "5 min read"}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Table of Contents */}
            {headings.length > 0 && (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-200/90 dark:border-zinc-800 shadow-xs">
                <div className="flex items-center gap-2 mb-4">
                  <ListChecks className="w-4 h-4 text-[#F97316]" />
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-[#0B1530] dark:text-white">
                    In This Guide
                  </h3>
                </div>
                <nav className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className="block text-xs font-medium text-slate-600 dark:text-zinc-400 leading-snug py-1 border-l-2 border-slate-100 dark:border-zinc-800 pl-3"
                    >
                      {h.text}
                    </a>
                  ))}
                  {Array.isArray(post.faqs) && post.faqs.length > 0 && (
                    <a
                      href="#frequently-asked-questions"
                      className="block text-xs font-semibold text-[#F97316] leading-snug py-1 border-l-2 border-orange-200 pl-3"
                    >
                      Frequently Asked Questions ({post.faqs.length})
                    </a>
                  )}
                </nav>
              </div>
            )}

            {/* About Author */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-200/90 dark:border-zinc-800 shadow-xs">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 mb-4">
                Published By
              </h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#0B192C] text-white flex items-center justify-center font-black text-lg shrink-0">
                  {author.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#0B1530] dark:text-white">
                    {author}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Vadapalani, Chennai
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mb-5 leading-relaxed">
                Practical internship training &amp; project exposure across Full Stack, AI, Data Science, Cloud, and Embedded Systems in association with Keyan Software Solutions Pvt. Ltd.
              </p>
              <Link
                href="/blog"
                className="block w-full py-2.5 text-center text-[#0B1530] dark:text-white text-xs font-bold uppercase tracking-wider border border-slate-200 dark:border-zinc-700 rounded-xl transition-colors"
              >
                View All Articles
              </Link>
            </div>

            {/* Dynamic Categories */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-200/90 dark:border-zinc-800 shadow-xs">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-[#0B1530] dark:text-white mb-4">
                Categories
              </h3>
              <ul className="space-y-2">
                {categoryCounts.map((cat) => (
                  <li key={cat.name}>
                    <Link
                      href={`/blog?category=${encodeURIComponent(cat.name)}`}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-800/70 transition-colors group"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                        <Folder className="w-3.5 h-3.5 text-slate-400" />
                        {cat.name}
                      </span>
                      <span className="bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] font-bold py-0.5 px-2 rounded-full">
                        {cat.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stay Updated Dark Card */}
            <div className="bg-gradient-to-br from-[#071224] via-[#0B1D36] to-[#0A2D3B] rounded-2xl p-6 shadow-lg text-white border border-slate-800/60">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-400/30 rounded-xl flex items-center justify-center shrink-0">
                  <Mail size={18} className="text-emerald-400" />
                </div>
                <h3 className="font-extrabold text-base">Subscribe to Blog</h3>
              </div>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Get weekly programming tutorials, internship alerts, and career roadmaps directly in your inbox.
              </p>
              <SubscribeForm />
              <div className="flex items-center justify-center gap-3 pt-1">
                <a
                  href="https://www.facebook.com/iNetzTechnologies/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#1877F2] flex items-center justify-center text-white transition-colors"
                  aria-label="Facebook"
                >
                  <FaFacebook size={13} />
                </a>
                <a
                  href="https://www.instagram.com/inetz_technologies_vadapalani/reels/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#E4405F] flex items-center justify-center text-white transition-colors"
                  aria-label="Instagram"
                >
                  <FaInstagram size={13} />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#0A66C2] flex items-center justify-center text-white transition-colors"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin size={13} />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#1DA1F2] flex items-center justify-center text-white transition-colors"
                  aria-label="Twitter"
                >
                  <FaTwitter size={13} />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Search,
  Calendar,
  Clock,
  LayoutGrid,
  Folder,
  Mail,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { BLOG_CATEGORIES, BlogRecord } from "@/lib/blog-content";
import { isLocalBlogAsset, resolveBlogImageSrc } from "@/lib/blog-image";
import { cn } from "@/lib/utils";

function formatArticleDate(dateValue?: string) {
  if (!dateValue) return "01/12/2026";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "01/12/2026";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getPostLink(post: BlogRecord) {
  return `/blog/${post.slug || post._id}`;
}

export default function BlogClient({
  initialBlogs = [],
}: {
  initialBlogs?: BlogRecord[];
}) {
  const [activeCategory, setActiveCategory] = useState("All Articles");
  const [searchInput, setSearchInput] = useState("");
  const [dbBlogs, setDbBlogs] = useState<BlogRecord[]>(initialBlogs);
  const [loading, setLoading] = useState(initialBlogs.length === 0);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const fetchBlogs = useCallback(async () => {
    setFetchError(null);
    try {
      const res = await fetch("/api/blogs", { cache: "no-store" });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "Failed to load blog articles.");
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        setDbBlogs(data);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unable to load blog articles.";
      console.error(e);
      setFetchError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    if (catParam) {
      setActiveCategory(catParam);
    }

    fetchBlogs();
  }, [fetchBlogs]);

  const sortedBlogs = useMemo(() => {
    return [...dbBlogs].sort((a, b) => {
      const dateDiff =
        new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return (
        new Date(b.createdAt || b.date).getTime() -
        new Date(a.createdAt || a.date).getTime()
      );
    });
  }, [dbBlogs]);

  const categoryList = useMemo(() => {
    const extraCats = Array.from(
      new Set(
        sortedBlogs
          .map((b) => b.category)
          .filter(
            (cat): cat is string =>
              Boolean(cat) &&
              !BLOG_CATEGORIES.some(
                (base) => base.toLowerCase() === cat.toLowerCase()
              )
          )
      )
    );
    const orderedNames = [...BLOG_CATEGORIES, ...extraCats];
    return orderedNames.map((name) => ({
      name,
      count: sortedBlogs.filter(
        (b) => (b.category || "").toLowerCase() === name.toLowerCase()
      ).length,
    }));
  }, [sortedBlogs]);

  const filteredPosts = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return sortedBlogs.filter((post) => {
      const matchesCat =
        activeCategory === "All Articles" ||
        (post.category || "").toLowerCase() === activeCategory.toLowerCase();

      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        post.title,
        post.excerpt,
        post.category,
        ...(post.tags || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [sortedBlogs, activeCategory, searchInput]);

  const featuredPost = useMemo(() => {
    return (
      filteredPosts.find((p) => p.isFeatured) ||
      (filteredPosts.length > 0 ? filteredPosts[0] : null)
    );
  }, [filteredPosts]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || subscribing) return;

    setSubscribing(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, source: "blog-listing" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not complete subscription. Please try again.");
        return;
      }

      setSubscribed(true);
      setEmail("");
      toast.success(data.message || "Subscribed to Inetz Blog updates!");
      setTimeout(() => setSubscribed(false), 5000);
    } catch {
      toast.error("Network error while subscribing. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-zinc-950 font-sans text-slate-900 dark:text-zinc-100 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── LEFT SIDEBAR (~28% width) ── */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search tech articles..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all shadow-xs text-slate-700 dark:text-zinc-200 placeholder:text-slate-400"
              />
            </div>

            {/* Categories Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/90 dark:border-zinc-800 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1530] dark:text-zinc-100">
                    Categories
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                  {sortedBlogs.length}
                </span>
              </div>

              <div className="space-y-1">
                {/* All Articles Button */}
                <button
                  type="button"
                  onClick={() => setActiveCategory("All Articles")}
                  className={cn(
                    "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all",
                    activeCategory === "All Articles"
                      ? "bg-[#0B192C] text-white shadow-sm"
                      : "text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/70"
                  )}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Folder
                      className={cn(
                        "w-4 h-4 shrink-0",
                        activeCategory === "All Articles"
                          ? "text-emerald-400"
                          : "text-slate-400"
                      )}
                    />
                    <span className="truncate">All Articles</span>
                  </span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0",
                      activeCategory === "All Articles"
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                    )}
                  >
                    {sortedBlogs.length}
                  </span>
                </button>

                {/* Individual Category Buttons */}
                {categoryList.map((cat) => {
                  const isActive =
                    activeCategory.toLowerCase() === cat.name.toLowerCase();
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setActiveCategory(cat.name)}
                      className={cn(
                        "w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-[13px] font-medium transition-all",
                        isActive
                          ? "bg-[#0B192C] text-white font-semibold shadow-sm"
                          : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/70 hover:text-slate-900 dark:hover:text-zinc-200"
                      )}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Folder
                          className={cn(
                            "w-3.5 h-3.5 shrink-0",
                            isActive ? "text-emerald-400" : "text-slate-400"
                          )}
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0",
                          isActive
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                        )}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subscribe to Blog Dark Card */}
            <div className="bg-gradient-to-br from-[#071224] via-[#0B1D36] to-[#0A2D3B] rounded-2xl p-6 text-white shadow-lg border border-slate-800/60">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mb-4">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold tracking-tight mb-2">
                Subscribe to Blog
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-5">
                Get weekly programming tutorials, internship alerts, and tech career guides delivered straight to your inbox.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-extrabold text-[11px] uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {subscribing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Subscribing...
                    </>
                  ) : subscribed ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Subscribed!
                    </>
                  ) : (
                    <>
                      Subscribe Now <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </aside>

          {/* ── RIGHT MAIN CONTENT (~72% width) ── */}
          <main className="lg:col-span-9 space-y-10">
            {/* Hero Title Block */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/20 text-[#F97316] text-[10px] font-extrabold uppercase tracking-widest">
                <Sparkles className="w-3 h-3" />
                <span>Accredited Tech Knowledge</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-[#0B1530] dark:text-white tracking-tight leading-[1.2]">
                Inetz Blog — Tech Articles, Career Tips &amp; Guides
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
                Discover the latest tech articles, internship roadmaps, career advice, and programming guides to stay updated with industry trends and enhance your skills.
              </p>
            </div>

            {loading ? (
              <div className="space-y-6">
                <div className="h-[260px] rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="h-[260px] rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 animate-pulse" />
                  <div className="h-[260px] rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 animate-pulse" />
                </div>
              </div>
            ) : fetchError && dbBlogs.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-red-200/80 dark:border-red-900/40 p-10 text-center shadow-xs">
                <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#0B1530] dark:text-white mb-1">
                  Could not load articles
                </h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-5">
                  {fetchError}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    fetchBlogs();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#0B192C] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1C51F9] transition-colors inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Try Again
                </button>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-12 text-center shadow-xs">
                <BookOpen className="w-10 h-10 text-slate-300 dark:text-zinc-700 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-[#0B1530] dark:text-white mb-1">
                  No articles found
                </h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mb-5">
                  Try adjusting your search query or select a different category.
                </p>
                {activeCategory !== "All Articles" || searchInput ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("All Articles");
                      setSearchInput("");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0B192C] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1C51F9] transition-colors"
                  >
                    Reset Filters
                  </button>
                ) : null}
              </div>
            ) : (
              <>
                {/* ── FEATURED ARTICLE CARD ── */}
                {featuredPost && (
                  <section>
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/90 dark:border-zinc-800 p-4 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row gap-6 group">
                      <Link
                        href={getPostLink(featuredPost)}
                        className="md:w-[45%] relative aspect-[16/10] md:aspect-auto md:min-h-[250px] rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0 block"
                      >
                          <Image
                            src={resolveBlogImageSrc(
                              featuredPost.image,
                              featuredPost.mediaUrl
                            )}
                            alt={featuredPost.title}
                            fill
                            priority
                            unoptimized={
                              !isLocalBlogAsset(
                                resolveBlogImageSrc(
                                  featuredPost.image,
                                  featuredPost.mediaUrl
                                )
                              )
                            }
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F97316] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                          Featured
                        </span>
                      </Link>

                      <div className="md:w-[55%] flex flex-col justify-center">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-zinc-400 font-medium mb-3">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-500/20 text-[10px] font-bold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                            {featuredPost.category || "Internship Guidance"}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatArticleDate(featuredPost.date)}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {featuredPost.readTime || "12 min read"}
                          </span>
                        </div>

                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1530] dark:text-white leading-snug mb-3">
                          <Link href={getPostLink(featuredPost)}>
                            {featuredPost.title}
                          </Link>
                        </h2>

                        <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-3 mb-5">
                          {featuredPost.excerpt}
                        </p>

                        <Link
                          href={getPostLink(featuredPost)}
                          className="inline-flex items-center gap-2 text-[#F97316] font-extrabold text-xs uppercase tracking-wider w-fit group/btn"
                        >
                          <span>Read Full Article</span>
                          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </section>
                )}

                {/* ── ALL ARTICLES ── */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-[#0B1530] dark:text-white tracking-tight">
                      All Articles
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                      Showing {filteredPosts.length}{" "}
                      {filteredPosts.length === 1 ? "Article" : "Articles"}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {filteredPosts.map((post) => (
                      <div
                        key={`all-${post._id || post.slug}`}
                        className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/90 dark:border-zinc-800 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-5 group"
                      >
                        <Link
                          href={getPostLink(post)}
                          className="sm:w-[240px] md:w-[270px] h-[170px] relative rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0 block"
                        >
                            <Image
                              src={resolveBlogImageSrc(post.image, post.mediaUrl)}
                              alt={post.title}
                              fill
                              unoptimized={
                                !isLocalBlogAsset(
                                  resolveBlogImageSrc(post.image, post.mediaUrl)
                                )
                              }
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                            Latest
                          </span>
                        </Link>

                        <div className="flex flex-col justify-center flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 font-medium mb-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-500/20 text-[10px] font-bold uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                              {post.category || "Internship Guidance"}
                            </span>
                            <span>•</span>
                            <span>{formatArticleDate(post.date)}</span>
                            <span>•</span>
                            <span>{post.readTime || "12 min read"}</span>
                          </div>

                          <h3 className="text-lg font-extrabold text-[#0B1530] dark:text-white leading-snug mb-2">
                            <Link href={getPostLink(post)}>{post.title}</Link>
                          </h3>

                          <p className="text-sm text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                            {post.excerpt}
                          </p>

                          <Link
                            href={getPostLink(post)}
                            className="inline-flex items-center gap-1.5 text-[#F97316] font-extrabold text-xs uppercase tracking-wider w-fit group/link"
                          >
                            <span>Read Article</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  RefreshCw,
  BookOpen,
  Save,
  ArrowLeft,
  Loader2,
  Image as ImageIcon,
  Video,
  Star,
  Zap,
  Eye,
  Edit3,
  HelpCircle,
  Sparkles,
  Heading2,
  Heading3,
  Bold,
  List,
  ListOrdered,
  Table as TableIcon,
  Link as LinkIcon,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  BLOG_CATEGORIES,
  BlogFaqItem,
  BlogRecord,
  FIRST_BLOG_POST,
  estimateReadTime,
  renderBlogContent,
  slugifyBlogTitle,
} from "@/lib/blog-content";

interface BlogsTabProps {
  view: "list" | "form";
  setView: (view: "list" | "form") => void;
}

interface BlogFormState {
  type: "" | "course" | "internship";
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  content: string;
  category: string;
  tagsText: string;
  author: string;
  authorRole: string;
  readTime: string;
  date: string;
  isFeatured: boolean;
  isTrending: boolean;
  highlights: string[];
  faqs: BlogFaqItem[];
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonText: string;
  ctaButtonLink: string;
  image: string;
  videoUrl: string;
  galleryImages: string[];
}

const EMPTY_FORM: BlogFormState = {
  type: "internship",
  title: "",
  slug: "",
  subtitle: "",
  excerpt: "",
  content: "",
  category: "Internship Guidance",
  tagsText: "Internship Training, College Students, Chennai Internships",
  author: "iNetz Technologies",
  authorRole: "Technical & Placement Team • Vadapalani, Chennai",
  readTime: "5 min read",
  date: new Date().toISOString().substring(0, 10),
  isFeatured: false,
  isTrending: false,
  highlights: [""],
  faqs: [{ question: "", answer: "" }],
  ctaTitle: "Start Building Your Career from Semester One",
  ctaDescription:
    "Explore 1-Week, 2-Week, 1-Month, and 3-Month practical internship programs at iNetz Technologies, Vadapalani, Chennai.",
  ctaButtonText: "Explore Internship Programs",
  ctaButtonLink: "/programs",
  image: "",
  videoUrl: "",
  galleryImages: [],
};

const SectionHeader = ({ label }: { label: string }) => (
  <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4 select-none">
    {label}
  </h3>
);

const AdminInput = ({
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm text-zinc-800 placeholder:text-zinc-400 outline-none focus:border-emerald-400 focus:bg-white transition-all"
  />
);

const AdminTextarea = ({
  placeholder,
  value,
  onChange,
  rows = 4,
  textareaRef,
}: {
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}) => (
  <textarea
    ref={textareaRef}
    placeholder={placeholder}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    rows={rows}
    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm text-zinc-800 placeholder:text-zinc-400 outline-none focus:border-emerald-400 focus:bg-white transition-all resize-y font-mono text-[13px] leading-relaxed"
  />
);

export default function BlogsTab({ view, setView }: BlogsTabProps) {
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [formData, setFormData] = useState<BlogFormState>(EMPTY_FORM);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const fetchBlogs = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch("/api/blogs?all=1", { cache: "no-store" });
      if (res.ok) setBlogs(await res.json());
    } catch {
      /* silent */
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const handleNew = () => {
    setEditingId(null);
    setSlugLocked(false);
    setEditorMode("write");
    setFormData({
      ...EMPTY_FORM,
      date: new Date().toISOString().substring(0, 10),
    });
    setView("form");
  };

  const handleLoadFirstTemplate = () => {
    setFormData({
      type: "internship",
      title: FIRST_BLOG_POST.title,
      slug: FIRST_BLOG_POST.slug,
      subtitle: FIRST_BLOG_POST.subtitle || "",
      excerpt: FIRST_BLOG_POST.excerpt,
      content: FIRST_BLOG_POST.content,
      category: FIRST_BLOG_POST.category,
      tagsText: FIRST_BLOG_POST.tags.join(", "),
      author: FIRST_BLOG_POST.author,
      authorRole: FIRST_BLOG_POST.authorRole || "",
      readTime: FIRST_BLOG_POST.readTime,
      date: new Date().toISOString().substring(0, 10),
      isFeatured: FIRST_BLOG_POST.isFeatured,
      isTrending: FIRST_BLOG_POST.isTrending,
      highlights: [...FIRST_BLOG_POST.highlights],
      faqs: FIRST_BLOG_POST.faqs.map((f) => ({ ...f })),
      ctaTitle: FIRST_BLOG_POST.ctaTitle || "",
      ctaDescription: FIRST_BLOG_POST.ctaDescription || "",
      ctaButtonText: FIRST_BLOG_POST.ctaButtonText || "",
      ctaButtonLink: FIRST_BLOG_POST.ctaButtonLink || "",
      image: FIRST_BLOG_POST.image,
      videoUrl: "",
      galleryImages: [],
    });
    setSlugLocked(true);
    toast.success("Loaded internship guide blueprint!");
  };

  const handleEnsureFirstBlog = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/blogs/seed", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(
          data.message ||
            "First blog saved cleanly! All existing blog posts are preserved."
        );
        await fetchBlogs();
      } else {
        toast.error(data.error || "Failed to save default blog.");
      }
    } catch {
      toast.error("Network error while saving default blog.");
    } finally {
      setSeeding(false);
    }
  };

  const handleEdit = (p: BlogRecord) => {
    setEditingId(p._id || null);
    setSlugLocked(true);
    setEditorMode("write");
    setFormData({
      type: p.type || "",
      title: p.title || "",
      slug: p.slug || "",
      subtitle: p.subtitle || "",
      excerpt: p.excerpt || "",
      content: p.content || "",
      category: p.category || "Internship Guidance",
      tagsText: Array.isArray(p.tags) ? p.tags.join(", ") : "",
      author: p.author || "iNetz Technologies",
      authorRole:
        p.authorRole || "Technical & Placement Team • Vadapalani, Chennai",
      readTime: p.readTime || "5 min read",
      date: p.date
        ? new Date(p.date).toISOString().substring(0, 10)
        : new Date().toISOString().substring(0, 10),
      isFeatured: Boolean(p.isFeatured),
      isTrending: Boolean(p.isTrending),
      highlights:
        Array.isArray(p.highlights) && p.highlights.length > 0
          ? p.highlights
          : [""],
      faqs:
        Array.isArray(p.faqs) && p.faqs.length > 0
          ? p.faqs
          : [{ question: "", answer: "" }],
      ctaTitle: p.ctaTitle || EMPTY_FORM.ctaTitle,
      ctaDescription: p.ctaDescription || EMPTY_FORM.ctaDescription,
      ctaButtonText: p.ctaButtonText || EMPTY_FORM.ctaButtonText,
      ctaButtonLink: p.ctaButtonLink || EMPTY_FORM.ctaButtonLink,
      image: p.image || p.mediaUrl || "",
      videoUrl: p.videoUrl || "",
      galleryImages: p.galleryImages || [],
    });
    setView("form");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this blog entry?")) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBlogs((prev) => prev.filter((p) => p._id !== id));
        toast.success("Blog post deleted.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug: slugLocked ? prev.slug : slugifyBlogTitle(val),
    }));
  };

  const insertSnippet = (snippet: string) => {
    const el = contentRef.current;
    if (!el) {
      setFormData((f) => ({ ...f, content: `${f.content}\n${snippet}` }));
      return;
    }
    const start = el.selectionStart ?? formData.content.length;
    const end = el.selectionEnd ?? formData.content.length;
    const next =
      formData.content.slice(0, start) +
      snippet +
      formData.content.slice(end);
    setFormData((f) => ({ ...f, content: next }));
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error("Post title is required.");
      return;
    }
    if (!formData.content.trim()) {
      toast.error("Main article content is required.");
      return;
    }

    const finalSlug =
      formData.slug.trim() || slugifyBlogTitle(formData.title);
    const parsedTags = formData.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const cleanedHighlights = formData.highlights
      .map((h) => h.trim())
      .filter(Boolean);
    const cleanedFaqs = formData.faqs
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);

    const payload = {
      ...(formData.type ? { type: formData.type } : {}),
      title: formData.title.trim(),
      slug: finalSlug,
      subtitle: formData.subtitle.trim(),
      excerpt: formData.excerpt.trim(),
      content: formData.content,
      category: formData.category.trim() || "Internship Guidance",
      tags: parsedTags,
      author: formData.author.trim() || "iNetz Technologies",
      authorRole: formData.authorRole.trim(),
      readTime:
        formData.readTime.trim() || estimateReadTime(formData.content),
      date: formData.date,
      isFeatured: formData.isFeatured,
      isTrending: formData.isTrending,
      highlights: cleanedHighlights,
      faqs: cleanedFaqs,
      ctaTitle: formData.ctaTitle.trim(),
      ctaDescription: formData.ctaDescription.trim(),
      ctaButtonText: formData.ctaButtonText.trim(),
      ctaButtonLink: formData.ctaButtonLink.trim(),
      image: formData.image.trim(),
      mediaUrl: formData.image.trim(),
      videoUrl: formData.videoUrl.trim(),
      galleryImages: formData.galleryImages,
    };

    setUploading(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `/api/blogs/${editingId}` : "/api/blogs";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editingId ? "Blog updated!" : "Blog published!");
        await fetchBlogs();
        setView("list");
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to save blog");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error.");
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "galleryImages"
  ) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (field === "image") {
          setFormData((prev) => ({ ...prev, image: base64String }));
        } else {
          setFormData((prev) => ({
            ...prev,
            galleryImages: [...prev.galleryImages, base64String],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  if (view === "list") {
    return (
      <div className="space-y-8 animate-in fade-in duration-150">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
              Blogs &amp; Career Guides
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              {blogs.length} {blogs.length === 1 ? "article" : "articles"} published
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!blogs.some((b) => b.slug === FIRST_BLOG_POST.slug) && (
              <button
                onClick={handleEnsureFirstBlog}
                disabled={seeding}
                className="px-4 py-3 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-100 transition-colors flex items-center gap-2 h-11 disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <RotateCcw size={14} />
                )}
                Add First Blog
              </button>
            )}
            <button
              onClick={fetchBlogs}
              className="p-3 rounded-2xl border border-zinc-200 bg-white text-zinc-400 hover:text-zinc-700 transition-colors"
              title="Refresh"
            >
              <RefreshCw
                size={16}
                className={listLoading ? "animate-spin" : ""}
              />
            </button>
            <button
              onClick={handleNew}
              className="bg-zinc-900 text-white px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-2 h-11"
            >
              <Plus size={14} /> New Article
            </button>
          </div>
        </div>

        {listLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-56 bg-white rounded-[2rem] border border-zinc-100 animate-pulse"
              />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[2rem] border border-zinc-100">
            <BookOpen className="mx-auto text-zinc-300 mb-4" size={28} />
            <p className="font-bold text-zinc-600 text-sm mb-2">
              No blog entries in database yet
            </p>
            <p className="text-xs text-zinc-400 mb-6">
              Click &ldquo;Add First Blog&rdquo; to save your Internship Training career guide or create a new article.
            </p>
            <button
              onClick={handleEnsureFirstBlog}
              disabled={seeding}
              className="bg-emerald-600 text-white px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider hover:bg-emerald-700 transition-all inline-flex items-center gap-2"
            >
              {seeding ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              Publish First Blog to DB
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((p) => (
              <div
                key={p._id}
                className="group bg-white rounded-[2rem] border border-zinc-100 hover:border-zinc-200 hover:shadow-xl transition-all overflow-hidden flex flex-col"
              >
                <div className="h-40 bg-gradient-to-br from-zinc-100 to-zinc-50 relative flex items-center justify-center overflow-hidden">
                  <div className="absolute top-3 left-3 flex gap-1.5 z-10">
                    {p.isFeatured && (
                      <span className="bg-orange-500 text-white text-[9px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <Star size={10} /> Featured
                      </span>
                    )}
                    {p.isTrending && (
                      <span className="bg-sky-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <Zap size={10} /> Trending
                      </span>
                    )}
                  </div>
                  {p.image || p.mediaUrl ? (
                    <img
                      src={p.image || p.mediaUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                  ) : (
                    <BookOpen className="text-zinc-200" size={32} />
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-500">
                      {p.category || "Internship Guidance"}
                    </span>
                    <h2 className="font-black text-zinc-900 text-sm leading-snug line-clamp-2 mt-1">
                      {p.title}
                    </h2>
                    <p className="text-zinc-400 text-[11px] mt-1.5">
                      {new Date(p.date).toLocaleDateString()} •{" "}
                      {p.readTime || "5 min read"}
                      {Array.isArray(p.faqs) && p.faqs.length > 0
                        ? ` • ${p.faqs.length} FAQs`
                        : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 mt-auto pt-3">
                    <button
                      onClick={() => handleEdit(p)}
                      className="flex-1 flex items-center justify-center gap-1 py-2.5 rounded-xl bg-zinc-900 text-white text-[9px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                    <button
                      onClick={() => p._id && handleDelete(p._id)}
                      className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const previewRendered =
    editorMode === "preview" ? renderBlogContent(formData.content) : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setView("list")}
            className="p-2.5 rounded-2xl border border-zinc-200 bg-white text-zinc-400 hover:text-zinc-700 transition-colors"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
              {editingId ? "Edit Article" : "Publish New Article"}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Markdown, Tables, Key Takeaways &amp; Structured FAQs supported
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!editingId && (
            <button
              type="button"
              onClick={handleLoadFirstTemplate}
              className="px-4 py-3 rounded-2xl border border-sky-200 bg-sky-50 text-sky-700 text-[10px] font-bold uppercase tracking-widest hover:bg-sky-100 transition-all flex items-center gap-1.5"
            >
              <Sparkles size={13} /> Load First Blog Blueprint
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={uploading}
            className="bg-zinc-900 text-white px-8 py-3.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl flex items-center gap-2 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {uploading ? "Saving..." : "Publish Article"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: MAIN EDITOR */}
        <div className="lg:col-span-8 space-y-8">
          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-4">
            <SectionHeader label="Article Core Details" />

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1.5 block">
                Article Title *
              </label>
              <AdminInput
                placeholder="e.g., Why Internship Training Is Important for College Students..."
                value={formData.title}
                onChange={handleTitleChange}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-600 mb-1.5 block">
                  URL Slug
                </label>
                <AdminInput
                  placeholder="why-internship-training-is-important"
                  value={formData.slug}
                  onChange={(v) => {
                    setSlugLocked(true);
                    setFormData((f) => ({ ...f, slug: v }));
                  }}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-600 mb-1.5 block">
                  Subtitle / Deck (Optional)
                </label>
                <AdminInput
                  placeholder="Short editorial subtitle below headline"
                  value={formData.subtitle}
                  onChange={(v) => setFormData((f) => ({ ...f, subtitle: v }))}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1.5 block">
                Excerpt (Displayed on Blog Listing Cards)
              </label>
              <AdminTextarea
                placeholder="Concise 2-3 line summary for featured and listing cards..."
                value={formData.excerpt}
                onChange={(v) => setFormData((f) => ({ ...f, excerpt: v }))}
                rows={3}
              />
            </div>

            {/* Write / Preview Content Editor */}
            <div className="pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="text-xs font-semibold text-zinc-600">
                  Main Content (Markdown &amp; HTML Supported) *
                </label>
                <div className="inline-flex rounded-xl bg-zinc-100 p-1">
                  <button
                    type="button"
                    onClick={() => setEditorMode("write")}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors ${
                      editorMode === "write"
                        ? "bg-white text-zinc-900 shadow-xs"
                        : "text-zinc-500"
                    }`}
                  >
                    <Edit3 size={12} /> Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("preview")}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors ${
                      editorMode === "preview"
                        ? "bg-white text-zinc-900 shadow-xs"
                        : "text-zinc-500"
                    }`}
                  >
                    <Eye size={12} /> Live Preview
                  </button>
                </div>
              </div>

              {editorMode === "write" ? (
                <>
                  {/* Quick Markdown Toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-2.5 p-2 rounded-xl bg-zinc-50 border border-zinc-200">
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n## Section Heading\n\n")}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <Heading2 size={13} /> H2
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("\n### Subheading\n\n")}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <Heading3 size={13} /> H3
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet("**important text**")}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <Bold size={13} /> Bold
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet("\n- Point one\n- Point two\n- Point three\n")
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <List size={13} /> Bullets
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet("\n1. Step one\n2. Step two\n3. Step three\n")
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <ListOrdered size={13} /> Numbered
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet(
                          "\n| Column 1 | Column 2 |\n|---|---|\n| Item A | Description A |\n| Item B | Description B |\n"
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <TableIcon size={13} /> Table
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet("[iNetz Technologies](https://www.inetztech.com/)")
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-emerald-400 text-xs font-bold text-zinc-700 flex items-center gap-1"
                    >
                      <LinkIcon size={13} /> Link
                    </button>
                  </div>

                  <AdminTextarea
                    textareaRef={contentRef}
                    placeholder="Write or paste Markdown (## Headings, - Bullets, | Tables |) or HTML content..."
                    value={formData.content}
                    onChange={(v) => setFormData((f) => ({ ...f, content: v }))}
                    rows={16}
                  />
                </>
              ) : (
                <div className="p-6 rounded-2xl border border-zinc-200 bg-white max-h-[520px] overflow-y-auto">
                  {previewRendered?.html ? (
                    <div
                      className="blog-article-content"
                      dangerouslySetInnerHTML={{ __html: previewRendered.html }}
                    />
                  ) : (
                    <p className="text-sm text-zinc-400 italic">
                      Nothing to preview yet. Switch to Write mode to add content.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Key Takeaways / Highlights Builder */}
          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <SectionHeader label="Key Takeaways (Article Highlights Box)" />
              <button
                type="button"
                onClick={() =>
                  setFormData((f) => ({
                    ...f,
                    highlights: [...f.highlights, ""],
                  }))
                }
                className="text-[10px] font-bold uppercase tracking-widest bg-zinc-100 hover:bg-zinc-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5"
              >
                <Plus size={12} /> Add Takeaway
              </button>
            </div>
            <div className="space-y-2.5">
              {formData.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <AdminInput
                    placeholder={`Key takeaway #${idx + 1}`}
                    value={item}
                    onChange={(v) =>
                      setFormData((f) => ({
                        ...f,
                        highlights: f.highlights.map((h, i) =>
                          i === idx ? v : h
                        ),
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((f) => ({
                        ...f,
                        highlights: f.highlights.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-3 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Structured FAQs Builder */}
          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle size={15} className="text-orange-500 mb-4" />
                <SectionHeader label={`Frequently Asked Questions (${formData.faqs.length})`} />
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormData((f) => ({
                    ...f,
                    faqs: [...f.faqs, { question: "", answer: "" }],
                  }))
                }
                className="text-[10px] font-bold uppercase tracking-widest bg-orange-50 text-orange-600 hover:bg-orange-100 px-3.5 py-2 rounded-xl flex items-center gap-1.5"
              >
                <Plus size={12} /> Add FAQ
              </button>
            </div>

            <div className="space-y-4">
              {formData.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((f) => ({
                          ...f,
                          faqs: f.faqs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                  <AdminInput
                    placeholder="Question (e.g., Can first-year college students attend internships?)"
                    value={faq.question}
                    onChange={(v) =>
                      setFormData((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, question: v } : item
                        ),
                      }))
                    }
                  />
                  <AdminTextarea
                    placeholder="Answer..."
                    value={faq.answer}
                    rows={2}
                    onChange={(v) =>
                      setFormData((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, answer: v } : item
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Gallery Images */}
          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-5">
            <div className="flex justify-between items-center">
              <SectionHeader label="Gallery Images (Optional)" />
              <label className="cursor-pointer text-[10px] font-bold uppercase tracking-widest bg-zinc-100 px-4 py-2 rounded-xl hover:bg-zinc-200 flex items-center gap-2">
                <Plus size={12} /> Add Images
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, "galleryImages")}
                />
              </label>
            </div>
            {formData.galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-xl overflow-hidden aspect-video bg-zinc-100 border border-zinc-200"
                  >
                    <img
                      src={img}
                      alt={`Gallery ${idx}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-zinc-400 text-xs">
                No gallery images added
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: SETTINGS & MEDIA */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-4">
            <SectionHeader label="Visibility & Classification" />

            <div
              className="flex items-center gap-3 p-3.5 bg-orange-50/70 rounded-2xl border border-orange-100 cursor-pointer"
              onClick={() =>
                setFormData((f) => ({ ...f, isFeatured: !f.isFeatured }))
              }
            >
              <div
                className={`w-5 h-5 rounded flex items-center justify-center border ${
                  formData.isFeatured
                    ? "bg-orange-500 border-orange-500 text-white"
                    : "border-zinc-300 bg-white"
                }`}
              >
                {formData.isFeatured && <Star size={12} />}
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-800">
                  Featured Article
                </p>
                <p className="text-[10px] text-zinc-500">
                  Pin to the top Featured Spotlight card
                </p>
              </div>
            </div>

            <div
              className="flex items-center gap-3 p-3.5 bg-sky-50/70 rounded-2xl border border-sky-100 cursor-pointer"
              onClick={() =>
                setFormData((f) => ({ ...f, isTrending: !f.isTrending }))
              }
            >
              <div
                className={`w-5 h-5 rounded flex items-center justify-center border ${
                  formData.isTrending
                    ? "bg-sky-600 border-sky-600 text-white"
                    : "border-zinc-300 bg-white"
                }`}
              >
                {formData.isTrending && <Zap size={12} />}
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-800">
                  Trending Article
                </p>
                <p className="text-[10px] text-zinc-500">
                  Highlight in Trending Articles grid
                </p>
              </div>
            </div>

            <div className="pt-1">
              <label className="text-xs font-semibold text-zinc-600 mb-1 block" htmlFor="blog-type">Blog type</label>
              <select id="blog-type" value={formData.type} onChange={(e) => setFormData((f) => ({ ...f, type: e.target.value as BlogFormState["type"] }))} className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm text-zinc-800 outline-none mb-2">
                <option value="">Unclassified</option>
                <option value="internship">Internship</option>
                <option value="course">Course</option>
              </select>
            </div>
            <div className="pt-1">
              <label className="text-xs font-semibold text-zinc-600 mb-1 block">
                Category
              </label>
              <select
                value={
                  (BLOG_CATEGORIES as readonly string[]).includes(
                    formData.category
                  )
                    ? formData.category
                    : "__custom__"
                }
                onChange={(e) => {
                  if (e.target.value !== "__custom__") {
                    setFormData((f) => ({ ...f, category: e.target.value }));
                  }
                }}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm text-zinc-800 outline-none mb-2"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="__custom__">Custom Category...</option>
              </select>
              {!(BLOG_CATEGORIES as readonly string[]).includes(
                formData.category
              ) && (
                <AdminInput
                  placeholder="Enter custom category"
                  value={formData.category}
                  onChange={(v) => setFormData((f) => ({ ...f, category: v }))}
                />
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1 block">
                Tags (comma-separated)
              </label>
              <AdminInput
                placeholder="Internship Training, AI Skills, Placements"
                value={formData.tagsText}
                onChange={(v) => setFormData((f) => ({ ...f, tagsText: v }))}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1 block">
                Publish Date
              </label>
              <AdminInput
                type="date"
                value={formData.date}
                onChange={(v) => setFormData((f) => ({ ...f, date: v }))}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1 block">
                Author Name
              </label>
              <AdminInput
                placeholder="iNetz Technologies"
                value={formData.author}
                onChange={(v) => setFormData((f) => ({ ...f, author: v }))}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-1 block">
                Author Subtitle
              </label>
              <AdminInput
                placeholder="Technical & Placement Team • Chennai"
                value={formData.authorRole}
                onChange={(v) => setFormData((f) => ({ ...f, authorRole: v }))}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-zinc-600">
                  Read Time
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((f) => ({
                      ...f,
                      readTime: estimateReadTime(f.content),
                    }))
                  }
                  className="text-[10px] font-bold text-emerald-600 hover:underline"
                >
                  Auto-Calculate
                </button>
              </div>
              <AdminInput
                placeholder="12 min read"
                value={formData.readTime}
                onChange={(v) => setFormData((f) => ({ ...f, readTime: v }))}
              />
            </div>
          </section>

          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-4">
            <SectionHeader label="Cover Media" />

            <div>
              <label className="text-xs font-semibold text-zinc-600 mb-2 flex justify-between items-center">
                Featured Image
                <span className="relative overflow-hidden cursor-pointer text-[10px] bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1 rounded-lg font-bold">
                  Upload File
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => handleImageUpload(e, "image")}
                  />
                </span>
              </label>
              <div className="mb-2.5">
                <AdminInput
                  placeholder="/blog/why-internship-training-is-important.png or https://..."
                  value={formData.image}
                  onChange={(v) => setFormData((f) => ({ ...f, image: v }))}
                />
              </div>
              {formData.image ? (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-zinc-200 group">
                  <img
                    src={formData.image}
                    alt="Featured"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setFormData((f) => ({ ...f, image: "" }))}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ) : (
                <div className="aspect-video bg-zinc-50 rounded-xl border border-dashed border-zinc-300 flex flex-col items-center justify-center text-zinc-400">
                  <ImageIcon size={24} className="mb-2" />
                  <span className="text-[10px]">
                    Upload image or paste path/URL
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2">
              <label className="text-xs font-semibold text-zinc-600 mb-1 block flex items-center gap-1">
                <Video size={12} /> Video Embed URL (Optional)
              </label>
              <AdminInput
                placeholder="https://youtube.com/..."
                value={formData.videoUrl}
                onChange={(v) => setFormData((f) => ({ ...f, videoUrl: v }))}
              />
            </div>
          </section>

          <section className="bg-white p-6 sm:p-8 rounded-[2rem] border border-zinc-200 shadow-xs space-y-3">
            <SectionHeader label="Bottom Article CTA Banner" />
            <AdminInput
              placeholder="CTA Title"
              value={formData.ctaTitle}
              onChange={(v) => setFormData((f) => ({ ...f, ctaTitle: v }))}
            />
            <AdminTextarea
              placeholder="CTA Description"
              value={formData.ctaDescription}
              onChange={(v) =>
                setFormData((f) => ({ ...f, ctaDescription: v }))
              }
              rows={2}
            />
            <AdminInput
              placeholder="Button Label (e.g., Explore Internship Programs)"
              value={formData.ctaButtonText}
              onChange={(v) => setFormData((f) => ({ ...f, ctaButtonText: v }))}
            />
            <AdminInput
              placeholder="Button Link (e.g., /programs)"
              value={formData.ctaButtonLink}
              onChange={(v) => setFormData((f) => ({ ...f, ctaButtonLink: v }))}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

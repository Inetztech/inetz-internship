import mongoose from "mongoose";

const BlogFaqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const BlogSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["course", "internship"] },
    subtitle: { type: String },
    excerpt: { type: String },
    content: { type: String, required: true },
    category: { type: String, default: "Internship Guidance" },
    tags: [{ type: String }],
    author: { type: String, default: "iNetz Technologies" },
    authorRole: {
      type: String,
      default: "Technical & Placement Team • Vadapalani, Chennai",
    },
    readTime: { type: String, default: "12 min read" },
    date: { type: Date, default: Date.now },
    image: { type: String },
    mediaUrl: { type: String },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    highlights: [{ type: String }],
    faqs: [BlogFaqSchema],
    ctaTitle: { type: String },
    ctaDescription: { type: String },
    ctaButtonText: { type: String },
    ctaButtonLink: { type: String },
    videoUrl: { type: String },
    galleryImages: [{ type: String }],
  },
  { collection: "blogs", timestamps: true }
);

export const Blog = mongoose.models.Blog || mongoose.model("Blog", BlogSchema);

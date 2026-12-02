import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inetz Blog — Tech Articles, Career Tips & Guides | iNetz Technologies",
  description:
    "Discover the latest tech articles, internship career advice, and programming guides from iNetz Technologies in Vadapalani, Chennai.",
  keywords: [
    "Internship Training in Chennai",
    "Inetz Technologies Blog",
    "College Internships Chennai",
    "Full Stack Internship",
    "AI & ML Training Chennai",
  ],
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

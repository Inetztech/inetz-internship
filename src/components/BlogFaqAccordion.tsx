"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { BlogFaqItem } from "@/lib/blog-content";
import { cn } from "@/lib/utils";

export default function BlogFaqAccordion({ faqs }: { faqs: BlogFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      id="frequently-asked-questions"
      className="mt-12 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm scroll-mt-24"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/20 flex items-center justify-center text-[#F97316] shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
            Quick Answers
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1530] dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-zinc-800">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-start justify-between gap-4 text-left py-1.5 group"
                aria-expanded={isOpen}
              >
                <span
                  className={cn(
                    "text-sm sm:text-[15px] font-bold transition-colors leading-snug",
                    isOpen
                      ? "text-[#0B1530] dark:text-white"
                      : "text-[#0B1530] dark:text-zinc-100"
                  )}
                >
                  {idx + 1}. {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 shrink-0 mt-1 text-slate-400 transition-transform duration-200",
                    isOpen && "rotate-180 text-[#1C51F9]"
                  )}
                />
              </button>
              {isOpen && (
                <div className="mt-2 pr-6 text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

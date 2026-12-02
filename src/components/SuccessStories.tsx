"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    name: "Amjith Khan",
    role: "Junior Software Engineer",
    company: "Zoho Partners",
    courseTag: "Java Full Stack",
    review:
      "Building enterprise projects from scratch gave me solid technical confidence to clear multiple interview rounds.",
    image: "/placement-students/amjith.png",
  },
  {
    name: "Mohammed Anas",
    role: "React Developer",
    company: "Brightstack",
    courseTag: "MERN Stack",
    review:
      "The real-world sprint training and intensive frontend mentoring helped me land my dream role directly at Brightstack.",
    image: "/placement-students/anas.png",
  },
  {
    name: "Ariyangau",
    role: "Software Developer",
    company: "Dofy Infosys",
    courseTag: "Python & Cloud",
    review:
      "Inetz's hands-on backend practice made complex API and system design rounds feel completely natural and effortless.",
    image: "/placement-students/ariyangau.png",
  },
  {
    name: "Sivaraman",
    role: "Frontend Developer",
    company: "IntechHub",
    courseTag: "Modern Frontend",
    review:
      "From core JavaScript to production Next.js architecture, the dedicated mentor guidance was an absolute game changer.",
    image: "/placement-students/sivaraman.png",
  },
  {
    name: "Vimal",
    role: "Data Scientist",
    company: "Dofy Infosys",
    courseTag: "AI & Data Science",
    review:
      "The end-to-end ML model deployments and rigorous mock interviews prepared me thoroughly for top data science roles.",
    image: "/placement-students/vimal.png",
  },
];

export default function SuccessStories() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [toggledCard, setToggledCard] = useState<number | null>(null);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 20);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 20);

      const cardWidth = 440 + 24;
      const newIndex = Math.min(
        testimonials.length - 1,
        Math.max(0, Math.round(scrollLeft / cardWidth))
      );
      setActiveIndex(newIndex);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const amount = 440;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  const scrollToIndex = (index: number) => {
    if (scrollRef.current) {
      const cardWidth = 440 + 24;
      scrollRef.current.scrollTo({
        left: index * cardWidth,
        behavior: "smooth",
      });
      setActiveIndex(index);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  return (
    <Section className="bg-zinc-50 dark:bg-zinc-950 py-20 overflow-hidden relative border-t border-zinc-200 dark:border-zinc-900">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Header - Centered Style */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4"
          >
            Placement Success
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl text-zinc-900 dark:text-zinc-100 mb-8"
          >
            Future Talent. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-400 to-sky-500">Proven Results.</span>
          </motion.h2>

          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 w-full mb-10 font-medium leading-relaxed">
            Join the elite circle of Inetz alumni who have secured high-impact software roles in Chennai's top product companies and global IT services. 
            Our graduates don't just find jobs; they build careers at industry leaders like Zoho, Brightstack, and more.
          </p>
        </div>

        {/* Carousel Container with Side Navigation Arrows on Both Sides */}
        <div className="relative">
          {/* Left Navigation Arrow */}
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className="absolute -left-2 sm:-left-5 lg:-left-7 top-1/2 -translate-y-1/2 z-30 h-12 w-12 sm:h-13 sm:w-13 rounded-full border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md flex items-center justify-center hover:bg-white dark:hover:bg-zinc-800 hover:border-sky-500/60 dark:hover:border-sky-500/60 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 text-zinc-700 dark:text-zinc-200"
            title="Scroll Left"
            aria-label="Scroll Left"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          {/* Right Navigation Arrow */}
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className="absolute -right-2 sm:-right-5 lg:-right-7 top-1/2 -translate-y-1/2 z-30 h-12 w-12 sm:h-13 sm:w-13 rounded-full border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md flex items-center justify-center hover:bg-white dark:hover:bg-zinc-800 hover:border-sky-500/60 dark:hover:border-sky-500/60 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 text-zinc-700 dark:text-zinc-200"
            title="Scroll Right"
            aria-label="Scroll Right"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          {/* Scroll Track */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex gap-5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-6 pt-2 px-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {testimonials.map((item, index) => {
              const isToggled = toggledCard === index;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.5 }}
                  className="w-[340px] sm:w-[420px] md:w-[460px] shrink-0 snap-start group"
                  onClick={() => setToggledCard(isToggled ? null : index)}
                >
                  <div className="relative h-[230px] sm:h-[250px] w-full rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 shadow-lg shadow-zinc-900/5 dark:shadow-black/40 hover:shadow-2xl hover:shadow-sky-500/15 dark:hover:shadow-sky-500/20 hover:border-sky-500/50 dark:hover:border-sky-500/50 transition-all duration-500 overflow-hidden flex items-center select-none hover:-translate-y-1.5 cursor-pointer">
                    
                    {/* Top ambient highlight line */}
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent pointer-events-none" />

                    {/* Left Content Area (Dynamic: Initial Info vs Review on Hover) */}
                    <div className="flex-1 h-full relative flex flex-col justify-center pl-6 sm:pl-8 pr-3 py-6 z-10">
                      
                      {/* INITIAL STATE: Badge, Name, Role, Company & Stack */}
                      <div
                        className={cn(
                          "h-full flex flex-col justify-center transition-all duration-400 ease-out",
                          isToggled
                            ? "opacity-0 -translate-y-2 pointer-events-none"
                            : "opacity-100 translate-y-0 group-hover:opacity-0 group-hover:-translate-y-2 group-hover:pointer-events-none"
                        )}
                      >
                        {/* Company Pill Badge */}
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[#0284c7] dark:text-sky-400 text-[11px] font-bold uppercase tracking-wider mb-2.5 w-fit">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0284c7] dark:bg-sky-400 animate-pulse" />
                          <span>{item.company}</span>
                        </div>

                        {/* Name */}
                        <h3 className="text-2xl sm:text-[26px] font-black text-[#0284c7] dark:text-sky-400 tracking-tight leading-none mb-1.5">
                          {item.name}
                        </h3>

                        {/* Role */}
                        <p className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug mb-2">
                          {item.role}
                        </p>

                        {/* Tech Stack Capsule */}
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80 text-xs font-semibold tracking-wide">
                            {item.courseTag}
                          </span>
                        </div>

                        {/* Subtle Hint */}
                        <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium flex items-center gap-1 mt-3">
                          Hover to view review →
                        </span>
                      </div>

                      {/* HOVER STATE: 5 Gold Stars & Review Quote */}
                      <div
                        className={cn(
                          "absolute inset-y-0 left-0 right-3 flex flex-col justify-center pl-6 sm:pl-8 pr-2 py-6 transition-all duration-400 ease-out",
                          isToggled
                            ? "opacity-100 translate-y-0 pointer-events-auto"
                            : "opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto"
                        )}
                      >
                        {/* 5 Stars with glowing drop shadow */}
                        <div className="flex items-center gap-1 mb-2.5">
                          {[...Array(5)].map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-amber-400 text-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,0.4)]"
                            />
                          ))}
                        </div>

                        {/* Review Quote */}
                        <p className="text-xs sm:text-[13.5px] text-zinc-700 dark:text-zinc-200 italic font-medium leading-relaxed line-clamp-4 mb-3">
                          “{item.review}”
                        </p>

                        {/* Verified Alumni Tag */}
                        <div className="text-[11px] font-bold text-[#0284c7] dark:text-sky-400 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>Verified Inetz Alumni</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Photo Frame with Slanted Angle & Accent Divider Line */}
                    <div className="relative h-full w-[155px] sm:w-[190px] md:w-[210px] shrink-0 overflow-hidden">
                      
                      {/* Slanted Blue Gradient Accent Divider Line */}
                      <svg
                        className="absolute inset-y-0 left-0 h-full w-[38px] pointer-events-none z-20 overflow-visible"
                        viewBox="0 0 38 250"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id={`blueLineGrad-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#38bdf8" />
                            <stop offset="100%" stopColor="#0284c7" />
                          </linearGradient>
                        </defs>
                        <line
                          x1="34"
                          y1="0"
                          x2="0"
                          y2="250"
                          stroke={`url(#blueLineGrad-${index})`}
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          className="transition-all duration-500 group-hover:filter group-hover:drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]"
                        />
                      </svg>

                      {/* Slanted Photo Container */}
                      <div
                        className="relative w-full h-full overflow-hidden bg-gradient-to-b from-zinc-100 via-zinc-50 to-zinc-200 dark:from-zinc-800 dark:via-zinc-850 dark:to-zinc-900"
                        style={{
                          clipPath: "polygon(34px 0%, 100% 0%, 100% 100%, 0% 100%)",
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover object-top scale-110 group-hover:scale-118 transition-transform duration-700 ease-out"
                        />
                        {/* Subtle gradient vignette for depth */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

      {/* Carousel Indicators */}
        <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollToIndex(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                activeIndex === i
                  ? "w-7 bg-[#0284c7]"
                  : "w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-600"
              )}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </Section>
  );
}

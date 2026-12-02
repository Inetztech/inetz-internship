"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  Users,
  Target,
  Award,
  BookOpen,
  Rocket,
  CheckCircle2,
  Code2,
  Laptop,
  Sparkles,
  Star,
  Quote,
  ArrowRight,
  MonitorPlay,
  Building2,
  Users2,
  Layers,
  GraduationCap
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Counter } from "@/components/ui/Counter";

export default function AboutPage() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 75%"]
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001
  });

  const orbTop = useTransform(scaleY, [0, 1], ["0%", "100%"]);
  const orbOpacity = useTransform(scaleY, [0, 0.02, 0.98, 1], [0, 1, 1, 0.7]);

  const features = [
    {
      icon: BookOpen,
      title: "Comprehensive Curriculum",
      desc: "Stay ahead with our up-to-date and industry-relevant courses designed by tech veterans.",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      timelineConfig: {
        dotBorder: "border-emerald-400",
        dotShadow: "shadow-[0_0_20px_rgba(52,211,153,0.6)]",
        lineBorder: "border-emerald-500/40",
        hoverBorder: "hover:border-emerald-500/50",
        groupHoverBorder: "group-hover:border-emerald-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(52,211,153,0.15)]",
        textColor: "text-emerald-600 dark:text-emerald-400",
        groupHoverText: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400",
        hoverGlow: "from-emerald-500/5",
      }
    },
    {
      icon: Users,
      title: "Experienced Instructors",
      desc: "Learn from seasoned professionals who bring real-world experience and professional advice.",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      timelineConfig: {
        dotBorder: "border-blue-400",
        dotShadow: "shadow-[0_0_20px_rgba(59,130,246,0.6)]",
        lineBorder: "border-blue-500/40",
        hoverBorder: "hover:border-blue-500/50",
        groupHoverBorder: "group-hover:border-blue-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
        textColor: "text-blue-600 dark:text-blue-400",
        groupHoverText: "group-hover:text-blue-600 dark:group-hover:text-blue-400",
        hoverGlow: "from-blue-500/5",
      }
    },
    {
      icon: Laptop,
      title: "Flexible Learning",
      desc: "Convenience of both online and offline classes tailored to fit your professional schedule.",
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      timelineConfig: {
        dotBorder: "border-purple-400",
        dotShadow: "shadow-[0_0_20px_rgba(168,85,247,0.6)]",
        lineBorder: "border-purple-500/40",
        hoverBorder: "hover:border-purple-500/50",
        groupHoverBorder: "group-hover:border-purple-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]",
        textColor: "text-purple-600 dark:text-purple-400",
        groupHoverText: "group-hover:text-purple-600 dark:group-hover:text-purple-400",
        hoverGlow: "from-purple-500/5",
      }
    },
    {
      icon: Code2,
      title: "Real World Projects",
      desc: "Gain hands-on experience with 5 mini applications and 2 major industrial applications.",
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      timelineConfig: {
        dotBorder: "border-orange-400",
        dotShadow: "shadow-[0_0_20px_rgba(249,115,22,0.6)]",
        lineBorder: "border-orange-500/40",
        hoverBorder: "hover:border-orange-500/50",
        groupHoverBorder: "group-hover:border-orange-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(249,115,22,0.15)]",
        textColor: "text-orange-600 dark:text-orange-400",
        groupHoverText: "group-hover:text-orange-600 dark:group-hover:text-orange-400",
        hoverGlow: "from-orange-500/5",
      }
    },
    {
      icon: Rocket,
      title: "Career Support",
      desc: "Dedicated services including professional resume building and intensive job placement assistance.",
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      timelineConfig: {
        dotBorder: "border-rose-400",
        dotShadow: "shadow-[0_0_20px_rgba(244,63,94,0.6)]",
        lineBorder: "border-rose-500/40",
        hoverBorder: "hover:border-rose-500/50",
        groupHoverBorder: "group-hover:border-rose-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]",
        textColor: "text-rose-600 dark:text-rose-400",
        groupHoverText: "group-hover:text-rose-600 dark:group-hover:text-rose-400",
        hoverGlow: "from-rose-500/5",
      }
    },
    {
      icon: Sparkles,
      title: "Placement Assistance",
      desc: "Personalized guidance ensuring you find the perfect job fit in top tier IT companies.",
      color: "text-teal-500",
      bg: "bg-teal-500/10",
      timelineConfig: {
        dotBorder: "border-teal-400",
        dotShadow: "shadow-[0_0_20px_rgba(20,184,166,0.6)]",
        lineBorder: "border-teal-500/40",
        hoverBorder: "hover:border-teal-500/50",
        groupHoverBorder: "group-hover:border-teal-500/30",
        groupHoverShadow: "group-hover:shadow-[0_0_20px_rgba(20,184,166,0.15)]",
        textColor: "text-teal-600 dark:text-teal-400",
        groupHoverText: "group-hover:text-teal-600 dark:group-hover:text-teal-400",
        hoverGlow: "from-teal-500/5",
      }
    }
  ];

  return (
    <div className="bg-white dark:bg-zinc-950 min-h-screen">

      {/* ─── HERO SECTION ─── */}
      <section className="relative pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-14 bg-gradient-to-b from-emerald-50/50 via-white to-white dark:from-emerald-950/20 dark:via-zinc-950 dark:to-zinc-950 overflow-hidden">
        {/* Subtle Ambient Decorative Lights */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/2 left-0 w-80 h-80 bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-[1360px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 xl:gap-16">

            <div className="w-full lg:w-1/2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="space-y-4 sm:space-y-5"
              >
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.18]">
                  Best Software Training &
                  <span className="text-emerald-600 dark:text-emerald-500"> Internship in Chennai</span>
                </h1>

                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                  Inetz Technologies is Chennai's premier software training and internship provider.
                  We offer industry-aligned programs in MERN Stack, Java Full Stack, Python, and AI/ML,
                  designed to bridge the gap between academic education and corporate expectations.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href="/programs"
                    className="inline-flex h-11 sm:h-12 items-center justify-center px-6 sm:px-7 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm sm:text-base transition-all shadow-md shadow-emerald-600/20 hover:shadow-lg hover:shadow-emerald-600/30 active:scale-95 cursor-pointer"
                  >
                    Explore Programs
                  </Link>
                  <a
                    href="#story"
                    className="inline-flex h-11 sm:h-12 items-center justify-center px-6 sm:px-7 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-xl font-bold text-sm sm:text-base hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all active:scale-95 cursor-pointer"
                  >
                    Learn More
                  </a>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              viewport={{ once: true }}
              className="w-full lg:w-1/2 flex justify-center lg:justify-end"
            >
              <div className="relative group w-full max-w-[540px]">
                <div className="absolute inset-0 bg-emerald-500/10 blur-[80px] rounded-full -z-10" />
                <div className="relative aspect-[16/10] max-h-[340px] sm:max-h-[370px] w-full rounded-2xl overflow-hidden shadow-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100">
                  <img
                    src="/about.jpeg"
                    alt="Professional Software Training"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── STATS FLOATING BAR ─── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-20 -mt-2 sm:-mt-4 mb-8 sm:mb-12">
        <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-[0_10px_35px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.35)] p-4 sm:p-5 lg:py-6 lg:px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-0">
            {[
              {
                label: "Students Placed",
                val: 500,
                suffix: "+",
                icon: CheckCircle2,
                iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
                iconColor: "text-emerald-500 dark:text-emerald-400"
              },
              {
                label: "Successful Alumni",
                val: 5000,
                suffix: "+",
                icon: Users,
                iconBg: "bg-blue-50 dark:bg-blue-950/40",
                iconColor: "text-blue-500 dark:text-blue-400"
              },
              {
                label: "Project Focus",
                val: 100,
                suffix: "%",
                icon: GraduationCap,
                iconBg: "bg-purple-50 dark:bg-purple-950/40",
                iconColor: "text-purple-500 dark:text-purple-400"
              },
              {
                label: "Trust Score",
                val: 5,
                suffix: "/5",
                icon: Star,
                iconBg: "bg-amber-50 dark:bg-amber-950/40",
                iconColor: "text-amber-500 dark:text-amber-400"
              }
            ].map((stat, i) => (
              <div
                key={i}
                className="relative flex items-center justify-start lg:justify-center px-3 sm:px-4 lg:px-6"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 hover:scale-[1.02] transition-transform">
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full ${stat.iconBg} flex items-center justify-center shrink-0`}>
                    <stat.icon className={`w-5 h-5 sm:w-5.5 sm:h-5.5 ${stat.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-none mb-1">
                      <Counter to={stat.val} />{stat.suffix}
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider truncate">
                      {stat.label}
                    </div>
                  </div>
                </div>

                {/* Vertical Middle Divider Line between stats on desktop (lg) */}
                {i < 3 && (
                  <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 h-10 sm:h-11 w-[1px] bg-zinc-200 dark:bg-zinc-800" />
                )}

                {/* Vertical Middle Divider Line between columns on tablet (sm) */}
                {i % 2 === 0 && (
                  <div className="hidden sm:block lg:hidden absolute right-0 top-1/2 -translate-y-1/2 h-10 w-[1px] bg-zinc-200 dark:bg-zinc-800" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── THE STORY SECTION ─── */}
      <Section id="story" maxWidth="xl" className="scroll-mt-24 py-12 sm:py-14 lg:py-16 bg-slate-50/75 dark:bg-zinc-900/40 border-y border-zinc-100 dark:border-zinc-800/80 relative overflow-hidden">
        {/* Subtle background tech texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-[0.035] dark:opacity-[0.06] pointer-events-none" />

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-14 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -top-4 -left-4 w-44 h-44 bg-emerald-500/10 blur-[60px] rounded-full -z-10" />
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[16/11] max-h-[340px] sm:max-h-[360px] lg:max-h-[380px] w-full group shadow-md">
              <img
                src="/office.png"
                alt="Inetz Technologies HQ"
                className="w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              {/* Modern Pill Badge Top-Right */}
              <div className="absolute top-3.5 right-3.5 backdrop-blur-md bg-white/90 dark:bg-zinc-900/90 border border-white/40 dark:border-zinc-700/60 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 shadow-md flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] sm:text-[11px] font-bold text-zinc-800 dark:text-zinc-200">Interactive Studio</span>
              </div>

              {/* Floating Glassmorphic Card Bottom */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-auto backdrop-blur-md bg-zinc-950/80 border border-white/10 rounded-xl sm:rounded-2xl p-2.5 sm:px-3.5 sm:py-2.5 shadow-xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Established 2016</div>
                  <h3 className="text-white text-xs sm:text-sm font-bold tracking-tight">Vadapalani, Chennai</h3>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col justify-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2.5 w-fit">
              <Building2 className="w-3.5 h-3.5" /> Who We Are
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight leading-[1.2]">
              Empowering the Next Generation of <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 dark:from-emerald-400 dark:to-teal-300">
                Tech Professionals in Chennai
              </span>
            </h2>

            <div className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
              <p>
                At <span className="text-zinc-900 dark:text-white font-semibold">Inetz Technologies</span>, we believe software education is most effective when it mirrors reality. Founded by industry veterans, our Chennai training center bridges the skill gap between academic education and corporate expectations.
              </p>
              <p>
                Located in the vibrant tech hub of <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Vadapalani, Chennai</span>, we provide a premium, boutique learning environment where students build live projects and master modern, in-demand tech stacks.
              </p>
              <p>
                Our approach pairs intensive internship training with personalized mentorship, ensuring every student graduates with a production-ready portfolio and interview confidence.
              </p>
            </div>

            {/* Modern Feature Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Live Client Projects</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">1-on-1 Mentorship</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">100% Placement Aid</span>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* ─── THE METHODOLOGY SECTION ─── */}
      <Section maxWidth="xl" className="py-12 sm:py-16 md:py-20 bg-white dark:bg-zinc-950 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-0 right-10 w-[400px] h-[300px] bg-teal-500/5 blur-[100px] rounded-full pointer-events-none -z-10" />
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3.5">
            <Sparkles className="w-3.5 h-3.5" /> The Inetz Way
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-[34px] lg:text-[38px] font-extrabold text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight leading-tight whitespace-normal sm:whitespace-nowrap">
            Building Engineers,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400">
              Not Just Coders
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed font-normal">
            Our specialized methodology is designed to simulate a high-growth startup environment. We don't teach from books; we build from tickets.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 relative z-10">
          {[
            {
              step: "01",
              title: "Architecture First",
              desc: "Learn to design scalable systems and data models before writing a single line of code.",
              icon: Layers,
              tag: "System Design"
            },
            {
              step: "02",
              title: "Task-Driven Learning",
              desc: "Every concept is taught through a real-world task derived from actual industry scenarios.",
              icon: Target,
              tag: "Live Tickets"
            },
            {
              step: "03",
              title: "Elite Code Review",
              desc: "Your code is reviewed by senior engineers to ensure it meets production-level standards.",
              icon: Code2,
              tag: "Clean Code"
            },
            {
              step: "04",
              title: "Cloud & Deployment",
              desc: "Go beyond 'localhost'. Learn to ship, scale, and monitor applications in the real world.",
              icon: Rocket,
              tag: "Production Ready"
            }
          ].map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="group relative p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />

              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-105 transition-all duration-300 shadow-sm">
                    <m.icon className="h-6 w-6 transition-colors" />
                  </div>
                  <span className="text-xs font-mono font-bold tracking-wider px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 group-hover:bg-emerald-500/10 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {m.step}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {m.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                  {m.desc}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors">
                  {m.tag}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ─── MASTER EVERY SKILL TIMELINE ─── */}
      <Section className="py-20 sm:py-24 lg:py-28 relative bg-gradient-to-b from-slate-50 via-emerald-50/25 to-slate-50 dark:from-zinc-950 dark:via-zinc-900/50 dark:to-zinc-950 border-y border-zinc-100 dark:border-zinc-800/80 overflow-hidden isolate">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_0.75px,transparent_0.75px)] [background-size:28px_28px] opacity-[0.035] dark:opacity-[0.05] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[800px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />
        <div className="text-center mb-24 relative z-10">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl text-zinc-900 dark:text-zinc-100 mb-6">Master Every Skill</h2>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto text-sm leading-6 font-medium uppercase tracking-widest">The gold standard in tech education and aspiring developer growth.</p>
        </div>

        <div ref={timelineRef} className="relative max-w-5xl mx-auto z-10 flex flex-col gap-16 md:gap-8">
          {/* Base inactive line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[2px] bg-zinc-200 dark:bg-zinc-800 -translate-x-1/2 pointer-events-none rounded-full" />

          {/* Dynamic Scroll-Linked Progress Line (Live Flow) */}
          <motion.div
            style={{ scaleY, originY: 0 }}
            className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[3px] bg-gradient-to-b from-emerald-500 via-teal-400 to-emerald-400 -translate-x-1/2 pointer-events-none rounded-full z-10 shadow-[0_0_15px_rgba(16,185,129,0.9)] overflow-hidden"
          >
            {/* Continuous traveling pulse light beam */}
            <motion.div
              animate={{ y: ["-100%", "300%"] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
              className="absolute inset-x-0 h-44 bg-gradient-to-b from-transparent via-white to-transparent opacity-90 blur-[0.5px]"
            />
          </motion.div>

          {/* Glowing Energy Orb Leading Head */}
          <motion.div
            style={{ top: orbTop, opacity: orbOpacity }}
            className="absolute left-6 md:left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-400/40 blur-sm animate-ping" />
            <div className="absolute inset-0 m-auto w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-zinc-950 shadow-[0_0_12px_#10b981,0_0_25px_#10b981]" />
            <div className="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white" />
          </motion.div>

          {features.map((feature, i) => {
            const isEven = i % 2 === 0;
            const t = feature.timelineConfig;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: isEven ? -40 : 40, y: 30 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: "easeOut" }}
                className="relative flex flex-col md:flex-row md:items-center w-full min-h-[140px]"
              >
                <div className={`absolute left-6 md:left-1/2 top-8 md:top-1/2 w-4 h-4 rounded-full bg-zinc-950 border-[2px] ${t.dotBorder} transform -translate-x-1/2 -translate-y-1/2 z-20 ${t.dotShadow}`} />
                {isEven ? (
                  <>
                    <div className="w-full md:w-[45%] pl-16 md:pl-0 z-10 box-border md:pr-6">
                      <div className={`group relative p-6 md:p-8 rounded-[2.5rem] bg-white dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-xl ${t.hoverBorder} transition-all duration-300`}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${t.hoverGlow} to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none`} />
                        <div className="flex items-start gap-5 relative z-10">
                          <div className={`shrink-0 w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center ${t.groupHoverBorder} transition-all`}>
                            <span className={`text-xl font-semibold tracking-tight ${t.textColor}`}>{(i + 1).toString().padStart(2, '0')}</span>
                          </div>
                          <div className="flex flex-col gap-2 pt-1 text-left">
                            <h4 className={`text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 ${t.groupHoverText} transition-colors`}>{feature.title}</h4>
                            <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed font-medium">{feature.desc}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={`hidden md:block w-[5%] h-[2px] border-b-[2px] border-dashed ${t.lineBorder} shrink-0 opacity-60`} />
                    <div className="hidden md:block md:w-[50%]" />
                  </>
                ) : (
                  <>
                    <div className="hidden md:block md:w-[50%]" />
                    <div className={`hidden md:block w-[5%] h-[2px] border-b-[2px] border-dashed ${t.lineBorder} shrink-0 opacity-60 z-10`} />
                    <div className="w-full md:w-[45%] pl-16 md:pl-6 z-10 box-border">
                      <div className={`group relative p-6 md:p-8 rounded-[2.5rem] bg-white dark:bg-zinc-950/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-xl ${t.hoverBorder} transition-all duration-300`}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${t.hoverGlow} to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none`} />
                        <div className="flex items-start gap-5 relative z-10">
                          <div className={`shrink-0 w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center ${t.groupHoverBorder} transition-all`}>
                            <feature.icon className={`w-6 h-6 ${t.textColor}`} />
                          </div>
                          <div className="flex flex-col gap-2 pt-1 text-left">
                            <h4 className={`text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 ${t.groupHoverText} transition-colors`}>{feature.title}</h4>
                            <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed font-medium">{feature.desc}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* ─── LEADERSHIP SECTION ─── */}
      <Section maxWidth="xl" className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-white via-zinc-50/80 to-slate-50/70 dark:from-zinc-950 dark:via-zinc-900/30 dark:to-zinc-950 border-b border-zinc-100 dark:border-zinc-800/80 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[400px] bg-emerald-500/5 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3.5">
            <Users2 className="w-3.5 h-3.5" /> Industry Mentors
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight leading-tight mb-3.5">
            Guided by{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400">
              Industry Veterans
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed font-normal">
            Learn directly from seasoned practitioners and full-stack engineering leads with hands-on corporate project experience.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
          {[
            { name: "Senthil Kumar", role: "Founder & CEO", img: "/staffs/senthilkumar.jpg", badge: "Leadership" },
            { name: "Vigneshwaran", role: "Industry Expert", img: "/staffs/vigneshwaran.jpg" },
            { name: "Amal", role: "Java Full Stack Trainer", img: "/staffs/amal.jpeg" },
            { name: "Preethi", role: "Front End Trainer", img: "/staffs/preethi.png" },
            { name: "Aravind", role: "Mern Stack Trainer", img: "/staffs/aravindh.png" },
            { name: "Boomika", role: "Java Full Stack Trainer", img: "/staffs/boomika.png" },
            { name: "Dhanalakshmi", role: "Data Analytics Trainer", img: "/staffs/sridhanalakshmi.png" },
            { name: "Naresh", role: "Mern Stack Trainer", img: "/staffs/Naresh.png" },
            { name: "Anbarasan", role: "Java Developer", img: "/staffs/anbu.png" },
            { name: "Esther Rassou", role: "Data Analytics Trainer", img: "/staffs/Esther.png.jpeg" }
          ].map((member, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300"
            >
              <div className="aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden relative">
                <img
                  src={member.img}
                  alt={member.name}
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/20 to-transparent" />

                {member.badge && (
                  <div className="absolute top-2.5 right-2.5 backdrop-blur-md bg-emerald-500/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md tracking-wider uppercase">
                    {member.badge}
                  </div>
                )}

                <div className="absolute inset-x-2.5 bottom-2.5 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl backdrop-blur-md bg-zinc-950/75 border border-white/10 shadow-lg transition-all duration-300 group-hover:bg-zinc-950/85 group-hover:border-emerald-500/40 group-hover:-translate-y-0.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-snug truncate">
                    {member.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <p className="text-[10px] sm:text-[11px] font-medium text-emerald-300 dark:text-emerald-400 truncate">
                      {member.role}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ─── CALL TO ACTION (FULL WIDTH & COMPACT HEIGHT) ─── */}
      <section className="w-full relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-950 border-t border-emerald-500/20 py-10 sm:py-12 lg:py-14 px-4 sm:px-6 text-center text-white">
        {/* Ambient Lighting & High-Tech Pattern */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[260px] bg-white/10 dark:bg-emerald-500/20 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[220px] bg-teal-400/15 dark:bg-teal-500/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 dark:bg-emerald-500/15 border border-white/25 dark:border-emerald-500/30 text-white dark:text-emerald-300 text-[11px] font-bold uppercase tracking-widest mb-3 sm:mb-3.5 backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-amber-300 dark:text-emerald-400" />
            <span>Admissions Open for New Cohort</span>
          </div>

          {/* Headline */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight mb-2 sm:mb-2.5">
            Ready to Accelerate{" "}
            <span className="text-emerald-200 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-200">
              Your Career?
            </span>
          </h2>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm lg:text-[15px] text-emerald-50/90 dark:text-zinc-300 max-w-xl mx-auto leading-relaxed font-normal mb-5 sm:mb-6">
            Join a boutique learning experience that puts you in the driver's seat of your future.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-7">
            <Link
              href="/programs"
              className="w-full sm:w-auto inline-flex h-11 sm:h-12 items-center justify-center px-7 rounded-xl sm:rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-sm sm:text-base transition-all shadow-md shadow-orange-500/25 hover:shadow-lg hover:shadow-orange-500/40 hover:-translate-y-0.5 active:scale-95 gap-2 group cursor-pointer"
            >
              <span>Enroll Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex h-11 sm:h-12 items-center justify-center px-7 rounded-xl sm:rounded-2xl backdrop-blur-md bg-white/15 dark:bg-white/10 hover:bg-white/25 dark:hover:bg-white/15 text-white font-bold text-sm sm:text-base border border-white/25 hover:border-white/40 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <span>Speak with a Mentor</span>
            </Link>
          </div>

          {/* Trust Points */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 pt-5 sm:pt-6 border-t border-white/15 dark:border-white/10 text-xs text-emerald-100/90 dark:text-zinc-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 dark:text-emerald-400 shrink-0" />
              <span>100% Practical Training</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 dark:text-emerald-400 shrink-0" />
              <span>Real Production Projects</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 dark:text-emerald-400 shrink-0" />
              <span>Dedicated Placement Support</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { ExperienceTimelineScene } from "@/components/3d/ExperienceTimelineScene";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDUCATION_ITEMS, EXPERIENCE_ITEMS } from "@/data/portfolio";
import type { EducationItem, ExperienceItem } from "@/types/portfolio";

interface ExperiencePageContentProps {
  experience?: ExperienceItem[];
  education?: EducationItem[];
}

export function ExperiencePageContent({
  experience = EXPERIENCE_ITEMS,
  education = EDUCATION_ITEMS,
}: ExperiencePageContentProps) {
  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-14 sm:pb-16">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.12)_0%,rgba(56,189,248,0.05)_45%,transparent_75%)] blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <motion.div
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-3xl"
          >
            <Badge variant="accent" className="mb-5">
              <Briefcase className="h-3.5 w-3.5" />
              Experience &amp; Education
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Education &amp; Career Timeline
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              A chronological view of my undergraduate degree and current
              Shopify frontend development internship.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3D Milestone Spine & Accessible Chronological Timeline */}
      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Chronological Milestones"
            title="From university fundamentals to storefront development."
            description="Verified education and internship history presented in chronological order."
          />

          <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0d14]/90">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                experience.timeline
              </span>
              <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Education (2023–2026)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-teal-400" />
                  Internship (2026–Present)
                </span>
              </div>
            </div>
            <div className="relative h-[170px] w-full sm:h-[200px]">
              <ExperienceTimelineScene />
            </div>
          </div>

          <div className="relative mt-10 pl-8 sm:pl-12">
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-3.5 top-4 w-px overflow-hidden bg-gradient-to-b from-sky-400/50 via-teal-400/45 to-transparent sm:left-5"
            >
              <div className="animate-data-flow h-24 w-full bg-gradient-to-b from-transparent via-teal-300 to-transparent" />
            </div>

            <ol className="space-y-8">
              {education.map((edu) => (
                <motion.li
                  key={edu.id}
                  initial={{ opacity: 1, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-8 top-6 flex h-7 w-7 items-center justify-center rounded-full border border-sky-400/50 bg-[#09121e] text-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.28)] sm:-left-12 sm:h-10 sm:w-10"
                  >
                    <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>

                  <article className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6 transition-colors hover:border-sky-400/35">
                    <div
                      aria-hidden="true"
                      className="holographic-border pointer-events-none absolute inset-x-8 top-0 h-px opacity-60"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="sky">
                        <Calendar className="h-3 w-3" />
                        {edu.completionYear}
                      </Badge>
                      <span className="font-mono text-xs text-slate-400">
                        Education
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-xl font-bold text-white sm:text-2xl">
                      {edu.degree}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-medium text-sky-300">
                        {edu.institution}
                      </span>
                      {edu.location ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3.5 w-3.5 text-slate-500" />
                          {edu.location}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {edu.summary}
                    </p>
                  </article>
                </motion.li>
              ))}

              {experience.map((exp) => (
                <motion.li
                  key={exp.id}
                  initial={{ opacity: 1, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-8 top-6 flex h-7 w-7 items-center justify-center rounded-full border border-teal-400/60 bg-[#081a1a] text-teal-300 shadow-[0_0_18px_rgba(45,212,191,0.32)] sm:-left-12 sm:h-10 sm:w-10"
                  >
                    <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>

                  <article className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6 transition-colors hover:border-teal-400/35">
                    <div
                      aria-hidden="true"
                      className="holographic-border pointer-events-none absolute inset-x-8 top-0 h-px opacity-75"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="accent">
                        <Calendar className="h-3 w-3" />
                        {exp.period}
                      </Badge>
                      <span className="font-mono text-xs text-slate-400">
                        {exp.type}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-xl font-bold text-white sm:text-2xl">
                      {exp.role}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-medium text-teal-300">
                        {exp.organization}
                      </span>
                      {exp.location ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3.5 w-3.5 text-slate-500" />
                          {exp.location}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {exp.summary}
                    </p>

                    <div className="mt-5 border-t border-white/[0.06] pt-4">
                      <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                        Focus Areas
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {exp.focusAreas.map((area) => (
                          <li
                            key={area}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                          >
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"
                              aria-hidden="true"
                            />
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Related Navigation */}
      <section className="pt-14 sm:pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0d1017]/90 p-6 sm:p-8">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Explore projects and background
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                See how these skills are applied in Shopify and REST API
                projects.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                View Projects
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                About Me
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

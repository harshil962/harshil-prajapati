"use client";

import { motion } from "framer-motion";
import { Briefcase, Calendar, GraduationCap, MapPin } from "lucide-react";
import { ExperienceTimelineScene } from "@/components/3d/ExperienceTimelineScene";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDUCATION_ITEMS, EXPERIENCE_ITEMS } from "@/data/portfolio";
import type { EducationItem, ExperienceItem } from "@/types/portfolio";

interface ExperienceSectionProps {
  experience?: ExperienceItem[];
  education?: EducationItem[];
}

export function ExperienceSection({
  experience = EXPERIENCE_ITEMS,
  education = EDUCATION_ITEMS,
}: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Experience & Education"
          title="Chronological education and career timeline."
          description="Academic foundation followed by hands-on Shopify frontend development experience."
        />

        {/* Preserved Dimensional 3D Milestone Spine */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0d14]/90">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              experience.timeline
            </span>
            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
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

        {/* Connected Chronological HTML Timeline */}
        <div className="relative mt-10 pl-8 sm:pl-12">
          {/* Vertical glowing timeline rail + data-flow pulse */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-3.5 top-4 w-px overflow-hidden bg-gradient-to-b from-sky-400/50 via-teal-400/45 to-transparent sm:left-5"
          >
            <div className="animate-data-flow h-24 w-full bg-gradient-to-b from-transparent via-teal-300 to-transparent" />
          </div>

          <ol className="space-y-8">
            {/* Milestone 1: Education (June 2023 – May 2026) */}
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

                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    {edu.degree}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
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

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {edu.summary}
                  </p>
                </article>
              </motion.li>
            ))}

            {/* Milestone 2: Internship (September 2026 – Present) */}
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

                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    {exp.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-teal-300">
                    {exp.organization}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {exp.summary}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                    {exp.focusAreas.map((area) => (
                      <li
                        key={area}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"
                          aria-hidden="true"
                        />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

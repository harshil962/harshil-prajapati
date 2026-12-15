"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Database,
  GraduationCap,
  LayoutGrid,
  MapPin,
  Server,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  PROFILE_INFO,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import type {
  EducationItem,
  ExperienceItem,
  ProfileInfo,
  SkillCategory,
} from "@/types/portfolio";

const CATEGORY_ICONS: Record<string, typeof ShoppingBag> = {
  shopify: ShoppingBag,
  frontend: LayoutGrid,
  backend: Server,
  "data-tools": Database,
  "ai-tools": Sparkles,
};

interface AboutPageContentProps {
  profile?: ProfileInfo;
  skillCategories?: SkillCategory[];
  education?: EducationItem[];
  experience?: ExperienceItem[];
}

export function AboutPageContent({
  profile = PROFILE_INFO,
  skillCategories = SKILL_CATEGORIES,
  education = EDUCATION_ITEMS,
  experience = EXPERIENCE_ITEMS,
}: AboutPageContentProps) {
  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      {/* Intro Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-16 sm:pb-20">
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
              <Sparkles className="h-3.5 w-3.5" />
              About Me
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {profile.name}
            </h1>
            <p className="mt-2 font-mono text-sm text-teal-300">
              Shopify &amp; Frontend Developer
            </p>

            <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
              {profile.bio}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                Explore Projects
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <LinkedInIcon className="h-4 w-4" />
                LinkedIn
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <GitHubIcon className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Education & Current Role */}
      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Background"
            title="Education & Current Role"
            description="Verified academic background and current Shopify frontend development internship."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {education.map((edu) => (
              <motion.article
                key={edu.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6"
              >
                <div
                  aria-hidden="true"
                  className="holographic-border pointer-events-none absolute inset-x-8 top-0 h-px opacity-60"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="sky">
                    <Calendar className="h-3 w-3" />
                    {edu.completionYear}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300">
                    <GraduationCap className="h-4 w-4" />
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
              </motion.article>
            ))}

            {experience.map((exp) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.4,
                  delay: 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6"
              >
                <div
                  aria-hidden="true"
                  className="holographic-border pointer-events-none absolute inset-x-8 top-0 h-px opacity-75"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="accent">
                    <Calendar className="h-3 w-3" />
                    {exp.period}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-teal-300">
                    <Briefcase className="h-4 w-4" />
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
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Journey & Interests */}
      <section className="border-b border-white/[0.06] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Technical Journey"
            title="Core focus across Shopify, backend APIs, and AI tools."
            description="Combining storefront craftsmanship with Python, Django, REST API integration, and AI-assisted development workflows."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {skillCategories.map((category, idx) => {
              const Icon = CATEGORY_ICONS[category.id] ?? LayoutGrid;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 1, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6 transition-colors hover:border-white/20"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-teal-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {category.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connect CTA */}
      <section className="pt-16 sm:pt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0e131d] via-[#0b0f17] to-[#081216] p-8 sm:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-400">
                  Get in Touch
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Interested in working together?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Connect with me on LinkedIn or check out my code on GitHub.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  LinkedIn
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  FileText,
  GraduationCap,
  MapPin,
  Printer,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import {
  CERTIFICATIONS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  PROFILE_INFO,
  SELECTED_PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProfileInfo,
  SkillCategory,
} from "@/types/portfolio";

interface ResumePageContentProps {
  profile?: ProfileInfo;
  projects?: PortfolioProject[];
  skillCategories?: SkillCategory[];
  experience?: ExperienceItem[];
  education?: EducationItem[];
  certifications?: CertificationItem[];
}

export function ResumePageContent({
  profile = PROFILE_INFO,
  projects = SELECTED_PROJECTS,
  skillCategories = SKILL_CATEGORIES,
  experience = EXPERIENCE_ITEMS,
  education = EDUCATION_ITEMS,
  certifications = CERTIFICATIONS,
}: ResumePageContentProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24 print:pt-0 print:pb-0">
      {/* Top Action Bar (hidden when printing) */}
      <section className="no-print relative overflow-hidden border-b border-white/[0.06] pb-12 print:hidden">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[320px] w-[600px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.12)_0%,rgba(56,189,248,0.05)_45%,transparent_75%)] blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </button>
          </div>

          <motion.div
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <Badge variant="accent" className="mb-4">
              <FileText className="h-3.5 w-3.5" />
              Resume
            </Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Curriculum Vitae
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Use &ldquo;Print / Save as PDF&rdquo; above to export a clean
              print-ready copy directly from your browser.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Printable Resume Sheet */}
      <section className="pt-10 sm:pt-12 print:pt-0">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
          <article className="rounded-3xl border border-white/10 bg-[#0d1017]/95 p-6 shadow-2xl sm:p-10 print:rounded-none print:border-0 print:bg-white print:p-0 print:text-slate-900 print:shadow-none">
            {/* Resume Header */}
            <header className="border-b border-white/10 pb-6 print:border-slate-300">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-white print:text-slate-950">
                    {profile.name}
                  </h2>
                  <p className="mt-1 font-mono text-sm text-teal-300 print:text-slate-700">
                    {profile.role}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 print:text-slate-700">
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 hover:border-teal-400/40 hover:text-white print:border-slate-300 print:bg-transparent print:text-slate-800"
                  >
                    <LinkedInIcon className="h-3.5 w-3.5 print:hidden" />
                    linkedin.com/in/harshilprajapati3
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 hover:border-teal-400/40 hover:text-white print:border-slate-300 print:bg-transparent print:text-slate-800"
                  >
                    <GitHubIcon className="h-3.5 w-3.5 print:hidden" />
                    github.com/harshil962
                  </a>
                </div>
              </div>
            </header>

            {/* Professional Summary */}
            <div className="border-b border-white/[0.08] py-6 print:border-slate-200">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                Professional Summary
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 print:text-slate-700">
                {profile.bio}
              </p>
            </div>

            {/* Experience */}
            <div className="border-b border-white/[0.08] py-6 print:border-slate-200">
              <h3 className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                <Briefcase className="h-3.5 w-3.5 print:hidden" />
                Experience
              </h3>

              <div className="mt-4 space-y-5">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-lg font-semibold text-white print:text-slate-950">
                        {exp.role} —{" "}
                        <span className="text-teal-300 print:text-slate-800">
                          {exp.organization}
                        </span>
                      </h4>
                      <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300 print:text-slate-700">
                      {exp.summary}
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                      {exp.focusAreas.map((area) => (
                        <li key={area}>{area}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Projects */}
            <div className="border-b border-white/[0.08] py-6 print:border-slate-200">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                Selected Projects
              </h3>

              <div className="mt-4 space-y-5">
                {projects.map((project) => (
                  <div key={project.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="group inline-flex items-center gap-1.5 font-display text-base font-semibold text-white hover:text-teal-300 print:text-slate-950"
                      >
                        {project.title}
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-300 print:hidden" />
                      </Link>
                      <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                        {project.status} • {project.technologies.join(", ")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                      {project.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Skills */}
            <div className="border-b border-white/[0.08] py-6 print:border-slate-200">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                Technical Skills
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {skillCategories.map((category) => (
                  <div
                    key={category.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-transparent"
                  >
                    <h4 className="font-display text-sm font-semibold text-white print:text-slate-900">
                      {category.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                      {category.skills.join(" • ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="border-b border-white/[0.08] py-6 print:border-slate-200">
              <h3 className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                <GraduationCap className="h-3.5 w-3.5 print:hidden" />
                Education
              </h3>

              <div className="mt-4 space-y-4">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-white print:text-slate-950">
                        {edu.degree}
                      </h4>
                      <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                        {edu.completionYear}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-300 print:text-slate-700">
                      <span>{edu.institution}</span>
                      {edu.location ? (
                        <span className="inline-flex items-center gap-1 text-slate-400 print:text-slate-600">
                          <MapPin className="h-3 w-3 print:hidden" />
                          {edu.location}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                      {edu.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="pt-6">
              <h3 className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-400 print:text-slate-900">
                <Award className="h-3.5 w-3.5 print:hidden" />
                Certifications
              </h3>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-300 print:text-slate-700">
                {certifications.map((cert) => (
                  <li
                    key={cert.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 print:border-slate-200 print:bg-transparent"
                  >
                    <span>
                      <strong className="font-semibold text-white print:text-slate-900">
                        {cert.issuer}
                      </strong>{" "}
                      — {cert.title}
                    </span>
                    {cert.credentialId ? (
                      <span className="font-mono text-[11px] text-teal-300 print:text-slate-600">
                        ID: {cert.credentialId}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

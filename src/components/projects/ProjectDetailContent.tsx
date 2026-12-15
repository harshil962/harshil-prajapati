"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import type { PortfolioProject, ProjectStatus } from "@/types/portfolio";

interface ProjectDetailContentProps {
  project: PortfolioProject;
  otherProjects: PortfolioProject[];
}

function getStatusVariant(status: ProjectStatus) {
  if (status === "Interactive Prototype") return "prototype" as const;
  if (status === "Backend Service") return "sky" as const;
  return "accent" as const;
}

export function ProjectDetailContent({
  project,
  otherProjects,
}: ProjectDetailContentProps) {
  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-14 sm:pb-16">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Projects
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-mono text-slate-300">{project.title}</span>
          </div>

          <motion.div
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={getStatusVariant(project.status)}>
                {project.status}
              </Badge>
              <span className="font-mono text-xs text-slate-400">
                {project.category}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {project.title}
            </h1>
            <p className="mt-2 font-mono text-sm text-teal-300">
              {project.subtitle}
            </p>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {project.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub Profile
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              ) : null}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implementation & Tech Stack */}
      <section className="border-b border-white/[0.06] py-14 sm:py-16">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6 lg:col-span-7">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
              <Layers className="h-4 w-4 text-teal-400" />
              <h2>Key Implementation Details</h2>
            </div>

            <ul className="mt-5 space-y-3.5">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0d1017]/95 p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-white">
              Technologies Used
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Verified stack for this project.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Other Projects */}
      {otherProjects.length > 0 ? (
        <section className="pt-14 sm:pt-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-xl font-bold text-white">
              More Projects
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {otherProjects.map((other) => (
                <Link
                  key={other.id}
                  href={`/projects/${other.slug}`}
                  className="group rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 transition-colors hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={getStatusVariant(other.status)}>
                      {other.status}
                    </Badge>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-teal-300" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white group-hover:text-teal-300">
                    {other.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{other.subtitle}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

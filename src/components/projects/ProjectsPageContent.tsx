"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, FolderGit2 } from "lucide-react";
import { ProjectCard3D } from "@/components/projects/ProjectCard3D";
import { Badge } from "@/components/ui/Badge";
import { SELECTED_PROJECTS } from "@/data/portfolio";
import type { PortfolioProject } from "@/types/portfolio";

interface ProjectsPageContentProps {
  projects?: PortfolioProject[];
}

export function ProjectsPageContent({
  projects = SELECTED_PROJECTS,
}: ProjectsPageContentProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory, projects]);

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-24">
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-12 sm:pb-16">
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
              <FolderGit2 className="h-3.5 w-3.5" />
              Projects
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Selected Projects &amp; Prototypes
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Shopify storefront integrations, Django REST API services, and
              interactive product customization prototypes.
            </p>
          </motion.div>

          {/* Accessible Category Filters */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="mt-8 flex flex-wrap items-center gap-2.5"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    isSelected
                      ? "border-teal-400/60 bg-teal-400/15 text-teal-200"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pt-12 sm:pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ProjectCard3D
                key={project.id}
                project={project}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

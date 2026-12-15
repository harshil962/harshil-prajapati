"use client";

import { ProjectCard3D } from "@/components/projects/ProjectCard3D";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SELECTED_PROJECTS } from "@/data/portfolio";
import type { PortfolioProject } from "@/types/portfolio";

interface ProjectsSectionProps {
  projects?: PortfolioProject[];
}

export function ProjectsSection({
  projects = SELECTED_PROJECTS,
}: ProjectsSectionProps) {
  return (
    <section id="projects" className="border-b border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Selected Projects"
          title="Real-world integrations, APIs, and storefront prototypes."
          description="Each project below reflects hands-on implementation across Shopify Liquid, REST APIs, and interactive product customization."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard3D key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

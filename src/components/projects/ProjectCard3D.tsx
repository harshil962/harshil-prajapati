"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, CheckCircle2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import type { PortfolioProject, ProjectStatus } from "@/types/portfolio";

interface ProjectCard3DProps {
  project: PortfolioProject;
  index: number;
}

function getStatusVariant(status: ProjectStatus) {
  if (status === "Interactive Prototype") return "prototype" as const;
  if (status === "Backend Service") return "sky" as const;
  return "accent" as const;
}

export function ProjectCard3D({ project, index }: ProjectCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    setFinePointer(query.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setFinePointer(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const interactive3D = finePointer && !prefersReducedMotion;

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const spotlightX = useMotionValue(50);
  const spotlightY = useMotionValue(50);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [5.5, -5.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5.5, 5.5]);

  const spotlightBackground = useMotionTemplate`radial-gradient(380px circle at ${spotlightX}% ${spotlightY}%, rgba(45, 212, 191, 0.13), rgba(56, 189, 248, 0.05) 42%, transparent 72%)`;

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!interactive3D) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    pointerX.set(x);
    pointerY.set(y);
    spotlightX.set(x * 100);
    spotlightY.set(y * 100);
  };

  const handleMouseLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    spotlightX.set(50);
    spotlightY.set(50);
  };

  return (
    <div className="[perspective:1100px]">
      <motion.article
        initial={{ opacity: 1, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          duration: 0.45,
          delay: index * 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
        whileHover={interactive3D ? { y: -4 } : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          interactive3D
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition-colors duration-300 focus-within:border-teal-400/50 hover:border-teal-400/40 hover:bg-[#101520]"
      >
        {/* Cursor-following 3D spotlight glare (non-interactive overlay) */}
        {interactive3D ? (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBackground }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        ) : null}

        {/* Subtle top specular edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/0 to-transparent transition-all duration-300 group-focus-within:via-teal-400/50 group-hover:via-teal-400/60"
        />

        <div
          className={
            interactive3D
              ? "relative [transform:translateZ(18px)]"
              : "relative"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={getStatusVariant(project.status)}>
              {project.status}
            </Badge>
            <span className="font-mono text-xs text-slate-500">
              {project.category}
            </span>
          </div>

          <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-teal-300">
            {project.title}
          </h3>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {project.subtitle}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {project.summary}
          </p>

          <ul className="mt-5 space-y-2.5 border-t border-white/[0.06] pt-4">
            {project.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-400"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400/80" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className={
            interactive3D
              ? "relative mt-6 border-t border-white/[0.06] pt-5 [transform:translateZ(22px)]"
              : "relative mt-6 border-t border-white/[0.06] pt-5"
          }
        >
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md py-0.5 text-xs font-semibold text-white transition-colors hover:text-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md py-0.5 text-xs font-semibold text-teal-300 transition-colors hover:text-teal-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub Profile
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}

            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md py-0.5 text-xs font-semibold text-sky-300 transition-colors hover:text-sky-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            ) : null}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

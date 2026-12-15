"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  SceneErrorBoundary,
  WebGLFallback,
} from "@/components/3d/WebGLFallback";
import type { SkillCategory } from "@/types/portfolio";

const SkillsOrbitCanvas = dynamic(
  () =>
    import("@/components/3d/SkillsOrbitCanvas").then(
      (mod) => mod.SkillsOrbitCanvas
    ),
  {
    ssr: false,
    loading: () => <WebGLFallback isLoading />,
  }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

const ORBITAL_SKILLS: Array<{
  name: string;
  left: string;
  top: string;
  dot: string;
}> = [
  { name: "Shopify Liquid", left: "16%", top: "20%", dot: "bg-teal-400" },
  { name: "HTML5 & CSS3", left: "84%", top: "20%", dot: "bg-sky-400" },
  { name: "JavaScript", left: "10%", top: "50%", dot: "bg-teal-300" },
  { name: "SQL", left: "90%", top: "50%", dot: "bg-teal-400" },
  { name: "Python", left: "16%", top: "80%", dot: "bg-indigo-400" },
  { name: "Django", left: "84%", top: "80%", dot: "bg-indigo-400" },
  { name: "ChatGPT", left: "34%", top: "12%", dot: "bg-sky-400" },
  { name: "Claude", left: "66%", top: "88%", dot: "bg-teal-300" },
];

interface SkillsOrbitSceneProps {
  categories?: SkillCategory[];
}

export function SkillsOrbitScene({ categories }: SkillsOrbitSceneProps) {
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    setWebglSupported(detectWebGLSupport());

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (!mounted) {
    return <WebGLFallback isLoading />;
  }

  return (
    <div className="relative h-full w-full">
      {webglSupported ? (
        <SceneErrorBoundary fallback={<WebGLFallback />}>
          <SkillsOrbitCanvas
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            categories={categories}
          />
        </SceneErrorBoundary>
      ) : (
        <WebGLFallback />
      )}

      {/* Accessible orbital HTML skill labels arranged cleanly around the central sculpture on desktop/tablet */}
      {!isMobile ? (
        <div
          aria-label="Core technologies orbital overview"
          className="pointer-events-none absolute inset-0"
        >
          {ORBITAL_SKILLS.map((item) => (
            <span
              key={item.name}
              style={{ left: item.left, top: item.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#090d16]/90 px-3 py-1 font-mono text-xs font-medium text-slate-100 shadow-lg backdrop-blur-md"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
              {item.name}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  SceneErrorBoundary,
  WebGLFallback,
} from "@/components/3d/WebGLFallback";

const ExperienceTimelineCanvas = dynamic(
  () =>
    import("@/components/3d/ExperienceTimelineCanvas").then(
      (mod) => mod.ExperienceTimelineCanvas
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

export function ExperienceTimelineScene() {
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

  if (!webglSupported) {
    return <WebGLFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<WebGLFallback />}>
      <ExperienceTimelineCanvas
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />
    </SceneErrorBoundary>
  );
}

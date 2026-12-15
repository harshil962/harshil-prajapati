"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { SkillsOrbitContent } from "@/components/3d/SkillsOrbitContent";
import type { SkillCategory } from "@/types/portfolio";

interface SkillsOrbitCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
  categories?: SkillCategory[];
}

export function SkillsOrbitCanvas({
  reducedMotion,
  isMobile,
  categories,
}: SkillsOrbitCanvasProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, isMobile ? 5.6 : 6.2], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <SkillsOrbitContent
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          categories={categories}
        />
      </Suspense>
    </Canvas>
  );
}

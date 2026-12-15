"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ExperienceTimelineContent } from "@/components/3d/ExperienceTimelineContent";

interface ExperienceTimelineCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function ExperienceTimelineCanvas({
  reducedMotion,
  isMobile,
}: ExperienceTimelineCanvasProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.15, isMobile ? 4.9 : 4.5], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <ExperienceTimelineContent
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Suspense>
    </Canvas>
  );
}

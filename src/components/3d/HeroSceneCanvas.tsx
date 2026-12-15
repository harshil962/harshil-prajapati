"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { HeroSculpture } from "@/components/3d/HeroSculpture";

interface HeroSceneCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function HeroSceneCanvas({
  reducedMotion,
  isMobile,
}: HeroSceneCanvasProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <HeroSculpture reducedMotion={reducedMotion} isMobile={isMobile} />
      </Suspense>
    </Canvas>
  );
}

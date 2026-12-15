"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactSculptureContent } from "@/components/3d/ContactSculptureContent";

interface ContactSceneCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function ContactSceneCanvas({
  reducedMotion,
  isMobile,
}: ContactSceneCanvasProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 4.6], fov: 42 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <ContactSculptureContent
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Suspense>
    </Canvas>
  );
}

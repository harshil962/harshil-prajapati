"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import type { SkillCategory } from "@/types/portfolio";

interface SkillsOrbitContentProps {
  reducedMotion: boolean;
  isMobile: boolean;
  categories?: SkillCategory[];
}

interface OrbitalNode {
  name: string;
  color: string;
  position: [number, number, number];
}

const CATEGORY_COLORS: Record<string, string> = {
  shopify: "#2dd4bf",
  frontend: "#38bdf8",
  backend: "#818cf8",
  "data-tools": "#5eead4",
};

function buildOrbitalNodes(categories: SkillCategory[]): OrbitalNode[] {
  const selected: Array<{ name: string; color: string }> = [];
  for (const category of categories) {
    const color = CATEGORY_COLORS[category.id] ?? "#2dd4bf";
    for (const skill of category.skills.slice(0, 2)) {
      selected.push({ name: skill, color });
    }
  }

  return selected.map((item, idx) => {
    const angle = (idx / selected.length) * Math.PI * 2;
    const radius = 1.95;
    return {
      name: item.name,
      color: item.color,
      position: [
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 0.42,
        Math.sin(angle) * radius,
      ],
    };
  });
}

export function SkillsOrbitContent({
  reducedMotion,
  isMobile,
  categories = SKILL_CATEGORIES,
}: SkillsOrbitContentProps) {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);

  const orbitalNodes = useMemo(
    () => buildOrbitalNodes(categories),
    [categories]
  );

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);

    if (reducedMotion) {
      if (orbitGroupRef.current) {
        orbitGroupRef.current.rotation.set(0.18, 0.45, 0);
      }
      return;
    }

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y += clampedDelta * 0.22;

      if (!isMobile) {
        const targetX = state.pointer.y * 0.24 + 0.14;
        orbitGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          orbitGroupRef.current.rotation.x,
          targetX,
          clampedDelta * 2.2
        );
      }
    }

    if (coreRef.current) {
      coreRef.current.rotation.y -= clampedDelta * 0.35;
      coreRef.current.rotation.x += clampedDelta * 0.18;
    }

    if (shellRef.current) {
      shellRef.current.rotation.y += clampedDelta * 0.2;
      shellRef.current.rotation.z -= clampedDelta * 0.12;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 5, 4]} intensity={1.3} color="#e0f2fe" />
      <pointLight position={[-3.5, 2, 3]} intensity={2.0} color="#2dd4bf" />
      <pointLight position={[3.5, -2, 2.5]} intensity={1.7} color="#38bdf8" />
      <pointLight position={[0, 3, -3]} intensity={1.3} color="#818cf8" />

      {/* Central abstract sculpture */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color="#0f766e"
          emissive="#2dd4bf"
          emissiveIntensity={0.42}
          roughness={0.22}
          metalness={0.85}
          flatShading
        />
      </mesh>

      <mesh ref={shellRef}>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={0.35}
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Equatorial orbital ring */}
      <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
        <torusGeometry args={[1.95, 0.012, 16, 96]} />
        <meshStandardMaterial
          color="#2dd4bf"
          emissive="#2dd4bf"
          emissiveIntensity={0.45}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Orbital 3D satellite nodes */}
      <group ref={orbitGroupRef}>
        {orbitalNodes.map((node) => (
          <mesh key={node.name} position={node.position}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={0.8}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ExperienceTimelineContentProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function ExperienceTimelineContent({
  reducedMotion,
  isMobile,
}: ExperienceTimelineContentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const expCoreRef = useRef<THREE.Mesh>(null);
  const expRingRef = useRef<THREE.Mesh>(null);
  const eduCoreRef = useRef<THREE.Mesh>(null);
  const eduRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);

    if (reducedMotion) {
      if (groupRef.current) {
        groupRef.current.rotation.set(0.08, 0, 0);
      }
      return;
    }

    if (groupRef.current && !isMobile) {
      const targetX = state.pointer.y * 0.14 + 0.06;
      const targetY = state.pointer.x * 0.18;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        clampedDelta * 2.2
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        clampedDelta * 2.2
      );
    }

    if (expCoreRef.current) {
      expCoreRef.current.rotation.y += clampedDelta * 0.45;
      expCoreRef.current.rotation.x += clampedDelta * 0.2;
    }
    if (expRingRef.current) {
      expRingRef.current.rotation.z -= clampedDelta * 0.35;
    }

    if (eduCoreRef.current) {
      eduCoreRef.current.rotation.y -= clampedDelta * 0.4;
      eduCoreRef.current.rotation.x += clampedDelta * 0.18;
    }
    if (eduRingRef.current) {
      eduRingRef.current.rotation.z += clampedDelta * 0.32;
    }
  });

  const nodeOffset = isMobile ? 1.35 : 1.85;
  const beamLength = nodeOffset * 2;

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 4]} intensity={1.3} color="#e0f2fe" />
      <pointLight position={[-2.5, 1.5, 2.5]} intensity={2.0} color="#2dd4bf" />
      <pointLight position={[2.5, 1.5, 2.5]} intensity={2.0} color="#38bdf8" />

      <group ref={groupRef}>
        {/* Connecting glowing timeline beam */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, beamLength, 16]} />
          <meshStandardMaterial
            color="#5eead4"
            emissive="#2dd4bf"
            emissiveIntensity={0.45}
            transparent
            opacity={0.7}
          />
        </mesh>

        {/* Intermediate milestone connector pulses */}
        {[-0.65, 0, 0.65].map((xRatio) => (
          <mesh key={xRatio} position={[xRatio * nodeOffset * 0.65, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial
              color="#94a3b8"
              emissive="#38bdf8"
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}

        {/* Work Experience Milestone Node (Teal) */}
        <group position={[-nodeOffset, 0, 0]}>
          <mesh ref={expCoreRef}>
            <octahedronGeometry args={[0.36, 0]} />
            <meshStandardMaterial
              color="#0f766e"
              emissive="#2dd4bf"
              emissiveIntensity={0.55}
              roughness={0.2}
              metalness={0.85}
              flatShading
            />
          </mesh>
          <mesh ref={expRingRef} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.56, 0.014, 16, 64]} />
            <meshStandardMaterial
              color="#2dd4bf"
              emissive="#2dd4bf"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>

        {/* Education Milestone Node (Sky Blue) */}
        <group position={[nodeOffset, 0, 0]}>
          <mesh ref={eduCoreRef}>
            <icosahedronGeometry args={[0.36, 0]} />
            <meshStandardMaterial
              color="#0369a1"
              emissive="#38bdf8"
              emissiveIntensity={0.55}
              roughness={0.2}
              metalness={0.85}
              flatShading
            />
          </mesh>
          <mesh ref={eduRingRef} rotation={[-Math.PI / 3, -0.4, 0]}>
            <torusGeometry args={[0.56, 0.014, 16, 64]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}

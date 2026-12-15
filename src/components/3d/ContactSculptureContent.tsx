"use client";

import { useRef } from "react";
import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ContactSculptureContentProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function ContactSculptureContent({
  reducedMotion,
  isMobile,
}: ContactSculptureContentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);

    if (reducedMotion) {
      if (groupRef.current) {
        groupRef.current.rotation.set(0.2, -0.3, 0);
      }
      return;
    }

    if (groupRef.current && !isMobile) {
      const targetX = state.pointer.y * 0.28 + 0.14;
      const targetY = state.pointer.x * 0.36;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        clampedDelta * 2.4
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        clampedDelta * 2.4
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += clampedDelta * 0.35;
      coreRef.current.rotation.x += clampedDelta * 0.18;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= clampedDelta * 0.25;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += clampedDelta * 0.3;
    }
  });

  const floatSpeed = reducedMotion ? 0 : 1.5;
  const floatIntensity = reducedMotion ? 0 : 0.4;

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 4]} intensity={1.4} color="#e0f2fe" />
      <pointLight position={[-3, 2, 3]} intensity={2.1} color="#2dd4bf" />
      <pointLight position={[3, -2, 2.5]} intensity={1.8} color="#38bdf8" />
      <pointLight position={[0, 3, -3]} intensity={1.4} color="#818cf8" />

      <group ref={groupRef}>
        {/* Central floating torus-knot sculpture */}
        <Float
          speed={floatSpeed}
          rotationIntensity={0.25}
          floatIntensity={floatIntensity}
        >
          <mesh ref={coreRef}>
            <torusKnotGeometry args={[0.66, 0.19, 96, 16]} />
            <meshStandardMaterial
              color="#0f766e"
              emissive="#2dd4bf"
              emissiveIntensity={0.42}
              roughness={0.22}
              metalness={0.86}
            />
          </mesh>
        </Float>

        {/* Glowing orbital geometry */}
        <mesh ref={innerRingRef} rotation={[Math.PI / 2.5, 0.35, 0]}>
          <torusGeometry args={[1.38, 0.015, 16, 96]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.6}
            transparent
            opacity={0.75}
          />
        </mesh>

        <mesh ref={outerRingRef} rotation={[-Math.PI / 3.2, -0.42, 0.15]}>
          <torusGeometry args={[1.68, 0.012, 16, 96]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#818cf8"
            emissiveIntensity={0.55}
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Floating geometric accents */}
        <Float speed={floatSpeed * 1.1} floatIntensity={floatIntensity}>
          <mesh position={[-1.48, 0.72, 0.3]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color="#5eead4"
              emissive="#2dd4bf"
              emissiveIntensity={0.65}
            />
          </mesh>
        </Float>

        <Float speed={floatSpeed * 0.9} floatIntensity={floatIntensity}>
          <mesh position={[1.52, -0.62, 0.25]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={0.65}
            />
          </mesh>
        </Float>

        <Float speed={floatSpeed * 1.2} floatIntensity={floatIntensity}>
          <mesh position={[1.15, 0.95, -0.35]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#a5b4fc"
              emissive="#818cf8"
              emissiveIntensity={0.6}
            />
          </mesh>
        </Float>
      </group>
    </>
  );
}

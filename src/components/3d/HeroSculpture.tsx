"use client";

import { useMemo, useRef } from "react";
import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface HeroSculptureProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

function createParticlePositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random distribution around the sculpture
    const seedA = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const seedB = Math.sin(i * 78.233 + 4.56) * 28411.1234;
    const seedC = Math.sin(i * 39.425 + 7.89) * 19384.6789;

    const u = seedA - Math.floor(seedA);
    const v = seedB - Math.floor(seedB);
    const w = seedC - Math.floor(seedC);

    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = 2.2 + w * 2.1;

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  return positions;
}

export function HeroSculpture({ reducedMotion, isMobile }: HeroSculptureProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const outerWireRef = useRef<THREE.Mesh>(null);
  const ringOneRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particleCount = isMobile ? 85 : 170;
  const particlePositions = useMemo(
    () => createParticlePositions(particleCount),
    [particleCount]
  );

  useFrame((state, delta) => {
    if (!rootGroupRef.current) return;

    if (reducedMotion) {
      rootGroupRef.current.rotation.set(0.25, -0.35, 0);
      return;
    }

    const clampedDelta = Math.min(delta, 0.05);

    // Gentle mouse-responsive parallax
    const targetX = isMobile ? 0.15 : state.pointer.y * 0.32 + 0.12;
    const targetY = isMobile ? 0 : state.pointer.x * 0.42;

    rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      rootGroupRef.current.rotation.x,
      targetX,
      clampedDelta * 2.5
    );
    rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      rootGroupRef.current.rotation.y,
      targetY,
      clampedDelta * 2.5
    );

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y += clampedDelta * 0.35;
      innerCoreRef.current.rotation.x += clampedDelta * 0.18;
    }
    if (outerWireRef.current) {
      outerWireRef.current.rotation.y -= clampedDelta * 0.22;
      outerWireRef.current.rotation.z += clampedDelta * 0.12;
    }
    if (ringOneRef.current) {
      ringOneRef.current.rotation.z += clampedDelta * 0.28;
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= clampedDelta * 0.24;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += clampedDelta * 0.05;
    }
  });

  const floatSpeed = reducedMotion ? 0 : 1.6;
  const floatIntensity = reducedMotion ? 0 : 0.45;

  return (
    <>
      {/* Colorful atmospheric lighting */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 4]} intensity={1.4} color="#e0f2fe" />
      <pointLight position={[-3.5, 2, 3]} intensity={2.2} color="#2dd4bf" />
      <pointLight position={[3.5, -2, 2.5]} intensity={1.9} color="#38bdf8" />
      <pointLight position={[0, 3, -3]} intensity={1.4} color="#818cf8" />

      <group ref={rootGroupRef}>
        {/* Inner sculptural icosahedron core */}
        <mesh ref={innerCoreRef}>
          <icosahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial
            color="#0f766e"
            emissive="#2dd4bf"
            emissiveIntensity={0.38}
            roughness={0.22}
            metalness={0.85}
            flatShading
          />
        </mesh>

        {/* Outer geometric wireframe shell */}
        <mesh ref={outerWireRef}>
          <icosahedronGeometry args={[1.24, 1]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.45}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Orbital precision rings */}
        <mesh ref={ringOneRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
          <torusGeometry args={[1.62, 0.016, 16, 96]} />
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#2dd4bf"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>

        <mesh ref={ringTwoRef} rotation={[-Math.PI / 3, -0.45, 0.2]}>
          <torusGeometry args={[1.9, 0.012, 16, 96]} />
          <meshStandardMaterial
            color="#818cf8"
            emissive="#818cf8"
            emissiveIntensity={0.5}
            roughness={0.25}
            metalness={0.85}
          />
        </mesh>

        {/* Floating geometric satellite nodes */}
        <Float speed={floatSpeed} rotationIntensity={0.6} floatIntensity={floatIntensity}>
          <mesh position={[-1.75, 0.85, 0.4]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial
              color="#5eead4"
              emissive="#2dd4bf"
              emissiveIntensity={0.5}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
        </Float>

        <Float speed={floatSpeed * 1.1} rotationIntensity={0.8} floatIntensity={floatIntensity}>
          <mesh position={[1.8, -0.7, 0.35]}>
            <boxGeometry args={[0.24, 0.24, 0.24]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={0.45}
              roughness={0.25}
              metalness={0.8}
            />
          </mesh>
        </Float>

        <Float speed={floatSpeed * 0.9} rotationIntensity={0.5} floatIntensity={floatIntensity}>
          <mesh position={[1.35, 1.15, -0.45]}>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial
              color="#a5b4fc"
              emissive="#818cf8"
              emissiveIntensity={0.55}
              roughness={0.2}
              metalness={0.85}
            />
          </mesh>
        </Float>

        <Float speed={floatSpeed * 1.2} rotationIntensity={0.7} floatIntensity={floatIntensity}>
          <mesh position={[-1.3, -1.05, -0.3]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={0.5}
              roughness={0.25}
              metalness={0.8}
            />
          </mesh>
        </Float>
      </group>

      {/* Ambient particle field */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.032 : 0.026}
          color="#5eead4"
          transparent
          opacity={0.75}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}

"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

/**
 * 3D WebGL signature du hero (lot « puissant », 2026-12-30).
 * Le logo exact HICFND (HTML, médaillon doré) reste le héros central :
 * la 3D l'entoure et le sublime — anneaux orbitaux dorés, sphères-modules
 * en orbite, particules dorées, cœur filaire derrière le médaillon.
 * Primitives procédurales uniquement, aucun modèle externe.
 * Synchronisée au scroll épinglé via window.__hicfndHeroProgress (0→1,
 * écrit par GSAP ScrollTrigger dans hero-motion) et au pointeur.
 * Canvas décoratif aria-hidden, pointer-events:none : le scroll, les CTA
 * et les chips HTML restent toujours utilisables.
 */

declare global {
  interface Window {
    __hicfndHeroProgress?: number;
  }
}

const GOLD = "#d9b64a";
const GOLD_LIGHT = "#f0d98c";
const CREAM = "#f5ecd7";
const BLUE = "#2a4d9e";

const SPHERES = [
  { color: GOLD, emissive: "#8a6d1f", r: 0.17 },
  { color: BLUE, emissive: "#122a63", r: 0.14 },
  { color: CREAM, emissive: "#7a6a3d", r: 0.12 },
  { color: GOLD_LIGHT, emissive: "#8a6d1f", r: 0.15 },
  { color: BLUE, emissive: "#122a63", r: 0.13 },
  { color: GOLD, emissive: "#8a6d1f", r: 0.11 },
] as const;

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const radius = 1.6 + Math.random() * 3.6;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.6;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 1.2;
      speeds[i] = 0.25 + Math.random() * 0.9;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((state, delta) => {
    const pts = ref.current;
    if (!pts) return;
    const progress = window.__hicfndHeroProgress ?? 0;
    const t = state.clock.elapsedTime;
    pts.rotation.y += delta * (0.03 + progress * 0.1);
    const spread = 1 + progress * 0.45;
    pts.scale.setScalar(THREE.MathUtils.lerp(pts.scale.x, spread, 0.05));
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) + delta * speeds[i] * 0.16;
      if (y > 2.6) y = -2.6;
      pos.setY(i, y + Math.sin(t * 0.7 + i) * 0.0006);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={GOLD_LIGHT}
        size={0.03}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function OrbitSystem({ mobile }: { mobile: boolean }) {
  const { size, viewport } = useThree();
  const group = useRef<THREE.Group>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreWire = useRef<THREE.Mesh>(null);
  const spheres = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });

  // Le système orbital se centre sur le médaillon logo HTML :
  // desktop = colonne de droite, mobile = sous le titre.
  const aspect = size.width / Math.max(size.height, 1);
  const centerX = mobile ? 0 : viewport.width * 0.24;
  const centerY = mobile ? -viewport.height * 0.2 : viewport.height * 0.1;
  const fit = mobile ? 0.62 : Math.min(1, aspect / 1.55);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const progress = window.__hicfndHeroProgress ?? 0;
    pointer.current.x = THREE.MathUtils.lerp(pointer.current.x, state.pointer.x, 0.045);
    pointer.current.y = THREE.MathUtils.lerp(pointer.current.y, state.pointer.y, 0.045);

    if (group.current) {
      group.current.position.x = centerX + pointer.current.x * 0.22;
      group.current.position.y =
        centerY + pointer.current.y * 0.16 + Math.sin(t * 0.55) * 0.07;
      group.current.rotation.y =
        pointer.current.x * 0.34 + progress * Math.PI * 0.85;
      group.current.rotation.x =
        -pointer.current.y * 0.22 + progress * 0.38;
      const s = fit * (1 + progress * 0.16);
      group.current.scale.setScalar(
        THREE.MathUtils.lerp(group.current.scale.x || s, s, 0.06)
      );
    }
    if (ring1.current) {
      ring1.current.rotation.z += delta * (0.14 + progress * 0.5);
      ring1.current.rotation.x = Math.PI / 2.35 + progress * 0.55;
    }
    if (ring2.current) {
      ring2.current.rotation.z -= delta * (0.1 + progress * 0.38);
      ring2.current.rotation.y = progress * 1.1;
    }
    if (ring3.current) {
      ring3.current.rotation.z += delta * 0.07;
      ring3.current.rotation.x = Math.PI / 1.65 - progress * 0.7;
    }
    if (core.current) {
      core.current.rotation.y -= delta * (0.3 + progress * 0.9);
      core.current.rotation.x += delta * 0.14;
    }
    if (coreWire.current) {
      coreWire.current.rotation.y += delta * 0.18;
      const pulse = 1.32 + Math.sin(t * 1.3) * 0.05 + progress * 0.22;
      coreWire.current.scale.setScalar(pulse);
    }
    spheres.current.forEach((mesh, i) => {
      if (!mesh) return;
      const angle =
        (i / SPHERES.length) * Math.PI * 2 + t * (0.16 + progress * 0.34);
      const radius = 2.28 + progress * 0.5 + Math.sin(t * 0.9 + i * 1.7) * 0.09;
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 2 + i) * 0.52 + Math.sin(t * 1.15 + i * 2.1) * 0.13,
        Math.sin(angle) * radius
      );
      const target = 1 + progress * 0.35;
      mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, target, 0.06));
    });
  });

  return (
    <group ref={group}>
      {/* Cœur doré filaire derrière le médaillon logo HTML */}
      <Float speed={1.5} rotationIntensity={0.22} floatIntensity={0.45}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.02, 0]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={0.9}
            roughness={0.2}
            flatShading
            transparent
            opacity={0.32}
          />
        </mesh>
        <mesh ref={coreWire}>
          <icosahedronGeometry args={[1.02, 1]} />
          <meshBasicMaterial color={GOLD_LIGHT} wireframe transparent opacity={0.28} />
        </mesh>
      </Float>

      {/* Anneaux orbitaux dorés */}
      <mesh ref={ring1} rotation={[Math.PI / 2.35, 0, 0]}>
        <torusGeometry args={[2.28, 0.016, 10, 180]} />
        <meshStandardMaterial color={GOLD} metalness={0.95} roughness={0.18} emissive="#6d5514" emissiveIntensity={0.7} />
      </mesh>
      <mesh ref={ring2} rotation={[Math.PI / 2.05, 0.5, 0]}>
        <torusGeometry args={[2.62, 0.011, 10, 180]} />
        <meshBasicMaterial color={CREAM} transparent opacity={0.5} />
      </mesh>
      <mesh ref={ring3} rotation={[Math.PI / 1.65, -0.4, 0]}>
        <torusGeometry args={[1.86, 0.013, 10, 160]} />
        <meshStandardMaterial color={GOLD_LIGHT} metalness={0.9} roughness={0.22} emissive="#6d5514" emissiveIntensity={0.55} />
      </mesh>

      {/* Sphères-modules en orbite */}
      {SPHERES.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            spheres.current[i] = el;
          }}
        >
          <sphereGeometry args={[s.r, 36, 36]} />
          <meshStandardMaterial
            color={s.color}
            emissive={s.emissive}
            emissiveIntensity={0.75}
            metalness={0.55}
            roughness={0.24}
          />
        </mesh>
      ))}

      <Particles count={mobile ? 420 : 950} />
    </group>
  );
}

export default function Hero3D({ active }: { active: boolean }) {
  const mobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 880px)").matches;
  return (
    <div className="hero-3d" aria-hidden="true">
      <Canvas
        dpr={mobile ? [1, 1.5] : [1, 1.85]}
        camera={{ position: [0, 0.4, 7.2], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={active ? "always" : "never"}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 5]} intensity={2.1} color="#fff3d6" />
        <pointLight position={[-5, -2, 2]} intensity={26} color={BLUE} />
        <pointLight position={[3, -3, 3]} intensity={18} color={GOLD} />
        <OrbitSystem mobile={mobile} />
      </Canvas>
    </div>
  );
}

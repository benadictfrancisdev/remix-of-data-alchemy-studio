import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const PARTICLE_COUNT = 900;

function seeded(index: number, salt: number) {
  const value = Math.sin(index * 91.345 + salt * 13.17) * 43758.5453;
  return value - Math.floor(value);
}

function ConvergenceField() {
  const pointsRef = useRef<THREE.Points>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const { positions, starts, targets } = useMemo(() => {
    const start = new Float32Array(PARTICLE_COUNT * 3);
    const target = new Float32Array(PARTICLE_COUNT * 3);
    const current = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const offset = i * 3;
      const angle = seeded(i, 1) * Math.PI * 2;
      const radius = 4.2 + seeded(i, 2) * 10;
      start[offset] = Math.cos(angle) * radius;
      start[offset + 1] = (seeded(i, 3) - 0.5) * 9;
      start[offset + 2] = (seeded(i, 4) - 0.5) * 8;

      const phi = Math.acos(1 - 2 * seeded(i, 5));
      const theta = seeded(i, 6) * Math.PI * 2;
      const sphereRadius = i % 4 === 0 ? 3.15 : 2.55 + seeded(i, 7) * 0.25;
      target[offset] = Math.sin(phi) * Math.cos(theta) * sphereRadius;
      target[offset + 1] = Math.cos(phi) * sphereRadius;
      target[offset + 2] = Math.sin(phi) * Math.sin(theta) * sphereRadius;
      current[offset] = start[offset];
      current[offset + 1] = start[offset + 1];
      current[offset + 2] = start[offset + 2];
    }
    return { positions: current, starts: start, targets: target };
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const points = pointsRef.current;
    if (!points) return;
    const delta = Math.min(rawDelta, 0.05);
    const cycle = (clock.elapsedTime % 18) / 18;
    const collapse = THREE.MathUtils.smoothstep(cycle, 0.08, 0.48);
    const resolve = THREE.MathUtils.smoothstep(cycle, 0.48, 0.78);
    const blend = Math.max(collapse * (1 - resolve), resolve);
    const attribute = points.geometry.getAttribute("position") as THREE.BufferAttribute;

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const offset = i * 3;
      const swirl = clock.elapsedTime * 0.08 + i * 0.002;
      const collapseRadius = 0.22 + (i % 7) * 0.025;
      const middleX = Math.cos(swirl) * collapseRadius;
      const middleY = Math.sin(swirl * 1.3) * collapseRadius;
      const middleZ = Math.sin(swirl) * collapseRadius;
      const targetX = resolve > 0 ? targets[offset] : middleX;
      const targetY = resolve > 0 ? targets[offset + 1] : middleY;
      const targetZ = resolve > 0 ? targets[offset + 2] : middleZ;
      const sourceMix = collapse;
      const desiredX = THREE.MathUtils.lerp(starts[offset], targetX, sourceMix);
      const desiredY = THREE.MathUtils.lerp(starts[offset + 1], targetY, sourceMix);
      const desiredZ = THREE.MathUtils.lerp(starts[offset + 2], targetZ, sourceMix);
      positions[offset] = THREE.MathUtils.damp(positions[offset], desiredX, 3.2, delta);
      positions[offset + 1] = THREE.MathUtils.damp(positions[offset + 1], desiredY, 3.2, delta);
      positions[offset + 2] = THREE.MathUtils.damp(positions[offset + 2], desiredZ, 3.2, delta);
    }
    attribute.needsUpdate = true;
    points.rotation.y += delta * (0.035 + blend * 0.04);

    if (planetRef.current) {
      const material = planetRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = THREE.MathUtils.damp(material.opacity, resolve * 0.24, 2.5, delta);
      planetRef.current.rotation.y += delta * 0.05;
    }
    if (ringRef.current) {
      const material = ringRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = THREE.MathUtils.damp(material.opacity, resolve * 0.78, 2.5, delta);
      ringRef.current.rotation.z += delta * 0.025;
    }
  });

  return (
    <group position={[2.5, 0.1, 0]} rotation={[0.08, -0.15, -0.08]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#F5F6FA" size={0.035} sizeAttenuation transparent opacity={0.72} depthWrite={false} />
      </points>
      <mesh ref={planetRef}>
        <sphereGeometry args={[2.38, 40, 24]} />
        <meshBasicMaterial color="#5B8DEF" transparent opacity={0} wireframe />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.55, 0, 0]}>
        <torusGeometry args={[3.15, 0.018, 8, 160]} />
        <meshBasicMaterial color="#F0B45C" transparent opacity={0} />
      </mesh>
      <pointLight color="#F0B45C" intensity={2.5} distance={12} />
    </group>
  );
}

export default function SingularityHeroScene({ active = true }: { active?: boolean }) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 12], fov: 52 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
    >
      <ConvergenceField />
    </Canvas>
  );
}
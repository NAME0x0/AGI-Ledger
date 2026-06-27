"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars, Float, Instances, Instance } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { scroll } from "@/lib/scroll";
import { factionColor } from "@/lib/schema";

type NodeInput = { factionKey: string; risk: number | null };
type NodeViz = { pos: [number, number, number]; color: string; scale: number };

const GOLDEN = Math.PI * (1 + Math.sqrt(5));

function buildNodes(nodes: NodeInput[], decorative: number): NodeViz[] {
  const out: NodeViz[] = [];
  const n = Math.max(nodes.length, 1);
  nodes.forEach((node, i) => {
    const phi = Math.acos(1 - 2 * ((i + 0.5) / n));
    const theta = GOLDEN * i;
    const r = 4 + (i % 3);
    out.push({
      pos: [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.8,
        r * Math.sin(phi) * Math.sin(theta),
      ],
      color: factionColor(node.factionKey),
      scale: node.risk !== null ? 1.3 + node.risk / 120 : 1.4,
    });
  });
  for (let i = 0; i < decorative; i++) {
    const phi = Math.acos(1 - 2 * ((i + 0.5) / decorative));
    const theta = GOLDEN * i * 1.7;
    const r = 3.5 + (i % 5) * 1.25;
    out.push({
      pos: [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.7,
        r * Math.sin(phi) * Math.sin(theta),
      ],
      color: "#1f6f52",
      scale: 0.7,
    });
  }
  return out;
}

function Monolith() {
  const edges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 3, 0.22)),
    [],
  );
  return (
    <Float speed={1.1} rotationIntensity={0.25} floatIntensity={0.6}>
      <mesh>
        <boxGeometry args={[0.9, 3, 0.22]} />
        <meshStandardMaterial color="#080f0c" metalness={0.7} roughness={0.25} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#34d39a" toneMapped={false} />
      </lineSegments>
    </Float>
  );
}

function Cosmos({ nodes }: { nodes: NodeViz[] }) {
  return (
    <Instances limit={nodes.length}>
      <sphereGeometry args={[0.06, 12, 12]} />
      <meshBasicMaterial toneMapped={false} />
      {nodes.map((node, i) => (
        <Instance key={i} position={node.pos} color={node.color} scale={node.scale} />
      ))}
    </Instances>
  );
}

function Rig({ group }: { group: React.RefObject<THREE.Group | null> }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, delta) => {
    const p = scroll.progress;
    target.set(state.pointer.x * 0.8, 1.2 * p + state.pointer.y * 0.5, 6 + p * 18);
    camera.position.lerp(target, 0.05);
    camera.lookAt(0, 0.4 * p, 0);
    if (group.current) group.current.rotation.y += delta * 0.03;
  });
  return null;
}

export function Scene({ nodes }: { nodes: NodeInput[] }) {
  const [quality, setQuality] = useState<"off" | "low" | "high">("off");
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setQuality("off");
      return;
    }
    setQuality(window.matchMedia("(max-width: 768px)").matches ? "low" : "high");
  }, []);

  const viz = useMemo(
    () => buildNodes(nodes, quality === "high" ? 40 : 18),
    [nodes, quality],
  );

  if (quality === "off") return null;

  return (
    <Canvas
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: -10 }}
      dpr={quality === "high" ? [1, 1.5] : [1, 1]}
      gl={{ alpha: true, antialias: quality === "high" }}
      camera={{ position: [0, 0, 6], fov: 45 }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 2]} intensity={1.1} />
      <pointLight position={[0, 0, 2]} intensity={8} distance={10} color="#34d39a" />
      <group ref={group}>
        <Monolith />
        <Cosmos nodes={viz} />
        <Stars
          radius={70}
          depth={40}
          count={quality === "high" ? 1400 : 500}
          factor={3}
          fade
          speed={0.4}
        />
      </group>
      <Rig group={group} />
      {quality === "high" && (
        <EffectComposer>
          <Bloom
            mipmapBlur
            intensity={0.85}
            luminanceThreshold={0.15}
            luminanceSmoothing={0.2}
            radius={0.7}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { Star } from "@/lib/belief-space";
import { FACTION_CENTROID } from "@/lib/belief-space";

const ORIGIN = new THREE.Vector3(0, 0, 0);

function Rig({
  controlsRef,
  focus,
  camPos,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  focus: THREE.Vector3 | null;
  camPos: THREE.Vector3 | null;
}) {
  const { camera } = useThree();
  useFrame(() => {
    const c = controlsRef.current;
    if (!c) return;
    if (focus && camPos) {
      c.target.lerp(focus, 0.06);
      camera.position.lerp(camPos, 0.06);
    } else {
      c.target.lerp(ORIGIN, 0.04);
    }
    c.update();
  });
  return null;
}

function StarField({
  stars,
  selectedSlug,
  onSelect,
}: {
  stars: Star[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);

  return (
    <group>
      {stars.map((s) => {
        const active = hover === s.slug || selectedSlug === s.slug;
        return (
          <group key={s.slug} position={s.pos}>
            <mesh
              scale={active ? s.scale * 1.7 : s.scale}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHover(s.slug);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                setHover((h) => (h === s.slug ? null : h));
                document.body.style.cursor = "auto";
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(s.slug);
              }}
            >
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshBasicMaterial color={s.color} toneMapped={false} />
            </mesh>
            {active && (
              <Html center distanceFactor={14} style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
                <div className="-translate-y-8 whitespace-nowrap rounded border border-line bg-background/90 px-2 py-1 text-center font-mono text-[10px] tracking-tight">
                  <span style={{ color: s.color }}>@{s.author}</span>
                  <span className="mx-1 text-line">|</span>
                  <span className="text-foreground/90">{s.title}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* faint cluster labels — the observatory chart legend, in-space */}
      {Object.entries(FACTION_CENTROID).map(([key, pos]) => {
        const star = stars.find((s) => s.factionKey === key);
        if (!star) return null;
        return (
          <Html
            key={key}
            position={[pos[0], pos[1] + 2.6, pos[2]]}
            center
            distanceFactor={20}
            style={{ pointerEvents: "none" }}
          >
            <div className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.3em] text-muted/60">
              {star.factionName}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

export function BeliefMap3D({
  stars,
  selectedSlug,
  onSelect,
}: {
  stars: Star[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [low, setLow] = useState(false);

  useEffect(() => {
    setLow(window.matchMedia("(max-width: 768px)").matches);
  }, []);

  const selected = stars.find((s) => s.slug === selectedSlug) ?? null;
  const focus = useMemo(
    () => (selected ? new THREE.Vector3(...selected.pos) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedSlug],
  );
  const camPos = useMemo(() => {
    if (!selected) return null;
    const p = new THREE.Vector3(...selected.pos);
    const dir = p.clone().normalize();
    return p.clone().add(dir.multiplyScalar(3)).add(new THREE.Vector3(0, 1, 2.2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlug]);

  return (
    <Canvas
      camera={{ position: [0, 4, 18], fov: 42 }}
      gl={{ alpha: true, antialias: !low }}
      dpr={low ? [1, 1] : [1, 1.5]}
      onPointerMissed={() => onSelect(null)}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 6, 6]} intensity={20} distance={40} color="#9fb8c8" />

      <Stars radius={90} depth={50} count={low ? 600 : 1600} factor={3} fade speed={0.3} />
      <StarField stars={stars} selectedSlug={selectedSlug} onSelect={onSelect} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={30}
        autoRotate={!selectedSlug}
        autoRotateSpeed={0.25}
        enabled={!selectedSlug}
      />
      <Rig controlsRef={controlsRef} focus={focus} camPos={camPos} />

      {!low && (
        <EffectComposer>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.2} luminanceSmoothing={0.2} radius={0.6} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

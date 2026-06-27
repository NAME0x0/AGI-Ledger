"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF, Html, PerformanceMonitor } from "@react-three/drei";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import * as THREE from "three";
import { scroll } from "@/lib/scroll";
import { FACTION_CENTROID, type Star } from "@/lib/belief-space";

useGLTF.preload("/models/bust.glb");

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// soft round glow sprite — makes points read as real stars, no postprocessing needed
function makeGlow(): THREE.Texture {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.22, "rgba(255,255,255,0.9)");
  g.addColorStop(0.5, "rgba(255,255,255,0.22)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const VERT = /* glsl */ `
  uniform float uDissolve; uniform float uTime; uniform float uSize; uniform float uPixel;
  attribute vec3 aCosmos; attribute float aRand; attribute vec3 aColor;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float d = clamp((uDissolve - aRand * 0.22) / 0.78, 0.0, 1.0);
    float e = d * d * (3.0 - 2.0 * d);
    vec3 pos = mix(position, aCosmos, e);
    float mid = sin(e * 3.14159);
    pos += vec3(sin(uTime*0.5+aRand*6.28), cos(uTime*0.4+aRand*6.28), sin(uTime*0.3+aRand*3.14)) * mid * 0.28;
    float tw = 0.75 + 0.25 * sin(uTime * 1.6 + aRand * 12.0);
    vColor = aColor;
    vAlpha = smoothstep(0.0, 0.22, uDissolve) * tw;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * uPixel * (0.6 + aRand * 0.9) * (1.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uTex;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float a = texture2D(uTex, gl_PointCoord).a * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function Driver() {
  useFrame(() => {
    if (scroll.paused) return;
    scroll.smoothed += (scroll.progress - scroll.smoothed) * 0.08;
  });
  return null;
}

function useBustGeometry(): THREE.BufferGeometry | null {
  const { scene } = useGLTF("/models/bust.glb");
  return useMemo(() => {
    let found: THREE.BufferGeometry | null = null;
    scene.traverse((o) => {
      if (!found && o instanceof THREE.Mesh) found = o.geometry as THREE.BufferGeometry;
    });
    if (!found) return null;
    const g = (found as THREE.BufferGeometry).clone();
    g.computeBoundingBox();
    const bb = g.boundingBox!;
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bb.getSize(size);
    bb.getCenter(center);
    g.translate(-center.x, -center.y, -center.z);
    g.scale(2.6 / size.y, 2.6 / size.y, 2.6 / size.y);
    return g;
  }, [scene]);
}

const FACTIONS = Object.entries(FACTION_CENTROID);
const FCOLOR: Record<string, string> = {
  halt: "#f4708a", accelerationist: "#34d39a", "tool-only": "#56a8e6",
  "cautious-oracle": "#3bb6a6", independent: "#9aa0aa",
};

function Dissolve({ geom, count, glow }: { geom: THREE.BufferGeometry; count: number; glow: THREE.Texture }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const marble = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#e9e7e0", roughness: 0.45, metalness: 0, transparent: true, opacity: 1 }),
    [],
  );

  const points = useMemo(() => {
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geom)).build();
    const aBust = new Float32Array(count * 3);
    const aCosmos = new Float32Array(count * 3);
    const aRand = new Float32Array(count);
    const aColor = new Float32Array(count * 3);
    const p = new THREE.Vector3();
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      sampler.sample(p);
      aBust.set([p.x, p.y, p.z], i * 3);
      if (Math.random() < 0.34) {
        const [key, c] = FACTIONS[i % FACTIONS.length];
        aCosmos.set([c[0] + (Math.random() - 0.5) * 2.2, c[1] + (Math.random() - 0.5) * 2.2, c[2] + (Math.random() - 0.5) * 2.2], i * 3);
        col.set(FCOLOR[key] ?? "#9aa0aa").multiplyScalar(0.95);
      } else {
        const rad = 6 + Math.random() * 10;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        aCosmos.set([rad * Math.sin(ph) * Math.cos(th), rad * Math.cos(ph) * 0.7, rad * Math.sin(ph) * Math.sin(th)], i * 3);
        col.set("#9fe8c8").multiplyScalar(0.3 + Math.random() * 0.45);
      }
      aColor.set([col.r, col.g, col.b], i * 3);
      aRand[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(aBust, 3));
    g.setAttribute("aCosmos", new THREE.BufferAttribute(aCosmos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    return g;
  }, [geom, count]);

  const uniforms = useMemo(
    () => ({ uDissolve: { value: 0 }, uTime: { value: 0 }, uSize: { value: 26 }, uPixel: { value: 1 }, uTex: { value: glow } }),
    [glow],
  );

  useFrame((state) => {
    if (scroll.paused) return;
    const prog = scroll.smoothed;
    if (matRef.current) {
      matRef.current.uniforms.uDissolve.value = smooth(0.28, 0.55, prog);
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      matRef.current.uniforms.uPixel.value = state.gl.getPixelRatio();
    }
    marble.opacity = 1 - smooth(0.28, 0.44, prog);
    marble.visible = marble.opacity > 0.02;
  });

  return (
    <group>
      <mesh geometry={geom} material={marble} />
      <points geometry={points}>
        <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={VERT} fragmentShader={FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

function Cosmos({
  stars,
  glow,
  selectedSlug,
  onSelect,
  onSelectCluster,
}: {
  stars: Star[];
  glow: THREE.Texture;
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  onSelectCluster: (key: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const sprites = useRef<(THREE.Sprite | null)[]>([]);
  const hovered = useRef<string | null>(null);
  const [showLabels, setShowLabels] = useState(false);
  const shownRef = useRef(false);

  useFrame((state) => {
    if (scroll.paused) return;
    const vis = smooth(0.5, 0.66, scroll.smoothed);
    const labelsOn = vis > 0.15;
    if (labelsOn !== shownRef.current) {
      shownRef.current = labelsOn;
      setShowLabels(labelsOn); // hide DOM labels outside the explore phase
    }
    if (group.current) {
      group.current.visible = vis > 0.02;
      const t = state.clock.elapsedTime;
      stars.forEach((s, i) => {
        const sp = sprites.current[i];
        if (!sp) return;
        const pulse = 0.85 + 0.15 * Math.sin(t * 2 + i);
        const big = hovered.current === s.slug || selectedSlug === s.slug ? 1.7 : 1;
        const sc = (0.55 + s.scale * 0.35) * pulse * big * vis;
        sp.scale.setScalar(sc);
        const m = sp.material as THREE.SpriteMaterial;
        m.opacity = vis;
      });
    }
  });

  return (
    <group ref={group} visible={false}>
      {/* cluster click targets + labels */}
      {FACTIONS.map(([key, c]) => {
        const present = stars.find((s) => s.factionKey === key);
        if (!present) return null;
        return (
          <group key={key} position={c}>
            <mesh
              onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelectCluster(key); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = "auto"; }}
            >
              <sphereGeometry args={[2.6, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            {showLabels && (
              <Html position={[0, 3, 0]} center distanceFactor={22} style={{ pointerEvents: "auto" }}>
                <button
                  onClick={() => onSelectCluster(key)}
                  className="whitespace-nowrap rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)] transition-colors hover:text-accent"
                >
                  {present.factionName}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* take stars as glowing clickable sprites */}
      {stars.map((s, i) => (
        <sprite
          key={s.slug}
          ref={(el) => { sprites.current[i] = el; }}
          position={s.pos}
          onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(s.slug); }}
          onPointerOver={(e) => { e.stopPropagation(); hovered.current = s.slug; document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { if (hovered.current === s.slug) hovered.current = null; document.body.style.cursor = "auto"; }}
        >
          <spriteMaterial map={glow} color={s.color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  );
}

const TMP = new THREE.Vector3();
const DIR = new THREE.Vector3();
const OFF = new THREE.Vector3(0, 0.6, 1.6);

function Rig({ selectedPos }: { selectedPos: THREE.Vector3 | null }) {
  const { camera } = useThree();
  const pos = useMemo(() => new THREE.Vector3(0, 0.2, 3.2), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (scroll.paused && !selectedPos) return;
    const prog = scroll.smoothed;
    const px = state.pointer.x;
    const py = state.pointer.y;

    if (selectedPos) {
      DIR.copy(selectedPos).normalize();
      pos.copy(selectedPos).addScaledVector(DIR, 2.4).add(OFF);
      look.copy(selectedPos);
    } else if (prog < 0.22) {
      pos.set(px * 0.4, 0.15 + py * 0.25, 3.2);
      look.set(0, 0, 0);
    } else if (prog < 0.55) {
      const k = smooth(0.22, 0.55, prog);
      pos.set(px * 0.5, 0.2 + k * 1.8 + py * 0.3, 3.2 + k * 11);
      look.set(0, 0.3 * k, 0);
    } else if (prog < 0.9) {
      const a = state.clock.elapsedTime * 0.04;
      pos.set(Math.sin(a) * 14 + px, 3 + py * 0.6, Math.cos(a) * 14);
      look.set(0, 0, 0);
    } else {
      pos.set(px * 0.8, 3 + py * 0.5, 18);
      look.set(0, 0, 0);
    }

    camera.position.lerp(pos, 0.06);
    TMP.copy(look);
    camera.lookAt(TMP);
  });

  return null;
}

function Content({ count, glow }: { count: number; glow: THREE.Texture }) {
  const geom = useBustGeometry();
  if (!geom) return null;
  return <Dissolve geom={geom} count={count} glow={glow} />;
}

export function ExperienceCanvas({
  stars,
  selectedSlug,
  onSelect,
  onSelectCluster,
  low,
  active,
}: {
  stars: Star[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  onSelectCluster: (key: string) => void;
  low: boolean;
  active: boolean;
}) {
  const glow = useMemo(() => makeGlow(), []);
  const [dpr, setDpr] = useState(low ? 1 : 1.25);
  const selectedPos = useMemo(() => {
    const s = stars.find((x) => x.slug === selectedSlug);
    return s ? new THREE.Vector3(...s.pos) : null;
  }, [selectedSlug, stars]);

  return (
    <Canvas
      camera={{ position: [0, 0.2, 3.2], fov: 42 }}
      gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
      dpr={dpr}
      frameloop={active ? "always" : "never"}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 3]} intensity={2.4} color="#fff6e8" />
      <directionalLight position={[-4, 1, -2]} intensity={1.3} color="#34d39a" />
      <Driver />
      <Suspense fallback={null}>
        <Content count={low ? 3500 : 7000} glow={glow} />
      </Suspense>
      <Cosmos stars={stars} glow={glow} selectedSlug={selectedSlug} onSelect={onSelect} onSelectCluster={onSelectCluster} />
      <Rig selectedPos={selectedPos} />
    </Canvas>
  );
}

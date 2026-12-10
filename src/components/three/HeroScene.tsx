"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import type { HeroSceneName } from "@/site/sections/hero-visuals";
import type { HeroMotionValue } from "@/site/sections/hero-motions";

/**
 * Các cảnh 3D bên phải hero (danh sách: src/site/sections/hero-visuals.ts).
 * - Màu nhấn lấy từ biến CSS --color-accent của thương hiệu đang hiển thị.
 * - Ảnh chính (MediaAsset) làm màn hình / tấm ảnh; chưa có ảnh → tấm chuyển màu.
 * - Ngoài màn hình thì dừng vẽ; bật "giảm chuyển động" thì cảnh đứng yên.
 */
/** Bọc vật thể chính của cảnh, chuyển động theo cài đặt "Chuyển động hình". amount = độ mạnh riêng của cảnh */
type MoveComp = (p: { children: ReactNode; amount?: number }) => ReactNode;
type SceneProps = { image: THREE.Texture; aspect: number; accent: string; still: boolean; Move: MoveComp };

/* ───────────── Dùng chung ───────────── */

/** Ảnh tải từ /media/<id>; chưa có hoặc lỗi → null */
function useMediaTexture(id: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!id) return setTex(null);
    let alive = true;
    new THREE.TextureLoader().load(
      `/media/${id}`,
      (t) => {
        if (!alive) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
      },
      undefined,
      () => alive && setTex(null),
    );
    return () => {
      alive = false;
    };
  }, [id]);
  useEffect(() => () => tex?.dispose(), [tex]);
  return tex;
}

/** Tấm chuyển màu thay ảnh khi chưa tải ảnh */
function usePlaceholder(accent: string) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => {
    const c = tex.image as HTMLCanvasElement;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, accent);
    g.addColorStop(1, "#141210");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    tex.needsUpdate = true;
  }, [tex, accent]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Bản sao texture cắt vừa khung (object-fit: cover) */
function useCover(tex: THREE.Texture, frameAspect: number) {
  const fitted = useMemo(() => {
    const t = tex.clone();
    const img = tex.image as { width?: number; height?: number } | undefined;
    const a = img?.width && img?.height ? img.width / img.height : 1;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    if (a > frameAspect) {
      t.repeat.set(frameAspect / a, 1);
      t.offset.set((1 - frameAspect / a) / 2, 0);
    } else {
      t.repeat.set(1, a / frameAspect);
      t.offset.set(0, (1 - a / frameAspect) / 2);
    }
    t.needsUpdate = true;
    return t;
  }, [tex, frameAspect]);
  useEffect(() => () => fitted.dispose(), [fitted]);
  return fitted;
}

/** Vị trí con trỏ trên cả trang (-1…1 theo khung nhìn), dùng chung cho mọi cảnh */
const pointer = { x: 0, y: 0 };
let pointerListening = false;
function listenPointer() {
  if (pointerListening || typeof window === "undefined") return;
  pointerListening = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return; // điện thoại: chỉ xoay chậm
      pointer.x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      pointer.y = Math.max(-1, Math.min(1, -((e.clientY / window.innerHeight) * 2 - 1)));
    },
    { passive: true },
  );
}

/** Chuyển động của vật thể chính (thư viện: src/site/sections/hero-motions.ts) */
function Motion({ motion, still, scroll, amount = 1, children }: { motion: HeroMotionValue; still: boolean; scroll: { current: number }; amount?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const m = still ? "still" : motion;
  // "Phóng dần vào": bắt đầu nhỏ và lùi xa
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.rotation.set(0, 0, 0);
    g.position.set(0, 0, 0);
    g.scale.setScalar(m === "zoom" ? 0.55 : 1);
  }, [m]);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g || m === "still") return;
    const t = state.clock.elapsedTime;
    const d = (cur: number, to: number, k = 2.5) => THREE.MathUtils.damp(cur, to, k, delta);
    let ry = 0, rx = 0, rz = 0, py = 0;
    switch (m) {
      case "auto":
        ry = Math.sin(t * 0.4) * 0.35 + pointer.x * 0.45;
        rx = -pointer.y * 0.2;
        py = Math.sin(t * 1.3) * 0.1;
        break;
      case "float":
        ry = Math.sin(t * 0.35) * 0.2;
        rz = Math.sin(t * 0.9) * 0.04;
        py = Math.sin(t * 1.2) * 0.22;
        break;
      case "pointer":
        ry = pointer.x * 0.75;
        rx = -pointer.y * 0.35;
        break;
      case "spin":
        g.rotation.y += delta * 0.6;
        g.rotation.x = d(g.rotation.x, 0);
        return;
      case "swing":
        ry = Math.sin(t * 0.9) * 0.6;
        rz = Math.sin(t * 0.9) * 0.06;
        break;
      case "scroll":
        ry = -0.5 + scroll.current * 2.6;
        rx = scroll.current * 0.3;
        py = scroll.current * 0.9;
        break;
      case "zoom":
        g.scale.setScalar(d(g.scale.x, 1, 1.1));
        ry = pointer.x * 0.25;
        break;
    }
    g.rotation.y = d(g.rotation.y, ry * amount);
    g.rotation.x = d(g.rotation.x, rx * amount);
    g.rotation.z = d(g.rotation.z, rz * amount);
    g.position.y = m === "auto" || m === "float" ? py * amount : d(g.position.y, py * amount, 4);
  });
  return <group ref={ref}>{children}</group>;
}

function Lights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.3} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.6} position={[0, 3, 2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[-4, 0.5, 1]} rotation-y={Math.PI / 2} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} color={accent} position={[4, -0.5, 1]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
        <Lightformer form="ring" intensity={1.2} color={accent} position={[0, 0, -4]} scale={4} />
      </Environment>
    </>
  );
}

const Screen = ({ map, w, h, z }: { map: THREE.Texture; w: number; h: number; z: number }) => (
  <mesh position={[0, 0, z]}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={map} toneMapped={false} />
  </mesh>
);

/* ───────────── Các cảnh ───────────── */

function Phone({ image, Move }: SceneProps) {
  const W = 1.5, H = 3.1, D = 0.16;
  const screen = useCover(image, (W - 0.12) / (H - 0.12));
  return (
    <>
      <Move>
          <group rotation={[0.05, -0.35, 0.04]} scale={1.2}>
            <RoundedBox args={[W, H, D]} radius={0.17} smoothness={6}>
              <meshStandardMaterial color="#1c1c20" metalness={0.85} roughness={0.28} />
            </RoundedBox>
            <Screen map={screen} w={W - 0.12} h={H - 0.12} z={D / 2 + 0.002} />
            {/* Cụm camera mặt sau */}
            <RoundedBox args={[0.55, 0.55, 0.05]} radius={0.12} position={[-0.38, 1.1, -D / 2 - 0.02]}>
              <meshStandardMaterial color="#26262b" metalness={0.9} roughness={0.2} />
            </RoundedBox>
          </group>
      </Move>
      <ContactShadows position={[0, -2.15, 0]} opacity={0.55} scale={6} blur={2.6} far={3} />
    </>
  );
}

function Laptop({ image, still, Move }: SceneProps) {
  const W = 3.2, BD = 2.15, LH = 2.05;
  const screen = useCover(image, (W - 0.2) / (LH - 0.2));
  const lid = useRef<THREE.Group>(null);
  // Nắp từ đóng (úp lên bàn phím) mở ra hơi ngả sau
  useFrame((_, delta) => {
    if (lid.current) lid.current.rotation.x = still ? -0.22 : THREE.MathUtils.damp(lid.current.rotation.x, -0.22, 2.2, delta);
  });
  return (
    <>
      <Move amount={0.6}>
        <group position={[0, -0.75, 0.2]} rotation={[0.32, -0.42, 0]}>
          {/* Thân máy */}
          <RoundedBox args={[W, 0.1, BD]} radius={0.04}>
            <meshStandardMaterial color="#b9bcc2" metalness={0.9} roughness={0.32} />
          </RoundedBox>
          <mesh position={[0, 0.052, -0.15]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[W - 0.5, BD - 0.9]} />
            <meshStandardMaterial color="#232327" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.052, 0.72]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.1, 0.55]} />
            <meshStandardMaterial color="#a6a9af" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Nắp: xoay quanh mép sau */}
          <group ref={lid} position={[0, 0.05, -BD / 2]} rotation-x={still ? -0.22 : Math.PI / 2}>
            <RoundedBox args={[W, LH, 0.06]} radius={0.03} position={[0, LH / 2, 0]}>
              <meshStandardMaterial color="#b9bcc2" metalness={0.9} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0, LH / 2, 0.031]}>
              <planeGeometry args={[W - 0.06, LH - 0.06]} />
              <meshBasicMaterial color="#050505" />
            </mesh>
            <group position={[0, LH / 2 + 0.02, 0]}>
              <Screen map={screen} w={W - 0.2} h={LH - 0.2} z={0.033} />
            </group>
          </group>
        </group>
      </Move>
      <ContactShadows position={[0, -1.4, 0]} opacity={0.5} scale={8} blur={2.8} far={3} />
    </>
  );
}

function Card({ image, aspect, accent, still, Move }: SceneProps) {
  const a = Math.min(Math.max(aspect, 0.6), 1.8);
  const W = a >= 1 ? 3 : 3 * a, H = W / a;
  const blobs: [number, number, number, number][] = [[-1.6, 1.1, -1.2, 0.45], [1.7, -0.9, -1.6, 0.6], [1.4, 1.4, -2.4, 0.3]];
  return (
    <>
      {blobs.map(([x, y, z, r], i) => (
        <Float key={i} speed={still ? 0 : 1 + i * 0.4} floatIntensity={1.2}>
          <mesh position={[x, y, z]}>
            <sphereGeometry args={[r, 48, 48]} />
            <meshStandardMaterial color={accent} metalness={0.3} roughness={0.25} />
          </mesh>
        </Float>
      ))}
      <Move amount={1.2}>
        <RoundedBox args={[W + 0.08, H + 0.08, 0.1]} radius={0.06}>
          <meshStandardMaterial color="#151311" metalness={0.5} roughness={0.4} />
        </RoundedBox>
        <Screen map={image} w={W} h={H} z={0.052} />
      </Move>
    </>
  );
}

function Rings({ image, aspect, accent, still, Move }: SceneProps) {
  const a = Math.min(Math.max(aspect, 0.6), 1.8);
  const W = a >= 1 ? 2.2 : 2.2 * a, H = W / a;
  const rings = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!rings.current || still) return;
    rings.current.children.forEach((r, i) => {
      r.rotation.x += delta * (0.25 + i * 0.12);
      r.rotation.y += delta * (0.18 - i * 0.07);
    });
  });
  return (
    <>
      <group ref={rings}>
        {[1.6, 1.9, 2.2].map((r, i) => (
          <mesh key={r} rotation={[i * 0.9, i * 0.6, 0]}>
            <torusGeometry args={[r, 0.018, 16, 160]} />
            <meshStandardMaterial color={accent} metalness={1} roughness={0.15} emissive={accent} emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      <Move amount={0.8}>
        <mesh>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={image} transparent toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Move>
    </>
  );
}

function Orb({ accent, still, Move }: SceneProps) {
  const sats = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (sats.current && !still) sats.current.rotation.y += delta * 0.4;
  });
  return (
    <>
      <Move amount={0.6}>
        <mesh>
          <sphereGeometry args={[1.35, 160, 160]} />
          <MeshDistortMaterial color={accent} distort={still ? 0.25 : 0.38} speed={still ? 0 : 1.8} roughness={0.12} metalness={0.35} />
        </mesh>
      </Move>
      <group ref={sats} rotation={[0.35, 0, 0.2]}>
        {[0, 2.1, 4.2].map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 2.1, (i - 1) * 0.35, Math.sin(ang) * 2.1]}>
            <sphereGeometry args={[0.14 + i * 0.05, 32, 32]} />
            <meshStandardMaterial color="#efe6d8" metalness={0.6} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Wave({ accent, still, Move }: SceneProps) {
  // Lưới rộng hơn khung nhìn để không thấy mép vuông
  const N = 120, SIZE = 16;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(N * N * 3);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const k = (i * N + j) * 3;
        p[k] = (i / (N - 1) - 0.5) * SIZE;
        p[k + 2] = (j / (N - 1) - 0.5) * SIZE;
      }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((state) => {
    const t = still ? 0 : state.clock.elapsedTime;
    const p = geo.attributes.position as THREE.BufferAttribute;
    const arr = p.array as Float32Array;
    for (let k = 0; k < arr.length; k += 3) {
      const x = arr[k], z = arr[k + 2];
      arr[k + 1] = Math.sin(x * 0.9 + t * 1.1) * 0.28 + Math.cos(z * 0.8 + t * 0.8) * 0.28 + Math.sin((x + z) * 0.5 + t * 0.6) * 0.18;
    }
    p.needsUpdate = true;
  });
  return (
    <Move amount={0.3}>
      <points geometry={geo} rotation={[0.55, 0.6, 0]} position={[0, -0.3, 0]}>
        <pointsMaterial color={accent} size={0.085} sizeAttenuation transparent opacity={1} depthWrite={false} />
      </points>
    </Move>
  );
}

const SCENES: Record<HeroSceneName, (p: SceneProps) => ReactNode> = { phone: Phone, laptop: Laptop, card: Card, rings: Rings, orb: Orb, wave: Wave };

/* ───────────── Khung ───────────── */

export default function HeroScene({ scene, motion = "auto", imageId, className }: { scene: HeroSceneName; motion?: HeroMotionValue; imageId: string; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [accent, setAccent] = useState("#C8873A");
  const [still, setStill] = useState(false);
  const scroll = useRef(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const v = getComputedStyle(el).getPropertyValue("--color-accent").trim();
    if (v) setAccent(v);
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    listenPointer();
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    // Tiến độ cuộn qua khung (0 khi khung vừa ở đầu màn hình… 1 khi đã cuộn qua hết) cho "Xoay theo cuộn trang"
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      scroll.current = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  // Component bọc vật thể chính, đổi khi đổi chuyển động
  const Move = useMemo<MoveComp>(
    () =>
      function Move({ children, amount }) {
        return <Motion motion={motion} still={still} scroll={scroll} amount={amount}>{children}</Motion>;
      },
    [motion, still],
  );

  const loaded = useMediaTexture(imageId);
  const placeholder = usePlaceholder(accent);
  const image = loaded ?? placeholder;
  const img = image.image as { width?: number; height?: number } | undefined;
  const aspect = img?.width && img?.height ? img.width / img.height : 1;
  const Scene = SCENES[scene];

  return (
    <div
      ref={wrap}
      className={className}
      // Sóng hạt trải rộng hơn khung: làm mờ mép cho khỏi thấy đường cắt
      style={scene === "wave" ? { maskImage: "radial-gradient(ellipse 50% 50% at center, #000 65%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 50% 50% at center, #000 65%, transparent 100%)" } : undefined}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={visible ? "always" : "never"}
        // Không bắt sự kiện: canvas không chặn cuộn / chạm (con trỏ theo dõi ở listenPointer)
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Lights accent={accent} />
          <Scene key={scene} image={image} aspect={aspect} accent={accent} still={still} Move={Move} />
        </Suspense>
      </Canvas>
    </div>
  );
}

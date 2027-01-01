"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { CanvasTexture, MathUtils, Object3D, PMREMGenerator, RepeatWrapping, SRGBColorSpace, Vector2, type Group, type InstancedMesh, type MeshStandardMaterial } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const copper = "#d98558";
const steel = "#cfd3cd";
const forest = "#1c3a2f";
const limestone = "#f4f0e7";
const terracotta = "#a4472f";
const floor = -1.77;
const third = (Math.PI * 2) / 3;

const Copper = () => <meshStandardMaterial color={copper} metalness={0.85} roughness={0.28} />;
const Steel = () => <meshStandardMaterial color={steel} metalness={0.9} roughness={0.26} />;

/** A row of identical teeth drawn in one call. */
function Teeth({ count, size, gap, axis, color, metalness }: { count: number; size: [number, number, number]; gap: number; axis: "x" | "y"; color: string; metalness: number }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const tooth = new Object3D();
    for (let index = 0; index < count; index++) {
      tooth.position.set(0, 0, 0);
      tooth.position[axis] = (index - (count - 1) / 2) * gap;
      tooth.updateMatrix();
      mesh.current?.setMatrixAt(index, tooth.matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [axis, count, gap]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow frustumCulled={false}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.3} />
    </instancedMesh>
  );
}

function Clipper() {
  const profile = useMemo(
    () => [[0, -1.45], [0.26, -1.43], [0.38, -1.32], [0.42, -1.1], [0.39, -0.4], [0.43, 0.3], [0.5, 0.8], [0.5, 0.92], [0, 0.92]].map(([x, y]) => new Vector2(x, y)),
    [],
  );
  const head = useMemo(() => new RoundedBoxGeometry(0.98, 0.42, 0.46, 4, 0.07), []);
  const button = useMemo(() => new RoundedBoxGeometry(0.17, 0.5, 0.1, 4, 0.05), []);
  return (
    <group>
      <mesh castShadow scale={[1, 1, 0.68]}>
        <latheGeometry args={[profile, 48]} />
        <meshStandardMaterial color={forest} metalness={0.25} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.8, 0]} scale={[1, 1, 0.7]}><cylinderGeometry args={[0.515, 0.505, 0.14, 48]} /><Copper /></mesh>
      <mesh geometry={head} position={[0, 1.13, 0]} castShadow><Steel /></mesh>
      <group position={[0, 1.42, 0.06]}><Teeth count={19} size={[0.026, 0.2, 0.1]} gap={0.05} axis="x" color={steel} metalness={0.9} /></group>
      <group position={[0, 1.38, -0.06]}><Teeth count={15} size={[0.036, 0.13, 0.08]} gap={0.06} axis="x" color={copper} metalness={0.85} /></group>
      <mesh geometry={button} position={[0, 0.15, 0.28]}><Copper /></mesh>
      {[-0.28, 0.28].map((x) => <mesh key={x} position={[x, 1.13, 0.235]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.055, 0.055, 0.03, 20]} /><Copper /></mesh>)}
      <mesh position={[0, -1.53, 0]}><torusGeometry args={[0.11, 0.025, 12, 32]} /><Steel /></mesh>
    </group>
  );
}

function Pole({ stripes, material }: { stripes: CanvasTexture; material: RefObject<MeshStandardMaterial | null> }) {
  return (
    <group position={[0, -0.36, 0]}>
      <mesh castShadow><cylinderGeometry args={[0.42, 0.42, 2, 48]} /><meshStandardMaterial ref={material} map={stripes} roughness={0.35} /></mesh>
      <mesh><cylinderGeometry args={[0.47, 0.47, 2, 48, 1, true]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.14} roughness={0.05} metalness={0.2} /></mesh>
      {[1, -1].map((side) => (
        <group key={side} scale={[1, side, 1]} position={[0, side, 0]}>
          <mesh castShadow position={[0, 0.06, 0]}><cylinderGeometry args={[0.55, 0.55, 0.16, 48]} /><Copper /></mesh>
          <mesh castShadow position={[0, 0.2, 0]}><cylinderGeometry args={[0.38, 0.5, 0.16, 48]} /><Steel /></mesh>
        </group>
      ))}
      <mesh castShadow position={[0, 1.44, 0]}><sphereGeometry args={[0.23, 32, 24]} /><Copper /></mesh>
    </group>
  );
}

function Comb() {
  const spine = useMemo(() => new RoundedBoxGeometry(0.34, 3, 0.16, 4, 0.07), []);
  return (
    <group position={[0, -0.11, 0]} rotation-z={-0.1}>
      <mesh geometry={spine} position={[-0.28, 0, 0]} castShadow><Copper /></mesh>
      <group position={[0.16, 0.72, 0]}><Teeth count={17} size={[0.62, 0.045, 0.07]} gap={0.08} axis="y" color={copper} metalness={0.8} /></group>
      <group position={[0.16, -0.72, 0]}><Teeth count={26} size={[0.62, 0.026, 0.07]} gap={0.052} axis="y" color={copper} metalness={0.8} /></group>
    </group>
  );
}

function useStripes() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const paint = canvas.getContext("2d")!;
    paint.fillStyle = limestone;
    paint.fillRect(0, 0, 256, 256);
    // Bands drop one full tile across the width, so the pattern wraps without a seam.
    [[0, terracotta], [128, forest]].forEach(([start, color]) => {
      paint.fillStyle = color as string;
      for (const shift of [-256, 0, 256]) {
        const y = (start as number) + shift;
        paint.beginPath();
        paint.moveTo(0, y); paint.lineTo(256, y + 256); paint.lineTo(256, y + 318); paint.lineTo(0, y + 62);
        paint.fill();
      }
    });
    const result = new CanvasTexture(canvas);
    result.wrapS = result.wrapT = RepeatWrapping;
    result.repeat.set(1, 1.3);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 8;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Soft studio reflections generated on the spot, so there is no image to download. */
function Reflections() {
  const gl = useThree((state) => state.gl);
  const target = useMemo(() => {
    const generator = new PMREMGenerator(gl);
    const result = generator.fromScene(new RoomEnvironment(), 0.04);
    generator.dispose();
    return result;
  }, [gl]);
  useEffect(() => () => target.dispose(), [target]);
  return <primitive object={target.texture} attach="environment" />;
}

function Turntable({ progress }: { progress: RefObject<number> }) {
  const table = useRef<Group>(null);
  const rig = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const stripes = useStripes();
  const stripe = useRef<MeshStandardMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);

  // Frames are only drawn while something is moving.
  useEffect(() => {
    const wake = () => invalidate();
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 };
      invalidate();
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", point);
    };
  }, [invalidate]);

  useFrame((_, elapsed) => {
    if (!table.current || !rig.current) return;
    const delta = Math.min(elapsed, 0.1);
    // Ease between stops so each tool settles at the front while its step is read.
    const whole = Math.floor(progress.current);
    const stop = whole + MathUtils.smootherstep(progress.current - whole, 0.2, 0.8);
    const turn = -stop * third;
    const before = table.current.rotation.y;
    table.current.rotation.y = MathUtils.damp(before, turn, 4.5, delta);
    rig.current.rotation.y = MathUtils.damp(rig.current.rotation.y, pointer.current.x * 0.22, 4, delta);
    rig.current.rotation.x = MathUtils.damp(rig.current.rotation.x, pointer.current.y * 0.1, 4, delta);

    table.current.children.forEach((tool, index) => {
      const facing = (Math.cos(table.current!.rotation.y + index * third) + 0.5) / 1.5;
      const lift = Math.max(0, facing);
      tool.scale.setScalar(0.78 + lift * 0.34);
      tool.position.y = floor + 1.64 * tool.scale.y; // stands on the table at any size
      tool.rotation.y = index * third + (1 - lift) * 0.9 + progress.current * 0.35;
    });
    if (stripe.current?.map) stripe.current.map.offset.y = table.current.rotation.y * 0.55;

    const moving = Math.abs(table.current.rotation.y - turn) + Math.abs(rig.current.rotation.y - pointer.current.x * 0.22) + Math.abs(rig.current.rotation.x - pointer.current.y * 0.1);
    if (moving > 0.002) invalidate();
  });

  const at = (index: number): [number, number, number] => [Math.sin(index * third) * 1.45, 0, Math.cos(index * third) * 1.45];
  return (
    <group ref={rig}>
      <group ref={table} rotation-y={2.2}>
        <group position={at(0)}><Clipper /></group>
        <group position={at(1)}><Pole stripes={stripes} material={stripe} /></group>
        <group position={at(2)}><Comb /></group>
      </group>
      <mesh position={[0, -1.85, 0]} receiveShadow><cylinderGeometry args={[2.3, 2.38, 0.16, 96]} /><meshStandardMaterial color="#12201b" roughness={0.5} metalness={0.3} /></mesh>
      <mesh position={[0, -1.77, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[2.3, 0.022, 12, 128]} /><Copper /></mesh>
    </group>
  );
}

export default function ToolCanvas({ progress, onReady, onLost }: { progress: RefObject<number>; onReady: () => void; onLost: () => void }) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop="demand"
      shadows="percentage"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [0, 1.7, 11], fov: 30 }}
      scene={{ environmentIntensity: 0.55 }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, -0.2, 0);
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
        onReady();
      }}
    >
      <Reflections />
      <directionalLight position={[3.5, 6, 5]} intensity={2} color="#ffe3cb" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
      <directionalLight position={[-5, 2, -3]} intensity={1.4} color={copper} />
      <Turntable progress={progress} />
    </Canvas>
  );
}

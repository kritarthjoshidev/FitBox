import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { StudioBowlTextures } from './pbrTextures';

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function ringPoints(count: number, maxR: number, seed: number, yJitter = 0.1) {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / count) * maxR;
    const theta = i * 2.39996 + (rand() - 0.5) * 0.25;
    return {
      pos: [Math.cos(theta) * r, (rand() - 0.5) * yJitter, Math.sin(theta) * r] as [
        number,
        number,
        number,
      ],
      rot: [rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6] as [number, number, number],
      scale: 0.85 + rand() * 0.35,
    };
  });
}

function HerbSprig({ color = '#4F7730', count = 12, spread = 0.65 }: { color?: string; count?: number; spread?: number }) {
  const sprigs = useMemo(() => ringPoints(count, spread, 991, 0.08), [count, spread]);
  return (
    <group>
      {sprigs.map((s, i) => (
        <group key={i} position={s.pos} rotation={[0.35 + s.rot[0] * 0.4, s.rot[1], s.rot[2] * 0.4]} scale={s.scale * 0.95}>
          <mesh castShadow>
            <circleGeometry args={[0.14, 7]} />
            <meshStandardMaterial color={color} roughness={0.58} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.11, 0.02, 0.06]} rotation={[0.1, 0.4, -0.3]} castShadow>
            <circleGeometry args={[0.095, 6]} />
            <meshStandardMaterial color={color} roughness={0.58} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BananaSlice({ pos, rot, tex }: { pos: [number, number, number]; rot: [number, number, number]; tex: StudioBowlTextures }) {
  return (
    <group position={pos} rotation={rot}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 24]} />
        <meshStandardMaterial color="#E6D2A2" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.295, 24]} />
        <meshStandardMaterial map={tex.bananaMap} roughness={0.55} />
      </mesh>
    </group>
  );
}

function KiwiSlice({ pos, rot, tex }: { pos: [number, number, number]; rot: [number, number, number]; tex: StudioBowlTextures }) {
  return (
    <group position={pos} rotation={rot}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.08, 28]} />
        <meshPhysicalMaterial color="#6D4B2D" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.33, 28]} />
        <meshPhysicalMaterial map={tex.kiwiMap} roughness={0.28} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.042, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.33, 28]} />
        <meshPhysicalMaterial map={tex.kiwiMap} roughness={0.28} clearcoat={0.5} />
      </mesh>
    </group>
  );
}

function StrawberryHalf({ pos, rot, tex }: { pos: [number, number, number]; rot: [number, number, number]; tex: StudioBowlTextures }) {
  return (
    <group position={pos} rotation={rot} scale={[0.92, 0.85, 1.18]}>
      <mesh rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#C62127" roughness={0.24} clearcoat={0.85} clearcoatRoughness={0.18} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.27, 20]} />
        <meshPhysicalMaterial map={tex.strawberryCutMap} roughness={0.22} clearcoat={0.78} />
      </mesh>
    </group>
  );
}

function DrizzleArc({ color }: { color: string }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      pts.push(new THREE.Vector3((t - 0.5) * 1.72, Math.cos(t * Math.PI * 2.2) * 0.03, Math.sin(t * Math.PI * 3.1) * 0.52));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.034, 10, false);
  }, []);
  return (
    <mesh geometry={geo} castShadow>
      <meshPhysicalMaterial color={color} roughness={0.14} clearcoat={0.95} clearcoatRoughness={0.1} />
    </mesh>
  );
}

/**
 * Returns the 7 distinct upper layers (indices 1..7) for each FitBox Pune bowl.
 * Layer 0 (the kraft meal bowl base) stays shared in ProceduralFitBoxBowl.
 */
export function useBowlVariantLayers(bowlId: string, tex: StudioBowlTextures) {
  const cornPts = useMemo(() => ringPoints(68, 1.06, 201, 0.14), []);
  const chickpeaPts = useMemo(() => ringPoints(54, 1.05, 202, 0.14), []);
  const sproutPts = useMemo(() => ringPoints(42, 1.02, 203, 0.14), []);
  const carrotPts = useMemo(() => ringPoints(26, 0.98, 204, 0.12), []);
  const blueberryPts = useMemo(() => ringPoints(34, 0.96, 301, 0.12), []);
  const pomPts = useMemo(() => ringPoints(46, 0.88, 302, 0.12), []);
  const almondPts = useMemo(() => ringPoints(22, 0.92, 303, 0.14), []);
  const chipPts = useMemo(() => ringPoints(40, 0.98, 501, 0.14), []);
  const chiaCloudPts = useMemo(() => ringPoints(115, 0.92, 502, 0.18), []);
  const pumpkinSeedPts = useMemo(() => ringPoints(26, 0.9, 601, 0.1), []);
  const broccoliPts = useMemo(() => ringPoints(11, 0.92, 401, 0.06), []);
  const paneerPts = useMemo(() => ringPoints(10, 0.88, 205, 0.08), []);

  const pepperArcs = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return {
        pos: [Math.cos(a) * 0.56, (i % 2) * 0.05, Math.sin(a) * 0.56] as [number, number, number],
        rot: [0.35, -a + Math.PI / 2, 0.25] as [number, number, number],
        color: i % 2 === 0 ? '#D63E28' : '#E8B135',
      };
    });
  }, []);

  if (bowlId === 'tuesday-paneer-power') {
    // 02 grain, 03 spiced paneer, 04 sweet corn, 05 sprouts, 06 roasted chickpeas+carrot, 07 microgreens, 08 sesame
    return [
      <mesh key="t2" castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.14, 0.24, 56]} />
        <meshStandardMaterial map={tex.quinoaMap} bumpMap={tex.riceBump} bumpScale={0.04} roughness={0.85} />
      </mesh>,
      <group key="t3">
        {paneerPts.map((p, i) => (
          <RoundedBox key={i} args={[0.36, 0.28, 0.34]} radius={0.045} smoothness={4} position={p.pos} rotation={p.rot} castShadow receiveShadow>
            <meshPhysicalMaterial color="#F2CFA0" map={tex.paneerMap} bumpMap={tex.paneerBump} bumpScale={0.025} roughness={0.44} clearcoat={0.28} />
          </RoundedBox>
        ))}
      </group>,
      <group key="t4">
        {cornPts.map((p, i) => (
          <mesh key={i} position={p.pos} rotation={p.rot} scale={[1.0, 0.85, 0.92]} castShadow>
            <sphereGeometry args={[0.108, 12, 10]} />
            <meshPhysicalMaterial color={i % 3 === 0 ? '#F2BE32' : '#E5A924'} roughness={0.32} clearcoat={0.55} />
          </mesh>
        ))}
      </group>,
      <group key="t5">
        {sproutPts.map((p, i) => (
          <group key={i} position={p.pos} rotation={p.rot}>
            <mesh castShadow>
              <sphereGeometry args={[0.078, 10, 8]} />
              <meshStandardMaterial color="#83A354" roughness={0.55} />
            </mesh>
            <mesh position={[0.09, 0.03, 0]} rotation={[0, 0, -1.1]}>
              <capsuleGeometry args={[0.014, 0.14, 3, 6]} />
              <meshStandardMaterial color="#EAE2C9" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>,
      <group key="t6">
        {chickpeaPts.slice(0, 32).map((p, i) => (
          <mesh key={`c${i}`} position={p.pos} castShadow>
            <sphereGeometry args={[0.115, 12, 10]} />
            <meshPhysicalMaterial color="#C88B44" roughness={0.34} clearcoat={0.6} />
          </mesh>
        ))}
        {carrotPts.slice(0, 14).map((p, i) => (
          <mesh key={`k${i}`} position={[p.pos[0], p.pos[1] + 0.04, p.pos[2]]} rotation={[0.4, p.rot[1], 1.2]} castShadow>
            <boxGeometry args={[0.04, 0.34, 0.06]} />
            <meshStandardMaterial color="#DF6E29" roughness={0.48} />
          </mesh>
        ))}
      </group>,
      <HerbSprig key="t7" color="#6A943E" count={16} spread={0.85} />,
      <group key="t8">
        {chiaCloudPts.slice(0, 48).map((p, i) => (
          <mesh key={i} position={p.pos} scale={[0.7, 0.35, 1.5]}>
            <sphereGeometry args={[0.036, 8, 6]} />
            <meshStandardMaterial color="#F2E7D0" roughness={0.52} />
          </mesh>
        ))}
      </group>,
    ];
  }

  if (bowlId === 'wednesday-fresh-fruit') {
    // 02 banana coins, 03 strawberries, 04 kiwi slices, 05 blueberries, 06 pomegranate, 07 almonds, 08 mint
    const bananas = ringPoints(9, 0.85, 311, 0.04);
    const straws = ringPoints(8, 0.82, 312, 0.06);
    const kiwis = ringPoints(7, 0.72, 313, 0.06);
    return [
      <group key="w2">
        {bananas.map((b, i) => (
          <BananaSlice key={i} pos={b.pos} rot={[0.14 * (i % 2 ? 1 : -1), b.rot[1], 0.12]} tex={tex} />
        ))}
      </group>,
      <group key="w3">
        {straws.map((s, i) => (
          <StrawberryHalf key={i} pos={s.pos} rot={[0.28, s.rot[1], 0.16]} tex={tex} />
        ))}
      </group>,
      <group key="w4">
        {kiwis.map((k, i) => (
          <KiwiSlice key={i} pos={k.pos} rot={[0.22, k.rot[1], -0.18]} tex={tex} />
        ))}
      </group>,
      <group key="w5">
        {blueberryPts.map((b, i) => (
          <mesh key={i} position={b.pos} scale={[1, 0.88, 1]} castShadow>
            <sphereGeometry args={[0.115, 16, 12]} />
            <meshPhysicalMaterial color={i % 2 === 0 ? '#2C3A64' : '#3C4D7A'} roughness={0.34} clearcoat={0.42} />
          </mesh>
        ))}
      </group>,
      <group key="w6">
        {pomPts.map((p, i) => (
          <mesh key={i} position={p.pos} rotation={p.rot} scale={[1.1, 0.88, 0.92]} castShadow>
            <dodecahedronGeometry args={[0.088, 1]} />
            <meshPhysicalMaterial color={i % 2 === 0 ? '#9D1325' : '#BE2136'} roughness={0.12} clearcoat={1.0} />
          </mesh>
        ))}
      </group>,
      <group key="w7">
        {almondPts.map((a, i) => (
          <mesh key={i} position={a.pos} rotation={a.rot} scale={[0.7, 0.45, 1.45]} castShadow>
            <sphereGeometry args={[0.105, 12, 10]} />
            <meshStandardMaterial color="#8F5B32" roughness={0.56} />
          </mesh>
        ))}
      </group>,
      <HerbSprig key="w8" color="#3F7A38" count={10} spread={0.48} />,
    ];
  }

  if (bowlId === 'thursday-quinoa-veggie') {
    // 02 tri-color quinoa, 03 broccoli florets, 04 chickpeas, 05 bell pepper strips, 06 orange carrot/sweet potato cubes, 07 tahini drizzle, 08 herbs
    return [
      <mesh key="th2" castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.14, 0.24, 56]} />
        <meshStandardMaterial map={tex.quinoaMap} bumpMap={tex.riceBump} bumpScale={0.055} roughness={0.86} />
      </mesh>,
      <group key="th3">
        {broccoliPts.map((b, i) => (
          <group key={i} position={b.pos} rotation={[0.15, b.rot[1], 0.12]}>
            <mesh position={[0, -0.09, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.06, 0.18, 10]} />
              <meshStandardMaterial color="#7BA049" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.06, 0]} castShadow>
              <dodecahedronGeometry args={[0.2, 1]} />
              <meshStandardMaterial color="#3E6E2B" roughness={0.78} />
            </mesh>
            <mesh position={[0.11, 0.03, 0.06]} castShadow>
              <dodecahedronGeometry args={[0.12, 1]} />
              <meshStandardMaterial color="#4D8035" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>,
      <group key="th4">
        {chickpeaPts.map((c, i) => (
          <mesh key={i} position={c.pos} scale={[1.1, 0.92, 0.96]} castShadow>
            <sphereGeometry args={[0.132, 14, 12]} />
            <meshPhysicalMaterial color={i % 2 === 0 ? '#CE944F' : '#B97B37'} roughness={0.34} clearcoat={0.55} />
          </mesh>
        ))}
      </group>,
      <group key="th5">
        {pepperArcs.map((arc, i) => (
          <mesh key={i} position={arc.pos} rotation={arc.rot} castShadow>
            <torusGeometry args={[0.28, 0.065, 10, 20, Math.PI * 0.85]} />
            <meshPhysicalMaterial color={arc.color} roughness={0.28} clearcoat={0.65} />
          </mesh>
        ))}
      </group>,
      <group key="th6">
        {carrotPts.map((c, i) => (
          <RoundedBox key={i} args={[0.21, 0.18, 0.21]} radius={0.035} smoothness={3} position={c.pos} rotation={c.rot} castShadow>
            <meshPhysicalMaterial color={i % 2 === 0 ? '#E87722' : '#D9621C'} roughness={0.38} clearcoat={0.4} />
          </RoundedBox>
        ))}
      </group>,
      <DrizzleArc key="th7" color="#E8D3AD" />,
      <HerbSprig key="th8" color="#527D32" count={12} spread={0.56} />,
    ];
  }

  if (bowlId === 'friday-chocolate-oats') {
    // 02 cocoa oats disc, 03 banana slices, 04 dark choco chips, 05 roasted almonds, 06 cocoa drizzle & nibs, 07 chia cloud, 08 cocoa dust
    const bananas = ringPoints(8, 0.82, 511, 0.05);
    return [
      <mesh key="f2" castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.15, 0.28, 56]} />
        <meshStandardMaterial map={tex.cocoaOatsMap} bumpMap={tex.riceBump} bumpScale={0.05} roughness={0.62} />
      </mesh>,
      <group key="f3">
        {bananas.map((b, i) => (
          <BananaSlice key={i} pos={b.pos} rot={[0.16 * (i % 2 ? 1 : -1), b.rot[1], 0.1]} tex={tex} />
        ))}
      </group>,
      <group key="f4">
        {chipPts.map((c, i) => (
          <mesh key={i} position={c.pos} rotation={c.rot} castShadow>
            <coneGeometry args={[0.095, 0.14, 12]} />
            <meshPhysicalMaterial color={i % 2 === 0 ? '#2E1A11' : '#3F2417'} roughness={0.28} clearcoat={0.58} />
          </mesh>
        ))}
      </group>,
      <group key="f5">
        {almondPts.map((a, i) => (
          <mesh key={i} position={a.pos} rotation={a.rot} scale={[0.72, 0.44, 1.48]} castShadow>
            <sphereGeometry args={[0.115, 12, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#B88454' : '#8C5630'} roughness={0.5} />
          </mesh>
        ))}
      </group>,
      <DrizzleArc key="f6" color="#26130C" />,
      <group key="f7">
        {chiaCloudPts.map((p, i) => (
          <mesh key={i} position={p.pos}>
            <sphereGeometry args={[0.032, 6, 6]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4A4642' : '#78726B'} roughness={0.65} />
          </mesh>
        ))}
      </group>,
      <group key="f8">
        {chiaCloudPts.slice(0, 36).map((p, i) => (
          <mesh key={i} position={[p.pos[0] * 0.85, p.pos[1], p.pos[2] * 0.85]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshStandardMaterial color="#593522" roughness={0.92} />
          </mesh>
        ))}
      </group>,
    ];
  }

  // saturday-chia-pudding
  const satStraws = ringPoints(6, 0.78, 611, 0.05);
  const satKiwis = ringPoints(5, 0.62, 612, 0.06);
  return [
    <mesh key="s2" castShadow receiveShadow>
      <cylinderGeometry args={[1.2, 1.15, 0.26, 56]} />
      <meshPhysicalMaterial map={tex.chiaPuddingMap} bumpMap={tex.riceBump} bumpScale={0.022} roughness={0.28} clearcoat={0.55} />
    </mesh>,
    <group key="s3">
      {satStraws.map((s, i) => (
        <StrawberryHalf key={i} pos={s.pos} rot={[0.3, s.rot[1], 0.14]} tex={tex} />
      ))}
    </group>,
    <group key="s4">
      {blueberryPts.slice(0, 26).map((b, i) => (
        <mesh key={i} position={b.pos} scale={[1, 0.88, 1]} castShadow>
          <sphereGeometry args={[0.118, 16, 12]} />
          <meshPhysicalMaterial color={i % 2 === 0 ? '#2A3862' : '#3B4D7A'} roughness={0.34} clearcoat={0.42} />
        </mesh>
      ))}
    </group>,
    <group key="s5">
      {satKiwis.map((k, i) => (
        <KiwiSlice key={i} pos={k.pos} rot={[0.24, k.rot[1], -0.16]} tex={tex} />
      ))}
    </group>,
    <group key="s6">
      {pumpkinSeedPts.map((p, i) => (
        <mesh key={i} position={p.pos} rotation={p.rot} scale={[0.68, 0.28, 1.38]} castShadow>
          <sphereGeometry args={[0.092, 10, 8]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#5C7346' : '#748B58'} roughness={0.48} />
        </mesh>
      ))}
    </group>,
    <DrizzleArc key="s7" color="#D8A042" />,
    <HerbSprig key="s8" color="#3F7A38" count={10} spread={0.46} />,
  ];
}

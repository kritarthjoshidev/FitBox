import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { BowlPalette } from '../data/menu';
import { createStudioBowlTextures } from './pbrTextures';
import { useBowlVariantLayers } from './BowlVariants';

interface ProceduralFitBoxBowlProps {
  bowlId: string;
  palette: BowlPalette;
  explodeRef: React.MutableRefObject<number>;
  lidCloseRef: React.MutableRefObject<number>;
  spinOffsetRef: React.MutableRefObject<number>;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Photo-exact 8-Layer Studio 3D FitBox Kraft Meal Bowl modeled directly after
 * the user's exploded reference photograph:
 *  01. Matte fibrous kraft meal bowl (LatheGeometry + double-rolled rim)
 *  02. Fluffy brown rice / grain patty (instanced elongated rice grains)
 *  03. Glazed golden-brown boiled chana (instanced plump chickpeas + sesame)
 *  04. Seared golden paneer cubes (beveled RoundedBox + seared PBR map)
 *  05. Crisp diced cucumber cubes (beveled RoundedBox + cucumber PBR + dressing)
 *  06. Glossy halved cherry tomatoes (real domed skin + seed-cavity cut face)
 *  07. Ruby pomegranate arils (high-gloss faceted crimson jewels)
 *  08. Fresh herb sprigs & toasted white sesame garnish
 *  + Clear snap lid that glides down ONLY during the Order/WhatsApp finale.
 */
export function ProceduralFitBoxBowl({
  bowlId,
  palette,
  explodeRef,
  lidCloseRef,
  spinOffsetRef,
}: ProceduralFitBoxBowlProps) {
  const rootRef = useRef<THREE.Group>(null);
  const layerRefs = useRef<Array<THREE.Group | null>>([]);
  const lidRef = useRef<THREE.Group>(null);
  const guidesRef = useRef<THREE.Group>(null);

  const tex = useMemo(() => createStudioBowlTextures(), []);
  useEffect(() => () => tex.dispose(), [tex]);

  const variantLayers = useBowlVariantLayers(bowlId, tex);
  const isMonday = bowlId === 'monday-chana-paneer';

  /* ---------------- Layer 01: Matte Kraft Bowl Geometry ---------------- */
  const bowlGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(1.02, -0.58),
      new THREE.Vector2(1.12, -0.62), // crisp kraft foot rim
      new THREE.Vector2(1.2, -0.62),
      new THREE.Vector2(1.23, -0.54),
      new THREE.Vector2(1.42, -0.02),
      new THREE.Vector2(1.56, 0.36),
      new THREE.Vector2(1.6, 0.44),
      new THREE.Vector2(1.68, 0.48), // authentic thick rolled paper lip
      new THREE.Vector2(1.7, 0.54),
      new THREE.Vector2(1.63, 0.58),
      new THREE.Vector2(1.54, 0.55),
      new THREE.Vector2(1.49, 0.47),
      new THREE.Vector2(1.44, 0.34),
      new THREE.Vector2(1.12, -0.46),
      new THREE.Vector2(0.0, -0.46),
    ];
    return new THREE.LatheGeometry(pts, 96);
  }, []);

  const bandGeometry = useMemo(
    () => new THREE.CylinderGeometry(1.46, 1.32, 0.32, 96, 1, true),
    []
  );

  /* ---------------- Layer 02: Instanced Fluffy Brown Rice / Grains ---------------- */
  const riceMeshRef = useRef<THREE.InstancedMesh>(null);
  const riceCount = 240;
  useEffect(() => {
    const mesh = riceMeshRef.current;
    if (!mesh) return;
    const rand = seededRandom(111);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = ['#DFC9A4', '#CEB288', '#EAE0C8', '#BC9F74'];
    for (let i = 0; i < riceCount; i++) {
      const r = Math.sqrt(rand()) * 1.18;
      const theta = rand() * Math.PI * 2;
      const layerY = (rand() - 0.5) * 0.24;
      dummy.position.set(Math.cos(theta) * r, layerY, Math.sin(theta) * r);
      dummy.rotation.set(rand() * 0.9, rand() * Math.PI * 2, rand() * 0.9);
      const s = 0.85 + rand() * 0.45;
      dummy.scale.set(s * 0.65, s * 0.65, s * 1.75);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(tones[Math.floor(rand() * tones.length)]);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [isMonday]);

  /* ---------------- Layer 03: Instanced Glazed Boiled Chana + Sesame ---------------- */
  const chanaMeshRef = useRef<THREE.InstancedMesh>(null);
  const chanaSesameRef = useRef<THREE.InstancedMesh>(null);
  const chanaCount = 92;
  const chanaSesameCount = 46;
  useEffect(() => {
    const mesh = chanaMeshRef.current;
    const sesame = chanaSesameRef.current;
    if (!mesh) return;
    const rand = seededRandom(222);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = ['#C68945', '#B87633', '#D59C58', '#A86A2D'];
    for (let i = 0; i < chanaCount; i++) {
      const r = Math.sqrt(rand()) * 1.12;
      const theta = rand() * Math.PI * 2;
      dummy.position.set(Math.cos(theta) * r, (rand() - 0.5) * 0.16, Math.sin(theta) * r);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const s = 0.82 + rand() * 0.34;
      dummy.scale.set(s * 1.12, s * 0.92, s * 0.96);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(tones[Math.floor(rand() * tones.length)]);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    if (sesame) {
      for (let i = 0; i < chanaSesameCount; i++) {
        const r = Math.sqrt(rand()) * 1.05;
        const theta = rand() * Math.PI * 2;
        dummy.position.set(Math.cos(theta) * r, 0.14 + rand() * 0.08, Math.sin(theta) * r);
        dummy.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.6);
        dummy.scale.set(0.6, 0.35, 1.45);
        dummy.updateMatrix();
        sesame.setMatrixAt(i, dummy.matrix);
      }
      sesame.instanceMatrix.needsUpdate = true;
    }
  }, [isMonday]);

  /* ---------------- Layer 04: Seared Golden Paneer Cubes (RoundedBox) ---------------- */
  const paneerCubes = useMemo(() => {
    const rand = seededRandom(333);
    const items = [];
    // Inner cluster + outer ring exactly like the reference photo
    for (let i = 0; i < 12; i++) {
      const outer = i >= 4;
      const angle = outer
        ? ((i - 4) / 8) * Math.PI * 2 + 0.18
        : (i / 4) * Math.PI * 2 + 0.45;
      const r = outer ? 0.82 + rand() * 0.14 : 0.34 + rand() * 0.08;
      items.push({
        pos: [Math.cos(angle) * r, (rand() - 0.5) * 0.08, Math.sin(angle) * r] as [
          number,
          number,
          number,
        ],
        rot: [
          (rand() - 0.5) * 0.38,
          rand() * Math.PI,
          (rand() - 0.5) * 0.38,
        ] as [number, number, number],
        size: [0.38 + rand() * 0.06, 0.32 + rand() * 0.05, 0.36 + rand() * 0.06] as [
          number,
          number,
          number,
        ],
      });
    }
    return items;
  }, []);

  /* ---------------- Layer 05: Crisp Diced Cucumber Cubes + Dressing ---------------- */
  const cucumberCubes = useMemo(() => {
    const rand = seededRandom(444);
    return Array.from({ length: 30 }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / 30) * 1.06;
      const theta = i * 2.39996 + rand() * 0.25;
      return {
        pos: [Math.cos(theta) * r, (rand() - 0.5) * 0.09, Math.sin(theta) * r] as [
          number,
          number,
          number,
        ],
        rot: [rand() * 0.7, rand() * Math.PI, rand() * 0.7] as [number, number, number],
        size: 0.22 + rand() * 0.06,
      };
    });
  }, []);

  const cucumberDrizzle = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push(
        new THREE.Vector3((t - 0.5) * 1.65, 0.14 + Math.cos(t * Math.PI * 2) * 0.02, Math.sin(t * Math.PI * 3.1) * 0.52)
      );
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.032, 10, false);
  }, []);

  /* ---------------- Layer 06: Glossy Halved Cherry Tomatoes ---------------- */
  const tomatoes = useMemo(() => {
    const list = [
      { pos: [0, 0.02, 0] as [number, number, number], rot: [0.22, 0.3, 0.12] as [number, number, number] },
      { pos: [0.56, 0.0, 0.18] as [number, number, number], rot: [0.42, -0.5, -0.18] as [number, number, number] },
      { pos: [-0.54, 0.03, 0.2] as [number, number, number], rot: [0.35, 0.7, 0.22] as [number, number, number] },
      { pos: [0.22, -0.02, -0.54] as [number, number, number], rot: [0.48, 2.2, 0.1] as [number, number, number] },
      { pos: [-0.36, 0.01, -0.46] as [number, number, number], rot: [0.52, -1.6, -0.22] as [number, number, number] },
      { pos: [0.46, 0.04, 0.56] as [number, number, number], rot: [0.28, -0.9, 0.28] as [number, number, number] },
      { pos: [-0.14, 0.05, 0.62] as [number, number, number], rot: [0.18, 0.4, -0.25] as [number, number, number] },
    ];
    return list;
  }, []);

  /* ---------------- Layer 07: Ruby Pomegranate Arils (Jewel Droplets) ---------------- */
  const pomRef = useRef<THREE.InstancedMesh>(null);
  const pomCount = 74;
  useEffect(() => {
    const mesh = pomRef.current;
    if (!mesh) return;
    const rand = seededRandom(555);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = ['#8D0E1F', '#A9172B', '#C22238', '#730A18'];
    for (let i = 0; i < pomCount; i++) {
      const r = Math.sqrt(rand()) * 0.96;
      const theta = rand() * Math.PI * 2;
      dummy.position.set(Math.cos(theta) * r, (rand() - 0.5) * 0.14, Math.sin(theta) * r);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const s = 0.8 + rand() * 0.36;
      dummy.scale.set(s * 1.15, s * 0.88, s * 0.92);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(tones[Math.floor(rand() * tones.length)]);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [isMonday]);

  /* ---------------- Layer 08: Delicate Herb Leaflets + Floating Sesame ---------------- */
  const topSesameRef = useRef<THREE.InstancedMesh>(null);
  const topSesameCount = 48;
  useEffect(() => {
    const mesh = topSesameRef.current;
    if (!mesh) return;
    const rand = seededRandom(666);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < topSesameCount; i++) {
      const r = Math.sqrt(rand()) * 0.88;
      const theta = rand() * Math.PI * 2;
      dummy.position.set(Math.cos(theta) * r, (rand() - 0.5) * 0.12, Math.sin(theta) * r);
      dummy.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.6);
      dummy.scale.set(0.65, 0.32, 1.5);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [isMonday]);

  const herbClusters = useMemo(() => {
    const rand = seededRandom(777);
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const r = i < 4 ? rand() * 0.22 : 0.28 + rand() * 0.36;
      return {
        pos: [Math.cos(angle) * r, 0.04 + rand() * 0.08, Math.sin(angle) * r] as [
          number,
          number,
          number,
        ],
        rot: [0.35 + (rand() - 0.5) * 0.5, angle, (rand() - 0.5) * 0.5] as [
          number,
          number,
          number,
        ],
        scale: 0.72 + rand() * 0.45,
      };
    });
  }, []);

  /* Clean vertical guide-line geometry (visible softly when exploded, like the reference photo!) */
  const guidePositions = useMemo(() => {
    const pts: number[] = [];
    const radii = [
      [1.22, 0],
      [-1.22, 0],
      [0, 1.22],
      [0, -1.22],
    ];
    for (const [x, z] of radii) {
      pts.push(x, -0.5, z, x, 2.05, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const explode = THREE.MathUtils.clamp(explodeRef.current, 0, 1);
    const lidClose = THREE.MathUtils.clamp(lidCloseRef.current, 0, 1);

    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.25) * 0.045 - explode * 0.52;
      const targetRotY = t * 0.22 + spinOffsetRef.current;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-5 * dt)
      );
    }

    // Stacked rest heights (packed tightly inside the kraft bowl) -> tighter exploded stack to avoid overlap
    const stackedY = [0.0, 0.14, 0.28, 0.4, 0.48, 0.56, 0.62, 0.68];
    const explodedY = [-0.28, 0.4, 0.82, 1.26, 1.7, 2.1, 2.48, 2.84];
    const ease = 1 - Math.exp(-7 * dt);

    for (let i = 0; i < 8; i++) {
      const grp = layerRefs.current[i];
      if (!grp) continue;
      const targetY = THREE.MathUtils.lerp(stackedY[i], explodedY[i], explode);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, ease);
    }

    // Vertical alignment guide lines fade in gracefully during explode
    if (guidesRef.current) {
      guidesRef.current.visible = explode > 0.06;
      guidesRef.current.traverse((child) => {
        if ((child as THREE.LineSegments).isLineSegments) {
          const mat = (child as THREE.LineSegments).material as THREE.LineBasicMaterial;
          mat.opacity = explode * 0.26;
        }
      });
    }

    // Clear dome snap lid appears & glides shut only in Order/WhatsApp packing finale
    if (lidRef.current) {
      const showLid = lidClose > 0.03;
      lidRef.current.visible = showLid;
      if (showLid) {
        const lidY = THREE.MathUtils.lerp(1.55, 0.59, lidClose);
        lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, lidY, ease);
      }
    }
  });

  return (
    <group ref={rootRef} dispose={null}>
      {/* Subtle vertical dotted reference guides matching the uploaded studio photo */}
      <group ref={guidesRef}>
        <lineSegments geometry={guidePositions}>
          <lineBasicMaterial color="#8F7E6D" transparent opacity={0} />
        </lineSegments>
      </group>

      {/* 01. Matte Fibrous Kraft Meal Bowl Base */}
      <group ref={(el) => { layerRefs.current[0] = el; }}>
        <mesh geometry={bowlGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            map={tex.kraftMap}
            bumpMap={tex.kraftBump}
            bumpScale={0.024}
            roughnessMap={tex.kraftRoughness}
            roughness={0.94}
            metalness={0.01}
          />
        </mesh>

        {/* Minimal FitBox belly band tinted gently by active day */}
        <mesh geometry={bandGeometry} position={[0, -0.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            color={palette.bandColor === '#1F1A17' ? '#5E4B42' : '#FFFFFF'}
            map={tex.bandMap}
            roughness={0.62}
            metalness={0.04}
          />
        </mesh>

        {/* Subtle matte dark-kraft bottom liner inside bowl */}
        <mesh position={[0, -0.44, 0]} receiveShadow>
          <cylinderGeometry args={[1.12, 1.1, 0.04, 64]} />
          <meshStandardMaterial color="#B58E64" roughness={0.92} />
        </mesh>
      </group>

      {/* Layers 02..08 — Monday uses exact Chana Paneer; Tue–Sat render their own unique 3D bowl! */}
      {isMonday ? (
        <>
          {/* 02. Fluffy Brown Rice / Grain Disc */}
          <group ref={(el) => { layerRefs.current[1] = el; }}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[1.18, 1.15, 0.24, 56]} />
              <meshStandardMaterial
                color="#DECBA8"
                bumpMap={tex.riceBump}
                bumpScale={0.045}
                roughness={0.86}
              />
            </mesh>
            <instancedMesh ref={riceMeshRef} args={[undefined, undefined, riceCount]} castShadow receiveShadow>
              <capsuleGeometry args={[0.042, 0.075, 4, 8]} />
              <meshStandardMaterial roughness={0.78} metalness={0.02} />
            </instancedMesh>
          </group>

          {/* 03. Glazed Boiled Chana + Sesame */}
          <group ref={(el) => { layerRefs.current[2] = el; }}>
            <instancedMesh ref={chanaMeshRef} args={[undefined, undefined, chanaCount]} castShadow receiveShadow>
              <sphereGeometry args={[0.145, 16, 14]} />
              <meshPhysicalMaterial
                roughness={0.28}
                clearcoat={0.75}
                clearcoatRoughness={0.22}
              />
            </instancedMesh>
            <instancedMesh ref={chanaSesameRef} args={[undefined, undefined, chanaSesameCount]}>
              <sphereGeometry args={[0.032, 8, 6]} />
              <meshStandardMaterial color="#F7EFE0" roughness={0.55} />
            </instancedMesh>
          </group>

          {/* 04. Seared Golden Paneer Cubes (RoundedBox + seared amber crust PBR) */}
          <group ref={(el) => { layerRefs.current[3] = el; }}>
            {paneerCubes.map((cube, i) => (
              <RoundedBox
                key={i}
                args={cube.size}
                radius={0.045}
                smoothness={4}
                position={cube.pos}
                rotation={cube.rot}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial
                  color={palette.cubeColor}
                  map={tex.paneerMap}
                  bumpMap={tex.paneerBump}
                  bumpScale={0.026}
                  roughness={0.44}
                  clearcoat={0.3}
                  clearcoatRoughness={0.38}
                />
              </RoundedBox>
            ))}
          </group>

          {/* 05. Crisp Diced Cucumber Cubes + Glossy Dressing Drizzle */}
          <group ref={(el) => { layerRefs.current[4] = el; }}>
            {cucumberCubes.map((c, i) => (
              <RoundedBox
                key={i}
                args={[c.size, c.size * 0.85, c.size]}
                radius={0.028}
                smoothness={3}
                position={c.pos}
                rotation={c.rot}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial
                  map={tex.cucumberMap}
                  roughness={0.24}
                  clearcoat={0.58}
                  clearcoatRoughness={0.25}
                />
              </RoundedBox>
            ))}
            <mesh geometry={cucumberDrizzle} castShadow>
              <meshPhysicalMaterial
                color={palette.drizzleColor}
                roughness={0.14}
                clearcoat={0.92}
                clearcoatRoughness={0.1}
              />
            </mesh>
          </group>

          {/* 06. Glossy Halved Cherry Tomatoes (Dome + Seed-Cavity Cut Face) */}
          <group ref={(el) => { layerRefs.current[5] = el; }}>
            {tomatoes.map((tm, i) => (
              <group key={i} position={tm.pos} rotation={tm.rot}>
                <mesh rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
                  <sphereGeometry args={[0.25, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshPhysicalMaterial
                    color="#C92C1E"
                    roughness={0.14}
                    clearcoat={0.95}
                    clearcoatRoughness={0.12}
                  />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
                  <circleGeometry args={[0.25, 24]} />
                  <meshPhysicalMaterial
                    map={tex.tomatoCutMap}
                    roughness={0.18}
                    clearcoat={0.85}
                    clearcoatRoughness={0.18}
                  />
                </mesh>
              </group>
            ))}
          </group>

          {/* 07. Ruby Pomegranate Arils (Faceted Glossy Crimson Jewels) */}
          <group ref={(el) => { layerRefs.current[6] = el; }}>
            <instancedMesh ref={pomRef} args={[undefined, undefined, pomCount]} castShadow>
              <dodecahedronGeometry args={[0.088, 1]} />
              <meshPhysicalMaterial
                roughness={0.12}
                clearcoat={1.0}
                clearcoatRoughness={0.08}
                metalness={0.06}
              />
            </instancedMesh>
          </group>

          {/* 08. Fresh Herb Garnish & Toasted Sesame Seeds */}
          <group ref={(el) => { layerRefs.current[7] = el; }}>
            {herbClusters.map((h, i) => (
              <group key={i} position={h.pos} rotation={h.rot} scale={h.scale}>
                <mesh castShadow>
                  <circleGeometry args={[0.14, 7]} />
                  <meshStandardMaterial
                    color="#5B7A3B"
                    roughness={0.62}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh position={[0.11, 0.02, 0.06]} rotation={[0.1, 0.4, -0.3]} castShadow>
                  <circleGeometry args={[0.1, 6]} />
                  <meshStandardMaterial
                    color="#6F8F48"
                    roughness={0.62}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            ))}
            <instancedMesh ref={topSesameRef} args={[undefined, undefined, topSesameCount]}>
              <sphereGeometry args={[0.036, 8, 6]} />
              <meshStandardMaterial color="#F2E7D0" roughness={0.5} />
            </instancedMesh>
          </group>
        </>
      ) : (
        <>
          {variantLayers.map((node, i) => (
            <group key={`${bowlId}-${i}`} ref={(el) => { layerRefs.current[i + 1] = el; }}>
              {node}
            </group>
          ))}
        </>
      )}

      {/* Fresh-Seal Translucent Snap Lid (Order Finale only) */}
      <group ref={lidRef} visible={false} position={[0, 1.55, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.65, 0.038, 16, 72]} />
          <meshPhysicalMaterial
            color="#FAF7F0"
            roughness={0.18}
            transparent
            opacity={0.45}
          />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[1.5, 1.65, 0.1, 72]} />
          <meshPhysicalMaterial
            color="#FAF7F0"
            roughness={0.14}
            clearcoat={0.85}
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

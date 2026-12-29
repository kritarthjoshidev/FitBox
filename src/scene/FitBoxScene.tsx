import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { BowlPalette } from '../data/menu';
import { ProceduralFitBoxBowl } from './ProceduralFitBoxBowl';

export interface SceneScrollState {
  progress: number; // 0..1 across full page
  explode: number; // 0..1 inside Layer-by-Layer section
  lidClose: number; // 0..1 inside Order/WhatsApp packing section
  visibility: number; // 0..1 smooth fade so 3D bowl never obscures Menu/Promise cards
}

interface FitBoxSceneProps {
  bowlId: string;
  palette: BowlPalette;
  scrollStateRef: React.MutableRefObject<SceneScrollState>;
}

function GlbFitBoxBowl({
  spinOffsetRef,
  explodeRef,
}: {
  spinOffsetRef: React.MutableRefObject<number>;
  explodeRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF('/fitbox-bowl.glb');
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.sin(t * 1.25) * 0.06 - explodeRef.current * 0.15;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      t * 0.2 + spinOffsetRef.current,
      1 - Math.exp(-5 * dt)
    );
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={1.15} />
    </group>
  );
}

function SceneRig({
  bowlId,
  palette,
  scrollStateRef,
  hasGlb,
  wrapperRef,
}: FitBoxSceneProps & {
  hasGlb: boolean;
  wrapperRef: React.RefObject<HTMLDivElement>;
}) {
  const stageRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const lidCloseRef = useRef(0);
  const spinOffsetRef = useRef(0);
  const opacityRef = useRef(1);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, explode, lidClose, visibility } = scrollStateRef.current;

    explodeRef.current = explode;
    lidCloseRef.current = lidClose;
    spinOffsetRef.current = progress * Math.PI * 3.0;

    opacityRef.current = THREE.MathUtils.lerp(
      opacityRef.current,
      visibility,
      1 - Math.exp(-7 * dt)
    );
    if (wrapperRef.current) {
      wrapperRef.current.style.opacity = opacityRef.current.toFixed(3);
    }

    if (!stageRef.current) return;
    const isMobile = state.size.width < 768;

    // Scaled down cleanly across all sections so the bowl never overlaps text, buttons, or panels:
    // Hero (right-center) -> Layers (compact centered exploded stack) -> tucked during Menu/Promise -> Order (left sealed)
    let targetX = isMobile ? 0 : 1.72;
    let targetY = isMobile ? 0.62 : 0.08;
    let targetScale = isMobile ? 0.44 : 0.72;
    let targetRotX = 0.42;
    let targetRotZ = -0.04;

    if (progress < 0.16) {
      const k = progress / 0.16;
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(1.72, 0.0, k);
      targetY = isMobile ? THREE.MathUtils.lerp(0.62, 0.25, k) : THREE.MathUtils.lerp(0.08, -0.1, k);
      targetScale = isMobile ? THREE.MathUtils.lerp(0.44, 0.4, k) : THREE.MathUtils.lerp(0.72, 0.56, k);
      targetRotX = THREE.MathUtils.lerp(0.42, 0.18, k);
      targetRotZ = THREE.MathUtils.lerp(-0.04, 0, k);
    } else if (progress < 0.44) {
      // Compact centered exploded stack with generous breathing room from left/right panels & navbar
      targetX = isMobile ? 0 : 0.0;
      targetY = isMobile ? 0.15 : -0.18;
      targetScale = isMobile ? 0.38 : 0.54;
      targetRotX = 0.16;
      targetRotZ = 0;
    } else if (progress < 0.76) {
      const k = Math.min(1, (progress - 0.44) / 0.12);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(0.0, 2.75, k);
      targetY = isMobile ? 0.5 : 0.0;
      targetScale = isMobile ? 0.36 : 0.56;
      targetRotX = 0.42;
      targetRotZ = -0.05;
    } else {
      const k = Math.min(1, (progress - 0.76) / 0.12);
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(-2.45, -1.95, k);
      targetY = isMobile ? 0.72 : -0.06;
      targetScale = isMobile ? 0.38 : 0.66;
      targetRotX = 0.36;
      targetRotZ = 0.04;
    }

    const ease = 1 - Math.exp(-5.8 * dt);
    stageRef.current.position.x = THREE.MathUtils.lerp(stageRef.current.position.x, targetX, ease);
    stageRef.current.position.y = THREE.MathUtils.lerp(stageRef.current.position.y, targetY, ease);
    stageRef.current.rotation.x = THREE.MathUtils.lerp(stageRef.current.rotation.x, targetRotX, ease);
    stageRef.current.rotation.z = THREE.MathUtils.lerp(stageRef.current.rotation.z, targetRotZ, ease);
    const s = THREE.MathUtils.lerp(stageRef.current.scale.x, targetScale, ease);
    stageRef.current.scale.setScalar(s);

    if (!isMobile) {
      stageRef.current.rotation.y = THREE.MathUtils.lerp(
        stageRef.current.rotation.y,
        state.pointer.x * 0.2,
        1 - Math.exp(-3 * dt)
      );
    }
  });

  return (
    <group ref={stageRef}>
      {hasGlb ? (
        <Suspense fallback={null}>
          <GlbFitBoxBowl spinOffsetRef={spinOffsetRef} explodeRef={explodeRef} />
        </Suspense>
      ) : (
        <ProceduralFitBoxBowl
          bowlId={bowlId}
          palette={palette}
          explodeRef={explodeRef}
          lidCloseRef={lidCloseRef}
          spinOffsetRef={spinOffsetRef}
        />
      )}
    </group>
  );
}

export function FitBoxScene({ bowlId, palette, scrollStateRef }: FitBoxSceneProps) {
  const [hasGlb, setHasGlb] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/fitbox-bowl.glb', { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const contentType = res.headers.get('content-type') || '';
        const isHtmlFallback = contentType.includes('text/html');
        if (res.ok && !isHtmlFallback) {
          setHasGlb(true);
        }
      })
      .catch(() => {
        if (active) setHasGlb(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (contextLost) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300"
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        resize={{ scroll: false, debounce: { scroll: 50, resize: 120 } }}
        camera={{ position: [0, 0.65, 5.6], fov: 37 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          canvas.addEventListener('webglcontextlost', onLost, { once: true });
        }}
      >
        {/* Crisp soft commercial food-studio lighting matching the uploaded reference photo */}
        <ambientLight intensity={0.78} color="#FFF8F0" />
        <hemisphereLight args={['#FFFFFF', '#B2845D', 0.85]} />
        <directionalLight
          position={[4.2, 7.2, 5.5]}
          intensity={2.05}
          color="#FFF7EA"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        {/* Soft fill so kraft bowl & paneer shadow sides never go muddy */}
        <directionalLight position={[-4.5, 3.0, 4.0]} intensity={0.9} color="#FAF3E6" />
        {/* Delicate warm rim kicker for glossy tomato & pomegranate highlights */}
        <directionalLight position={[-3.5, 4.5, -4.5]} intensity={1.15} color="#FFDCA8" />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#FFFFFF"
            position={[0, 6, 3]}
            scale={[10, 5, 1]}
            rotation={[Math.PI / 2.6, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.6}
            color="#FFF2DC"
            position={[-5, 3, 4]}
            scale={4}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#E8BC8A"
            position={[5, 1, -2]}
            scale={[6, 4, 1]}
            rotation={[0, -Math.PI / 2, 0]}
          />
        </Environment>

        <SceneRig
          bowlId={bowlId}
          palette={palette}
          scrollStateRef={scrollStateRef}
          hasGlb={hasGlb}
          wrapperRef={wrapperRef}
        />

        <ContactShadows
          position={[0, -0.95, 0]}
          opacity={0.26}
          scale={9}
          blur={2.4}
          far={4.0}
          color="#4A2E1E"
        />
      </Canvas>
    </div>
  );
}

import React, { useEffect, useState, useRef, useLayoutEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  useAnimations,
  OrbitControls,
  Environment,
  Text,
  RoundedBox,
  Float,
} from "@react-three/drei";
import * as THREE from "three";
import { useViewportSize } from "@mantine/hooks";
import { DisclaimerOverlay } from "./Disclaimer";

type TimeBlockProps = {
  value: number;
  label: string;
  position: [number, number, number];
  colorTheme: string;
  isOverdue: boolean;
};
function TimeBlock({
  value,
  label,
  position,
  colorTheme,
  isOverdue,
}: TimeBlockProps) {
  const activeColor = colorTheme;
  const passiveColor = "#555555";

  const finalTextColor = isOverdue ? passiveColor : activeColor;
  const boxColor = "white";

  return (
    <group position={position}>
      <RoundedBox args={[0.7, 0.8, 0.1]} radius={0.05} smoothness={4}>
        <meshStandardMaterial
          color={boxColor}
          roughness={0.2}
          metalness={0.1}
        />
      </RoundedBox>

      <Text
        position={[0, 0.1, 0.06]}
        fontSize={0.3}
        font="/fonts/Geist.woff"
        color={finalTextColor}
        anchorX="center"
        anchorY="middle"
      >
        {value}
      </Text>

      <Text
        position={[0, -0.22, 0.06]}
        fontSize={0.08}
        color={isOverdue ? "#999" : "#888"}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {label}
      </Text>
    </group>
  );
}

type CountdownUnitProps = {
  targetDate: Date;
  title: string;
  position: [number, number, number];
  colorTheme?: string;
};
function CountdownUnit({
  targetDate,
  title,
  position,
  colorTheme = "#2983ff",
}: CountdownUnitProps) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      let difference = target - now;
      let overdue = false;

      if (difference < 0) {
        difference = Math.abs(difference);
        overdue = true;
      }

      setIsOverdue(overdue);

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ d: days, h: hours, m: minutes, s: seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const mainTitle = title;
  const subTitle = isOverdue ? "TELAH BERLALU SELAMA:" : "WAKTU TERSISA:";
  const outlineColor = isOverdue ? "#555" : colorTheme;

  return (
    <group position={position}>
      <Text
        position={[0, 0.85, 0]}
        fontSize={0.18}
        color="white"
        outlineWidth={0.02}
        outlineColor={outlineColor}
        anchorX="center"
        anchorY="middle"
      >
        {mainTitle}
      </Text>

      <Text
        position={[0, 0.6, 0]}
        fontSize={0.09}
        color="#333"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
      >
        {subTitle}
      </Text>

      <group position={[0, 0, 0]}>
        <TimeBlock
          value={timeLeft.d}
          label="HARI"
          position={[-1.2, 0, 0]}
          colorTheme={colorTheme}
          isOverdue={isOverdue}
        />
        <TimeBlock
          value={timeLeft.h}
          label="JAM"
          position={[-0.4, 0, 0]}
          colorTheme={colorTheme}
          isOverdue={isOverdue}
        />
        <TimeBlock
          value={timeLeft.m}
          label="MNT"
          position={[0.4, 0, 0]}
          colorTheme={colorTheme}
          isOverdue={isOverdue}
        />
        <TimeBlock
          value={timeLeft.s}
          label="DTK"
          position={[1.2, 0, 0]}
          colorTheme={colorTheme}
          isOverdue={isOverdue}
        />
      </group>
    </group>
  );
}

type ModelProps = {
  position: [number, number, number];
  scale: number;
  rotateScale: number;
};
function Model({ position, scale, rotateScale }: ModelProps) {
  const { scene, animations } = useGLTF("/models/masjid.glb");
  const { actions, mixer } = useAnimations(animations, scene);
  const modelRef = useRef<THREE.Group>(null);
  const [isReady, setIsReady] = useState(false);

  const [clippingPlane] = useState(
    () => new THREE.Plane(new THREE.Vector3(0, 0.3, 0), 0),
  );

  useLayoutEffect(() => {
    if (!modelRef.current) return;
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          materials.forEach((mat) => {
            mat.clippingPlanes = [clippingPlane];
            mat.clipShadows = true;
          });
        }
      }
    });
    modelRef.current.updateMatrixWorld();
    const localPlane = new THREE.Plane(new THREE.Vector3(0, 0.3, 0), 0.8);
    clippingPlane.copy(localPlane).applyMatrix4(modelRef.current.matrixWorld);
    setIsReady(true);
  }, [scene, clippingPlane]);

  useFrame(() => {
    if (!modelRef.current) return;
    const localPlane = new THREE.Plane(new THREE.Vector3(0, 0.3, 0), 0.8);
    clippingPlane.copy(localPlane).applyMatrix4(modelRef.current.matrixWorld);
  });

  useEffect(() => {
    if (animations.length > 0 && mixer) {
      const action = actions[animations[0].name];
      if (action) {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
        let isReversing = false;
        let pauseTimeout: number;
        const onFinished = () => {
          const delay = isReversing ? 1000 : 10000;
          pauseTimeout = setTimeout(() => {
            if (isReversing) {
              action.timeScale = 1;
              action.reset();
              action.play();
              isReversing = false;
            } else {
              action.paused = false;
              action.timeScale = -1;
              action.play();
              isReversing = true;
            }
          }, delay);
        };
        mixer.addEventListener("finished", onFinished);
        return () => {
          mixer.removeEventListener("finished", onFinished);
          clearTimeout(pauseTimeout);
        };
      }
    }
  }, [actions, animations, mixer, scene]);

  return (
    <primitive
      ref={modelRef}
      object={scene}
      position={position}
      scale={scale}
      rotation={[0, Math.PI / rotateScale, 0]}
      visible={isReady}
    />
  );
}

type ResponsiveSceneProps = {
  isMobile: boolean;
};
function ResponsiveScene({ isMobile }: ResponsiveSceneProps) {
  const textGroupPos = isMobile ? [0, 1.8, 0] : [-3, 0, 0];
  const modelPos = isMobile ? [0, -3, 0] : [3, -2, 0];
  const modelScale = isMobile ? 0.45 : 0.6;
  const rotateScale = isMobile ? -5 : -4;

  return (
    <>
      <group position={textGroupPos as any}>
        <Float speed={2} rotationIntensity={0.05} floatIntensity={0.1}>
          <CountdownUnit
            targetDate={new Date(2026, 1, 17, 18, 6, 0)}
            title="Ramadhan 1447H"
            position={[0, 0.9, 0]}
            colorTheme="#2983ff"
          />

          <CountdownUnit
            targetDate={new Date(2026, 2, 19, 17, 53, 0)}
            title="Idul Fitri 1447H"
            position={[0, -0.9, 0]}
            colorTheme="#ff8800"
          />
        </Float>
      </group>
      <Model
        position={modelPos as any}
        scale={modelScale}
        rotateScale={rotateScale}
      />
    </>
  );
}

export default function App() {
  const viewport = useViewportSize();
  const isMobile = viewport.width < 7 || viewport.width < viewport.height;

  const fov = isMobile ? 45 : 40;

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: fov }}
        dpr={window.devicePixelRatio}
        gl={{ localClippingEnabled: true }}
        shadows
      >
        <color attach="background" args={["#bfe3dd"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={1} castShadow />
        <Environment preset="city" />
        <React.Suspense fallback={null}>
          <ResponsiveScene isMobile={isMobile} />
        </React.Suspense>
        <OrbitControls
          enablePan={false}
          enableDamping={true}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
      <DisclaimerOverlay isMobile={isMobile} />
    </div>
  );
}

useGLTF.preload("/models/masjid.glb");

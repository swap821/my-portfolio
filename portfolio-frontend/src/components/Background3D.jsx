import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

const StarLayers = () => {
  const layer1Ref = useRef();
  const layer2Ref = useRef();
  const layer3Ref = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });
  const isVisible = useRef(true);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    
    const handleVisibilityChange = () => {
      isVisible.current = document.visibilityState === 'visible';
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useFrame((state, delta) => {
    if (!isVisible.current) return;

    const mX = mouseRef.current.x;
    const mY = mouseRef.current.y;

    // Smooth limits on delta to avoid huge jumps on tab switch
    const dt = Math.min(delta, 0.1);

    // Layer 1 - Distant (Slow base rotation + minimal parallax)
    if (layer1Ref.current) {
      layer1Ref.current.rotation.x -= dt * 0.01;
      layer1Ref.current.rotation.y -= dt * 0.015;
      
      const targetX = mX * 0.5;
      const targetY = mY * 0.5;
      layer1Ref.current.position.x += (targetX - layer1Ref.current.position.x) * 0.02;
      layer1Ref.current.position.y += (targetY - layer1Ref.current.position.y) * 0.02;
    }

    // Layer 2 - Mid (Medium base rotation + moderate parallax)
    if (layer2Ref.current) {
      layer2Ref.current.rotation.x -= dt * 0.015;
      layer2Ref.current.rotation.y -= dt * 0.02;

      const targetX = mX * 1.0;
      const targetY = mY * 1.0;
      layer2Ref.current.position.x += (targetX - layer2Ref.current.position.x) * 0.03;
      layer2Ref.current.position.y += (targetY - layer2Ref.current.position.y) * 0.03;
    }

    // Layer 3 - Close (Fast base rotation + higher parallax)
    if (layer3Ref.current) {
      layer3Ref.current.rotation.x -= dt * 0.02;
      layer3Ref.current.rotation.y -= dt * 0.03;

      const targetX = mX * 2.0;
      const targetY = mY * 2.0;
      layer3Ref.current.position.x += (targetX - layer3Ref.current.position.x) * 0.05;
      layer3Ref.current.position.y += (targetY - layer3Ref.current.position.y) * 0.05;
    }
  });

  return (
    <group>
      <group ref={layer1Ref}>
        <Stars radius={100} depth={100} count={2000} factor={2} saturation={0} fade speed={1} />
      </group>
      <group ref={layer2Ref}>
        <Stars radius={80} depth={50} count={1500} factor={4} saturation={0} fade speed={1.5} />
      </group>
      <group ref={layer3Ref}>
        <Stars radius={50} depth={20} count={1000} factor={6} saturation={0} fade speed={2} />
      </group>
    </group>
  );
};

const NebulaGlow = () => {
  return (
    <>
      <mesh position={[-15, 10, -30]}>
        <sphereGeometry args={[20, 32, 32]} />
        <meshBasicMaterial color="#3b0764" transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[20, -10, -40]}>
        <sphereGeometry args={[25, 32, 32]} />
        <meshBasicMaterial color="#1e3a8a" transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0, -20, -50]}>
        <sphereGeometry args={[30, 32, 32]} />
        <meshBasicMaterial color="#4c1d95" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </>
  );
};

const Background3D = () => {
  const [frameloop, setFrameloop] = useState('always');

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setFrameloop('demand');
      } else {
        setFrameloop('always');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen pointer-events-none -z-10 bg-[#030014]">
      <Canvas camera={{ position: [0, 0, 1] }} dpr={[1, 1.5]} frameloop={frameloop}>
        <ambientLight intensity={0.5} />
        <StarLayers />
        <NebulaGlow />
      </Canvas>
    </div>
  );
};

export default Background3D;
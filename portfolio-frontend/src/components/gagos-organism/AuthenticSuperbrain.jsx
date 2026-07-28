import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense } from 'react';
import * as THREE from 'three';
import AccretionCore from './AccretionCore';
import CosmicBackground from './CosmicBackground';
import NervousSystem from './NervousSystem';

const TAU = Math.PI * 2;

// --- Inner Core Brain Sphere (GLSL Shader) ---
const CORTEX_VERTEX = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;
  uniform float uBreath;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    float breathScale = 1.0 + uBreath * 0.012;
    vec3 pos = position * breathScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CORTEX_FRAGMENT = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;
  uniform float uBreath;
  uniform float uBurst;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8));
    float diffuse = max(dot(N, lightDir), 0.0);

    // Rim / fresnel glow
    vec3 viewDir = normalize(-vPosition);
    float rim = pow(1.0 - abs(dot(N, viewDir)), 3.5);

    // Voronoi-ish pulsing surface
    float pulse = sin(uTime * 0.8 + vPosition.y * 6.0) * 0.5 + 0.5;

    vec3 baseColor = vec3(0.05, 0.03, 0.12);
    vec3 rimColor = mix(vec3(0.3, 0.1, 0.9), vec3(0.1, 0.6, 1.0), pulse);
    rimColor = mix(rimColor, vec3(1.0, 0.4, 0.6), uBurst * 0.5);

    vec3 finalColor = baseColor + rimColor * rim * (1.2 + uBreath * 0.6 + uBurst * 0.8);
    finalColor += vec3(0.02, 0.08, 0.15) * diffuse;

    float alpha = 0.88 + rim * 0.1;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function BrainCore() {
  const meshRef = useRef(null);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uBreath: { value: 0.5 },
    uBurst: { value: 0.3 },
  }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    uniforms.uTime.value = t;
    // Organic breath: slow, asymmetric
    uniforms.uBreath.value = Math.sin(t * 0.6) * 0.5 + 0.5 + Math.sin(t * 0.23) * 0.15;
    // Occasional burst
    uniforms.uBurst.value = Math.max(0, Math.sin(t * 0.18) * 0.4);
  });

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <icosahedronGeometry args={[1.5, 5]} />
      <shaderMaterial
        vertexShader={CORTEX_VERTEX}
        fragmentShader={CORTEX_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={true}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

// Inner orbiting sparks (NeuralAura stand-in)
function NeuralSparks() {
  const count = 60;
  const groupRef = useRef(null);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * TAU;
      const r = 1.5 + Math.random() * 0.4;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, [count]);

  const colors = useMemo(() => {
    const col = new Float32Array(count * 3);
    const palette = [
      [0.25, 0.91, 1.0],
      [0.61, 0.23, 1.0],
      [0.9, 0.17, 0.83],
      [0.1, 0.83, 0.94],
    ];
    for (let i = 0; i < count; i++) {
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    return col;
  }, [count]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15;
      groupRef.current.rotation.x = clock.elapsedTime * 0.07;
    }
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.04}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

// Camera drift for idle "voyage" feel
function CameraVoyage() {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    camera.position.x = Math.sin(t * 0.1) * 0.5;
    camera.position.y = Math.cos(t * 0.08) * 0.3;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function AuthenticSuperbrain() {
  return (
    <div className="w-full h-full min-h-[420px] lg:min-h-[500px] relative">
      <Canvas
        camera={{ position: [0, 1.5, 9], fov: 48 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.2} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#a855f7" />
        <pointLight position={[-5, -3, -5]} intensity={0.8} color="#3b82f6" />
        <pointLight position={[0, -4, 3]} intensity={0.5} color="#ec4899" />

        <Suspense fallback={null}>
          <CameraVoyage />
          <CosmicBackground />
          <NervousSystem />
          <AccretionCore activity={0.85} />
          <NeuralSparks />
          <BrainCore />
        </Suspense>
      </Canvas>
    </div>
  );
}

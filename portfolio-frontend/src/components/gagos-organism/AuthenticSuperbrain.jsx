import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import BrainModel from './BrainModel';
import AccretionCore from './AccretionCore';
import CosmicBackground from './CosmicBackground';

// Pre-warm the GLB loader
useGLTF.preload('/models/brain.glb');

// ---------------------------------------------------------------------------
// Shared CognitionUniforms — phase-locked across ALL layers, written once/frame
// ---------------------------------------------------------------------------
function createCognitionUniforms() {
  return {
    uTime:        { value: 0 },
    uBreath:      { value: 0.5 },
    uRimGain:     { value: 1.4 },
    uSssScale:    { value: 0.9 },
    uCoreGain:    { value: 0.18 },
    uBurst:       { value: 0 },
    uBackLightDir:{ value: new THREE.Vector3(0,0.1,-1).normalize() },
    uModeTint:    { value: new THREE.Color('#10164a') },
    uWaveOrigins: { value: [new THREE.Vector3(0,10,0), new THREE.Vector3(0,10,0), new THREE.Vector3(0,10,0)] },
    uWaveTimes:   { value: [-10, -10, -10] },
    uHold:        { value: 0 },
  };
}

// Module-level so scene mounts once — not a hook violation
const SCENE_UNIFORMS = createCognitionUniforms();

// ---------------------------------------------------------------------------
// Uniform master writer — ticks every frame to animate breath/burst
// ---------------------------------------------------------------------------
function UniformMaster() {
  const waveScheduleRef = useRef({ nextAt: 0, slotIndex: 0 });

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;

    // Asymmetric systolic breath
    SCENE_UNIFORMS.uTime.value  = t;
    SCENE_UNIFORMS.uBreath.value = Math.max(0,
      Math.sin(t * 0.63) * 0.5 + 0.5 +
      Math.sin(t * 0.23) * 0.18 +
      Math.sin(t * 1.1)  * 0.04
    );

    // Occasional burst
    SCENE_UNIFORMS.uBurst.value = Math.max(0, Math.sin(t * 0.18) * 0.35);

    // Wave scheduler: fire a random thought-wave every 4-8 s (attracts idle mode)
    const ws = waveScheduleRef.current;
    if (t >= ws.nextAt) {
      const slot = ws.slotIndex % 3;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 0.35 + Math.random() * 0.15;
      SCENE_UNIFORMS.uWaveOrigins.value[slot].set(
        0 + Math.sin(phi) * Math.cos(theta) * r,
        0.2 + Math.cos(phi) * 0.4 * r,
        0.06 + Math.sin(phi) * Math.sin(theta) * r,
      );
      SCENE_UNIFORMS.uWaveTimes.value[slot] = t;
      ws.slotIndex++;
      ws.nextAt = t + 4 + Math.random() * 4;
    }
  });

  return null;
}

// ---------------------------------------------------------------------------
// Camera — replicates the gag-orchestrator's cinematic drift
// ---------------------------------------------------------------------------
function CameraDrift() {
  useFrame(({ camera, clock }, delta) => {
    const t = clock.elapsedTime;
    const orbitAngle  = t * 0.015;
    const orbitRadius = 0.35;

    const targetX = Math.sin(orbitAngle) * orbitRadius + Math.sin(t * 0.16) * 0.24;
    const targetY = 1.2 + Math.cos(t * 0.2) * 0.25;
    const targetZ = 7.5 + Math.cos(orbitAngle) * orbitRadius;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 1.8, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 1.8, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.8, delta);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

// ---------------------------------------------------------------------------
// Main exported canvas
// ---------------------------------------------------------------------------
export default function AuthenticSuperbrain() {
  return (
    <div className="w-full h-full min-h-[460px] lg:min-h-[560px] relative">
      <Canvas
        camera={{ position: [0, 0.8, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.4 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        {/* Lights — boosted for Voronoi glow visibility */}
        <ambientLight intensity={0.35} />
        <pointLight position={[5, 7, 5]}    intensity={4}   color="#c084fc" />
        <pointLight position={[-5, -4, -4]} intensity={2}   color="#3b82f6" />
        <pointLight position={[0, -6, 4]}   intensity={1.2} color="#ec4899" />
        <pointLight position={[0, 8, 2]}    intensity={1.5} color="#e0f2fe" />

        <Suspense fallback={null}>
          {/* Uniform master: writes once per frame, shared by all layers */}
          <UniformMaster />
          <CameraDrift />

          {/* Layer 1: Knowledge glyph starfield voyaging past the camera */}
          <CosmicBackground />

          {/* Layer 2: Accretion disk (the brain's stomach, inflow physics) */}
          <AccretionCore activity={0.85} />

          {/* Layer 3: Real anatomical brain GLB with Voronoi GLSL cortex,
              region vertex colors, casing shader, and CorticalSignals fireflies */}
          <BrainModel uniforms={SCENE_UNIFORMS} />

          {/* Post-processing: bloom to push emissive regions over 1.0 into HDR glow */}
          <EffectComposer>
            <Bloom
              intensity={2.2}
              luminanceThreshold={0.3}
              luminanceSmoothing={0.85}
              mipmapBlur
              radius={0.8}
            />
            <ChromaticAberration
              blendFunction={BlendFunction.NORMAL}
              offset={[0.0012, 0.0012]}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}

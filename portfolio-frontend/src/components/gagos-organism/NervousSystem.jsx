import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// --- Sovereign Wire Colors ---
const COLORS = [
  new THREE.Color('#40e8ff'), // Cyan
  new THREE.Color('#e62bd4'), // Neon Pink
  new THREE.Color('#9b3bff'), // Deep Violet
  new THREE.Color('#19d4f0'), // Bright Blue
  new THREE.Color('#ffffff'), // White
];

const WIRE_VERTEX = `
  uniform float uTime;
  
  attribute vec3 aWireColor;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aPulse;

  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDirV;
  varying vec3 vColor;
  varying float vPhase;
  varying float vSpeed;
  varying float vPulse;

  void main() {
    vUv = uv;
    vColor = aWireColor;
    vPhase = aPhase;
    vSpeed = aSpeed;
    vPulse = aPulse;
    vNormalV = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDirV = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const WIRE_FRAGMENT = `
  uniform float uTime;
  uniform float uBurst;

  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDirV;
  varying vec3 vColor;
  varying float vPhase;
  varying float vSpeed;
  varying float vPulse;

  void main() {
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(vViewDirV);
    float dotNV = abs(dot(N, V));
    float fresnel = pow(1.0 - dotNV, 2.0);
    vec3 wireColor = vColor * (0.8 + fresnel * 0.5);
    float flow = fract(vUv.x * 4.0 - uTime * vSpeed + vPhase);
    float packet = smoothstep(0.85, 0.95, flow) * smoothstep(1.0, 0.95, flow);
    float breath = sin(uTime * 2.0 - vUv.x * 5.0 + vPhase) * 0.5 + 0.5;
    vec3 finalColor = wireColor;
    finalColor += vColor * packet * 1.5;
    finalColor += vColor * breath * vPulse * 0.8;
    finalColor *= (1.0 + uBurst * 1.0);
    if (vUv.x < 0.005 || vUv.x > 0.995) discard;
    gl_FragColor = vec4(finalColor, 0.95);
  }
`;

const WIRE_BURST_UNIFORM = { value: 0.2 };

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWireGeometry(rng, wireCount = 24) {
  const geoms = [];

  for (let w = 0; w < wireCount; w++) {
    const segments = 12;
    const pts = [];
    // Generate a spiraling tendril from the center outward
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      const angle = t * Math.PI * 2 * (1.2 + rng() * 0.8) + rng() * Math.PI * 2;
      const r = t * (2.5 + rng() * 1.5);
      const x = Math.cos(angle) * r;
      const y = (rng() - 0.5) * 2.5 * t;
      const z = Math.sin(angle) * r;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeSegments = 40;
    const tubeRadius = 0.012 + rng() * 0.016;
    const geom = new THREE.TubeGeometry(curve, tubeSegments, tubeRadius, 5, false);

    const count = geom.attributes.position.count;
    const wireColors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const pulses = new Float32Array(count);

    const color = COLORS[Math.floor(rng() * COLORS.length)];
    const phase = rng() * Math.PI * 2;
    const speed = 0.4 + rng() * 0.8;
    const pulse = 0.3 + rng() * 0.7;

    for (let i = 0; i < count; i++) {
      wireColors[i * 3] = color.r;
      wireColors[i * 3 + 1] = color.g;
      wireColors[i * 3 + 2] = color.b;
      phases[i] = phase;
      speeds[i] = speed;
      pulses[i] = pulse;
    }

    geom.setAttribute('aWireColor', new THREE.BufferAttribute(wireColors, 3));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geom.setAttribute('aPulse', new THREE.BufferAttribute(pulses, 1));

    geoms.push(geom);
  }

  // Merge all geometries into one draw call
  const merged = mergeGeometries(geoms, false);
  geoms.forEach(g => g.dispose());
  return merged;
}

// Inline mergeGeometries (simplified, no mergeBufferGeometries from drei needed)
function mergeGeometries(geometries) {
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  const mergedColors = [];
  const mergedPhases = [];
  const mergedSpeeds = [];
  const mergedPulses = [];

  for (const geom of geometries) {
    const pos = geom.attributes.position?.array || [];
    const nrm = geom.attributes.normal?.array || [];
    const uv = geom.attributes.uv?.array || [];
    const col = geom.attributes.aWireColor?.array || [];
    const ph = geom.attributes.aPhase?.array || [];
    const sp = geom.attributes.aSpeed?.array || [];
    const pu = geom.attributes.aPulse?.array || [];

    mergedPositions.push(...pos);
    mergedNormals.push(...nrm);
    mergedUvs.push(...uv);
    mergedColors.push(...col);
    mergedPhases.push(...ph);
    mergedSpeeds.push(...sp);
    mergedPulses.push(...pu);
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mergedPositions), 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(mergedNormals), 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(mergedUvs), 2));
  merged.setAttribute('aWireColor', new THREE.BufferAttribute(new Float32Array(mergedColors), 3));
  merged.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(mergedPhases), 1));
  merged.setAttribute('aSpeed', new THREE.BufferAttribute(new Float32Array(mergedSpeeds), 1));
  merged.setAttribute('aPulse', new THREE.BufferAttribute(new Float32Array(mergedPulses), 1));
  return merged;
}

export default function NervousSystem() {
  const meshRef = useRef(null);

  const { geometry, uniforms } = useMemo(() => {
    const rng = createSeededRandom(0xdeadbeef);
    const geometry = buildWireGeometry(rng, 28);
    const uniforms = {
      uTime: { value: 0 },
      uBurst: WIRE_BURST_UNIFORM,
    };
    return { geometry, uniforms };
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={WIRE_VERTEX}
        fragmentShader={WIRE_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

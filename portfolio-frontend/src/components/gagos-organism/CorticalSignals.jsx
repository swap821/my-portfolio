import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

const TAU = Math.PI * 2;
const FIREFLY_COUNT = 320;
const NORMAL_LIFT = 0.004;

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

const THOUGHT_WAVE_GLSL = /* glsl */`
  uniform vec3 uWaveOrigins[3];
  uniform float uWaveTimes[3];

  float thoughtWave(vec3 p, float t, float sharpness) {
    float w = 0.0;
    for (int i = 0; i < 3; i++) {
      float age = t - uWaveTimes[i];
      float live = step(0.0, age) * (1.0 - smoothstep(5.0, 6.0, age));
      float a = clamp(age, 0.0, 6.0);
      float d = distance(p, uWaveOrigins[i]) * 3.02;
      float front = abs(d - a * 1.4) * sharpness;
      w += live * exp(-front * front) * exp(-a * 0.8);
    }
    return w;
  }
`;

const FIREFLY_VERTEX_SHADER = /* glsl */`
  ${THOUGHT_WAVE_GLSL}

  uniform float uTime;
  uniform float uActivity;
  uniform float uPixelRatio;

  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float flash = pow(0.5 + 0.5 * sin(uTime * aSpeed * 4.0 + aPhase), 8.0);
    float prox = clamp(thoughtWave(position, uTime, 3.0) * 1.6, 0.0, 1.0);
    flash *= 0.3 + 0.7 * prox;
    flash *= 0.7 + uActivity * 0.5;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = max(
      aSize * flash * 120.0 * uPixelRatio / max(2.0, -mvPosition.z),
      12.0 * uPixelRatio
    );
    gl_Position = projectionMatrix * mvPosition;
    vColor = aColor;
    vAlpha = flash;
  }
`;

const FIREFLY_FRAGMENT_SHADER = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;
    float glow = 1.0 - smoothstep(0.0, 0.5, dist);
    float core = 1.0 - smoothstep(0.0, 0.15, dist);
    vec3 finalColor = mix(vColor, vec3(1.0), core * 0.6);
    gl_FragColor = vec4(finalColor, vAlpha * glow);
  }
`;

export default function CorticalSignals({ activity = 0.8, source, uniforms, count = FIREFLY_COUNT }) {
  const materialRef = useRef(null);

  const fireflyGeometry = useMemo(() => {
    if (!source) return null;
    source.updateMatrixWorld(true);

    const seen = new Set();
    const meshes = [];
    source.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      if (seen.has(object.geometry)) return;
      seen.add(object.geometry);
      meshes.push(object);
    });

    if (meshes.length === 0) return null;

    const random = createSeededRandom(0x53594e41);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    const position = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const color = new THREE.Color();
    const normalMatrix = new THREE.Matrix3();

    const triangleCount = (mesh) => {
      const index = mesh.geometry.getIndex();
      return (index ? index.count : mesh.geometry.getAttribute('position').count) / 3;
    };
    const triangleTotal = meshes.reduce((sum, mesh) => sum + triangleCount(mesh), 0);

    let trianglesSeen = 0;
    let writeIndex = 0;
    meshes.forEach((mesh, meshIndex) => {
      trianglesSeen += triangleCount(mesh);
      const targetCount = meshIndex === meshes.length - 1
        ? count
        : Math.round(count * (trianglesSeen / Math.max(triangleTotal, 1)));

      const sampler = new MeshSurfaceSampler(mesh);
      sampler.randomFunction = random;
      sampler.build();
      normalMatrix.getNormalMatrix(mesh.matrixWorld);

      for (; writeIndex < targetCount; writeIndex++) {
        sampler.sample(position, normal, color);
        position.applyMatrix4(mesh.matrixWorld);
        normal.applyMatrix3(normalMatrix).normalize();
        position.addScaledVector(normal, NORMAL_LIFT);

        positions[writeIndex * 3] = position.x;
        positions[writeIndex * 3 + 1] = position.y;
        positions[writeIndex * 3 + 2] = position.z;
        colors[writeIndex * 3] = color.r;
        colors[writeIndex * 3 + 1] = color.g;
        colors[writeIndex * 3 + 2] = color.b;
        phases[writeIndex] = random() * TAU;
        speeds[writeIndex] = 0.55 + random() * 1.0;
        sizes[writeIndex] = 0.7 + random() * 0.6;
      }
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geometry;
  }, [source, count]);

  const fireflyUniforms = useMemo(() => ({
    uTime: uniforms.uTime,
    uWaveOrigins: uniforms.uWaveOrigins,
    uWaveTimes: uniforms.uWaveTimes,
    uActivity: { value: 0 },
    uPixelRatio: { value: 1 },
  }), [uniforms]);

  useEffect(() => {
    return () => { fireflyGeometry?.dispose(); };
  }, [fireflyGeometry]);

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uPixelRatio.value = state.viewport.dpr;
    material.uniforms.uActivity.value = THREE.MathUtils.damp(
      material.uniforms.uActivity.value,
      THREE.MathUtils.clamp(activity, 0, 1),
      4,
      delta,
    );
  });

  if (!fireflyGeometry) return null;

  return (
    <points geometry={fireflyGeometry} frustumCulled={false} renderOrder={3}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={FIREFLY_VERTEX_SHADER}
        fragmentShader={FIREFLY_FRAGMENT_SHADER}
        uniforms={fireflyUniforms}
        transparent
        depthWrite={false}
        depthTest
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

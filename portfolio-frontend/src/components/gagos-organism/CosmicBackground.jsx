import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// --- KNOWLEDGE GLYPH ATLAS GENERATOR ---
const GLYPHS = [
  '∑', '∆', '∞', '∫', 'π', 'Ω', 'α', 'β', 'µ', 'λ', 'θ', 'σ',
  '{', '}', '<', '>', '/', '\\', '&', '#', '@', '%', '!', '?',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'A', 'B', 'C', 'D', 'E', 'F', 'X', 'Y', 'Z',
  '+', '-', '=', '*', '^', '~', '|', ':', ';', '.', ',', '"'
];

const ATLAS_SIZE = 64;
const atlasChars = [];
for (let i = 0; i < ATLAS_SIZE; i++) {
  atlasChars.push(GLYPHS[i % GLYPHS.length]);
}

let glyphAtlasTexture = null;
function getGlyphAtlas() {
  if (!glyphAtlasTexture && typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    ctx.font = 'bold 50px "Space Mono", "Roboto Mono", "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    ctx.shadowBlur = 8;
    for (let i = 0; i < 64; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const char = atlasChars[i];
      const x = col * 64 + 32;
      const y = row * 64 + 32;
      ctx.fillText(char, x, y + 2);
    }
    glyphAtlasTexture = new THREE.CanvasTexture(canvas);
    glyphAtlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
    glyphAtlasTexture.magFilter = THREE.LinearFilter;
  }
  return glyphAtlasTexture;
}

const STARFIELD_TIME_UNIFORM = { value: 0 };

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

function Starfield({ count = 3000 }) {
  const pointsRef = useRef(null);

  const stars = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sprites = new Float32Array(count);
    const sizes = new Float32Array(count);
    const random = createSeededRandom(0x564f5941);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (random() - 0.5) * 140;
      positions[i * 3 + 1] = (random() - 0.5) * 140;
      positions[i * 3 + 2] = (random() - 0.5) * 140 - 35;

      const shade = random() * 0.4 + 0.6;
      colors[i * 3 + 0] = shade;
      colors[i * 3 + 1] = shade;
      colors[i * 3 + 2] = shade;

      sprites[i] = Math.floor(random() * 64);
      sizes[i] = random() * 2.0 + 0.5;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSpriteIndex', new THREE.BufferAttribute(sprites, 1));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geom;
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: STARFIELD_TIME_UNIFORM,
    uAtlas: { value: getGlyphAtlas() }
  }), []);

  useFrame((_, delta) => {
    STARFIELD_TIME_UNIFORM.value += delta * 1.0;
  });

  return (
    <points ref={pointsRef} geometry={stars}>
      <pointsMaterial
        vertexColors
        transparent
        depthWrite={false}
        sizeAttenuation={false}
        blending={THREE.AdditiveBlending}
        onBeforeCompile={(shader) => {
          shader.uniforms.uTime = uniforms.uTime;
          shader.uniforms.uAtlas = uniforms.uAtlas;

          shader.vertexShader = shader.vertexShader.replace(
            '#include <common>',
            `#include <common>
             uniform float uTime;
             attribute float aSpriteIndex;
             attribute float aSize;
             varying float vAlpha;
             varying float vSpriteIndex;
             varying float vPull;
            `
          );

          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vSpriteIndex = aSpriteIndex;
             float speed = 1.0 + (aSize * 0.2);
             transformed.z += uTime * speed;
             float range = 140.0;
             transformed.z = mod(transformed.z + 105.0, range) - 105.0;
             float distToCenter = length(transformed);
             float pull = smoothstep(25.0, 2.0, distToCenter);
             if (pull > 0.0) {
                 float snap = pow(pull, 1.5);
                 transformed = mix(transformed, vec3(0.0), snap);
             }
             vPull = pull;
             float cameraDistance = abs(transformed.z - 4.5);
             vAlpha = smoothstep(0.0, 10.0, cameraDistance);
            `
          );

          shader.vertexShader = shader.vertexShader.replace(
            'gl_PointSize = size;',
            `float distanceScale = clamp(20.0 / length(mvPosition.xyz), 0.2, 1.5);
             float finalSize = aSize * 15.0 * distanceScale;
             finalSize *= (1.0 - (vPull * 0.8));
             gl_PointSize = clamp(finalSize, 2.0, 24.0);`
          );

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <common>',
            `#include <common>
             uniform sampler2D uAtlas;
             uniform float uTime;
             varying float vAlpha;
             varying float vSpriteIndex;
             varying float vPull;
            `
          );

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             float cols = 8.0;
             float rows = 8.0;
             float col = mod(vSpriteIndex, cols);
             float row = floor(vSpriteIndex / cols);
             vec2 uv = gl_PointCoord;
             uv.x = (uv.x + col) / cols;
             uv.y = (uv.y + row) / rows;
             vec4 texColor = texture2D(uAtlas, uv);
             float alpha = texColor.a;
             alpha *= smoothstep(0.5, 0.42, length(gl_PointCoord - 0.5));
             if (alpha < 0.02) discard;
             vec3 finalColor = diffuseColor.rgb;
             float dissolve = 1.0 - smoothstep(0.4, 1.0, vPull);
             diffuseColor = vec4(finalColor, alpha * vAlpha * dissolve);
            `
          );
        }}
      />
    </points>
  );
}

export default function CosmicBackground() {
  return (
    <group>
      <Starfield count={3000} />
    </group>
  );
}

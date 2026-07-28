import * as THREE from 'three';
import { useMemo, useRef, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import CorticalSignals from './CorticalSignals';

// ---------------------------------------------------------------------------
// Region vertex color baking  (faithful port of SuperbrainScene.tsx)
// ---------------------------------------------------------------------------
const ANTERIOR_SIGN = +1;
const BRAIN_MIN = new THREE.Vector3(-0.379, -0.222, -0.439);
const BRAIN_MAX = new THREE.Vector3(0.382, 0.633, 0.553);

const REGION_FRONTAL_CORE    = new THREE.Color('#ff3b28');
const REGION_FRONTAL_EDGE    = new THREE.Color('#ff7a26');
const REGION_PARIETAL        = new THREE.Color('#19d4f0');
const REGION_TEMPORAL        = new THREE.Color('#36f07a');
const REGION_TEMPORAL_LIME   = new THREE.Color('#a8e62b');
const REGION_OCCIPITAL       = new THREE.Color('#9b3bff');
const REGION_OCCIPITAL_HOT   = new THREE.Color('#e62bd4');
const REGION_CEREBELLUM      = new THREE.Color('#6a35ff');
const REGION_LUMINANCE_FLOOR = 0.12;
const CAVITY_DARKEN          = 0.52;

function hash3(ix, iy, iz) {
  let n = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function valueNoise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const sz = fz * fz * (3 - 2 * fz);
  const c000 = hash3(ix,iy,iz),     c100 = hash3(ix+1,iy,iz);
  const c010 = hash3(ix,iy+1,iz),   c110 = hash3(ix+1,iy+1,iz);
  const c001 = hash3(ix,iy,iz+1),   c101 = hash3(ix+1,iy,iz+1);
  const c011 = hash3(ix,iy+1,iz+1), c111 = hash3(ix+1,iy+1,iz+1);
  const x00 = c000+(c100-c000)*sx, x10 = c010+(c110-c010)*sx;
  const x01 = c001+(c101-c001)*sx, x11 = c011+(c111-c011)*sx;
  const y0 = x00+(x10-x00)*sy,     y1 = x01+(x11-x01)*sy;
  return y0+(y1-y0)*sz;
}
function fbm3(x, y, z) {
  const n = valueNoise3(x,y,z)*0.5 + valueNoise3(x*2.03+17.1,y*2.03+9.7,z*2.03+31.4)*0.25 + valueNoise3(x*4.07+47.2,y*4.07+71.3,z*4.07+5.9)*0.125;
  return n/0.875 - 0.5;
}
const smoothstepJS = (e0, e1, v) => { const t = THREE.MathUtils.clamp((v-e0)/(e1-e0),0,1); return t*t*(3-2*t); };

function applyRegionVertexColors(root) {
  root.updateMatrixWorld(true);
  const center = new THREE.Vector3().addVectors(BRAIN_MIN, BRAIN_MAX).multiplyScalar(0.5);
  const halfExtents = new THREE.Vector3().subVectors(BRAIN_MAX, BRAIN_MIN).multiplyScalar(0.5);
  const halfZ = halfExtents.z, spanY = BRAIN_MAX.y - BRAIN_MIN.y;
  const v = new THREE.Vector3(), out = new THREE.Color();
  const frontal = new THREE.Color(), temporal = new THREE.Color(), occipital = new THREE.Color();

  const seen = new Set();
  const entries = [];
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry;
    if (seen.has(geometry)) return;
    seen.add(geometry);
    entries.push({ geometry, matrixWorld: object.matrixWorld });
  });

  // Pass 1 — shell radii
  const shellRadii = [];
  let radiusSum = 0, vertexCount = 0;
  for (const { geometry, matrixWorld } of entries) {
    const position = geometry.getAttribute('position');
    const radii = new Float32Array(position.count);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrixWorld);
      const rx = (v.x-center.x)/halfExtents.x, ry = (v.y-center.y)/halfExtents.y, rz = (v.z-center.z)/halfExtents.z;
      radii[i] = Math.sqrt(rx*rx+ry*ry+rz*rz);
      radiusSum += radii[i];
    }
    vertexCount += position.count;
    shellRadii.push(radii);
  }
  const meanRadius = vertexCount > 0 ? radiusSum / vertexCount : 1;

  // Pass 2 — bake colors
  entries.forEach(({ geometry, matrixWorld }, entryIndex) => {
    const position = geometry.getAttribute('position');
    const radii = shellRadii[entryIndex];
    const colors = new Float32Array(position.count * 3);
    const objectPositions = new Float32Array(position.count * 3);

    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrixWorld);
      objectPositions[i*3]=v.x; objectPositions[i*3+1]=v.y; objectPositions[i*3+2]=v.z;

      const az = (ANTERIOR_SIGN*(v.z-center.z))/halfZ;
      const h  = (v.y-BRAIN_MIN.y)/spanY;
      const n1 = fbm3(v.x*7,v.y*7,v.z*7);
      const n2 = fbm3(v.x*5+93.7,v.y*5+11.3,v.z*5+57.9);
      const azn = az+n1*0.34, hn = h+n2*0.22;

      const lowRear     = smoothstepJS(0.12,0.55,-azn)*smoothstepJS(0.42,0.12,hn);
      const wFrontal    = smoothstepJS(0.22,0.62,azn)*(1-smoothstepJS(0.55,0.85,hn)*0.8);
      const ventral     = smoothstepJS(0.3,0.04,hn)*(1-wFrontal*0.6);
      const wCerebellum = lowRear*1.4+ventral*1.1;
      const wOccipital  = smoothstepJS(0.0,0.45,-azn)*(1-lowRear*0.85)*1.6;
      const wParietal   = smoothstepJS(0.46,0.78,hn)*(1-wFrontal*0.45)*(1-smoothstepJS(0.1,0.5,-azn)*0.7)*1.7;
      const wTemporal   = Math.max((1-smoothstepJS(0.05,0.45,Math.abs(azn)))*smoothstepJS(0.78,0.3,hn), 0.02);

      frontal.lerpColors(REGION_FRONTAL_EDGE,  REGION_FRONTAL_CORE, smoothstepJS(0.1,0.65,azn));
      temporal.lerpColors(REGION_TEMPORAL,     REGION_TEMPORAL_LIME, smoothstepJS(0.45,0.18,hn));
      occipital.lerpColors(REGION_OCCIPITAL,   REGION_OCCIPITAL_HOT, smoothstepJS(0.75,0.25,hn));

      const pF=Math.pow(wFrontal,2.6), pP=Math.pow(wParietal,2.6), pT=Math.pow(wTemporal,2.6);
      const pO=Math.pow(wOccipital,2.6), pC=Math.pow(wCerebellum,2.6);
      const total = pF+pP+pT+pO+pC;
      out.setRGB(
        (frontal.r*pF+REGION_PARIETAL.r*pP+temporal.r*pT+occipital.r*pO+REGION_CEREBELLUM.r*pC)/total,
        (frontal.g*pF+REGION_PARIETAL.g*pP+temporal.g*pT+occipital.g*pO+REGION_CEREBELLUM.g*pC)/total,
        (frontal.b*pF+REGION_PARIETAL.b*pP+temporal.b*pT+occipital.b*pO+REGION_CEREBELLUM.b*pC)/total,
      );

      const lum = out.r*0.2126+out.g*0.7152+out.b*0.0722;
      if (lum < REGION_LUMINANCE_FLOOR) {
        if (lum < 1e-4) out.copy(REGION_CEREBELLUM);
        else out.multiplyScalar(REGION_LUMINANCE_FLOOR/lum);
      }

      const depth = smoothstepJS(meanRadius*1.06, meanRadius*0.84, radii[i]);
      const ao = 1 - depth*(1-CAVITY_DARKEN);

      colors[i*3]=out.r*ao; colors[i*3+1]=out.g*ao; colors[i*3+2]=out.b*ao;
    }
    geometry.setAttribute('color',     new THREE.BufferAttribute(colors,          3));
    geometry.setAttribute('objectPos', new THREE.BufferAttribute(objectPositions, 3));
  });
}

// ---------------------------------------------------------------------------
// Casing / energy skin shaders (faithful port)
// ---------------------------------------------------------------------------
const CASING_VERTEX_SHADER = /* glsl */`
  varying vec3 vNormalV;
  varying vec3 vViewDirV;
  void main() {
    vNormalV = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDirV = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;
const CASING_FRAGMENT_SHADER = /* glsl */`
  uniform float uTime;
  uniform float uHold;
  varying vec3 vNormalV;
  varying vec3 vViewDirV;
  void main() {
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(vViewDirV);
    float fres = pow(1.0 - clamp(dot(N,V),0.0,1.0), 3.0);
    vec3 glowColor = mix(vec3(0.0,0.8,1.0), vec3(1.0,0.62,0.22), uHold);
    vec3 irid = 0.5 + 0.5*cos(6.28318*(fres*1.5 + uTime*0.1 + vec3(0.0,0.33,0.67)));
    vec3 emission = mix(glowColor, irid, 0.5)*fres*3.0;
    float ign = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715))));
    emission += (ign-0.5)/255.0;
    float alpha = fres*0.4;
    gl_FragColor = vec4(emission, alpha);
  }
`;

// ---------------------------------------------------------------------------
// BrainModel component
// ---------------------------------------------------------------------------
const BRAIN_SCALE = 3.02;
const FORWARD_LEAN = 0.05;
const BANK_GAIN = 0.633;

function brainDriftX(t) { return Math.sin(t*0.16)*0.24+Math.cos(t*0.09)*0.1; }
function brainDriftVelocityX(t) { return Math.cos(t*0.16)*0.0384-Math.sin(t*0.09)*0.009; }

export default function BrainModel({ uniforms }) {
  const groupRef = useRef(null);
  const attendRef = useRef({ x: 0, y: 0 });
  const { scene } = useGLTF('/models/brain.glb');

  const brainAsset = useMemo(() => {
    const clone = scene.clone(true);
    applyRegionVertexColors(clone);

    const mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      color: 0x010308,
      roughness: 0.2,
      metalness: 0.1,
      emissive: 0x000000,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uHold = uniforms.uHold;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>\n varying vec3 vLocalPos;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n vLocalPos = position * 2.0;`
      );

      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uTime;
        uniform float uHold;
        varying vec3 vLocalPos;
        vec3 hash33(vec3 p) {
          p = vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));
          return fract(sin(p)*43758.5453123);
        }
        float voronoi(vec3 x) {
          vec3 p=floor(x); vec3 f=fract(x); float res=100.0;
          for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
            vec3 b=vec3(float(i),float(j),float(k));
            vec3 h=hash33(p+b);
            vec3 anim = 0.5+0.5*sin(uTime*1.2+6.2831*h);
            vec3 r=vec3(b)-f+anim; float d=dot(r,r);
            if(d<res) res=d;
          }
          return sqrt(res);
        }
        float microDetail(vec3 pos) {
          float scale=0.6;
          float v1=voronoi(pos*scale);
          float v2=voronoi(pos*scale*2.0+vec3(v1));
          float webbing=v1*0.7+v2*0.3;
          return smoothstep(0.4,0.8,webbing);
        }
      `);

      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        float gNeuralWeb = microDetail(vLocalPos);
        float h = gNeuralWeb * 0.015;
        vec3 vSigmaX = dFdx(vViewPosition); vec3 vSigmaY = dFdy(vViewPosition); vec3 vN = normal;
        vec3 R1 = cross(vSigmaY,vN); vec3 R2 = cross(vN,vSigmaX);
        float fDet = dot(vSigmaX,R1);
        float vGradX = dFdx(h); float vGradY = dFdy(h);
        vec3 vGrad = sign(fDet)*(vGradX*R1+vGradY*R2);
        normal = normalize(abs(fDet)*vN-vGrad);
      `);

      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = vec3(0.01,0.02,0.04);
      `);

      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float cDetail = gNeuralWeb;
        vec3 safeColor = vColor.rgb;
        totalEmissiveRadiance += safeColor * pow(cDetail,1.5) * 4.0;
        vec3 viewDir2 = normalize(vViewPosition);
        vec3 geomNormal2 = normalize(vNormal);
        float fresnel2 = pow(1.0-max(dot(viewDir2,geomNormal2),0.0),2.5);
        float pulse = sin(uTime*2.0)*0.5+0.5;
        float pulseMix = mix(mix(0.7,1.5,pulse),1.25,uHold);
        totalEmissiveRadiance += safeColor * fresnel2 * 2.0 * pulseMix;
        vec3 holdTone = vec3(1.0,0.62,0.22);
        totalEmissiveRadiance = mix(totalEmissiveRadiance, totalEmissiveRadiance*holdTone+holdTone*0.05, uHold*0.85);
      `);
    };
    mat.customProgramCacheKey = () => 'superbrain_v6_high';

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) object.material = mat;
    });

    return { object: clone, material: mat };
  }, [scene, uniforms]);

  const casingAsset = useMemo(() => {
    const clone = brainAsset.object.clone(true);
    const mats = [];
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uHold: uniforms.uHold },
        vertexShader: CASING_VERTEX_SHADER,
        fragmentShader: CASING_FRAGMENT_SHADER,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      object.material = mat;
      mats.push(mat);
      object.renderOrder = 2;
    });
    return { object: clone, materials: mats };
  }, [brainAsset, uniforms]);

  useEffect(() => {
    return () => {
      brainAsset.material?.dispose();
      casingAsset.materials.forEach(m => m.dispose());
    };
  }, [brainAsset, casingAsset]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (!groupRef.current) return;

    const scale = BRAIN_SCALE;
    const damped = THREE.MathUtils.damp(groupRef.current.scale.x, scale, 2.4, delta);
    groupRef.current.scale.setScalar(damped);

    groupRef.current.rotation.y = -0.78 + Math.sin(time*0.11)*0.22 + Math.sin(time*0.31)*0.04;
    groupRef.current.rotation.x = FORWARD_LEAN + Math.sin(time*0.21)*0.065 + Math.cos(time*0.13)*0.025;
    groupRef.current.rotation.z = Math.sin(time*0.17)*0.045 + Math.cos(time*0.11)*0.02 - brainDriftVelocityX(time)*BANK_GAIN;

    groupRef.current.position.x = brainDriftX(time);
    groupRef.current.position.y = 0.12 + Math.cos(time*0.2)*0.14 + Math.sin(time*0.14)*0.07;

    const attend = attendRef.current;
    attend.x = THREE.MathUtils.damp(attend.x, state.pointer.x, 1.6, delta);
    attend.y = THREE.MathUtils.damp(attend.y, state.pointer.y, 1.6, delta);
    groupRef.current.rotation.y += attend.x * 0.035;
    groupRef.current.rotation.x += -attend.y * 0.022;
  });

  return (
    <group ref={groupRef} rotation={[0.04, -0.82, 0]} position={[0, -0.35, -1.2]}>
      <primitive object={brainAsset.object} />
      <primitive object={casingAsset.object} scale={1.004} />
      <CorticalSignals
        activity={0.85}
        source={brainAsset.object}
        uniforms={uniforms}
        count={320}
      />
    </group>
  );
}

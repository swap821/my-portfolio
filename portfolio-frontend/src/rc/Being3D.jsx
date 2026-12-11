import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SEATS } from './data';
import { BRAIN_CENTER, makeOrganism, seatPoint } from './organism';

/* The desktop GAGOS being: the same generated organism as the drawing, as a
   live point field. Soft additive points, a slow breathing drift, a halo that
   takes the trust level's colour, and vertebra seats you can pick. */

const FLAG_COLOURS = { green: '#2fd27a', yellow: '#ffd23f', red: '#ff5a52' };

const vert = /* glsl */ `
  attribute vec3 color;
  attribute float seed;
  uniform float uTime;
  uniform float uSize;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vColor = color;
    vTw = 0.72 + 0.28 * sin(uTime * 1.6 + seed * 40.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * (300.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * (0.6 + 0.6 * a), a * uAlpha * vTw);
  }
`;

function PointCloud({ pos, col, size = 1, alpha = 1 }) {
  const mat = useRef();
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const seeds = new Float32Array(pos.length / 3).map((_, i) => (i * 0.6180339) % 1);
    g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [pos, col]);
  useEffect(() => () => geom.dispose(), [geom]);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <points geometry={geom}>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 }, uSize: { value: size }, uAlpha: { value: alpha } }}
      />
    </points>
  );
}

const haloFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.2) * uStrength;
    gl_FragColor = vec4(uColor, a);
  }
`;
const haloVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

function Halo({ flag }) {
  const mat = useRef();
  const mesh = useRef();
  const target = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock, camera }, dt) => {
    if (!mat.current) return;
    if (mesh.current) mesh.current.quaternion.copy(camera.quaternion);
    target.set(flag ? FLAG_COLOURS[flag] : '#7bf5fb');
    mat.current.uniforms.uColor.value.lerp(target, Math.min(1, dt * 3));
    mat.current.uniforms.uStrength.value = (flag ? 0.5 : 0.3) + Math.sin(clock.elapsedTime * 1.2) * 0.05;
  });
  return (
    <mesh ref={mesh} position={[BRAIN_CENTER[0], BRAIN_CENTER[1] - 0.1, 0]} renderOrder={-1}>
      <planeGeometry args={[4.6, 4.2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={haloVert}
        fragmentShader={haloFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uColor: { value: new THREE.Color('#7bf5fb') }, uStrength: { value: 0.3 } }}
      />
    </mesh>
  );
}

function Seat({ index, seat, selected, lit, onSelect }) {
  const ring = useRef();
  const on = selected === seat.id;
  const glow = on || lit.includes(seat.id);
  const p = seatPoint(index);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = on ? 1.15 + Math.sin(clock.elapsedTime * 4) * 0.08 : 1;
    ring.current.scale.setScalar(s);
  });
  return (
    <group position={p}>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.018, 8, 40]} />
        <meshBasicMaterial color={glow ? (on ? '#7bf5fb' : '#c6f04a') : '#5d5f86'} transparent opacity={glow ? 1 : 0.6} />
      </mesh>
      <Html center position={[-0.32, 0, 0]} zIndexRange={[20, 0]}>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={`gx-hot3d${on ? ' on' : ''}${lit.includes(seat.id) ? ' lit' : ''}`}
          onClick={() => onSelect(seat.id)}
        >
          {seat.n}
        </button>
      </Html>
      {on && (
        <Html position={[0.24, 0.02, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="gx-tab3d" key={seat.id}>
            <span className="gx-tab3d__nerve" />
            <span className="gx-tab3d__body">{seat.short}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

function Organism({ selected, onSelect, lit }) {
  const body = useRef();
  const o = useMemo(() => makeOrganism(), []);
  const starCol = useMemo(() => new Array(o.stars.length).fill(0.75), [o]);
  useFrame(({ clock }) => {
    if (!body.current) return;
    const t = clock.elapsedTime;
    body.current.position.y = Math.sin(t * 0.6) * 0.05;
    body.current.position.x = Math.sin(t * 0.16) * 0.06;
  });
  return (
    <>
      <PointCloud pos={o.stars} col={starCol} size={0.05} alpha={0.55} />
      <group ref={body}>
        <PointCloud pos={o.brain.pos} col={o.brain.col} size={0.05} alpha={0.95} />
        <PointCloud pos={o.spine.pos} col={o.spine.col} size={0.04} alpha={0.85} />
        <PointCloud pos={o.nerves.pos} col={o.nerves.col} size={0.035} alpha={0.85} />
        {SEATS.map((s, i) => (
          <Seat key={s.id} index={i} seat={s} selected={selected} lit={lit} onSelect={onSelect} />
        ))}
      </group>
    </>
  );
}

export default function Being3D({ selected, onSelect, lit, flag }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!wrap.current || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className="gx-stage3d"
      role="img"
      aria-label="The GAGOS being in 3D: a brain made of coloured points above a segmented spine. Each numbered vertebra seats one stage of GAGOS."
    >
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [-2.7, 0.1, 6.1], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Halo flag={flag} />
        <Organism selected={selected} onSelect={onSelect} lit={lit} />
        <OrbitControls
          target={[0, -0.4, 0]}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.32}
          maxPolarAngle={Math.PI * 0.62}
          autoRotate={!touched}
          autoRotateSpeed={0.5}
          onStart={() => setTouched(true)}
        />
      </Canvas>
      <span className="gx-stage3d__hint" aria-hidden="true">
        Drag to turn the being
      </span>
    </div>
  );
}

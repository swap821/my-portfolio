import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SEATS } from './data';
import { CASCADE_MS, MEMBRANE_TINT, RETRACT_MS, SEAT_TINT } from './lifecycle';
import { BRAIN_CENTER, branchEnd, branchPoint, makeOrganism, seatPoint } from './organism';

/* The desktop GAGOS being, following the official frontend's physical
   systems: a cortex point field that assembles, breathes and turns its
   attention; a spinal conductor whose vertebra seats change state; temporary
   branches that grow from a seat to a DOM surface and are reabsorbed; and a
   sovereign membrane that closes when a decision is held or work is stopped.
   It plays an example life cycle; it isn't connected to a live GAGOS. */

const HOME = new THREE.Vector3(-2.3, 0.3, 5.0);
const ease = (x) => 1 - (1 - x) ** 3;

const fieldVert = /* glsl */ `
  attribute vec3 color;
  attribute float seed;
  uniform float uTime;
  uniform float uSize;
  uniform float uAssemble;
  uniform float uDelay;
  uniform float uAttention;
  uniform float uHold;
  uniform vec3 uTarget;
  varying vec3 vColor;
  varying float vTw;
  varying float vK;
  vec3 scatter(float s) {
    float a = s * 91.7;
    float b = s * 47.3;
    return vec3(sin(a) * cos(b), cos(a) * 0.8, sin(b)) * (4.5 + 3.0 * fract(s * 13.1));
  }
  void main() {
    float k = clamp((uAssemble - uDelay) * 1.7 - fract(seed * 7.3) * 0.5, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    float breath = 1.0 + 0.012 * sin(uTime * 0.9) * (1.0 - uHold);
    vec3 p = mix(position * breath + scatter(seed), position * breath, k);
    float near = exp(-distance(position, uTarget) * 1.25);
    vColor = color * (1.0 + uAttention * 0.8 * near) * mix(1.0, 0.55, uHold);
    vTw = 1.0 - 0.3 * (1.0 - uHold * 0.75) * (0.5 - 0.5 * sin(uTime * 1.6 + seed * 40.0));
    vK = k;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (300.0 / -mv.z) * (1.0 + uAttention * 0.4 * near);
    gl_Position = projectionMatrix * mv;
  }
`;
const fieldFrag = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vTw;
  varying float vK;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * (0.6 + 0.6 * a), a * uAlpha * vTw * (0.15 + 0.85 * vK));
  }
`;

function geometryFor(pos, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const seeds = new Float32Array(pos.length / 3).map((_, i) => (i * 0.6180339) % 1);
  g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  return g;
}

function fieldUniforms(size, alpha, delay) {
  return {
    uTime: { value: 0 },
    uSize: { value: size },
    uAlpha: { value: alpha },
    uAssemble: { value: 0 },
    uDelay: { value: delay },
    uAttention: { value: 0 },
    uHold: { value: 0 },
    uTarget: { value: new THREE.Vector3(...seatPoint(0)) },
  };
}

/* One cloud of the cortex field. `life` holds the eased values shared by
   every cloud, so the whole body moves as one. */
function Field({ pos, col, size, alpha = 1, delay = 0, life, still = false }) {
  const geom = useMemo(() => geometryFor(pos, col), [pos, col]);
  useEffect(() => () => geom.dispose(), [geom]);
  const uniforms = useMemo(() => fieldUniforms(size, alpha, delay), [size, alpha, delay]);
  const mat = useRef();
  useFrame(({ clock }) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = clock.elapsedTime;
    u.uAssemble.value = still ? 1 : life.current.assemble;
    u.uAttention.value = still ? 0 : life.current.attention;
    u.uHold.value = still ? 0 : life.current.hold;
  });
  return (
    <points geometry={geom}>
      <shaderMaterial
        ref={mat}
        vertexShader={fieldVert}
        fragmentShader={fieldFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
      />
    </points>
  );
}

const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const glowFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    gl_FragColor = vec4(uColor, pow(max(0.0, 1.0 - d), 2.2) * uStrength);
  }
`;

function Halo({ life, tint }) {
  const mesh = useRef();
  const target = useMemo(() => new THREE.Color(), []);
  const mat = useRef();
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color('#7bf5fb') }, uStrength: { value: 0 } }), []);
  useFrame(({ clock, camera }, dt) => {
    if (mesh.current) mesh.current.quaternion.copy(camera.quaternion);
    const u = mat.current?.uniforms;
    if (!u) return;
    target.set(tint);
    u.uColor.value.lerp(target, Math.min(1, dt * 3));
    const l = life.current;
    u.uStrength.value =
      (0.26 + l.attention * 0.16 + l.membrane * 0.18) * l.assemble + Math.sin(clock.elapsedTime * 0.9) * 0.04 * (1 - l.hold);
  });
  return (
    <mesh ref={mesh} position={[BRAIN_CENTER[0], BRAIN_CENTER[1] - 0.1, 0]} renderOrder={-1}>
      <planeGeometry args={[4.6, 4.2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={glowVert}
        fragmentShader={glowFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
      />
    </mesh>
  );
}

/* The sovereign membrane: invisible while clear, a fresnel shell that closes
   around the body when a decision is held, refused or stopped. It can hold
   work back; it can never authorise anything. */
const membraneVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    vY = position.y;
    gl_Position = projectionMatrix * mv;
  }
`;
const membraneFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  uniform float uTime;
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    float f = pow(1.0 - abs(dot(vN, vV)), 2.4);
    float bands = 0.8 + 0.2 * sin(vY * 38.0 - uTime * 1.4);
    gl_FragColor = vec4(uColor, f * bands * uStrength);
  }
`;

function Membrane({ life, tint }) {
  const target = useMemo(() => new THREE.Color(), []);
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color('#ffb06e') }, uStrength: { value: 0 }, uTime: { value: 0 } }),
    [],
  );
  const mat = useRef();
  useFrame(({ clock }, dt) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    target.set(tint);
    u.uColor.value.lerp(target, Math.min(1, dt * 4));
    u.uStrength.value = life.current.membrane * 0.6;
    u.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh position={[0, -0.15, -0.1]} scale={[1.55, 2.35, 1.45]}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        ref={mat}
        vertexShader={membraneVert}
        fragmentShader={membraneFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function Seat({ index, seat, state, receipt, selected, onSelect }) {
  const ring = useRef();
  const mat = useRef();
  const dot = useRef();
  const on = selected === seat.id;
  const tint = useMemo(() => new THREE.Color(), []);
  const p = useMemo(() => seatPoint(index), [index]);
  useFrame(({ clock }, dt) => {
    if (!ring.current || !mat.current) return;
    tint.set(SEAT_TINT[state]);
    mat.current.color.lerp(tint, Math.min(1, dt * 5));
    mat.current.opacity = state === 'empty' ? 0.55 : 1;
    const t = clock.elapsedTime;
    const beat = state === 'active' ? 0.1 * Math.sin(t * 5) : state === 'waiting' ? 0.05 * Math.sin(t * 2) : 0;
    ring.current.scale.setScalar((on ? 1.12 : 1) + beat);
    if (dot.current) {
      const s = THREE.MathUtils.lerp(dot.current.scale.x, receipt ? 1 : 0.001, Math.min(1, dt * 6));
      dot.current.scale.setScalar(s);
    }
  });
  return (
    <group position={p}>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.02, 8, 40]} />
        <meshBasicMaterial ref={mat} color="#5d5f86" transparent opacity={0.55} />
      </mesh>
      {/* a reabsorbed surface settles here as a small, recoverable receipt */}
      <mesh ref={dot} position={[0.2, 0.0, 0.12]} scale={0.001}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color={SEAT_TINT.verified} />
      </mesh>
      <Html center position={[-0.42, 0, 0]} zIndexRange={[20, 0]}>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={`gx-hot3d gx-s--${state}${on ? ' on' : ''}`}
          onClick={() => onSelect(seat.id)}
        >
          {seat.n}
        </button>
      </Html>
    </group>
  );
}

const NERVE_COLOURS = ['#c9bcff', '#c6f04a', '#7bf5fb'].map((c) => new THREE.Color(c));
const NERVE_POINTS = 150;

/* A temporary branch: grows from its vertebra (staggered by its place in the
   cascade), holds a DOM surface at its end, shows directional flow while
   working, and retracts in 380 ms when it is reabsorbed. */
function Branch({ branch, order, leaving, focus, life, onGone }) {
  const { seat, label, kind, working } = branch;
  const surface = useRef();
  const mat = useRef();
  const beads = useRef([]);
  const state = useRef({ progress: 0, wait: order * CASCADE_MS, gone: false });
  const geom = useMemo(() => {
    const pos = [];
    const col = [];
    let s = 1 + seat * 17;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < NERVE_POINTS; i += 1) {
      const t = i / (NERVE_POINTS - 1);
      const [x, y, z] = branchPoint(seat, t);
      const j = 0.035 * (1 - t * 0.5);
      pos.push(x + (rand() - 0.5) * j, y + (rand() - 0.5) * j, z + (rand() - 0.5) * j);
      const c =
        t < 0.55
          ? NERVE_COLOURS[0].clone().lerp(NERVE_COLOURS[1], t / 0.55)
          : NERVE_COLOURS[1].clone().lerp(NERVE_COLOURS[2], (t - 0.55) / 0.45);
      col.push(c.r, c.g, c.b);
    }
    const g = geometryFor(pos, col);
    g.setDrawRange(0, 0);
    return g;
  }, [seat]);
  useEffect(() => () => geom.dispose(), [geom]);
  const uniforms = useMemo(() => {
    const u = fieldUniforms(0.06, 1, 0);
    u.uAssemble.value = 1;
    return u;
  }, []);

  useFrame(({ clock }, dt) => {
    const st = state.current;
    if (leaving) {
      st.progress = Math.max(0, st.progress - (dt * 1000) / RETRACT_MS);
      if (st.progress === 0 && !st.gone) {
        st.gone = true;
        onGone(seat);
      }
    } else if (st.wait > 0) {
      st.wait -= dt * 1000;
    } else {
      st.progress = Math.min(1, st.progress + (dt * 1000) / 420);
    }
    const p = leaving ? st.progress : ease(st.progress);
    geom.setDrawRange(0, Math.round(p * NERVE_POINTS));
    const u = mat.current?.uniforms;
    if (u) {
      u.uTime.value = clock.elapsedTime;
      u.uHold.value = life.current.hold;
    }
    if (surface.current) {
      const o = THREE.MathUtils.smoothstep(p, 0.72, 1);
      surface.current.style.opacity = String(o);
      surface.current.style.transform = `translateY(-50%) scale(${(0.86 + 0.14 * o).toFixed(3)})`;
    }
    const flowing = working && !leaving && st.progress > 0.98 && life.current.hold < 0.5;
    beads.current.forEach((b, k) => {
      if (!b) return;
      b.visible = flowing;
      if (!flowing) return;
      const t = (clock.elapsedTime * 0.5 + k / 3) % 1;
      const [x, y, z] = branchPoint(seat, t);
      b.position.set(x, y, z);
      b.scale.setScalar(0.7 + 0.6 * Math.sin(t * Math.PI));
    });
  });

  return (
    <group>
      <points geometry={geom}>
        <shaderMaterial
          ref={mat}
          vertexShader={fieldVert}
          fragmentShader={fieldFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={uniforms}
        />
      </points>
      {[0, 1, 2].map((k) => (
        <mesh
          key={k}
          ref={(el) => {
            beads.current[k] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshBasicMaterial color="#e9fbff" transparent opacity={0.95} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      <Html position={branchEnd(seat)} zIndexRange={[30, 10]} style={{ pointerEvents: 'none' }}>
        <div
          ref={surface}
          className={`gx-surface${focus ? ' is-focus' : ''}${working ? ' is-working' : ''}`}
          style={{ opacity: 0 }}
        >
          <span className="gx-surface__k">
            {String(seat + 1).padStart(2, '0')} · {kind}
          </span>
          <span className="gx-surface__t">{label}</span>
        </div>
      </Html>
    </group>
  );
}

/* Keeps branches on screen while they retract after leaving the scene. */
function useBranches(branches) {
  const [shown, setShown] = useState([]);
  useEffect(() => {
    setShown((prev) => {
      const next = branches.map((b) => ({ ...b, leaving: false }));
      const keep = prev.filter((p) => !branches.some((b) => b.seat === p.seat)).map((p) => ({ ...p, leaving: true }));
      return [...next, ...keep];
    });
  }, [branches]);
  const gone = (seat) => setShown((prev) => prev.filter((p) => !(p.seat === seat && p.leaving)));
  return [shown, gone];
}

/* Turns the camera back to its home view when surfaces open, so they face
   the visitor, unless the visitor is turning it themselves. */
function CameraHome({ homing, dragging }) {
  const controls = useThree((s) => s.controls);
  const camera = useThree((s) => s.camera);
  useFrame((_, dt) => {
    if (!homing.current || dragging.current || !controls) return;
    camera.position.lerp(HOME, Math.min(1, dt * 2.2));
    controls.update();
    if (camera.position.distanceTo(HOME) < 0.02) homing.current = false;
  });
  return null;
}

function Scene({ scene, arrivalKey, selected, onSelect, dragging }) {
  const o = useMemo(() => makeOrganism({ brain: 5200, spine: 1100, perNerve: 140, stars: 500 }), []);
  const starCol = useMemo(() => new Array(o.stars.length).fill(0.75), [o]);
  const body = useRef();
  const life = useRef({ assemble: 0, attention: 0, hold: 0, membrane: 0 });
  const homing = useRef(false);
  const [branches, gone] = useBranches(scene.branches);
  const membrane = scene.membrane || 'clear';

  useEffect(() => {
    life.current.assemble = 0;
  }, [arrivalKey]);
  useEffect(() => {
    if (scene.branches.length) homing.current = true;
  }, [scene]);

  useFrame(({ clock }, dt) => {
    const l = life.current;
    l.assemble = Math.min(1, l.assemble + dt / 1.4);
    l.attention += ((scene.attention || 0) - l.attention) * Math.min(1, dt * 4);
    l.hold += ((scene.hold || 0) - l.hold) * Math.min(1, dt * 7);
    l.membrane += ((membrane === 'clear' ? 0 : 1) - l.membrane) * Math.min(1, dt * 5);
    if (body.current) {
      const t = clock.elapsedTime;
      const free = 1 - l.hold;
      body.current.position.y = Math.sin(t * 0.6) * 0.05 * free;
      body.current.position.x = Math.sin(t * 0.16) * 0.06 * free;
    }
  });

  const focusSeat = scene.branches.length ? scene.branches[scene.branches.length - 1].seat : null;
  const order = (seat) => Math.max(0, scene.branches.findIndex((b) => b.seat === seat));

  return (
    <>
      <CameraHome homing={homing} dragging={dragging} />
      <Halo life={life} tint={MEMBRANE_TINT[membrane]} />
      <Field pos={o.stars} col={starCol} size={0.05} alpha={0.55} life={life} still />
      <group ref={body}>
        <Membrane life={life} tint={MEMBRANE_TINT[membrane]} />
        <Field pos={o.brain.pos} col={o.brain.col} size={0.075} life={life} />
        <Field pos={o.spine.pos} col={o.spine.col} size={0.07} alpha={0.95} delay={0.22} life={life} />
        <Field pos={o.nerves.pos} col={o.nerves.col} size={0.06} alpha={0.9} delay={0.38} life={life} />
        {branches.map((b) => (
          <Branch
            key={b.seat}
            branch={b}
            order={order(b.seat)}
            leaving={b.leaving}
            focus={!b.leaving && b.seat === focusSeat}
            life={life}
            onGone={gone}
          />
        ))}
        {SEATS.map((s, i) => (
          <Seat
            key={s.id}
            index={i}
            seat={s}
            state={scene.seats[i] || 'empty'}
            receipt={(scene.receipts || []).includes(i)}
            selected={selected}
            onSelect={onSelect}
          />
        ))}
      </group>
    </>
  );
}

export default function Being3D({ scene, arrivalKey, selected, onSelect }) {
  const wrap = useRef(null);
  const dragging = useRef(false);
  const [visible, setVisible] = useState(true);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!wrap.current || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  const busy = scene.branches.length > 0 || Boolean(scene.hold);

  return (
    <div
      ref={wrap}
      className="gx-stage3d"
      role="img"
      aria-label="The GAGOS being in 3D: a brain made of coloured points above a segmented spine. Surfaces grow out of the vertebrae on nerves while work happens and are reabsorbed when it ends."
    >
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: HOME.toArray(), fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene scene={scene} arrivalKey={arrivalKey} selected={selected} onSelect={onSelect} dragging={dragging} />
        <OrbitControls
          makeDefault
          target={[0.6, -0.35, 0]}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.32}
          maxPolarAngle={Math.PI * 0.62}
          autoRotate={!touched && !busy}
          autoRotateSpeed={0.45}
          onStart={() => {
            dragging.current = true;
            setTouched(true);
          }}
          onEnd={() => {
            dragging.current = false;
          }}
        />
      </Canvas>
      <span className="gx-stage3d__hint" aria-hidden="true">
        Drag to turn the being
      </span>
    </div>
  );
}

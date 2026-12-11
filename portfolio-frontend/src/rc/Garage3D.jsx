import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Edges, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { LocalClerkNode, QueenCouncilRings } from '../components/ThreeGagosCore';
import { PARTS } from './data';

/* The desktop 3D Garage. The car is an abstract racing prototype built from
   simple shapes in code (no downloaded model). Units follow the SVG drawing:
   X = (svgX - 505) / 150, Y = (400 - svgY) / 150, so both views line up. */

const sx = (x) => (x - 505) / 150;
const sy = (y) => (400 - y) / 150;

const FLAG_COLOURS = { green: '#2fd27a', yellow: '#ffd23f', red: '#ff5a52' };
const ACCENT = '#b994ff';
const BODY = '#3a3f4a';

/* Side profile of the bodywork, taken from the SVG path. */
function useShellGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    const m = (x, y) => s.moveTo(sx(x), sy(y));
    const l = (x, y) => s.lineTo(sx(x), sy(y));
    const q = (cx, cy, x, y) => s.quadraticCurveTo(sx(cx), sy(cy), sx(x), sy(y));
    m(90, 318);
    q(150, 290, 270, 276);
    l(340, 246);
    q(420, 206, 520, 208);
    l(600, 196);
    q(700, 190, 820, 206);
    q(880, 216, 904, 262);
    l(908, 296);
    l(840, 296);
    q(830, 256, 778, 254);
    q(726, 256, 716, 296);
    l(290, 296);
    q(282, 262, 232, 262);
    q(182, 262, 176, 296);
    l(96, 300);
    l(90, 318);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 1.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 18,
    });
    g.translate(0, 0, -0.58);
    return g;
  }, []);
}

function Part({ id, selected, color = BODY, children, ...rest }) {
  const on = selected === id;
  return (
    <mesh castShadow {...rest}>
      {children}
      <meshStandardMaterial
        color={color}
        metalness={0.35}
        roughness={0.55}
        emissive={on ? ACCENT : '#000000'}
        emissiveIntensity={on ? 0.55 : 0}
      />
    </mesh>
  );
}

function Wheel({ x, y, r, z, selected, brake }) {
  return (
    <group position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, 0.3, 40]} />
        <meshStandardMaterial color="#1c1d22" roughness={0.85} />
      </mesh>
      <Part id={brake ? 'brakes' : 'none'} selected={selected} color="#5a4a86" position={[0, z > 0 ? -0.16 : 0.16, 0]}>
        <cylinderGeometry args={[r * 0.62, r * 0.62, 0.03, 32]} />
      </Part>
    </group>
  );
}

function Car({ selected, lifted, flag }) {
  const shell = useShellGeometry();
  const shellRef = useRef();
  const target = lifted ? 132 / 150 : 0;

  useFrame((_, dt) => {
    if (!shellRef.current) return;
    const p = shellRef.current.position;
    p.y += (target - p.y) * Math.min(1, dt * 4);
  });

  const dash = (c) => (flag === c ? FLAG_COLOURS[c] : '#2a2e36');

  return (
    <group>
      {/* stands */}
      {[322, 682].map((x) => (
        <mesh key={x} position={[sx(x), sy(366), 0]} castShadow>
          <boxGeometry args={[0.22, 0.48, 0.9]} />
          <meshStandardMaterial color="#2f333c" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* wheels, brake discs on the front pair */}
      {[0.72, -0.72].map((z) => (
        <group key={z}>
          <Wheel x={sx(232)} y={sy(352)} r={0.32} z={z} selected={selected} brake />
          <Wheel x={sx(778)} y={sy(350)} r={0.35} z={z} selected={selected} brake />
        </group>
      ))}

      {/* floor plank, nose and front wing */}
      <mesh position={[sx(509), sy(314), 0]} castShadow>
        <boxGeometry args={[4.84, 0.1, 1.2]} />
        <meshStandardMaterial color="#2f333c" metalness={0.4} roughness={0.6} />
      </mesh>
      <mesh position={[sx(122), sy(316), 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[0.16, 0.5, 4]} />
        <meshStandardMaterial color={BODY} metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[sx(112), sy(330), 0]} castShadow>
        <boxGeometry args={[0.32, 0.03, 1.7]} />
        <meshStandardMaterial color={BODY} metalness={0.4} roughness={0.5} />
      </mesh>

      {/* 7: telemetry sensors on the nose */}
      {[-0.18, 0, 0.18].map((z) => (
        <Part key={z} id="sensors" selected={selected} color="#9aa0aa" position={[sx(172), sy(290), z]}>
          <sphereGeometry args={[0.035, 16, 16]} />
        </Part>
      ))}

      {/* cockpit tub */}
      <mesh position={[sx(422), sy(277), 0]} castShadow>
        <boxGeometry args={[1.63, 0.33, 0.7]} />
        <meshStandardMaterial color="#353a44" metalness={0.35} roughness={0.55} />
      </mesh>

      {/* 1: steering wheel */}
      <Part id="wheel" selected={selected} color="#c8ccd4" position={[sx(462), sy(246), 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.085, 0.016, 12, 32]} />
      </Part>

      {/* 4: flag lights on the dash */}
      <Part id="flags" selected={selected} color="#0e0f12" position={[sx(410), sy(240), 0]}>
        <boxGeometry args={[0.1, 0.1, 0.34]} />
      </Part>
      {['green', 'yellow', 'red'].map((c, i) => (
        <mesh key={c} position={[sx(410) - 0.055, sy(240), -0.1 + i * 0.1]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial color={dash(c)} emissive={dash(c)} emissiveIntensity={flag === c ? 2 : 0} />
        </mesh>
      ))}

      {/* 8: data logger */}
      <Part id="logger" selected={selected} color="#1d2027" position={[sx(372), sy(293), 0.42]}>
        <boxGeometry args={[0.27, 0.15, 0.12]} />
      </Part>

      {/* 5: engine maps (ECU) */}
      <Part id="maps" selected={selected} color="#1d2027" position={[sx(549), sy(285), 0.3]}>
        <boxGeometry args={[0.28, 0.17, 0.12]} />
      </Part>

      {/* 6: sealed engine bay, glass walls, the GAGOS core inside */}
      <mesh position={[sx(670), sy(261), 0]}>
        <boxGeometry args={[1.07, 0.52, 0.74]} />
        <meshPhysicalMaterial
          color={selected === 'engine' ? ACCENT : '#3a3550'}
          transparent
          opacity={0.18}
          roughness={0.1}
          metalness={0}
        />
        <Edges color={selected === 'engine' ? ACCENT : '#6c727e'} />
      </mesh>
      <group position={[sx(670), sy(261), 0]} scale={0.075}>
        <LocalClerkNode />
        <QueenCouncilRings />
      </group>

      {/* 2: air intake with its filter */}
      <Part id="intake" selected={selected} color={BODY} position={[sx(627), sy(199), 0]}>
        <boxGeometry args={[0.38, 0.3, 0.34]} />
      </Part>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[sx(608), sy(186 + i * 10), 0]}>
          <boxGeometry args={[0.02, 0.025, 0.3]} />
          <meshStandardMaterial color="#6c727e" />
        </mesh>
      ))}

      {/* bodywork, lifts off */}
      <group ref={shellRef}>
        <mesh geometry={shell}>
          <meshPhysicalMaterial
            color={lifted ? '#b994ff' : '#2a2e38'}
            transparent
            opacity={lifted ? 0.08 : 0.96}
            roughness={0.3}
            metalness={0.5}
            clearcoat={1}
            clearcoatRoughness={0.2}
            side={THREE.DoubleSide}
            depthWrite={!lifted}
          />
          <Edges threshold={20} color={lifted ? '#9aa0aa' : '#b994ff'} />
        </mesh>
        {/* rear wing */}
        <mesh position={[sx(894), sy(204), 0]} rotation={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[0.56, 0.04, 1.4]} />
          <meshStandardMaterial color={BODY} metalness={0.4} roughness={0.5} />
        </mesh>
        {[0.7, -0.7].map((z) => (
          <mesh key={z} position={[sx(894), sy(214), z]}>
            <boxGeometry args={[0.6, 0.26, 0.02]} />
            <meshStandardMaterial color="#1d2027" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* Hotspots sit on the parts in 3D. They are for pointer users; the parts list
   beside the car is the keyboard and screen reader route, as in the SVG. */
const HOT = {
  wheel: [sx(462), sy(246) + 0.14, 0],
  intake: [sx(627), sy(199) + 0.3, 0],
  brakes: [sx(232), sy(352), 0.95],
  flags: [sx(410), sy(240) + 0.14, 0],
  maps: [sx(549), sy(285), 0.45],
  engine: [sx(670), sy(261) + 0.4, 0],
  sensors: [sx(172), sy(290) + 0.12, 0],
  logger: [sx(372), sy(293), 0.56],
};

function Hotspots({ selected, onSelect }) {
  return PARTS.map((p) => (
    <Html key={p.id} position={HOT[p.id]} center zIndexRange={[20, 0]}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className={`rc-hot3d${selected === p.id ? ' on' : ''}`}
        onClick={() => onSelect(p.id)}
      >
        {p.n}
      </button>
    </Html>
  ));
}

export default function Garage3D({ selected, onSelect, lifted, flag }) {
  const wrap = useRef();
  const [inView, setInView] = useState(true);
  const [touched, setTouched] = useState(false);
  const pick = (id) => {
    setTouched(true);
    onSelect(id);
  };

  useEffect(() => {
    const el = wrap.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className="rc-stage3d"
      role="img"
      aria-label="A 3D abstract racing prototype on stands. Numbered parts stand for the stages of GAGOS. Drag to turn it."
    >
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={[1, 1.75]}
        shadows
        camera={{ position: [3.3, 2.3, 7.4], fov: 36 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0f1014']} />
        <ambientLight intensity={0.9} />
        <hemisphereLight args={['#d9d2ff', '#121318', 0.9]} />
        <directionalLight position={[3, 6, 4]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
        <spotLight position={[-4, 5, -3]} angle={0.5} penumbra={0.8} intensity={30} color={ACCENT} />
        <pointLight position={[0, 3, 3]} intensity={6} color="#ffffff" />

        <Car selected={selected} lifted={lifted} flag={flag} />
        <Hotspots selected={selected} onSelect={pick} />

        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={9} blur={2.4} far={2} />
        <gridHelper args={[12, 24, '#23262d', '#181a1f']} position={[0, 0, 0]} />

        <OrbitControls
          target={[0, 0.7, 0]}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate={!touched}
          onStart={() => setTouched(true)}
          autoRotateSpeed={0.6}
        />
      </Canvas>
      <p className="rc-stage3d__hint" aria-hidden="true">Drag to turn the car</p>
    </div>
  );
}

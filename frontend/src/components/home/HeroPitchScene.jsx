import { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { Trophy } from 'lucide-react';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const FootballMesh = () => {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
      groupRef.current.rotation.x += delta * 0.12;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.7}>
      <group ref={groupRef} position={[0, 0.7, 0]}>
        <mesh castShadow>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.065, 1]} />
          <meshStandardMaterial color="#10b981" wireframe />
        </mesh>
      </group>
    </Float>
  );
};

const PitchPlatform = () => (
  <group position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh receiveShadow>
      <planeGeometry args={[5.2, 3.4]} />
      <meshStandardMaterial color="#064e3b" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0, 0.01]}>
      <ringGeometry args={[0.55, 0.6, 48]} />
      <meshBasicMaterial color="#6ee7b7" />
    </mesh>
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[0.04, 3.2]} />
      <meshBasicMaterial color="#6ee7b7" />
    </mesh>
  </group>
);

const StaticFallback = () => (
  <div className="h-full w-full flex flex-col items-center justify-center rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 p-8 text-center">
    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 mb-4">
      <Trophy className="h-10 w-10" />
    </div>
    <p className="text-lg font-bold text-white">PitchSide Match Engine</p>
    <p className="text-xs text-slate-400 mt-1">Interactive League &amp; Analytics Platform</p>
  </div>
);

const HeroPitchScene = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
  }, []);

  if (reducedMotion) return <StaticFallback />;

  return (
    <SceneErrorBoundary fallback={<StaticFallback />}>
      <div className="h-[320px] sm:h-[380px] w-full rounded-3xl border border-emerald-500/25 bg-gradient-to-b from-slate-900/90 to-slate-950 overflow-hidden shadow-2xl relative">
        <Canvas camera={{ position: [0, 2.2, 5.2], fov: 45 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} color="#ffffff" />
          <pointLight position={[-4, 3, -3]} intensity={1.2} color="#10b981" />
          <FootballMesh />
          <PitchPlatform />
          <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2.1} />
        </Canvas>
        <span className="pointer-events-none absolute bottom-3 right-4 text-[11px] text-slate-400 bg-slate-950/70 px-2.5 py-1 rounded-full border border-slate-800">
          Drag to rotate 3D Pitch
        </span>
      </div>
    </SceneErrorBoundary>
  );
};

export default HeroPitchScene;

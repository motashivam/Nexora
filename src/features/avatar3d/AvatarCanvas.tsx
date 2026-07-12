'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useAvatar3DStore, type Avatar3DState } from './AvatarStore';
import { AvatarScene } from './AvatarScene';
import { cn } from '@/lib/utils';

function LoaderOverlay() {
  const progress = useAvatar3DStore((s) => s.progress);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md rounded-2xl z-20">
      {/* Gold animated loading spinner */}
      <div className="relative size-16">
        <div className="absolute inset-0 rounded-full border-2 border-white/5" />
        <div className="absolute inset-0 rounded-full border-2 border-t-gold border-r-gold animate-spin" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-gold-bright">
        NEXORA AI is preparing...
      </p>
      <span className="mt-1.5 font-mono text-[10px] text-faint">{progress}%</span>
    </div>
  );
}

export function AvatarCanvas({ avatarState }: { avatarState: Avatar3DState }) {
  const isLoading = useAvatar3DStore((s) => s.isLoading);

  return (
    <div className="relative w-full aspect-square md:aspect-auto md:h-[360px] lg:h-[400px] rounded-2xl overflow-hidden glass-gold border-gold/15 flex items-center justify-center shadow-md float-y hover-glow hover:border-gold/30 transition-all duration-500 relative z-10">
      {/* Background glass glare overlay */}
      <div className="absolute inset-0 bg-radial-gradient(circle at center, rgba(230,176,74,0.03), transparent 75%) pointer-events-none" />

      {isLoading && <LoaderOverlay />}

      <Canvas
        shadows
        gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
        camera={{ position: [0, 0.08, 1.25], fov: 40 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <AvatarScene avatarState={avatarState} />
        </Suspense>

        {/* Orbit controls with restricted boundaries to keep portrait locked */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.8}
          minAzimuthAngle={-Math.PI / 8}
          maxAzimuthAngle={Math.PI / 8}
        />
      </Canvas>
    </div>
  );
}
export default AvatarCanvas;

import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { type VRM } from '@pixiv/three-vrm';
import * as THREE from 'three';
import { loadVRMModel, disposeVRM } from './AvatarLoader';
import { AvatarController } from './AvatarController';
import { useAvatar3DStore, type Avatar3DState } from './AvatarStore';
import { AvatarLighting } from './AvatarLighting';

export function AvatarScene({ avatarState }: { avatarState: Avatar3DState }) {
  const { camera } = useThree();
  const [vrm, setVrm] = useState<VRM | null>(null);
  const controllerRef = useRef<AvatarController | null>(null);

  const setVRMStore = useAvatar3DStore((s) => s.setVRM);
  const setLoading = useAvatar3DStore((s) => s.setLoading);
  const setProgress = useAvatar3DStore((s) => s.setProgress);

  // Load model on mount
  useEffect(() => {
    let active = true;
    setLoading(true);

    loadVRMModel('/viverse_avatar_model_202176.vrm', (percent) => {
      if (active) setProgress(percent);
    })
      .then((loadedVrm) => {
        if (!active) {
          disposeVRM(loadedVrm);
          return;
        }
        setVrm(loadedVrm);
        setVRMStore(loadedVrm);
        controllerRef.current = new AvatarController(loadedVrm);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load 3D VRM model:', err);
        setLoading(false);
      });

    return () => {
      active = false;
      setLoading(true);
      setProgress(0);
      if (vrm) {
        disposeVRM(vrm);
      }
    };
  }, []);

  // Update loop on every render frame
  useFrame((state, delta) => {
    if (vrm && controllerRef.current) {
      // Limit delta time to prevent physics glitches on low FPS/background tabs
      const cappedDelta = Math.min(delta, 0.1);
      
      // Update animations, blinks, lip sync, look-at
      controllerRef.current.update(
        cappedDelta,
        state.pointer, // mouse/touch position
        avatarState
      );
    }
  });

  return (
    <>
      <AvatarLighting />
      
      {vrm ? (
        <group position={[0, -1.35, 0]}>
          <primitive object={vrm.scene} />
        </group>
      ) : null}

      {/* Subtle floating gold dust particles (thinking/speaking background) */}
      <points position={[0, 0, -1]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array(
                Array.from({ length: 90 }, () => (Math.random() - 0.5) * 3)
              ),
              3,
            ]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          color="#e6b04a"
          transparent
          opacity={0.35}
          sizeAttenuation
        />
      </points>
    </>
  );
}
export default AvatarScene;

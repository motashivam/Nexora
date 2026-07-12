import React from 'react';

/**
 * Lighting component setting up a high-end fintech studio style.
 * Combines warm keys, cool fills, soft shadows, and ambient environment glows.
 */
export function AvatarLighting() {
  return (
    <>
      {/* Soft ambient lighting */}
      <ambientLight intensity={0.4} />

      {/* Main key light (warm, gold metallic reflections) */}
      <directionalLight
        position={[2, 3, 4]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0001}
      />

      {/* Secondary fill light (cool, high-tech balance) */}
      <directionalLight position={[-3, 2, 2]} intensity={0.6} color="#7eb4d4" />

      {/* Rim light (behind, separating avatar from dark bg with gold contour) */}
      <spotLight
        position={[0, 4, -4]}
        intensity={2.0}
        angle={Math.PI / 4}
        penumbra={1}
        color="#e6b04a"
      />

      {/* Subtle under light */}
      <pointLight position={[0, -2, 1]} intensity={0.3} color="#e6b04a" />
    </>
  );
}
export default AvatarLighting;

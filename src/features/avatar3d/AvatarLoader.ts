import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, type VRM } from '@pixiv/three-vrm';

/**
 * Loads a .vrm model from the specified URL using GLTFLoader and VRMLoaderPlugin.
 */
export function loadVRMModel(
  url: string,
  onProgress?: (percent: number) => void
): Promise<VRM> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    
    // Register VRMLoaderPlugin
    loader.register((parser) => {
      return new VRMLoaderPlugin(parser) as any;
    });

    loader.load(
      url,
      (gltf) => {
        const vrm: VRM = gltf.userData.vrm;
        if (!vrm) {
          reject(new Error('Loaded asset does not contain a valid VRM object in userData.'));
          return;
        }

        // Optimize rendering by turning on frustumCulled to false on all meshes
        // to prevent bones from disappearing when center of avatar goes offscreen
        vrm.scene.traverse((obj) => {
          if ((obj as any).isMesh) {
            obj.frustumCulled = false;
            // Enable shadows
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        // Rotate scene 180 degrees because VRM models face -Z
        vrm.scene.rotation.y = Math.PI;

        resolve(vrm);
      },
      (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          onProgress(percent);
        }
      },
      (error) => {
        reject(error);
      }
    );
  });
}

/**
 * Helper to recursively dispose of loaded 3D resources and prevent GPU leaks.
 */
export function disposeVRM(vrm: VRM) {
  if (!vrm) return;
  vrm.scene.traverse((obj) => {
    if ((obj as any).isMesh) {
      const mesh = obj as any;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat: any) => mat.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    }
  });
}

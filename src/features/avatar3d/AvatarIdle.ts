import type { VRM } from '@pixiv/three-vrm';
import * as THREE from 'three';

export class AvatarIdle {
  private vrm: VRM;
  private time = 0.0;

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  /**
   * Updates base humanoid bones with procedural breathing and minor sways.
   */
  update(deltaTime: number) {
    this.time += deltaTime;

    const humanoid = this.vrm.humanoid;
    if (!humanoid) return;

    // Breathing rhythm (~12 cycles per minute, sine wave)
    const breathCycle = Math.sin(this.time * Math.PI * 0.4);
    // Shoulder shrug & chest expand
    const shoulderRotationZ = breathCycle * 0.005;
    const spineRotationX = (Math.sin(this.time * Math.PI * 0.15) + 1) * 0.003;
    const headRotationY = Math.sin(this.time * Math.PI * 0.05) * 0.02;

    // 1. Spine
    const spine = humanoid.getNormalizedBoneNode('spine');
    if (spine) {
      spine.rotation.x = spineRotationX;
    }

    // 2. Chest
    const chest = humanoid.getNormalizedBoneNode('chest');
    if (chest) {
      chest.rotation.z = breathCycle * 0.002;
    }

    // 3. Shoulders
    const leftShoulder = humanoid.getNormalizedBoneNode('leftShoulder');
    if (leftShoulder) {
      leftShoulder.rotation.z = shoulderRotationZ;
    }
    const rightShoulder = humanoid.getNormalizedBoneNode('rightShoulder');
    if (rightShoulder) {
      rightShoulder.rotation.z = -shoulderRotationZ;
    }

    // 4. Head sway (subtle tilting)
    const head = humanoid.getNormalizedBoneNode('head');
    if (head) {
      head.rotation.y = headRotationY;
      head.rotation.z = Math.cos(this.time * Math.PI * 0.05) * 0.01;
    }
  }
}

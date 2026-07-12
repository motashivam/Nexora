import * as THREE from 'three';
import type { VRM } from '@pixiv/three-vrm';

export class AvatarLookAt {
  private vrm: VRM;
  private currentTarget = new THREE.Vector3(0, 1.4, 3);
  private targetPosition = new THREE.Vector3(0, 1.4, 3);
  private lerpSpeed = 4.0;

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  /**
   * Updates head and eye look-at vectors.
   *
   * @param pointer Vector2 representing pointer location in normalized screen coordinates (-1 to 1).
   * @param deltaTime Time step in seconds.
   */
  update(pointer: THREE.Vector2, deltaTime: number) {
    // Construct target: lookAt operates in local coordinates of VRMLookAt
    // Let's position the target 3 units in front, offset by pointer position
    // Since vrm is rotated 180 degrees (PI), we face positive Z relative to local space
    this.targetPosition.set(
      pointer.x * 1.5,
      1.3 + pointer.y * 0.8,
      2.0 // depth in front
    );

    // Smooth target movement
    this.currentTarget.lerp(this.targetPosition, deltaTime * this.lerpSpeed);

    // Direct the VRM lookAt
    if (this.vrm.lookAt) {
      this.vrm.lookAt.lookAt(this.currentTarget);
    }
  }
}

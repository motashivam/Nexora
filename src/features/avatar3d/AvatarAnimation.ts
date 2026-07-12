import type { VRM } from '@pixiv/three-vrm';
import * as THREE from 'three';
import type { Avatar3DState } from './AvatarStore';

interface JointRotation {
  boneName: string;
  rotation: THREE.Euler;
}

// Posture definitions (local bone rotation adjustments relative to T-Pose/standard pose)
const POSTURE_MAP: Record<Avatar3DState, JointRotation[]> = {
  loading: [],
  idle: [
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0, 0, 1.25) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0, 0, -1.25) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0, 0.2, 0.4) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0, -0.2, -0.4) },
  ],
  greeting: [
    // Left upper arm rotated up to wave
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.2, 0.1, 1.9) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.1, 0.4, 0.2) },
    // Right arm resting at side
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0, 0, -1.25) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0, -0.2, -0.4) },
  ],
  listening: [
    // Hands folded in front of chest/body
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.2, 0.1, 1.1) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0.2, -0.1, -1.1) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.4, 0.6, 0.6) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0.4, -0.6, -0.6) },
  ],
  thinking: [
    // Left hand holding chin slightly
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.4, 0.2, 1.4) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.2, 0.8, 1.0) },
    { boneName: 'leftHand', rotation: new THREE.Euler(0.2, 0, 0.1) },
    // Right arm rest
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0, 0, -1.25) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0, -0.2, -0.4) },
  ],
  speaking: [
    // Explaining pose (arms open slightly forward)
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.1, 0.2, 1.1) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0.1, -0.2, -1.1) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.3, 0.4, 0.5) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0.3, -0.4, -0.5) },
  ],
  waiting: [
    // Relaxed pose
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0, 0, 1.25) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0, 0, -1.25) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0, 0.1, 0.3) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0, -0.1, -0.3) },
  ],
  escalation: [
    // Concerned focus posture (hands open slightly down)
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.15, 0.1, 1.2) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0.15, -0.1, -1.2) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.25, 0.3, 0.4) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0.25, -0.3, -0.4) },
  ],
  success: [
    // Confident posture (chest forward, hands slightly back)
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0, -0.1, 1.3) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0, 0.1, -1.3) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.15, 0.2, 0.3) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0.15, -0.2, -0.3) },
  ],
  error: [
    // Neutral slumped posture
    { boneName: 'leftUpperArm', rotation: new THREE.Euler(0.05, 0, 1.2) },
    { boneName: 'rightUpperArm', rotation: new THREE.Euler(0.05, 0, -1.2) },
    { boneName: 'leftLowerArm', rotation: new THREE.Euler(0.1, 0.2, 0.2) },
    { boneName: 'rightLowerArm', rotation: new THREE.Euler(0.1, -0.2, -0.2) },
  ],
};

export class AvatarAnimation {
  private vrm: VRM;
  private currentState: Avatar3DState = 'idle';
  private targetRotations: Map<string, THREE.Quaternion> = new Map();
  private transitionSpeed = 3.5;

  constructor(vrm: VRM) {
    this.vrm = vrm;
    this.applyPosture('idle');
  }

  /**
   * Triggers a smooth skeletal posture transition.
   */
  setPosture(state: Avatar3DState) {
    if (this.currentState === state) return;
    this.currentState = state;
    this.applyPosture(state);
  }

  private applyPosture(state: Avatar3DState) {
    const list = POSTURE_MAP[state] || POSTURE_MAP.idle;
    this.targetRotations.clear();
    
    list.forEach((joint) => {
      const q = new THREE.Quaternion().setFromEuler(joint.rotation);
      this.targetRotations.set(joint.boneName, q);
    });
  }

  /**
   * Slerps active bones towards their target rotations.
   */
  update(deltaTime: number) {
    const humanoid = this.vrm.humanoid;
    if (!humanoid) return;

    this.targetRotations.forEach((targetQ, boneName) => {
      const boneNode = humanoid.getNormalizedBoneNode(boneName as any);
      if (boneNode) {
        // Smoothly slerp local rotations
        boneNode.quaternion.slerp(targetQ, deltaTime * this.transitionSpeed);
      }
    });

    // Speaking: add procedural speaking arm gestures
    if (this.currentState === 'speaking') {
      const cycle = Date.now() * 0.003;
      const leftUpperArm = humanoid.getNormalizedBoneNode('leftUpperArm');
      const rightUpperArm = humanoid.getNormalizedBoneNode('rightUpperArm');

      if (leftUpperArm) {
        leftUpperArm.rotation.x += Math.sin(cycle) * 0.001;
      }
      if (rightUpperArm) {
        rightUpperArm.rotation.x += Math.cos(cycle) * 0.001;
      }
    }
  }
}

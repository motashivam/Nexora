import type { VRM } from '@pixiv/three-vrm';
import * as THREE from 'three';
import { AvatarBlink } from './AvatarBlink';
import { AvatarLookAt } from './AvatarLookAt';
import { AvatarIdle } from './AvatarIdle';
import { AvatarLipSync } from './AvatarLipSync';
import { AvatarEmotion } from './AvatarEmotion';
import { AvatarAnimation } from './AvatarAnimation';
import type { Avatar3DState } from './AvatarStore';

export class AvatarController {
  private vrm: VRM;
  private blink: AvatarBlink;
  private lookAt: AvatarLookAt;
  private idle: AvatarIdle;
  private lipSync: AvatarLipSync;
  private emotion: AvatarEmotion;
  private animation: AvatarAnimation;

  constructor(vrm: VRM) {
    this.vrm = vrm;
    this.blink = new AvatarBlink(vrm);
    this.lookAt = new AvatarLookAt(vrm);
    this.idle = new AvatarIdle(vrm);
    this.lipSync = new AvatarLipSync(vrm);
    this.emotion = new AvatarEmotion(vrm);
    this.animation = new AvatarAnimation(vrm);
  }

  /**
   * Main update loop executed on every render frame.
   *
   * @param deltaTime Elapsed time in seconds.
   * @param pointer Normalized pointer position.
   * @param state Active avatar status state.
   */
  update(deltaTime: number, pointer: THREE.Vector2, state: Avatar3DState) {
    // 1. Update overall VRM time delta (updates spring bones, physics)
    this.vrm.update(deltaTime);

    // 2. Drive facial animations (eye blinking)
    this.blink.update(deltaTime);

    // 3. Direct head/eyes to follow pointer coordinates
    this.lookAt.update(pointer, deltaTime);

    // 4. Update procedural idle/breathing base rotations
    this.idle.update(deltaTime);

    // 5. Update mouth visemes (A, I, U, E, O) during speech state
    const isSpeaking = state === 'speaking';
    this.lipSync.update(isSpeaking, deltaTime);

    // 6. Drive face blendshapes mapping to current state
    this.emotion.setEmotionFromState(state);
    this.emotion.update(deltaTime);

    // 7. Update limb rotations and body posture transitions
    this.animation.setPosture(state);
    this.animation.update(deltaTime);
  }
}

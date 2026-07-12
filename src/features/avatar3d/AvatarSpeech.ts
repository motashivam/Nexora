import type { VRM } from '@pixiv/three-vrm';

export class AvatarSpeech {
  private vrm: VRM;
  private isSpeaking = false;

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  setSpeaking(speaking: boolean) {
    this.isSpeaking = speaking;
  }

  update(deltaTime: number) {
    // This can coordinate sound level visemes or word boundaries if exposed.
    // In our procedural viseme setup, the update loop is handled inside AvatarLipSync directly.
  }
}

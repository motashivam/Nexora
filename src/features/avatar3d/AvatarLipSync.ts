import type { VRM } from '@pixiv/three-vrm';

export class AvatarLipSync {
  private vrm: VRM;
  private time = 0.0;
  private currentAa = 0.0;
  private currentOh = 0.0;
  private currentIh = 0.0;

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  /**
   * Updates the mouth viseme blendshapes.
   *
   * @param isSpeaking Boolean indicating if speech audio is currently playing.
   * @param deltaTime Time elapsed in seconds.
   */
  update(isSpeaking: boolean, deltaTime: number) {
    const expressionManager = this.vrm.expressionManager;
    if (!expressionManager) return;

    let targetAa = 0.0;
    let targetOh = 0.0;
    let targetIh = 0.0;

    if (isSpeaking) {
      this.time += deltaTime;

      // Generate a composite multi-frequency wave for natural speech cadence
      const waveMain = Math.sin(this.time * 16.0);
      const waveSec = Math.sin(this.time * 6.0 + 1.0);
      const waveVary = Math.cos(this.time * 2.5);

      // Procedural viseme selector based on time cycles
      const syllableProgress = (this.time * 3.5) % 3.0;

      // Smooth mouth amplitude containing pauses/breaths
      const activeAmplitude = Math.max(0.0, waveMain * 0.5 + waveSec * 0.3 + 0.3) * Math.max(0.2, waveVary * 0.8 + 0.2);

      if (syllableProgress < 1.0) {
        // "ah" shape (AA preset)
        targetAa = activeAmplitude * 0.85;
      } else if (syllableProgress < 2.0) {
        // "oh" shape (OH preset)
        targetOh = activeAmplitude * 0.65;
      } else {
        // "ih" shape (IH preset)
        targetIh = activeAmplitude * 0.45;
      }
    }

    // Lerp to make open/close transitions smooth
    const lerpFactor = deltaTime * 14.0;
    this.currentAa += (targetAa - this.currentAa) * lerpFactor;
    this.currentOh += (targetOh - this.currentOh) * lerpFactor;
    this.currentIh += (targetIh - this.currentIh) * lerpFactor;

    // Apply to expression manager
    expressionManager.setValue('aa', this.currentAa);
    expressionManager.setValue('oh', this.currentOh);
    expressionManager.setValue('ih', this.currentIh);
  }
}

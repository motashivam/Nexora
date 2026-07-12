import type { VRM } from '@pixiv/three-vrm';

export class AvatarBlink {
  private vrm: VRM;
  private blinkTimer = 0.0;
  private nextBlinkInterval = 3.0;
  private isBlinking = false;
  private blinkProgress = 0.0;
  private blinkSpeed = 12.0; // speed of eyes closing/opening

  constructor(vrm: VRM) {
    this.vrm = vrm;
    this.nextBlinkInterval = 2.0 + Math.random() * 4.0;
  }

  update(deltaTime: number) {
    const expressionManager = this.vrm.expressionManager;
    if (!expressionManager) return;

    if (!this.isBlinking) {
      this.blinkTimer += deltaTime;
      if (this.blinkTimer >= this.nextBlinkInterval) {
        this.isBlinking = true;
        this.blinkTimer = 0.0;
        this.blinkProgress = 0.0;
      }
    } else {
      this.blinkProgress += deltaTime * this.blinkSpeed;
      let blinkWeight = 0.0;

      if (this.blinkProgress < Math.PI) {
        // Eyes closing and opening in a smooth sine wave
        blinkWeight = Math.sin(this.blinkProgress);
      } else {
        // Blink finished
        this.isBlinking = false;
        this.nextBlinkInterval = 2.5 + Math.random() * 4.0;
        blinkWeight = 0.0;
      }

      // Set blink weights in VRM expression manager (closes both eyes)
      expressionManager.setValue('blink', blinkWeight);
    }
  }
}

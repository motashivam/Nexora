import type { VRM } from '@pixiv/three-vrm';
import { updateExpressions } from './AvatarExpressions';
import type { AvatarExpression, Avatar3DState } from './AvatarStore';

export class AvatarEmotion {
  private vrm: VRM;
  private currentExpression: AvatarExpression = 'neutral';

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  /**
   * Sets face blendshapes based on avatar status state.
   */
  setEmotionFromState(state: Avatar3DState) {
    let targetExpr: AvatarExpression = 'neutral';

    switch (state) {
      case 'greeting':
        targetExpr = 'greeting';
        break;
      case 'listening':
        targetExpr = 'listening';
        break;
      case 'thinking':
        targetExpr = 'thinking';
        break;
      case 'speaking':
        targetExpr = 'smile';
        break;
      case 'escalation':
      case 'error':
        targetExpr = 'concern';
        break;
      case 'success':
        targetExpr = 'confident';
        break;
      case 'waiting':
        targetExpr = 'professional';
        break;
      case 'idle':
      default:
        targetExpr = 'neutral';
        break;
    }

    this.currentExpression = targetExpr;
  }

  update(deltaTime: number) {
    updateExpressions(this.vrm, this.currentExpression, deltaTime * 5.0);
  }
}

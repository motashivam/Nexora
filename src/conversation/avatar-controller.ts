import { useAvatar3DStore, type Avatar3DState } from '@/features/avatar3d/AvatarStore';

export class AvatarController {
  /**
   * Sets the 3D VRM avatar's active posture state.
   */
  setAvatarState(state: Avatar3DState) {
    useAvatar3DStore.getState().setAvatarState(state);
  }

  /**
   * Triggers a subtle eyebrow raise or blink.
   */
  triggerMicroExpression(presetName: string) {
    const vrm = useAvatar3DStore.getState().vrm;
    if (!vrm || !vrm.expressionManager) return;
    
    // Smoothly apply micro expressions
    vrm.expressionManager.setValue(presetName, 0.4);
    setTimeout(() => {
      if (vrm.expressionManager) {
        vrm.expressionManager.setValue(presetName, 0.0);
      }
    }, 800);
  }
}

export const avatarController = new AvatarController();

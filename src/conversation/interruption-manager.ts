import { speechPlanner } from './speech-planner';
import { voiceController } from './voice-controller';
import { useAvatarStore } from '@/store/avatar-store';

export class InterruptionManager {
  /**
   * Instantly stops any active voice synthesis playback and resets the avatar posture.
   */
  interrupt() {
    const store = useAvatarStore.getState();
    
    if (store.avatarState === 'speaking') {
      console.log('[Interruption] Stopping speech synthesis and resetting avatar.');
      
      // Stop Polly and browser SpeechSynthesis
      voiceController.cancel();
      
      // Cancel pending sentences in the planner queue
      speechPlanner.cancelAll();
      
      // Reset state
      store.setAvatarState('idle');
    }
  }
}

export const interruptionManager = new InterruptionManager();

import type { Avatar3DState } from '@/features/avatar3d/AvatarStore';

export type ConversationState = Avatar3DState;

export interface StateObserver {
  onStateChange: (state: ConversationState) => void;
}

export class ConversationStateTracker {
  private currentState: ConversationState = 'idle';
  private observers: Set<StateObserver> = new Set();

  getState(): ConversationState {
    return this.currentState;
  }

  setState(state: ConversationState) {
    if (this.currentState === state) return;
    this.currentState = state;
    this.notifyObservers();
  }

  registerObserver(observer: StateObserver) {
    this.observers.add(observer);
  }

  unregisterObserver(observer: StateObserver) {
    this.observers.delete(observer);
  }

  private notifyObservers() {
    this.observers.forEach((obs) => {
      try {
        obs.onStateChange(this.currentState);
      } catch (err) {
        console.error('[ConversationState] Observer notify error:', err);
      }
    });
  }
}

export const conversationState = new ConversationStateTracker();

import { create } from 'zustand';
import type { VRM } from '@pixiv/three-vrm';

export type AvatarExpression =
  | 'neutral'
  | 'smile'
  | 'concern'
  | 'thinking'
  | 'confident'
  | 'happy'
  | 'greeting'
  | 'listening'
  | 'professional';

export type Avatar3DState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'loading'
  | 'escalation'
  | 'success'
  | 'error'
  | 'waiting';

interface Avatar3DStore {
  vrm: VRM | null;
  isLoading: boolean;
  progress: number;
  avatarState: Avatar3DState;
  expression: AvatarExpression;
  isSpeechActive: boolean;
  setVRM: (vrm: VRM | null) => void;
  setLoading: (isLoading: boolean) => void;
  setProgress: (progress: number) => void;
  setAvatarState: (state: Avatar3DState) => void;
  setExpression: (expression: AvatarExpression) => void;
  setSpeechActive: (active: boolean) => void;
}

export const useAvatar3DStore = create<Avatar3DStore>((set) => ({
  vrm: null,
  isLoading: true,
  progress: 0,
  avatarState: 'loading',
  expression: 'neutral',
  isSpeechActive: false,
  setVRM: (vrm) => set({ vrm }),
  setLoading: (isLoading) => set({ isLoading }),
  setProgress: (progress) => set({ progress }),
  setAvatarState: (avatarState) => set({ avatarState }),
  setExpression: (expression) => set({ expression }),
  setSpeechActive: (isSpeechActive) => set({ isSpeechActive }),
}));

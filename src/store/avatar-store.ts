import { create } from 'zustand';

import { DEFAULT_LANGUAGE, type VoiceLanguageCode } from '@/features/avatar/services/voice';

export type AvatarState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface ChatMessage {
  id: string;
  role: 'user' | 'nexora';
  text: string;
  at: number;
  provider?: string;
  latencyMs?: number;
}

interface AvatarStore {
  avatarState: AvatarState;
  messages: ChatMessage[];
  muted: boolean;
  error: string | null;
  language: VoiceLanguageCode;
  /** Live partial transcript while the microphone is open. */
  interimTranscript: string | null;
  activeCustomerId: string | null;
  setAvatarState: (state: AvatarState) => void;
  addMessage: (message: Omit<ChatMessage, 'id' | 'at'>) => void;
  setMuted: (muted: boolean) => void;
  setError: (error: string | null) => void;
  setLanguage: (language: VoiceLanguageCode) => void;
  setInterimTranscript: (transcript: string | null) => void;
  /** Clears the transcript and seeds the greeting; no-op if already active. */
  resetForCustomer: (customerId: string, greeting: string) => void;
  /** Swaps the greeting in place — only while the conversation is untouched. */
  replaceGreeting: (greeting: string) => void;
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function greetingMessage(greeting: string): ChatMessage {
  return { id: newId(), role: 'nexora', text: greeting, at: Date.now() };
}

export const useAvatarStore = create<AvatarStore>((set) => ({
  avatarState: 'idle',
  messages: [],
  muted: false,
  error: null,
  language: DEFAULT_LANGUAGE,
  interimTranscript: null,
  activeCustomerId: null,
  setAvatarState: (avatarState) => set({ avatarState }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, { ...message, id: newId(), at: Date.now() }] })),
  setMuted: (muted) => set({ muted }),
  setError: (error) => set({ error }),
  setLanguage: (language) => set({ language }),
  setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
  resetForCustomer: (customerId, greeting) =>
    set((state) => {
      if (state.activeCustomerId === customerId) return state;
      return {
        activeCustomerId: customerId,
        avatarState: 'idle' as const,
        error: null,
        interimTranscript: null,
        messages: [greetingMessage(greeting)],
      };
    }),
  replaceGreeting: (greeting) =>
    set((state) => {
      if (state.messages.length > 1) return state;
      return { messages: [greetingMessage(greeting)] };
    }),
}));

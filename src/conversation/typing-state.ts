import { useAvatarStore } from '@/store/avatar-store';

export class TypingStateController {
  private activeMessageId: string | null = null;

  /**
   * Appends text increments to the current active chat bubble in the store.
   */
  streamText(text: string, provider?: string, latencyMs?: number) {
    const store = useAvatarStore.getState();
    const messages = store.messages;

    // Check if the last message is from nexora and matches our active stream
    const lastMsg = messages[messages.length - 1];
    
    if (lastMsg && lastMsg.role === 'nexora' && this.activeMessageId === lastMsg.id) {
      // Append text
      const updatedMessages = [...messages];
      updatedMessages[updatedMessages.length - 1] = {
        ...lastMsg,
        text: lastMsg.text + text,
        provider: provider ?? lastMsg.provider,
        latencyMs: latencyMs ?? lastMsg.latencyMs,
      };
      useAvatarStore.setState({ messages: updatedMessages });
    } else {
      // Create new nexora bubble
      const newMsgId = `msg-${Date.now()}`;
      this.activeMessageId = newMsgId;
      
      const newMsg = {
        id: newMsgId,
        role: 'nexora' as const,
        text,
        at: Date.now(),
        provider,
        latencyMs,
      };
      useAvatarStore.setState({ messages: [...messages, newMsg] });
    }
  }

  reset() {
    this.activeMessageId = null;
  }
}

export const typingStateController = new TypingStateController();

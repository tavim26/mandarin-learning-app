export type Sender = 'STUDENT' | 'AI';

export interface ChatSession {
  id: number;
  title: string | null;
  startedAt: string;
  endedAt: string | null;
  lastMessagePreview: string | null;
  customInstructions: string | null;
  messageCount: number;
}

export interface ChatMessage {
  id: number;
  sessionId: number;
  sender: Sender;
  content: string;
  createdAt: string;
}

/** One loaded slice of a conversation. `page` is the lowest server page it contains. */
export interface MessagesPage {
  messages: ChatMessage[];
  page: number;
}

export interface SendMessageResult {
  userMessage: ChatMessage;
  aiMessage: ChatMessage;
}

export interface CreateSessionRequest {
  title?: string | undefined;
  customInstructions?: string | undefined;
}

export function isEnded(session: ChatSession): boolean {
  return session.endedAt !== null;
}
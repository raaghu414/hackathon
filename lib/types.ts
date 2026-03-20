export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  feedback_score?: number;
  feedback_text?: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface HindsightLesson {
  id: string;
  source_message_id: string;
  problem: string;
  correction: string;
  lesson_learned: string;
  embedding: number[];
  created_at: string;
}

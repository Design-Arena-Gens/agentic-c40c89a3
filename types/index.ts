export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

export interface AnalysisSummary {
  sessionId: string;
  documents: number;
  chunks: number;
  words: number;
  characters: number;
  processingTimeMs: number;
  fileNames: string[];
}

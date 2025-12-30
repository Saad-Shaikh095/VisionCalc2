
export enum AppMode {
  CALCULATOR = 'CALCULATOR',
  ASSISTANT = 'ASSISTANT',
  HISTORY = 'HISTORY'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  timestamp: number;
}

export interface CalculationHistory {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

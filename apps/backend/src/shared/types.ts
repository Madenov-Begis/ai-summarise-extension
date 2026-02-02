export type AIAction = 'summarize' | 'explain' | 'extract' | 'translate';

export interface AIRequest {
  action: AIAction;
  content: string;
  targetLanguage?: string;
}

export type SubscriptionPlan = 'free' | 'personal' | 'pro';

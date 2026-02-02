export type AIAction = 'summarize' | 'explain' | 'extract' | 'translate';

export interface AIRequest {
  action: AIAction;
  content: string;
  targetLanguage?: string;
}

export type SubscriptionPlan = 'free' | 'personal' | 'pro';

export interface User {
  id: string;
  email: string;
  plan: SubscriptionPlan;
}

export interface UserProfile extends User {
  createdAt: string;
  usage: {
    dailyRequests: number;
    dailyLimit: number;
    resetAt: string;
  };
  subscription: {
    status: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
  } | null;
}

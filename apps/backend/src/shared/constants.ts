export const PLAN_LIMITS = {
  free: {
    dailyRequests: 5,
    actions: ['summarize'] as const,
  },
  personal: {
    dailyRequests: 50,
    actions: ['summarize', 'explain', 'translate'] as const,
  },
  pro: {
    dailyRequests: 500,
    actions: ['summarize', 'explain', 'translate', 'extract'] as const,
  },
} as const;

export const PLAN_PRICES = {
  personal: 7,
  pro: 19,
} as const;

export const MAX_CONTENT_LENGTH = 10000;

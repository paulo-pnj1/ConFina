// ── Score ─────────────────────────────────────────────────────────────────────
export const SCORE = {
  PAYMENT_ON_TIME: 5,
  PAYMENT_LATE: -10,
  PAYMENT_DEFAULTED: -30,
  KIXIKILA_COMPLETED: 20,
  KIXIKILA_DEFAULT: -25,
  LOAN_REPAID: 25,
  LOAN_DEFAULTED: -35,
  NETWORK_PENALTY_PER_STORE: -15,
  STREAK_BONUS_3: 5,
  STREAK_BONUS_5: 10,
  MAX: 100,
  MIN: 0,
  DEFAULT: 50,
} as const;

// ── Risk thresholds ───────────────────────────────────────────────────────────
export const RISK = {
  TRUSTED_MIN: 75,
  MEDIUM_MIN: 45,
  HIGH_MIN: 20,
} as const;

// ── Cache TTLs (seconds) ──────────────────────────────────────────────────────
export const TTL = {
  SCORE: 60,
  CUSTOMER: 300,
  DASHBOARD: 120,
  STORE: 600,
  NETWORK_STATS: 300,
  DEBTS_LIST: 60,
  LOANS_LIST: 120,
} as const;

// ── Insurance ─────────────────────────────────────────────────────────────────
export const INSURANCE = {
  COVERAGE: { BASIC: 30, INTERMEDIATE: 60, PREMIUM: 100 },
  PREMIUM_RATE: { BASIC: 0.02, INTERMEDIATE: 0.04, PREMIUM: 0.08 },
  CLAIM_GRACE_DAYS: 7,
} as const;

// ── Loan ─────────────────────────────────────────────────────────────────────
export const LOAN = {
  MIN_SCORE_REQUIRED: 45,
  MIN_PRINCIPAL: 1000,
  MAX_INTEREST_RATE: 30,
} as const;

// ── Pagination defaults ───────────────────────────────────────────────────────
export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// ── Events ────────────────────────────────────────────────────────────────────
export const EXCHANGE = 'credito_invisivel';
export const QUEUES = {
  SCORE_DEBT_CREATED: 'score.debt_created',
  SCORE_PAYMENT_MADE: 'score.payment_made',
  NOTIFY_SCORE_UPDATED: 'notify.score_updated',
  NOTIFY_PAYMENT_MISSED: 'notify.payment_missed',
  NOTIFY_DUE_SOON: 'notify.due_soon',
} as const;

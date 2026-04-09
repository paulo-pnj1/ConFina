// common/enums/index.ts
export enum DebtStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  DEFAULTED = 'DEFAULTED',
}

export enum RiskLevel {
  TRUSTED = 'TRUSTED',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  DEFAULTED = 'DEFAULTED',
}

export enum UserRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  CASHIER = 'CASHIER',
}

// Score constants
export const SCORE_CONSTANTS = {
  PAYMENT_ON_TIME: 5,
  PAYMENT_LATE: -10,
  PAYMENT_DEFAULTED: -30,
  KIXIKILA_COMPLETED: 20,
  KIXIKILA_DEFAULT: -25,
  LOAN_REPAID: 25,
  LOAN_DEFAULTED: -35,
  NETWORK_DEBT_PENALTY: -15, // per store with overdue debt
  MAX_SCORE: 100,
  MIN_SCORE: 0,
  DEFAULT_SCORE: 50,
};

export const RISK_THRESHOLDS = {
  TRUSTED: 75,
  MEDIUM: 45,
  HIGH: 20,
};

export function calculateRiskLevel(score: number): RiskLevel {
  if (score >= RISK_THRESHOLDS.TRUSTED) return RiskLevel.TRUSTED;
  if (score >= RISK_THRESHOLDS.MEDIUM) return RiskLevel.MEDIUM;
  if (score >= RISK_THRESHOLDS.HIGH) return RiskLevel.HIGH;
  return RiskLevel.DEFAULTED;
}

export function clampScore(score: number): number {
  return Math.max(SCORE_CONSTANTS.MIN_SCORE, Math.min(SCORE_CONSTANTS.MAX_SCORE, score));
}

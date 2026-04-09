import { Injectable } from '@nestjs/common';
import { SCORE_CONSTANTS } from '../../../common/enums';

// ── Debt Score Strategy ───────────────────────────────────────────────────────
@Injectable()
export class DebtScoreStrategy {
  /**
   * Calculate score delta based on debt payment behaviour.
   */
  calculate(params: {
    totalDebts: number;
    totalPaid: number;
    totalOverdue: number;
    totalDefaulted: number;
    paymentStreak: number;
  }): number {
    let delta = 0;

    // Reward on-time payments
    delta += params.totalPaid * SCORE_CONSTANTS.PAYMENT_ON_TIME;

    // Penalise overdue
    delta += params.totalOverdue * SCORE_CONSTANTS.PAYMENT_LATE;

    // Heavy penalty for defaults
    delta += params.totalDefaulted * SCORE_CONSTANTS.PAYMENT_DEFAULTED;

    // Streak bonus: consistent on-time payments
    if (params.paymentStreak >= 5) delta += 10;
    else if (params.paymentStreak >= 3) delta += 5;

    return delta;
  }
}

// ── Kixikila Score Strategy ───────────────────────────────────────────────────
@Injectable()
export class KixikilaScoreStrategy {
  calculate(params: { completedCycles: number; missedPayments: number }): number {
    let delta = 0;
    delta += params.completedCycles * SCORE_CONSTANTS.KIXIKILA_COMPLETED;
    delta += params.missedPayments * SCORE_CONSTANTS.KIXIKILA_DEFAULT;
    return delta;
  }
}

// ── Loan Score Strategy ───────────────────────────────────────────────────────
@Injectable()
export class LoanScoreStrategy {
  calculate(params: { loansRepaid: number; loansDefaulted: number }): number {
    let delta = 0;
    delta += params.loansRepaid * SCORE_CONSTANTS.LOAN_REPAID;
    delta += params.loansDefaulted * SCORE_CONSTANTS.LOAN_DEFAULTED;
    return delta;
  }
}

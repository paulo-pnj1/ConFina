import { Injectable } from '@nestjs/common';
import { DebtScoreStrategy, KixikilaScoreStrategy, LoanScoreStrategy } from '../strategies/debt-score.strategy';
import { SCORE_CONSTANTS, clampScore, calculateRiskLevel } from '../../../common/enums';

export interface ScoreInput {
  currentScore: number;
  // Debt data
  totalDebts: number;
  totalPaid: number;
  totalOverdue: number;
  totalDefaulted: number;
  paymentStreak: number;
  // Kixikila data
  completedCycles: number;
  missedKixikilaPayments: number;
  // Loan data
  loansRepaid: number;
  loansDefaulted: number;
  // Network data
  storesWithOverdueDebt: number;
}

export interface ScoreResult {
  score: number;
  riskLevel: string;
  delta: number;
  breakdown: {
    debtContribution: number;
    kixikilaContribution: number;
    loanContribution: number;
    networkPenalty: number;
  };
}

@Injectable()
export class ScoreCalculator {
  constructor(
    private debtStrategy: DebtScoreStrategy,
    private kixikilaStrategy: KixikilaScoreStrategy,
    private loanStrategy: LoanScoreStrategy,
  ) {}

  calculate(input: ScoreInput): ScoreResult {
    const base = SCORE_CONSTANTS.DEFAULT_SCORE;

    const debtContribution = this.debtStrategy.calculate({
      totalDebts: input.totalDebts,
      totalPaid: input.totalPaid,
      totalOverdue: input.totalOverdue,
      totalDefaulted: input.totalDefaulted,
      paymentStreak: input.paymentStreak,
    });

    const kixikilaContribution = this.kixikilaStrategy.calculate({
      completedCycles: input.completedCycles,
      missedPayments: input.missedKixikilaPayments,
    });

    const loanContribution = this.loanStrategy.calculate({
      loansRepaid: input.loansRepaid,
      loansDefaulted: input.loansDefaulted,
    });

    // Network penalty: each additional store with an overdue debt reduces score
    const networkPenalty = input.storesWithOverdueDebt * SCORE_CONSTANTS.NETWORK_DEBT_PENALTY;

    const rawScore = base + debtContribution + kixikilaContribution + loanContribution + networkPenalty;
    const score = clampScore(rawScore);
    const delta = score - input.currentScore;

    return {
      score,
      riskLevel: calculateRiskLevel(score),
      delta,
      breakdown: { debtContribution, kixikilaContribution, loanContribution, networkPenalty },
    };
  }
}

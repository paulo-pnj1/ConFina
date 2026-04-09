import { ScoreCalculator } from '../../modules/score/calculator/score-calculator';
import { DebtScoreStrategy, KixikilaScoreStrategy, LoanScoreStrategy } from '../../modules/score/strategies/debt-score.strategy';

describe('ScoreCalculator', () => {
  let calculator: ScoreCalculator;

  beforeEach(() => {
    calculator = new ScoreCalculator(
      new DebtScoreStrategy(),
      new KixikilaScoreStrategy(),
      new LoanScoreStrategy(),
    );
  });

  it('should start at base score 50 with no history', () => {
    const result = calculator.calculate({
      currentScore: 50,
      totalDebts: 0, totalPaid: 0, totalOverdue: 0,
      totalDefaulted: 0, paymentStreak: 0,
      completedCycles: 0, missedKixikilaPayments: 0,
      loansRepaid: 0, loansDefaulted: 0,
      storesWithOverdueDebt: 0,
    });
    expect(result.score).toBe(50);
  });

  it('should increase score with on-time payments', () => {
    const result = calculator.calculate({
      currentScore: 50,
      totalDebts: 5, totalPaid: 5, totalOverdue: 0,
      totalDefaulted: 0, paymentStreak: 5,
      completedCycles: 0, missedKixikilaPayments: 0,
      loansRepaid: 0, loansDefaulted: 0,
      storesWithOverdueDebt: 0,
    });
    // base(50) + paid(5*5=25) + streak_bonus(10) = 85
    expect(result.score).toBeGreaterThan(50);
    expect(result.delta).toBeGreaterThan(0);
  });

  it('should decrease score with defaults', () => {
    const result = calculator.calculate({
      currentScore: 70,
      totalDebts: 3, totalPaid: 0, totalOverdue: 0,
      totalDefaulted: 2, paymentStreak: 0,
      completedCycles: 0, missedKixikilaPayments: 0,
      loansRepaid: 0, loansDefaulted: 1,
      storesWithOverdueDebt: 2,
    });
    // base(50) - defaults(2*30=60) - loan_default(35) - network(2*15=30) = -75 → clamped to 0
    expect(result.score).toBe(0);
    expect(result.riskLevel).toBe('DEFAULTED');
  });

  it('should clamp score between 0 and 100', () => {
    const high = calculator.calculate({
      currentScore: 90,
      totalDebts: 20, totalPaid: 20, totalOverdue: 0,
      totalDefaulted: 0, paymentStreak: 10,
      completedCycles: 5, missedKixikilaPayments: 0,
      loansRepaid: 3, loansDefaulted: 0,
      storesWithOverdueDebt: 0,
    });
    expect(high.score).toBeLessThanOrEqual(100);

    const low = calculator.calculate({
      currentScore: 10,
      totalDebts: 10, totalPaid: 0, totalOverdue: 5,
      totalDefaulted: 5, paymentStreak: 0,
      completedCycles: 0, missedKixikilaPayments: 5,
      loansRepaid: 0, loansDefaulted: 3,
      storesWithOverdueDebt: 5,
    });
    expect(low.score).toBeGreaterThanOrEqual(0);
  });

  it('should apply correct risk level thresholds', () => {
    const trusted = calculator.calculate({ currentScore: 50, totalDebts: 10, totalPaid: 10, totalOverdue: 0, totalDefaulted: 0, paymentStreak: 5, completedCycles: 2, missedKixikilaPayments: 0, loansRepaid: 1, loansDefaulted: 0, storesWithOverdueDebt: 0 });
    expect(['TRUSTED', 'MEDIUM']).toContain(trusted.riskLevel);

    const defaulted = calculator.calculate({ currentScore: 50, totalDebts: 5, totalPaid: 0, totalOverdue: 0, totalDefaulted: 5, paymentStreak: 0, completedCycles: 0, missedKixikilaPayments: 0, loansRepaid: 0, loansDefaulted: 2, storesWithOverdueDebt: 3 });
    expect(defaulted.riskLevel).toBe('DEFAULTED');
  });
});

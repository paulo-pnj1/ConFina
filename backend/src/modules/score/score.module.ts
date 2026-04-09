import { Module } from '@nestjs/common';
import { ScoreController } from './score.controller';
import { ScoreService } from './score.service';
import { ScoreCalculator } from './calculator/score-calculator';
import { DebtScoreStrategy } from './strategies/debt-score.strategy';
import { KixikilaScoreStrategy } from './strategies/kixikila-score.strategy';
import { LoanScoreStrategy } from './strategies/loan-score.strategy';

@Module({
  controllers: [ScoreController],
  providers: [
    ScoreService,
    ScoreCalculator,
    DebtScoreStrategy,
    KixikilaScoreStrategy,
    LoanScoreStrategy,
  ],
  exports: [ScoreService],
})
export class ScoreModule {}

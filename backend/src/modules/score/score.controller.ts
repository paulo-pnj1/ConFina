import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ScoreService } from './score.service';
import { JwtAuthGuard, CurrentUser } from '../../guards';

@ApiTags('Score')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('score')
export class ScoreController {
  constructor(private readonly scoreService: ScoreService) {}

  @Get('customer/:customerId')
  @ApiOperation({ summary: 'Get customer trust score (cached)' })
  getScore(@Param('customerId') customerId: string) {
    return this.scoreService.getScore(customerId);
  }

  @Post('customer/:customerId/recalculate')
  @ApiOperation({ summary: 'Force score recalculation for a customer' })
  recalculate(@Param('customerId') customerId: string) {
    return this.scoreService.recalculate(customerId);
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Top customers by score' })
  leaderboard(
    @CurrentUser('storeId') storeId: string,
    @Query('riskLevel') riskLevel?: string,
  ) {
    return this.scoreService.getLeaderboard(storeId, riskLevel);
  }

  @Get('network/stats')
  @ApiOperation({ summary: 'Network-wide score statistics' })
  networkStats() {
    return this.scoreService.getNetworkStats();
  }
}

import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { StakingRoundsService } from './staking-rounds.service';
import { SetProfitRateDto } from './dto/set-profit-rate.dto';

@Controller('staking-rounds')
@UseGuards(AdminJwtAuthGuard)
export class StakingRoundsController {
  constructor(private stakingRoundsService: StakingRoundsService) {}

  @Get()
  async getRounds() {
    return this.stakingRoundsService.getAllRounds();
  }

  @Post(':id/profit-rate')
  async setProfitRate(
    @Param('id') id: string,
    @Body() setProfitRateDto: SetProfitRateDto,
  ) {
    await this.stakingRoundsService.setProfitRate(id, setProfitRateDto.profitRate);
    return { message: 'Profit rate set and profits distributed' };
  }

  @Get(':id/profits')
  async getProfits(@Param('id') id: string) {
    return this.stakingRoundsService.getProfitRecords(id);
  }
}

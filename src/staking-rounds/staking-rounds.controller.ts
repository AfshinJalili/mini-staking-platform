import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { StakingRoundsService } from './staking-rounds.service';
import { SetProfitRateDto } from './dto/set-profit-rate.dto';

@ApiTags('staking-rounds')
@Controller('staking-rounds')
@UseGuards(AdminJwtAuthGuard)
@ApiBearerAuth()
export class StakingRoundsController {
  constructor(private stakingRoundsService: StakingRoundsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all staking rounds' })
  async getRounds() {
    return this.stakingRoundsService.getAllRounds();
  }

  @Post(':id/profit-rate')
  @ApiOperation({ summary: 'Set profit rate for staking round' })
  async setProfitRate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() setProfitRateDto: SetProfitRateDto,
  ) {
    await this.stakingRoundsService.setProfitRate(
      id,
      setProfitRateDto.profitRate,
    );
    return { message: 'Profit rate set and profits distributed' };
  }

  @Get(':id/profits')
  @ApiOperation({ summary: 'Get profit records for staking round' })
  async getProfits(@Param('id', ParseUUIDPipe) id: string) {
    return this.stakingRoundsService.getProfitRecords(id);
  }
}

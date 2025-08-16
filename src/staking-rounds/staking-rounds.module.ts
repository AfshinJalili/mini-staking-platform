import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StakingRound } from './staking-round.entity';
import { ProfitRecord } from './profit-record.entity';
import { StakingRoundsService } from './staking-rounds.service';
import { StakingRoundsController } from './staking-rounds.controller';

@Module({
  imports: [TypeOrmModule.forFeature([StakingRound, ProfitRecord])],
  controllers: [StakingRoundsController],
  providers: [StakingRoundsService],
  exports: [StakingRoundsService],
})
export class StakingRoundsModule {}

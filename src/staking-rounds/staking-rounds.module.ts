import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StakingRound } from './staking-round.entity';
import { ProfitRecord } from './profit-record.entity';
import { BalanceSnapshot } from '../balance-snapshots/balance-snapshot.entity';
import { User } from '../users/user.entity';
import { StakingRoundsService } from './staking-rounds.service';
import { StakingRoundsController } from './staking-rounds.controller';

@Module({
  imports: [TypeOrmModule.forFeature([StakingRound, ProfitRecord, BalanceSnapshot, User])],
  controllers: [StakingRoundsController],
  providers: [StakingRoundsService],
  exports: [StakingRoundsService],
})
export class StakingRoundsModule {}

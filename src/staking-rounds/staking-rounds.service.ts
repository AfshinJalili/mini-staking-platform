import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { StakingRound, StakingRoundStatus } from './staking-round.entity';
import { ProfitRecord } from './profit-record.entity';
import { BalanceSnapshot } from '../balance-snapshots/balance-snapshot.entity';
import { User } from '../users/user.entity';

@Injectable()
export class StakingRoundsService {
  constructor(
    @InjectRepository(StakingRound)
    private stakingRoundsRepository: Repository<StakingRound>,
    @InjectRepository(ProfitRecord)
    private profitRecordsRepository: Repository<ProfitRecord>,
    @InjectRepository(BalanceSnapshot)
    private balanceSnapshotsRepository: Repository<BalanceSnapshot>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  @Cron('0 0 * * *')
  async ensureCurrentRound(): Promise<void> {
    const now = new Date();
    const currentMonth = now.getUTCMonth();
    const currentYear = now.getUTCFullYear();

    const startDate = new Date(currentYear, currentMonth, 1);
    const endDate = new Date(currentYear, currentMonth + 1, 0);

    const existingRound = await this.stakingRoundsRepository.findOne({
      where: {
        startDate,
        endDate,
      },
    });

    if (!existingRound) {
      await this.stakingRoundsRepository.save({
        startDate,
        endDate,
        status: StakingRoundStatus.OPEN,
      });
    }
  }

  @Cron('0 0 1 * *')
  async closeLastMonthRound(): Promise<void> {
    const now = new Date();
    const lastMonth = now.getUTCMonth() - 1;
    const year = lastMonth < 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
    const month = lastMonth < 0 ? 11 : lastMonth;

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    const round = await this.stakingRoundsRepository.findOne({
      where: {
        startDate,
        endDate,
        status: StakingRoundStatus.OPEN,
      },
    });

    if (round) {
      round.status = StakingRoundStatus.CLOSED;
      await this.stakingRoundsRepository.save(round);
    }
  }

  async setProfitRate(roundId: string, rate: number): Promise<void> {
    const round = await this.stakingRoundsRepository.findOne({
      where: { id: roundId, status: StakingRoundStatus.CLOSED },
    });

    if (!round) {
      throw new Error('Round not found or not closed');
    }

    round.profitRate = rate;
    await this.stakingRoundsRepository.save(round);

    await this.calculateAndDistributeProfits(roundId);
  }

  async calculateAndDistributeProfits(roundId: string): Promise<void> {
    return await this.dataSource.transaction(async (manager) => {
      const round = await manager.findOne(StakingRound, {
        where: { id: roundId },
      });

      if (!round || !round.profitRate) {
        throw new Error('Round not found or profit rate not set');
      }

      const result = await manager.query(`
        WITH user_avg_balances AS (
          SELECT 
            bs."userId",
            AVG(bs."balanceCents")::int as avg_balance_cents
          FROM balance_snapshot bs
          WHERE bs."snapshotDate" BETWEEN $1 AND $2
          GROUP BY bs."userId"
          HAVING COUNT(*) > 0
        )
        INSERT INTO profit_record (id, "userId", "roundId", "averageBalanceCents", "profitRate", "profitAmountCents", "createdAt")
        SELECT 
          gen_random_uuid(),
          uab."userId",
          $3,
          uab.avg_balance_cents,
          $4,
          FLOOR(uab.avg_balance_cents * $4 / 100)::int,
          NOW()
        FROM user_avg_balances uab
        WHERE NOT EXISTS (
          SELECT 1 FROM profit_record pr 
          WHERE pr."userId" = uab."userId" 
          AND pr."roundId" = $3
        )
        RETURNING "userId", "profitAmountCents"
      `, [round.startDate, round.endDate, roundId, round.profitRate]);

      for (const profit of result) {
        await manager.query(`
          UPDATE "user" 
          SET "balanceCents" = "balanceCents" + $1 
          WHERE id = $2
        `, [profit.profitAmountCents, profit.userId]);
      }

      round.status = StakingRoundStatus.PROCESSED;
      await manager.save(StakingRound, round);
    });
  }

  async getAllRounds(): Promise<StakingRound[]> {
    return this.stakingRoundsRepository.find({
      order: { startDate: 'DESC' },
    });
  }

  async getProfitRecords(roundId: string): Promise<ProfitRecord[]> {
    return this.profitRecordsRepository.find({
      where: { round: { id: roundId } },
      relations: ['user'],
      order: { profitAmountCents: 'DESC' },
    });
  }
}

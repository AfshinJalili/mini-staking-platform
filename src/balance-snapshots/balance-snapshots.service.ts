import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, DataSource } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { BalanceSnapshot } from './balance-snapshot.entity';

@Injectable()
export class BalanceSnapshotsService {
  constructor(
    @InjectRepository(BalanceSnapshot)
    private balanceSnapshotsRepository: Repository<BalanceSnapshot>,
    private dataSource: DataSource,
  ) {}

  @Cron('0 0 * * *')
  async recordDailyBalances(): Promise<void> {
    try {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const todayString = today.toISOString().split('T')[0];

      await this.dataSource.query(
        `
        INSERT INTO balance_snapshot (id, "userId", "balanceCents", "snapshotDate", "createdAt")
        SELECT 
          gen_random_uuid() as id,
          u.id as "userId",
          u."balanceCents",
          $1::date as "snapshotDate",
          NOW() as "createdAt"
        FROM "user" u
        WHERE NOT EXISTS (
          SELECT 1 FROM balance_snapshot bs 
          WHERE bs."userId" = u.id 
          AND bs."snapshotDate" = $1::date
        )
      `,
        [todayString],
      );
    } catch (error: any) {
      throw new Error(
        `Failed to record daily balances for date ${new Date().toISOString().split('T')[0]}: ${error.message}`,
      );
    }
  }

  async getSnapshots(
    userId?: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<BalanceSnapshot[]> {
    const where: any = {};

    if (userId) {
      where.user = { id: userId };
    }

    if (dateFrom && dateTo) {
      where.snapshotDate = Between(new Date(dateFrom), new Date(dateTo));
    } else if (dateFrom) {
      where.snapshotDate = Between(new Date(dateFrom), new Date());
    } else if (dateTo) {
      where.snapshotDate = Between(new Date('1970-01-01'), new Date(dateTo));
    }

    return this.balanceSnapshotsRepository.find({
      where,
      relations: ['user'],
      order: { snapshotDate: 'DESC' },
    });
  }
}

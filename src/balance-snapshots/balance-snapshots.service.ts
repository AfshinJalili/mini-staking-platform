import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { BalanceSnapshot } from './balance-snapshot.entity';
import { User } from '../users/user.entity';

@Injectable()
export class BalanceSnapshotsService {
  constructor(
    @InjectRepository(BalanceSnapshot)
    private balanceSnapshotsRepository: Repository<BalanceSnapshot>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  @Cron('0 0 * * *')
  async recordDailyBalances(): Promise<void> {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const batchSize = 100;
    let offset = 0;

    while (true) {
      const users = await this.usersRepository.find({
        skip: offset,
        take: batchSize,
      });

      if (users.length === 0) {
        break;
      }

      for (const user of users) {
        const existingSnapshot = await this.balanceSnapshotsRepository.findOne({
          where: {
            user: { id: user.id },
            snapshotDate: today,
          },
        });

        if (!existingSnapshot) {
          await this.balanceSnapshotsRepository.save({
            user,
            balanceCents: user.balanceCents,
            snapshotDate: today,
          });
        }
      }

      offset += batchSize;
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

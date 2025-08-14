import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

    const users = await this.usersRepository.find();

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
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceSnapshot } from './balance-snapshot.entity';
import { User } from '../users/user.entity';
import { BalanceSnapshotsService } from './balance-snapshots.service';

@Module({
  imports: [TypeOrmModule.forFeature([BalanceSnapshot, User])],
  providers: [BalanceSnapshotsService],
  exports: [BalanceSnapshotsService],
})
export class BalanceSnapshotsModule {}

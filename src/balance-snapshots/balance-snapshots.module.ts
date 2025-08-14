import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceSnapshot } from './balance-snapshot.entity';
import { User } from '../users/user.entity';
import { BalanceSnapshotsService } from './balance-snapshots.service';
import { BalanceSnapshotsController } from './balance-snapshots.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BalanceSnapshot, User])],
  controllers: [BalanceSnapshotsController],
  providers: [BalanceSnapshotsService],
  exports: [BalanceSnapshotsService],
})
export class BalanceSnapshotsModule {}

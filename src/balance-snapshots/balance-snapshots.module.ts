import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceSnapshot } from './balance-snapshot.entity';
import { BalanceSnapshotsService } from './balance-snapshots.service';
import { BalanceSnapshotsController } from './balance-snapshots.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BalanceSnapshot])],
  controllers: [BalanceSnapshotsController],
  providers: [BalanceSnapshotsService],
  exports: [BalanceSnapshotsService],
})
export class BalanceSnapshotsModule {}

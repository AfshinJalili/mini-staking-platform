import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { BalanceSnapshotsService } from './balance-snapshots.service';

@Controller('balance-snapshots')
@UseGuards(AdminJwtAuthGuard)
export class BalanceSnapshotsController {
  constructor(private balanceSnapshotsService: BalanceSnapshotsService) {}

  @Get()
  async getSnapshots(
    @Query('userId') userId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.balanceSnapshotsService.getSnapshots(userId, dateFrom, dateTo);
  }
}

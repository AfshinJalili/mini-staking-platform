import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { BalanceSnapshotsService } from './balance-snapshots.service';
import { GetSnapshotsDto } from './dto/get-snapshots.dto';

@ApiTags('balance-snapshots')
@Controller('balance-snapshots')
@UseGuards(AdminJwtAuthGuard)
@ApiBearerAuth()
export class BalanceSnapshotsController {
  constructor(private balanceSnapshotsService: BalanceSnapshotsService) {}

  @Get()
  @ApiOperation({ summary: 'Get balance snapshots with filters' })
  async getSnapshots(@Query() query: GetSnapshotsDto) {
    return this.balanceSnapshotsService.getSnapshots(
      query.userId,
      query.dateFrom,
      query.dateTo,
    );
  }
}

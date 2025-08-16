import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { SetTaxRateDto } from './dto/set-tax-rate.dto';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';

@ApiTags('settings')
@Controller('settings')
@UseGuards(AdminJwtAuthGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Post('tax-rate')
  @ApiOperation({ summary: 'Set platform tax rate' })
  async setTaxRate(@Body() setTaxRateDto: SetTaxRateDto) {
    await this.settingsService.setTaxRate(setTaxRateDto.taxRate);
    return { message: 'Tax rate updated successfully' };
  }

  @Get('tax-rate')
  @ApiOperation({ summary: 'Get platform tax rate' })
  async getTaxRate() {
    const taxRate = await this.settingsService.getTaxRate();
    return { taxRate };
  }
}

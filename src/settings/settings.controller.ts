import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { SetTaxRateDto } from './dto/set-tax-rate.dto';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';

@Controller('settings')
@UseGuards(AdminJwtAuthGuard)
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Post('tax-rate')
  async setTaxRate(@Body() setTaxRateDto: SetTaxRateDto) {
    await this.settingsService.setTaxRate(setTaxRateDto.taxRate);
    return { message: 'Tax rate updated successfully' };
  }

  @Get('tax-rate')
  async getTaxRate() {
    const taxRate = await this.settingsService.getTaxRate();
    return { taxRate };
  }
}

import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlatformSettings } from './platform-settings.entity';

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectRepository(PlatformSettings)
    private settingsRepository: Repository<PlatformSettings>,
  ) {}

  async onModuleInit() {
    await this.ensureSettingsExist();
  }

  private async ensureSettingsExist(): Promise<void> {
    const count = await this.settingsRepository.count();
    if (count === 0) {
      const settings = this.settingsRepository.create({ taxRate: 0 });
      await this.settingsRepository.save(settings);
    }
  }

  async getTaxRate(): Promise<number> {
    const settings = await this.settingsRepository.findOne({
      where: {},
      order: { id: 'ASC' },
    });
    return settings?.taxRate || 0;
  }

  async setTaxRate(newRate: number): Promise<void> {
    const settings = await this.settingsRepository.findOne({
      where: {},
      order: { id: 'ASC' },
    });

    if (settings) {
      settings.taxRate = newRate;
      await this.settingsRepository.save(settings);
    } else {
      const newSettings = this.settingsRepository.create({ taxRate: newRate });
      await this.settingsRepository.save(newSettings);
    }
  }
}

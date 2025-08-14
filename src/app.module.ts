import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AdminsService } from './admins/admins.service';
import { AdminsModule } from './admins/admins.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AppConfigModule } from './config/config.module';
import { AppConfigService } from './config/config.service';
import { TransactionsModule } from './transactions/transactions.module';
import { SettingsModule } from './settings/settings.module';
import { BalanceSnapshotsModule } from './balance-snapshots/balance-snapshots.module';
import { StakingRoundsModule } from './staking-rounds/staking-rounds.module';

@Module({
  imports: [
    AppConfigModule,
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (configService: AppConfigService) => ({
        type: 'postgres',
        url: configService.database.url,
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    UsersModule,
    AdminsModule,
    AuthModule,
    TransactionsModule,
    SettingsModule,
    BalanceSnapshotsModule,
    StakingRoundsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements OnModuleInit {
  constructor(
    private adminsService: AdminsService,
    private configService: AppConfigService,
  ) {}

  async onModuleInit() {
    await this.adminsService.ensureSeedAdmin(
      this.configService.admin.email,
      this.configService.admin.password,
    );
  }
}

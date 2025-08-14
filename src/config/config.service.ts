import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { AppConfig } from './config.interface';

@Injectable()
export class AppConfigService {
  constructor(private configService: NestConfigService) {}

  get database() {
    return {
      url: this.configService.get<string>('DATABASE_URL')!,
    };
  }

  get jwt() {
    return {
      secret: this.configService.get<string>('JWT_SECRET')!,
    };
  }

  get admin() {
    return {
      email: this.configService.get<string>('ADMIN_EMAIL')!,
      password: this.configService.get<string>('ADMIN_PASSWORD')!,
    };
  }

  get app() {
    return {
      port: this.configService.get<number>('PORT')!,
      nodeEnv: this.configService.get<string>('NODE_ENV')!,
    };
  }

  get config(): AppConfig {
    return {
      database: this.database,
      jwt: this.jwt,
      admin: this.admin,
      app: this.app,
    };
  }
}

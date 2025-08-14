import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AdminsService } from '../admins/admins.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private adminsService: AdminsService,
    private jwtService: JwtService,
  ) {}

  async registerUser(email: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    return this.usersService.create(email, passwordHash);
  }

  async loginUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException();
    }

    const payload = { sub: user.id, email: user.email, type: 'user' };
    return {
      access_token: this.sign(payload),
    };
  }

  async loginAdmin(email: string, password: string) {
    const admin = await this.adminsService.findByEmail(email);
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      throw new UnauthorizedException();
    }

    const payload = { sub: admin.id, email: admin.email, type: 'admin' };
    return {
      access_token: this.sign(payload),
    };
  }

  sign(payload: any) {
    return this.jwtService.sign(payload);
  }
}

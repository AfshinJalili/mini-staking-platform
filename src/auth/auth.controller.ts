import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserJwtAuthGuard } from './user-jwt-auth.guard';
import { AdminJwtAuthGuard } from './admin-jwt-auth.guard';
import { UsersService } from '../users/users.service';
import { AdminsService } from '../admins/admins.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private adminsService: AdminsService,
  ) {}

  @Post('user/register')
  async registerUser(@Body() registerDto: RegisterDto) {
    const user = await this.authService.registerUser(registerDto.email, registerDto.password);
    return { id: user.id, email: user.email };
  }

  @Post('user/login')
  async loginUser(@Body() loginDto: LoginDto) {
    return this.authService.loginUser(loginDto.email, loginDto.password);
  }

  @Post('admin/login')
  async loginAdmin(@Body() loginDto: LoginDto) {
    return this.authService.loginAdmin(loginDto.email, loginDto.password);
  }

  @Get('user/me')
  @UseGuards(UserJwtAuthGuard)
  async getUserMe(@Request() req) {
    const user = await this.usersService.findByEmail(req.user.email);
    return { id: user.id, email: user.email, balanceCents: user.balanceCents };
  }

  @Get('admin/me')
  @UseGuards(AdminJwtAuthGuard)
  async getAdminMe(@Request() req) {
    const admin = await this.adminsService.findByEmail(req.user.email);
    return { id: admin.id, email: admin.email };
  }
}

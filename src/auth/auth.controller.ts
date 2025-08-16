import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserJwtAuthGuard } from './user-jwt-auth.guard';
import { AdminJwtAuthGuard } from './admin-jwt-auth.guard';
import { UsersService } from '../users/users.service';
import { AdminsService } from '../admins/admins.service';
import { User } from './decorators/user.decorator';
import { JwtUser } from './interfaces/jwt-user.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private adminsService: AdminsService,
  ) {}

  @Post('user/register')
  @ApiOperation({ summary: 'Register new user' })
  async registerUser(@Body() registerDto: RegisterDto) {
    const user = await this.authService.registerUser(
      registerDto.email,
      registerDto.password,
    );
    return { id: user.id, email: user.email };
  }

  @Post('user/login')
  @ApiOperation({ summary: 'User login' })
  async loginUser(@Body() loginDto: LoginDto) {
    return this.authService.loginUser(loginDto.email, loginDto.password);
  }

  @Post('admin/login')
  @ApiOperation({ summary: 'Admin login' })
  async loginAdmin(@Body() loginDto: LoginDto) {
    return this.authService.loginAdmin(loginDto.email, loginDto.password);
  }

  @Get('user/me')
  @UseGuards(UserJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getUserMe(@User() jwtUser: JwtUser) {
    const user = await this.usersService.findByEmail(jwtUser.email);
    if (!user) {
      throw new Error('User not found');
    }
    return { id: user.id, email: user.email, balanceCents: user.balanceCents };
  }

  @Get('admin/me')
  @UseGuards(AdminJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current admin profile' })
  async getAdminMe(@User() jwtUser: JwtUser) {
    const admin = await this.adminsService.findByEmail(jwtUser.email);
    if (!admin) {
      throw new Error('Admin not found');
    }
    return { id: admin.id, email: admin.email };
  }
}

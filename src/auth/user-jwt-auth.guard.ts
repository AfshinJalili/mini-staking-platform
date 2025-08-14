import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtUser } from './interfaces/jwt-user.interface';

@Injectable()
export class UserJwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = await super.canActivate(context);
    if (!result) {
      return false;
    }

    const request = context.switchToHttp().getRequest<{ user: JwtUser }>();
    if (request.user.type !== 'user') {
      throw new UnauthorizedException();
    }

    return true;
  }
}

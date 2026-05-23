import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const adminSecret = request.headers['x-admin-secret'];
    const expectedSecret = this.config.get('ADMIN_SECRET');

    if (!expectedSecret) {
      throw new UnauthorizedException('Admin access is not configured');
    }

    if (adminSecret !== expectedSecret) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    return true;
  }
}

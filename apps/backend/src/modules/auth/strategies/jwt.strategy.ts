import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get('SUPABASE_JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string }) {
    // Supabase JWT payload contains 'sub' (user id) and 'email'
    // We try to find the user in our database
    let user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { subscription: true },
    });

    // If user doesn't exist yet (first login), we could create them here,
    // but usually it's better handled explicitly in a /sync endpoint.
    // Let's create them here just in case they hit an API endpoint first before /sync finishes.
    if (!user) {
      if (payload.email) {
        user = await this.prisma.user.create({
          data: {
            id: payload.sub,
            email: payload.email,
            password: 'supabase-managed-auth', // Placeholder, not used
          },
          include: { subscription: true },
        });
      } else {
        throw new UnauthorizedException();
      }
    }

    return {
      id: user.id,
      email: user.email,
      plan: user.plan,
      subscription: user.subscription,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async syncUser(userId: string, email: string) {
    // Upsert the user using the payload from the validated Supabase JWT
    const user = await this.prisma.user.upsert({
      where: { id: userId },
      update: { email }, // Update email if it changed
      create: {
        id: userId,
        email,
        password: 'supabase-managed-auth', // Not used since Supabase handles passwords
      },
      include: { subscription: true },
    });

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        plan: user.plan,
        subscription: user.subscription,
      },
    };
  }
}

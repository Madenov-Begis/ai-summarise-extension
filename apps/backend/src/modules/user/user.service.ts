import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PLAN_LIMITS } from '../../shared';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });

    if (!user) {
      return null;
    }

    // Получаем статистику использования
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyRequests = await this.prisma.usageRecord.count({
      where: {
        userId,
        createdAt: { gte: today },
      },
    });

    const plan = user.plan.toLowerCase() as keyof typeof PLAN_LIMITS;
    const planConfig = PLAN_LIMITS[plan];

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      id: user.id,
      email: user.email,
      plan: user.plan,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      usage: {
        dailyRequests,
        dailyLimit: planConfig.dailyRequests,
        resetAt: tomorrow.toISOString(),
      },
      subscription: user.subscription
        ? {
            id: user.subscription.id,
            plan: user.subscription.plan,
            status: user.subscription.status,
            currentPeriodEnd: user.subscription.currentPeriodEnd?.toISOString(),
            cancelAtPeriodEnd: user.subscription.cancelAtPeriodEnd,
          }
        : null,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // --- Dashboard Stats ---
  async getDashboardStats() {
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      freeUsers,
      personalUsers,
      proUsers,
      todayRequests,
      monthRequests,
      totalTokens,
      activeSubscriptions,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { plan: 'FREE' } }),
      this.prisma.user.count({ where: { plan: 'PERSONAL' } }),
      this.prisma.user.count({ where: { plan: 'PRO' } }),
      this.prisma.usageRecord.count({ where: { createdAt: { gte: today } } }),
      this.prisma.usageRecord.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.usageRecord.aggregate({ _sum: { tokens: true } }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    ]);

    // Estimated MRR
    const mrr = personalUsers * 7 + proUsers * 19;

    return {
      users: { total: totalUsers, free: freeUsers, personal: personalUsers, pro: proUsers },
      requests: { today: todayRequests, month: monthRequests },
      tokens: totalTokens._sum.tokens || 0,
      revenue: { mrr, activeSubscriptions },
    };
  }

  // --- Users List ---
  async getUsers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;

    const where = search
      ? { email: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          plan: true,
          createdAt: true,
          updatedAt: true,
          subscription: {
            select: {
              status: true,
              currentPeriodEnd: true,
              cancelAtPeriodEnd: true,
            },
          },
          _count: {
            select: { usageRecords: true },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users: users.map((u) => ({
        ...u,
        totalRequests: u._count.usageRecords,
        _count: undefined,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // --- Single User Detail ---
  async getUserDetail(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscription: true,
        usageRecords: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        _count: { select: { usageRecords: true } },
      },
    });

    if (!user) return null;

    const todayRequests = await this.prisma.usageRecord.count({
      where: { userId, createdAt: { gte: today } },
    });

    return {
      id: user.id,
      email: user.email,
      plan: user.plan,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      subscription: user.subscription,
      totalRequests: user._count.usageRecords,
      todayRequests,
      recentActivity: user.usageRecords,
    };
  }

  // --- Change User Plan ---
  async updateUserPlan(userId: string, plan: 'FREE' | 'PERSONAL' | 'PRO') {
    return this.prisma.user.update({
      where: { id: userId },
      data: { plan },
      select: { id: true, email: true, plan: true },
    });
  }

  // --- Delete User ---
  async deleteUser(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }

  // --- Usage Analytics ---
  async getUsageAnalytics(days = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const records = await this.prisma.usageRecord.groupBy({
      by: ['action'],
      where: { createdAt: { gte: since } },
      _count: { id: true },
      _sum: { tokens: true },
    });

    // Daily breakdown
    const dailyRecords = await this.prisma.usageRecord.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, action: true, tokens: true },
      orderBy: { createdAt: 'asc' },
    });

    // Group by date
    const dailyMap = new Map<string, { requests: number; tokens: number }>();
    for (const r of dailyRecords) {
      const day = r.createdAt.toISOString().split('T')[0];
      const existing = dailyMap.get(day) || { requests: 0, tokens: 0 };
      existing.requests++;
      existing.tokens += r.tokens;
      dailyMap.set(day, existing);
    }

    return {
      byAction: records.map((r) => ({
        action: r.action,
        count: r._count.id,
        tokens: r._sum.tokens || 0,
      })),
      daily: Array.from(dailyMap.entries()).map(([date, data]) => ({
        date,
        ...data,
      })),
    };
  }
}

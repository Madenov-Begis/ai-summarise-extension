import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GeminiService } from './gemini.service';
import { PLAN_LIMITS } from '../../shared';
import type { AIAction } from '../../shared';

@Injectable()
export class AIService {
  constructor(
    private prisma: PrismaService,
    private gemini: GeminiService,
  ) {}

  async processAction(
    userId: string,
    action: AIAction,
    content: string,
    targetLanguage?: string,
  ) {
    // Проверяем лимиты
    await this.checkUsageLimit(userId, action);

    // Выполняем действие
    let aiResult: { text: string; tokens: number };

    switch (action) {
      case 'summarize':
        aiResult = await this.gemini.summarize(content);
        break;
      case 'explain':
        aiResult = await this.gemini.explain(content);
        break;
      case 'extract':
        aiResult = await this.gemini.extract(content);
        break;
      case 'translate':
        aiResult = await this.gemini.translate(content, targetLanguage || 'en');
        break;
      default:
        throw new ForbiddenException('Unknown action');
    }

    // Записываем использование с реальным количеством токенов
    await this.recordUsage(userId, action, aiResult.tokens);

    return { success: true, result: aiResult.text };
  }

  private async checkUsageLimit(userId: string, action: AIAction) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    const plan = user.plan.toLowerCase() as keyof typeof PLAN_LIMITS;
    const planConfig = PLAN_LIMITS[plan];

    // Проверяем доступ к действию
    if (!planConfig.actions.includes(action as any)) {
      throw new ForbiddenException(`Action "${action}" is not available on your plan`);
    }

    // Проверяем дневной лимит
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const usageCount = await this.prisma.usageRecord.count({
      where: {
        userId,
        createdAt: { gte: today },
      },
    });

    if (usageCount >= planConfig.dailyRequests) {
      throw new ForbiddenException('Daily request limit reached');
    }
  }

  private async recordUsage(userId: string, action: string, tokens: number) {
    await this.prisma.usageRecord.create({
      data: {
        userId,
        action,
        tokens,
      },
    });
  }

  async getUsageStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    const plan = user.plan.toLowerCase() as keyof typeof PLAN_LIMITS;
    const planConfig = PLAN_LIMITS[plan];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const usageCount = await this.prisma.usageRecord.count({
      where: {
        userId,
        createdAt: { gte: today },
      },
    });

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      dailyRequests: usageCount,
      dailyLimit: planConfig.dailyRequests,
      resetAt: tomorrow.toISOString(),
    };
  }
}

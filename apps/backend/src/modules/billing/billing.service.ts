import { Injectable, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { StripeService } from './stripe.service';
import { Plan, SubscriptionStatus } from '../../../generated/prisma/client';

@Injectable()
export class BillingService {
  constructor(
    private prisma: PrismaService,
    private stripe: StripeService,
    private config: ConfigService,
  ) {}

  async createCheckoutSession(userId: string, plan: 'personal' | 'pro') {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    // Создаём или получаем Stripe customer
    let customerId = user.subscription?.stripeCustomerId;

    if (!customerId) {
      const customer = await this.stripe.createCustomer(user.email);
      customerId = customer.id;

      await this.prisma.subscription.create({
        data: {
          userId,
          stripeCustomerId: customerId,
          plan: Plan.FREE,
          status: SubscriptionStatus.INCOMPLETE,
        },
      });
    }

    // Получаем price ID
    const priceId =
      plan === 'personal'
        ? this.config.get('STRIPE_PERSONAL_PRICE_ID')
        : this.config.get('STRIPE_PRO_PRICE_ID');

    // Создаём checkout session
    const session = await this.stripe.createCheckoutSession(
      customerId,
      priceId,
      `${this.config.get('FRONTEND_URL')}/billing/success`,
      `${this.config.get('FRONTEND_URL')}/billing/cancel`,
    );

    return { url: session.url };
  }

  async handleWebhook(event: any) {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutComplete(event.data.object);
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
    }
  }

  private async handleCheckoutComplete(session: any) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { stripeCustomerId: session.customer },
    });

    if (!subscription) return;

    const stripeSubscription = await this.stripe.getSubscription(session.subscription);
    const priceId = stripeSubscription.items.data[0]?.price.id;

    const plan =
      priceId === this.config.get('STRIPE_PRO_PRICE_ID') ? Plan.PRO : Plan.PERSONAL;

    await this.prisma.$transaction([
      this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          stripeSubscriptionId: session.subscription,
          plan,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
        },
      }),
      this.prisma.user.update({
        where: { id: subscription.userId },
        data: { plan },
      }),
    ]);
  }

  private async handleSubscriptionUpdated(subscription: any) {
    const sub = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription.id },
    });

    if (!sub) return;

    await this.prisma.subscription.update({
      where: { id: sub.id },
      data: {
        status:
          subscription.status === 'active'
            ? SubscriptionStatus.ACTIVE
            : subscription.status === 'past_due'
            ? SubscriptionStatus.PAST_DUE
            : SubscriptionStatus.CANCELED,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });
  }

  private async handleSubscriptionDeleted(subscription: any) {
    const sub = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription.id },
    });

    if (!sub) return;

    await this.prisma.$transaction([
      this.prisma.subscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.CANCELED,
        },
      }),
      this.prisma.user.update({
        where: { id: sub.userId },
        data: { plan: Plan.FREE },
      }),
    ]);
  }

  private async handlePaymentFailed(invoice: any) {
    const sub = await this.prisma.subscription.findFirst({
      where: { stripeCustomerId: invoice.customer },
    });

    if (!sub) return;

    await this.prisma.subscription.update({
      where: { id: sub.id },
      data: { status: SubscriptionStatus.PAST_DUE },
    });
  }
}

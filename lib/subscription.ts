import { db } from './db'
import { PLANS, type PlanType } from './plans'

export async function createSubscription(
  userId: string,
  stripeCustomerId: string,
  stripeSubscriptionId: string,
  plan: PlanType
) {
  return await db.subscription.create({
    data: {
      userId,
      stripeCustomerId,
      stripeSubscriptionId,
      plan,
      status: 'active',
    },
  })
}

export async function updateSubscriptionStatus(
  stripeSubscriptionId: string,
  status: 'active' | 'canceled' | 'past_due' | 'unpaid'
) {
  return await db.subscription.update({
    where: { stripeSubscriptionId },
    data: { status },
  })
}

export async function cancelSubscription(userId: string) {
  return await db.subscription.update({
    where: { userId },
    data: { status: 'canceled' },
  })
}

export async function getUserSubscription(userId: string) {
  return await db.subscription.findUnique({
    where: { userId },
  })
}

export function getPlanFeatures(plan: PlanType) {
  return PLANS[plan].features
}

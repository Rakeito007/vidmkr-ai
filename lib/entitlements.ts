import { db } from './db'
import { PLANS, type PlanType } from './plans'

export async function getUserEntitlements(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      usage: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  const planType = (user.subscription?.plan as PlanType) || 'FREE'
  const plan = PLANS[planType]

  return {
    plan: planType,
    features: plan.features,
    usage: user.usage,
    isActive: user.subscription?.status === 'active',
  }
}

export async function checkEntitlement(
  userId: string,
  feature: keyof typeof PLANS.FREE.features
) {
  const entitlements = await getUserEntitlements(userId)
  
  if (!entitlements.isActive && entitlements.plan !== 'FREE') {
    return false
  }

  const featureValue = entitlements.features[feature]
  
  if (featureValue === -1) {
    return true // unlimited
  }

  if (feature === 'maxProjects') {
    const projectCount = await db.project.count({
      where: { userId },
    })
    return projectCount < featureValue
  }

  if (feature === 'maxScenesPerProject') {
    // This would need to be checked per project
    return true
  }

  if (feature === 'maxRenderMinutes') {
    const totalMinutes = entitlements.usage?.totalRenderMinutes || 0
    return totalMinutes < featureValue
  }

  return true
}

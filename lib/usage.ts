import { db } from './db'

export async function trackUsage(
  userId: string,
  renderMinutes: number,
  projectId?: string
) {
  const usage = await db.usage.upsert({
    where: { userId },
    update: {
      totalRenderMinutes: {
        increment: renderMinutes,
      },
      totalRenders: {
        increment: 1,
      },
    },
    create: {
      userId,
      totalRenderMinutes: renderMinutes,
      totalRenders: 1,
    },
  })

  if (projectId) {
    await db.project.update({
      where: { id: projectId },
      data: {
        totalRenderMinutes: {
          increment: renderMinutes,
        },
      },
    })
  }

  return usage
}

export async function getUserUsage(userId: string) {
  return await db.usage.findUnique({
    where: { userId },
  })
}

export async function resetUsage(userId: string) {
  return await db.usage.update({
    where: { userId },
    data: {
      totalRenderMinutes: 0,
      totalRenders: 0,
    },
  })
}

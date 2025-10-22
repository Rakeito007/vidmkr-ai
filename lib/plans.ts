export const PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    features: {
      maxProjects: 3,
      maxScenesPerProject: 5,
      maxRenderMinutes: 10,
      maxResolution: '720p',
      watermark: true,
    },
  },
  STANDARD: {
    name: 'Standard',
    price: 28,
    features: {
      maxProjects: 50,
      maxScenesPerProject: 20,
      maxRenderMinutes: 300,
      maxResolution: '1080p',
      watermark: false,
    },
  },
  PREMIUM: {
    name: 'Premium',
    price: 88,
    features: {
      maxProjects: -1, // unlimited
      maxScenesPerProject: -1, // unlimited
      maxRenderMinutes: 1000,
      maxResolution: '4K',
      watermark: false,
    },
  },
} as const

export type PlanType = keyof typeof PLANS

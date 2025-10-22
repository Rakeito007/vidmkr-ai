'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Pricing from '@/components/Pricing'

export default function BillingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/api/auth/signin')
    }
  }, [session, status, router])

  const handlePortal = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      })
      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Portal error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background-page flex items-center justify-center">
        <div className="text-text-primary">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-background-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary">
            Billing & Subscription
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Manage your subscription and billing information
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-background-card p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Current Plan
            </h2>
            <div className="space-y-2">
              <p className="text-text-primary">Free Plan</p>
              <p className="text-sm text-gray-400">
                Upgrade to unlock more features
              </p>
            </div>
          </div>

          <div className="bg-background-card p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Manage Subscription
            </h2>
            <button
              onClick={handlePortal}
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Manage Billing'}
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-text-primary mb-8 text-center">
            Upgrade Your Plan
          </h2>
          <Pricing />
        </div>
      </div>
    </div>
  )
}

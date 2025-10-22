'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { PLANS } from '@/lib/plans'
import { STRIPE_CATALOG } from '@/lib/stripeCatalog'

interface StripePrice {
  id: string
  unit_amount: number
  currency: string
  recurring: any
  product: string
}

export default function Pricing() {
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState<string | null>(null)
  const [stripePrices, setStripePrices] = useState<StripePrice[]>([])
  const [pricesLoading, setPricesLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<string | null>('Standard') // Start with Standard selected
  const [selectedBilling, setSelectedBilling] = useState<'monthly' | 'yearly'>('monthly') // Default to monthly

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('/api/prices')
        const data = await response.json()
        setStripePrices(data.prices || [])
      } catch (error) {
        console.error('Error fetching prices:', error)
      } finally {
        setPricesLoading(false)
      }
    }

    fetchPrices()
  }, [])

  if (status === 'loading' || pricesLoading) {
    return (
      <div className="py-12 bg-background-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-text-primary sm:text-4xl">
              Choose your plan
            </h2>
            <p className="mt-4 text-lg text-gray-400">
              Loading...
            </p>
          </div>
        </div>
      </div>
    )
  }

  const handleUpgrade = async (priceId: string) => {
    console.log('handleUpgrade called with priceId:', priceId)
    console.log('STRIPE_CATALOG:', STRIPE_CATALOG)
    
    if (!session) {
      // Redirect to sign in
      window.location.href = '/api/auth/signin'
      return
    }

    setLoading(priceId)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
      })

      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Checkout error:', error)
    } finally {
      setLoading(null)
    }
  }

  // Helper function to get price from Stripe data
  const getStripePrice = (priceId: string) => {
    return stripePrices.find(p => p.id === priceId)
  }

  // Helper function to format price
  const formatPrice = (unitAmount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(unitAmount / 100)
  }

  const plans = [
    {
      name: 'Free',
      price: 0,
      period: '',
      features: [
        '3 projects',
        '5 scenes per project',
        '10 minutes of renders',
        '720p resolution',
        'Watermarked videos',
      ],
      priceId: null,
      popular: false,
      isCurrentPlan: true, // Free is the default current plan
    },
    {
      name: 'Standard',
      price: selectedBilling === 'monthly' 
        ? (getStripePrice(STRIPE_CATALOG.STANDARD_MONTHLY)?.unit_amount || 2800)
        : (getStripePrice(STRIPE_CATALOG.STANDARD_YEARLY)?.unit_amount || 25200),
      period: selectedBilling === 'monthly' ? '/month' : '/year',
      features: [
        '50 projects',
        '20 scenes per project',
        '300 minutes of renders',
        '1080p resolution',
        'No watermark',
        'Priority support',
      ],
      priceId: selectedBilling === 'monthly' 
        ? STRIPE_CATALOG.STANDARD_MONTHLY 
        : STRIPE_CATALOG.STANDARD_YEARLY,
      popular: true,
      isCurrentPlan: false,
    },
    {
      name: 'Premium',
      price: selectedBilling === 'monthly'
        ? (getStripePrice(STRIPE_CATALOG.PREMIUM_MONTHLY)?.unit_amount || 8800)
        : (getStripePrice(STRIPE_CATALOG.PREMIUM_YEARLY)?.unit_amount || 79200),
      period: selectedBilling === 'monthly' ? '/month' : '/year',
      features: [
        'Unlimited projects',
        'Unlimited scenes',
        '1000 minutes of renders',
        '4K resolution',
        'No watermark',
        'Priority support',
        'Advanced templates',
      ],
      priceId: selectedBilling === 'monthly'
        ? STRIPE_CATALOG.PREMIUM_MONTHLY
        : STRIPE_CATALOG.PREMIUM_YEARLY,
      popular: false,
      isCurrentPlan: false,
    },
  ]

  return (
    <div className="py-12 bg-background-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-text-primary sm:text-4xl">
            Choose your plan
          </h2>
          <p className="mt-4 text-lg text-gray-400">
            Start creating amazing videos today
          </p>
          
          {/* Billing Toggle */}
          <div className="mt-8 flex justify-center">
            <div className="bg-background-card rounded-lg p-1 border border-gray-700">
              <button
                onClick={() => setSelectedBilling('monthly')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  selectedBilling === 'monthly'
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedBilling('yearly')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  selectedBilling === 'yearly'
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Yearly
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-4 sm:mt-16 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-6 lg:gap-8">
          {plans.map((plan) => {
            const stripePrice = getStripePrice(plan.priceId || '')
            const displayPrice = stripePrice ? formatPrice(stripePrice.unit_amount, stripePrice.currency) : `$${plan.price / 100}`
            const isSelected = selectedPlan === plan.name
            const isHoverable = true // Allow all plans to be selectable
            
            return (
              <div
                key={plan.name}
                className={`relative p-8 bg-background-card rounded-2xl shadow-sm border cursor-pointer transition-all duration-200 ${
                  plan.popular && selectedPlan === 'Standard'
                    ? 'border-primary-600 ring-2 ring-primary-600'
                    : isSelected
                    ? 'border-accent-500 ring-2 ring-accent-500'
                    : 'border-gray-700 hover:border-gray-500'
                } ${isHoverable ? 'hover:shadow-lg hover:scale-105' : ''}`}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (isHoverable) {
                    setSelectedPlan(plan.name)
                  }
                }}
              >
                {plan.popular && selectedPlan === 'Standard' && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="inline-flex px-4 py-1 text-sm font-semibold text-white bg-primary-600 rounded-full">
                      Most popular
                    </span>
                  </div>
                )}
                {isSelected && !plan.popular && plan.name !== 'Free' && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="inline-flex px-4 py-1 text-sm font-semibold text-white bg-accent-500 rounded-full">
                      Selected
                    </span>
                  </div>
                )}
                {isSelected && plan.name === 'Free' && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="inline-flex px-4 py-1 text-sm font-semibold text-white bg-green-500 rounded-full">
                      Free Selected
                    </span>
                  </div>
                )}

                <div className="text-center">
                  <h3 className="text-lg font-medium text-text-primary">
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline justify-center">
                    <span className="text-5xl font-extrabold text-text-primary">
                      {displayPrice}
                    </span>
                    <span className="text-xl font-medium text-gray-400">
                      {plan.period}
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg
                          className="h-5 w-5 text-accent-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <span className="ml-3 text-sm text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {plan.name === 'Free' ? (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setSelectedPlan('Free')
                      }}
                      className={`w-full flex justify-center py-3 px-4 border rounded-md text-sm font-medium transition-all duration-200 transform ${
                        isSelected
                          ? 'border-accent-500 bg-accent-500 text-white hover:bg-accent-600 hover:shadow-lg hover:scale-105'
                          : 'border-gray-600 text-gray-300 hover:border-gray-500 hover:text-white hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select Free Plan'}
                    </button>
                  ) : plan.isCurrentPlan ? (
                    <button
                      disabled
                      className="w-full flex justify-center py-3 px-4 border border-gray-600 rounded-md text-sm font-medium text-gray-400 cursor-not-allowed"
                    >
                      Current plan
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setSelectedPlan(plan.name)
                        handleUpgrade(plan.priceId!)
                      }}
                      disabled={loading === plan.priceId}
                      className={`w-full flex justify-center py-3 px-4 border rounded-md text-sm font-medium transition-all duration-200 transform ${
                        isSelected
                          ? plan.popular
                            ? 'border-primary-600 bg-primary-600 text-white hover:bg-primary-700 hover:shadow-lg hover:scale-105'
                            : 'border-accent-500 bg-accent-500 text-white hover:bg-accent-600 hover:shadow-lg hover:scale-105'
                          : plan.popular
                          ? 'border-gray-600 text-gray-300 hover:border-primary-500 hover:text-white hover:shadow-lg hover:scale-105'
                          : 'border-gray-600 text-gray-300 hover:border-accent-500 hover:text-white hover:shadow-lg hover:scale-105'
                      } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm`}
                    >
                      {loading === plan.priceId ? 'Processing...' : 'Get started'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
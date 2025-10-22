import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function GET() {
  try {
    const priceIds = [
      process.env.STRIPE_PRICE_STANDARD_MONTHLY!,
      process.env.STRIPE_PRICE_STANDARD_YEARLY!,
      process.env.STRIPE_PRICE_PREMIUM_MONTHLY!,
      process.env.STRIPE_PRICE_PREMIUM_YEARLY!,
    ]

    const prices = await Promise.all(
      priceIds.map(async (priceId) => {
        const price = await stripe.prices.retrieve(priceId)
        return {
          id: price.id,
          unit_amount: price.unit_amount,
          currency: price.currency,
          recurring: price.recurring,
          product: price.product,
        }
      })
    )

    return NextResponse.json({ prices })
  } catch (error) {
    console.error('Error fetching prices:', error)
    return NextResponse.json({ error: 'Failed to fetch prices' }, { status: 500 })
  }
}

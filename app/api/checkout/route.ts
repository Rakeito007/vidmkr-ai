import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { stripe } from '@/lib/stripe'
import { STRIPE_CATALOG } from '@/lib/stripeCatalog'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { priceId } = await request.json()
    
    console.log('Price ID received:', priceId)
    console.log('STRIPE_CATALOG values:', Object.values(STRIPE_CATALOG))
    console.log('STRIPE_CATALOG includes priceId:', Object.values(STRIPE_CATALOG).includes(priceId))
    
    if (!priceId || !Object.values(STRIPE_CATALOG).includes(priceId)) {
      return NextResponse.json({ 
        error: 'Invalid price ID', 
        details: { 
          priceId, 
          validIds: Object.values(STRIPE_CATALOG),
          catalog: STRIPE_CATALOG 
        } 
      }, { status: 400 })
    }

    // Get or create Stripe customer
    let customer
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true },
    })

    if (user?.subscription?.stripeCustomerId) {
      customer = await stripe.customers.retrieve(user.subscription.stripeCustomerId)
    } else {
      customer = await stripe.customers.create({
        email: session.user.email!,
        metadata: {
          userId: session.user.id,
        },
      })
      
      // Update or create user with customer ID
      await db.user.upsert({
        where: { id: session.user.id },
        update: { stripeCustomerId: customer.id },
        create: {
          id: session.user.id,
          email: session.user.email!,
          stripeCustomerId: customer.id,
        },
      })
    }

    // Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      metadata: {
        userId: session.user.id,
      },
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

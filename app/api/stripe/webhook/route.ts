import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { db } from '@/lib/db'
import { getPlanFromPriceId } from '@/lib/stripeCatalog'
import { createSubscription, updateSubscriptionStatus } from '@/lib/subscription'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object
        const userId = session.metadata?.userId
        
        if (userId && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          )
          
          const plan = getPlanFromPriceId(subscription.items.data[0].price.id)
          
          await createSubscription(
            userId,
            session.customer as string,
            subscription.id,
            plan
          )
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object
        const status = subscription.status as 'active' | 'canceled' | 'past_due' | 'unpaid'
        
        await updateSubscriptionStatus(subscription.id, status)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        await updateSubscriptionStatus(subscription.id, 'canceled')
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object
        if (invoice.subscription) {
          await updateSubscriptionStatus(
            invoice.subscription as string,
            'past_due'
          )
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

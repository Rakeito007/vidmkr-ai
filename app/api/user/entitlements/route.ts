import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getUserEntitlements } from '@/lib/entitlements'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const entitlements = await getUserEntitlements(session.user.id)

    return NextResponse.json(entitlements)
  } catch (error) {
    console.error('Failed to fetch entitlements:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entitlements' },
      { status: 500 }
    )
  }
}

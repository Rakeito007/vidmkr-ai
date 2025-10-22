import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const searchSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
  subcategory: z.string().optional(),
  tags: z.string().optional(),
  page: z.number().min(1).max(100).optional(),
  limit: z.number().min(1).max(100).optional(),
  sortBy: z.enum(['newest', 'oldest', 'popular', 'recent']).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')
    const category = searchParams.get('category')
    const subcategory = searchParams.get('subcategory')
    const tags = searchParams.get('tags')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const sortBy = searchParams.get('sortBy') || 'newest'

    const validated = searchSchema.parse({
      query,
      category,
      subcategory,
      tags,
      page,
      limit,
      sortBy,
    })

    // Build where clause
    const where: any = {
      isActive: true,
    }

    if (validated.query) {
      where.OR = [
        { title: { contains: validated.query, mode: 'insensitive' } },
        { description: { contains: validated.query, mode: 'insensitive' } },
        { tags: { has: validated.query } },
      ]
    }

    if (validated.category) {
      where.category = validated.category
    }

    if (validated.subcategory) {
      where.subcategory = validated.subcategory
    }

    if (validated.tags) {
      where.tags = { has: validated.tags }
    }

    // Build orderBy clause
    let orderBy: any = {}
    switch (validated.sortBy) {
      case 'newest':
        orderBy = { createdAt: 'desc' }
        break
      case 'oldest':
        orderBy = { createdAt: 'asc' }
        break
      case 'popular':
        orderBy = { downloadCount: 'desc' }
        break
      case 'recent':
        orderBy = { updatedAt: 'desc' }
        break
    }

    const skip = (validated.page - 1) * validated.limit

    const [images, total] = await Promise.all([
      db.imageLibrary.findMany({
        where,
        orderBy,
        skip,
        take: validated.limit,
        include: {
          uploader: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      db.imageLibrary.count({ where }),
    ])

    return NextResponse.json({
      images,
      pagination: {
        page: validated.page,
        limit: validated.limit,
        total,
        pages: Math.ceil(total / validated.limit),
      },
    })
  } catch (error) {
    console.error('Image search error:', error)
    return NextResponse.json(
      { error: 'Failed to search images' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      description,
      tags,
      category,
      subcategory,
      url,
      thumbnail,
      width,
      height,
      fileSize,
      format,
      license,
      source,
      sourceId,
    } = body

    const image = await db.imageLibrary.create({
      data: {
        title,
        description,
        tags: tags || [],
        category,
        subcategory,
        url,
        thumbnail,
        width,
        height,
        fileSize,
        format,
        license: license || 'royalty-free',
        source,
        sourceId,
        uploaderId: session.user.id,
      },
    })

    return NextResponse.json(image)
  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}

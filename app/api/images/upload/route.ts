import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { uploadToS3, getS3Url } from '@/lib/storage'
import { z } from 'zod'

const uploadSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  category: z.string().min(1),
  subcategory: z.string().optional(),
  license: z.enum(['royalty-free', 'commercial', 'editorial']).default('royalty-free'),
  source: z.string().optional(),
  sourceId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const metadata = JSON.parse(formData.get('metadata') as string)

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const validated = uploadSchema.parse(metadata)

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 50MB.' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(7)
    const extension = file.name.split('.').pop()
    const filename = `images/${session.user.id}/${timestamp}-${randomId}.${extension}`
    const thumbnailFilename = `images/${session.user.id}/${timestamp}-${randomId}-thumb.${extension}`

    // Upload original image
    const buffer = Buffer.from(await file.arrayBuffer())
    await uploadToS3(filename, buffer, file.type)

    // Create thumbnail (simplified - in production, use sharp or similar)
    const thumbnailBuffer = await createThumbnail(buffer, file.type)
    await uploadToS3(thumbnailFilename, thumbnailBuffer, file.type)

    // Get image dimensions (simplified - in production, use sharp)
    const dimensions = await getImageDimensions(buffer)

    // Save to database
    const image = await db.imageLibrary.create({
      data: {
        title: validated.title,
        description: validated.description,
        tags: validated.tags || [],
        category: validated.category,
        subcategory: validated.subcategory,
        url: getS3Url(filename),
        thumbnail: getS3Url(thumbnailFilename),
        width: dimensions.width,
        height: dimensions.height,
        fileSize: file.size,
        format: extension || 'jpg',
        license: validated.license,
        source: validated.source,
        sourceId: validated.sourceId,
        uploaderId: session.user.id,
      },
    })

    return NextResponse.json({
      success: true,
      image,
    })
  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}

// Simplified thumbnail creation (in production, use sharp)
async function createThumbnail(buffer: Buffer, mimeType: string): Promise<Buffer> {
  // This is a placeholder - in production, use sharp or similar library
  // For now, return the original buffer
  return buffer
}

// Simplified image dimensions (in production, use sharp)
async function getImageDimensions(buffer: Buffer): Promise<{ width: number; height: number }> {
  // This is a placeholder - in production, use sharp or similar library
  // For now, return default dimensions
  return { width: 1920, height: 1080 }
}

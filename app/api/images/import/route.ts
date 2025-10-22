import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { uploadToS3, getS3Url } from '@/lib/storage'
import axios from 'axios'
import { z } from 'zod'

const importSchema = z.object({
  source: z.enum(['shutterstock', 'getty', 'adobe', 'unsplash', 'pexels', 'pixabay']),
  sourceIds: z.array(z.string()),
  category: z.string(),
  subcategory: z.string().optional(),
  license: z.enum(['royalty-free', 'commercial', 'editorial']).default('royalty-free'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { source, sourceIds, category, subcategory, license } = importSchema.parse(body)

    const importedImages = []

    for (const sourceId of sourceIds) {
      try {
        // Fetch image data from external API
        const imageData = await fetchImageFromSource(source, sourceId)
        
        if (!imageData) {
          console.warn(`Failed to fetch image ${sourceId} from ${source}`)
          continue
        }

        // Download and upload image
        const imageBuffer = await downloadImage(imageData.url)
        const timestamp = Date.now()
        const randomId = Math.random().toString(36).substring(7)
        const extension = imageData.format || 'jpg'
        const filename = `images/imported/${source}/${timestamp}-${randomId}.${extension}`
        const thumbnailFilename = `images/imported/${source}/${timestamp}-${randomId}-thumb.${extension}`

        // Upload original
        await uploadToS3(filename, imageBuffer, `image/${extension}`)

        // Create and upload thumbnail
        const thumbnailBuffer = await createThumbnail(imageBuffer, extension)
        await uploadToS3(thumbnailFilename, thumbnailBuffer, `image/${extension}`)

        // Save to database
        const image = await db.imageLibrary.create({
          data: {
            title: imageData.title,
            description: imageData.description,
            tags: imageData.tags || [],
            category,
            subcategory,
            url: getS3Url(filename),
            thumbnail: getS3Url(thumbnailFilename),
            width: imageData.width,
            height: imageData.height,
            fileSize: imageBuffer.length,
            format: extension,
            license,
            source,
            sourceId,
            uploaderId: session.user.id,
          },
        })

        importedImages.push(image)
      } catch (error) {
        console.error(`Failed to import image ${sourceId}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      imported: importedImages.length,
      images: importedImages,
    })
  } catch (error) {
    console.error('Image import error:', error)
    return NextResponse.json(
      { error: 'Failed to import images' },
      { status: 500 }
    )
  }
}

async function fetchImageFromSource(source: string, sourceId: string) {
  // This would integrate with external APIs
  // For now, return mock data
  return {
    title: `Imported from ${source}`,
    description: `Image imported from ${source}`,
    url: `https://example.com/image-${sourceId}.jpg`,
    format: 'jpg',
    width: 1920,
    height: 1080,
    tags: ['imported', source],
  }
}

async function downloadImage(url: string): Promise<Buffer> {
  const response = await axios.get(url, { responseType: 'arraybuffer' })
  return Buffer.from(response.data)
}

async function createThumbnail(buffer: Buffer, format: string): Promise<Buffer> {
  // Simplified - in production, use sharp
  return buffer
}

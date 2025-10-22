import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { uploadToS3, getS3Url } from '@/lib/storage'
import axios from 'axios'
import { z } from 'zod'

const bulkImportSchema = z.object({
  source: z.enum(['unsplash', 'pexels', 'pixabay']),
  category: z.string(),
  subcategory: z.string().optional(),
  count: z.number().min(1).max(100).default(20),
  query: z.string().optional(),
})

// Unsplash API integration
async function fetchFromUnsplash(query: string, count: number) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY
  if (!accessKey) {
    throw new Error('Unsplash API key not configured')
  }

  const response = await axios.get('https://api.unsplash.com/search/photos', {
    headers: {
      'Authorization': `Client-ID ${accessKey}`,
    },
    params: {
      query,
      per_page: Math.min(count, 30), // Unsplash max is 30 per request
      orientation: 'landscape',
    },
  })

  return response.data.results.map((photo: any) => ({
    id: photo.id,
    title: photo.alt_description || photo.description || 'Unsplash Image',
    description: photo.description || photo.alt_description || '',
    url: photo.urls.regular,
    thumbnail: photo.urls.thumb,
    width: photo.width,
    height: photo.height,
    tags: photo.tags?.map((tag: any) => tag.title) || [],
    user: photo.user.name,
    source: 'unsplash',
    sourceId: photo.id,
  }))
}

// Pexels API integration
async function fetchFromPexels(query: string, count: number) {
  const apiKey = process.env.PEXELS_API_KEY
  if (!apiKey) {
    throw new Error('Pexels API key not configured')
  }

  const response = await axios.get('https://api.pexels.com/v1/search', {
    headers: {
      'Authorization': apiKey,
    },
    params: {
      query,
      per_page: Math.min(count, 80), // Pexels max is 80 per request
      orientation: 'landscape',
    },
  })

  return response.data.photos.map((photo: any) => ({
    id: photo.id,
    title: photo.alt || 'Pexels Image',
    description: photo.alt || '',
    url: photo.src.large,
    thumbnail: photo.src.medium,
    width: photo.width,
    height: photo.height,
    tags: photo.alt ? [photo.alt] : [],
    user: photo.photographer,
    source: 'pexels',
    sourceId: photo.id,
  }))
}

// Pixabay API integration
async function fetchFromPixabay(query: string, count: number) {
  const apiKey = process.env.PIXABAY_API_KEY
  if (!apiKey) {
    throw new Error('Pixabay API key not configured')
  }

  const response = await axios.get('https://pixabay.com/api/', {
    params: {
      key: apiKey,
      q: query,
      per_page: Math.min(count, 200), // Pixabay max is 200 per request
      image_type: 'photo',
      orientation: 'horizontal',
      safesearch: 'true',
      order: 'popular',
    },
  })

  return response.data.hits.map((hit: any) => ({
    id: hit.id,
    title: hit.tags || 'Pixabay Image',
    description: hit.tags || '',
    url: hit.webformatURL,
    thumbnail: hit.previewURL,
    width: hit.imageWidth,
    height: hit.imageHeight,
    tags: hit.tags ? hit.tags.split(', ') : [],
    user: hit.user,
    source: 'pixabay',
    sourceId: hit.id,
  }))
}

// Download and process image
async function processImage(imageData: any, category: string, subcategory?: string) {
  try {
    // Download image
    const imageResponse = await axios.get(imageData.url, { responseType: 'arraybuffer' })
    const imageBuffer = Buffer.from(imageResponse.data)
    
    // Generate unique filename
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(7)
    const extension = 'jpg' // Most free APIs return JPEG
    const filename = `images/bulk-import/${imageData.source}/${category}/${timestamp}-${randomId}.${extension}`
    const thumbnailFilename = `images/bulk-import/${imageData.source}/${category}/${timestamp}-${randomId}-thumb.${extension}`

    // Upload original image
    await uploadToS3(filename, imageBuffer, 'image/jpeg')

    // Create thumbnail (simplified - in production use sharp)
    const thumbnailBuffer = await createThumbnail(imageBuffer)
    await uploadToS3(thumbnailFilename, thumbnailBuffer, 'image/jpeg')

    // Save to database
    const image = await db.imageLibrary.create({
      data: {
        title: imageData.title,
        description: imageData.description,
        tags: imageData.tags,
        category,
        subcategory,
        url: getS3Url(filename),
        thumbnail: getS3Url(thumbnailFilename),
        width: imageData.width,
        height: imageData.height,
        fileSize: imageBuffer.length,
        format: 'jpg',
        license: 'royalty-free',
        source: imageData.source,
        sourceId: imageData.sourceId,
        uploaderId: 'system', // System import
      },
    })

    return image
  } catch (error) {
    console.error(`Failed to process image ${imageData.id}:`, error)
    return null
  }
}

// Simplified thumbnail creation
async function createThumbnail(buffer: Buffer): Promise<Buffer> {
  // In production, use sharp or similar library
  // For now, return the original buffer
  return buffer
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { source, category, subcategory, count, query } = bulkImportSchema.parse(body)

    let imageData: any[] = []

    // Fetch images from selected source
    switch (source) {
      case 'unsplash':
        imageData = await fetchFromUnsplash(query || category, count)
        break
      case 'pexels':
        imageData = await fetchFromPexels(query || category, count)
        break
      case 'pixabay':
        imageData = await fetchFromPixabay(query || category, count)
        break
      default:
        return NextResponse.json({ error: 'Invalid source' }, { status: 400 })
    }

    // Process and upload images
    const processedImages = []
    const errors = []

    for (const image of imageData) {
      try {
        const processed = await processImage(image, category, subcategory)
        if (processed) {
          processedImages.push(processed)
        }
      } catch (error) {
        errors.push({ image: image.id, error: error.message })
      }
    }

    return NextResponse.json({
      success: true,
      imported: processedImages.length,
      requested: count,
      errors: errors.length,
      images: processedImages,
      errorDetails: errors,
    })
  } catch (error) {
    console.error('Bulk import error:', error)
    return NextResponse.json(
      { error: 'Failed to import images' },
      { status: 500 }
    )
  }
}

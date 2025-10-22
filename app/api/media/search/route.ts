import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import axios from 'axios'
import { z } from 'zod'

// Multiple stock photo APIs
const STOCK_APIS = {
  PIXABAY: 'pixabay',
  UNSPLASH: 'unsplash',
  PEXELS: 'pexels',
  SHUTTERSTOCK: 'shutterstock',
  GETTY: 'getty',
  ADOBE: 'adobe',
  CUSTOM: 'custom' // Your own image library
} as const

const searchSchema = z.object({
  query: z.string().min(1).max(100),
  category: z.enum(['all', 'photo', 'video']).optional(),
  page: z.number().min(1).max(100).optional(),
})

// Unsplash API search
async function searchUnsplash(query: string, page: number) {
  const response = await axios.get('https://api.unsplash.com/search/photos', {
    headers: {
      'Authorization': `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
    },
    params: {
      query,
      page,
      per_page: 20,
      orientation: 'landscape', // Better for videos
    },
  })

  return response.data.results.map((photo: any) => ({
    id: photo.id,
    type: 'photo',
    url: photo.urls.regular,
    thumbnail: photo.urls.thumb,
    tags: photo.tags?.map((tag: any) => tag.title).join(', ') || '',
    user: photo.user.name,
    views: photo.views,
    downloads: photo.downloads,
    likes: photo.likes,
    source: 'unsplash',
  }))
}

// Pexels API search (supports both photos and videos)
async function searchPexels(query: string, page: number, category: string = 'all') {
  const results = []
  
  // Search photos
  if (category === 'all' || category === 'photo') {
    try {
      const photoResponse = await axios.get('https://api.pexels.com/v1/search', {
        headers: {
          'Authorization': process.env.PEXELS_API_KEY,
        },
        params: {
          query,
          page,
          per_page: 15,
          orientation: 'landscape',
        },
      })

      const photos = photoResponse.data.photos.map((photo: any) => ({
        id: photo.id,
        type: 'photo',
        url: photo.src.large,
        thumbnail: photo.src.medium,
        tags: photo.alt || '',
        user: photo.photographer,
        views: 0,
        downloads: 0,
        likes: 0,
        source: 'pexels',
      }))
      
      results.push(...photos)
    } catch (error) {
      console.error('Pexels photo search error:', error)
    }
  }
  
  // Search videos
  if (category === 'all' || category === 'video') {
    try {
      const videoResponse = await axios.get('https://api.pexels.com/videos/search', {
        headers: {
          'Authorization': process.env.PEXELS_API_KEY,
        },
        params: {
          query,
          page,
          per_page: 5,
        },
      })

      const videos = videoResponse.data.videos.map((video: any) => ({
        id: video.id,
        type: 'video',
        url: video.video_files[0]?.link || video.video_files[1]?.link,
        thumbnail: video.image,
        tags: video.user?.name || '',
        user: video.user?.name || 'Pexels',
        views: 0,
        downloads: 0,
        likes: 0,
        source: 'pexels',
      }))
      
      results.push(...videos)
    } catch (error) {
      console.error('Pexels video search error:', error)
    }
  }

  return results
}

// Pixabay API search (existing)
async function searchPixabay(query: string, category: string, page: number) {
  const response = await axios.get('https://pixabay.com/api/', {
    params: {
      key: process.env.PIXABAY_API_KEY,
      q: query,
      image_type: category === 'video' ? 'all' : category,
      video_type: category === 'video' ? 'all' : undefined,
      category: category === 'all' ? undefined : category,
      page,
      per_page: 20,
      safesearch: 'true',
      order: 'popular',
    },
  })

  return response.data.hits.map((hit: any) => ({
    id: hit.id,
    type: hit.type || (hit.videos ? 'video' : 'photo'),
    url: hit.webformatURL || hit.videos?.medium?.url,
    thumbnail: hit.previewURL || hit.videos?.thumbnail,
    tags: hit.tags,
    user: hit.user,
    views: hit.views,
    downloads: hit.downloads,
    likes: hit.likes,
    source: 'pixabay',
  }))
}

// Shutterstock API search (Enterprise)
async function searchShutterstock(query: string, page: number) {
  const response = await axios.get('https://api.shutterstock.com/v2/images/search', {
    headers: {
      'Authorization': `Bearer ${process.env.SHUTTERSTOCK_ACCESS_TOKEN}`,
    },
    params: {
      query,
      page,
      per_page: 20,
      orientation: 'landscape',
      sort: 'popular',
      view: 'minimal',
    },
  })

  return response.data.data.map((image: any) => ({
    id: image.id,
    type: 'photo',
    url: image.assets.preview.url,
    thumbnail: image.assets.thumb.url,
    tags: image.description || '',
    user: image.contributor?.display_name || 'Shutterstock',
    views: image.views_total || 0,
    downloads: 0,
    likes: 0,
    source: 'shutterstock',
    commercial: true,
    price: 0.10, // Estimated cost per image
  }))
}

// Getty Images API search (Enterprise)
async function searchGetty(query: string, page: number) {
  const response = await axios.get('https://api.gettyimages.com/v3/search/images', {
    headers: {
      'Api-Key': process.env.GETTY_API_KEY,
    },
    params: {
      phrase: query,
      page,
      page_size: 20,
      orientation: 'landscape',
      sort_order: 'most_popular',
    },
  })

  return response.data.images.map((image: any) => ({
    id: image.id,
    type: 'photo',
    url: image.display_sizes?.[0]?.uri || image.uri,
    thumbnail: image.thumb?.uri || image.uri,
    tags: image.caption || '',
    user: image.photographer || 'Getty Images',
    views: 0,
    downloads: 0,
    likes: 0,
    source: 'getty',
    commercial: true,
    price: 0.15, // Estimated cost per image
  }))
}

// Adobe Stock API search (Enterprise)
async function searchAdobe(query: string, page: number) {
  const response = await axios.get('https://stock.adobe.io/Rest/Media/1/Search/Files', {
    headers: {
      'X-API-Key': process.env.ADOBE_STOCK_API_KEY,
      'X-Product': 'Vidmkr/1.0',
    },
    params: {
      locale: 'en_US',
      search_parameters: {
        words: query,
        filters: {
          content_type: 'photo',
          orientation: 'landscape',
        },
        result_columns: ['id', 'title', 'thumbnail_url', 'preview_url'],
      },
      result_columns: ['id', 'title', 'thumbnail_url', 'preview_url'],
      nb_results: 20,
      offset: (page - 1) * 20,
    },
  })

  return response.data.files.map((image: any) => ({
    id: image.id,
    type: 'photo',
    url: image.preview_url,
    thumbnail: image.thumbnail_url,
    tags: image.title || '',
    user: 'Adobe Stock',
    views: 0,
    downloads: 0,
    likes: 0,
    source: 'adobe',
    commercial: true,
    price: 0.20, // Estimated cost per image
  }))
}

// Custom Image Library search (Your own database)
async function searchCustomLibrary(query: string, page: number) {
  const { db } = await import('@/lib/db')
  
  const where: any = {
    isActive: true,
    OR: [
      { title: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { tags: { has: query } },
    ],
  }

  const images = await db.imageLibrary.findMany({
    where,
    orderBy: { downloadCount: 'desc' },
    skip: (page - 1) * 20,
    take: 20,
    include: {
      uploader: {
        select: {
          name: true,
        },
      },
    },
  })

  return images.map((image: any) => ({
    id: image.id,
    type: 'photo',
    url: image.url,
    thumbnail: image.thumbnail,
    tags: image.tags.join(', '),
    user: image.uploader?.name || 'Vidmkr Library',
    views: image.viewCount,
    downloads: image.downloadCount,
    likes: 0,
    source: 'custom',
    commercial: true,
    price: 0, // Free for your own library
    category: image.category,
    subcategory: image.subcategory,
  }))
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')
    const category = searchParams.get('category') || 'all'
    const page = parseInt(searchParams.get('page') || '1')
    const source = searchParams.get('source') || 'pexels' // Default to Pexels

    const validated = searchSchema.parse({
      query,
      category,
      page,
    })

    let results = []

    // Search based on source preference
    if (source === 'custom') {
      results = await searchCustomLibrary(validated.query, validated.page)
    } else if (source === 'shutterstock' && process.env.SHUTTERSTOCK_ACCESS_TOKEN) {
      results = await searchShutterstock(validated.query, validated.page)
    } else if (source === 'getty' && process.env.GETTY_API_KEY) {
      results = await searchGetty(validated.query, validated.page)
    } else if (source === 'adobe' && process.env.ADOBE_STOCK_API_KEY) {
      results = await searchAdobe(validated.query, validated.page)
    } else if (source === 'unsplash' && process.env.UNSPLASH_ACCESS_KEY) {
      results = await searchUnsplash(validated.query, validated.page)
    } else if (source === 'pexels' && process.env.PEXELS_API_KEY) {
      results = await searchPexels(validated.query, validated.page, validated.category)
    } else if (source === 'pixabay' && process.env.PIXABAY_API_KEY) {
      results = await searchPixabay(validated.query, validated.category, validated.page)
    } else {
      // Fallback: try all available APIs (prioritize custom library first)
      const promises = []
      
      // Custom library first (free and owned)
      promises.push(searchCustomLibrary(validated.query, validated.page))
      
      // Enterprise APIs
      if (process.env.SHUTTERSTOCK_ACCESS_TOKEN) {
        promises.push(searchShutterstock(validated.query, validated.page))
      }
      if (process.env.GETTY_API_KEY) {
        promises.push(searchGetty(validated.query, validated.page))
      }
      if (process.env.ADOBE_STOCK_API_KEY) {
        promises.push(searchAdobe(validated.query, validated.page))
      }
      
      // Free APIs as fallback (prioritize Pexels)
      if (process.env.PEXELS_API_KEY) {
        promises.push(searchPexels(validated.query, validated.page, validated.category))
      }
      if (process.env.UNSPLASH_ACCESS_KEY) {
        promises.push(searchUnsplash(validated.query, validated.page))
      }
      if (process.env.PIXABAY_API_KEY) {
        promises.push(searchPixabay(validated.query, validated.category, validated.page))
      }

      const allResults = await Promise.allSettled(promises)
      results = allResults
        .filter(result => result.status === 'fulfilled')
        .flatMap(result => (result as PromiseFulfilledResult<any[]>).value)
    }

    return NextResponse.json({
      results,
      total: results.length,
      page: validated.page,
      source,
    })
  } catch (error) {
    console.error('Media search error:', error)
    return NextResponse.json(
      { error: 'Failed to search media' },
      { status: 500 }
    )
  }
}

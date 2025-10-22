import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateSpeech } from '@/lib/eleven'
import { uploadToS3, getS3Url } from '@/lib/storage'
import { db } from '@/lib/db'
import { z } from 'zod'

const ttsSchema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { text, voiceId } = ttsSchema.parse(body)

    // Check if we already have this TTS cached
    const existingTts = await db.ttsCache.findFirst({
      where: {
        text,
        voiceId: voiceId || 'default',
      },
    })

    if (existingTts) {
      return NextResponse.json({
        url: existingTts.url,
        cached: true,
      })
    }

    // Generate speech using ElevenLabs
    const audioBuffer = await generateSpeech(text, voiceId)

    // Upload to S3
    const key = `tts/${session.user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.mp3`
    await uploadToS3(key, audioBuffer, 'audio/mpeg')

    const url = getS3Url(key)

    // Cache the result
    await db.ttsCache.create({
      data: {
        text,
        voiceId: voiceId || 'default',
        url,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      url,
      cached: false,
    })
  } catch (error) {
    console.error('TTS error:', error)
    return NextResponse.json(
      { error: 'Failed to generate speech' },
      { status: 500 }
    )
  }
}

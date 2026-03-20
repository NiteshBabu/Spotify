import { NextRequest, NextResponse } from 'next/server'
import { Innertube, Platform, type Types } from 'youtubei.js/web'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    const { videoId } = await params

    if (!videoId) {
      return NextResponse.json(
        { error: 'Video ID is required' },
        { status: 400 }
      )
    }

    Platform.shim.eval = async (data: Types.BuildScriptResult, env: Record<string, Types.VMPrimative>) => {
      const properties = []

      if (env.n) {
        properties.push(`n: exportedVars.nFunction("${env.n}")`)
      }

      if (env.sig) {
        properties.push(`sig: exportedVars.sigFunction("${env.sig}")`)
      }

      const code = `${data.output}\nreturn { ${properties.join(', ')} }`

      return new Function(code)()
    }

    const innertube = await Innertube.create({
      generate_session_locally: true,
    })


    let videoInfo = await innertube.getInfo(videoId)

    if (!videoInfo.streaming_data) {
      throw new Error('Streaming data not available')
    }

    let streamingUrl = await videoInfo.streaming_data.formats?.[0].decipher(innertube.session.player)

    return NextResponse.json({
      streamingUrl,
      info: {
        title: videoInfo.basic_info.title,
        duration: videoInfo.basic_info.duration,
        author: videoInfo.basic_info.author,
      }
    })
  } catch (error) {
    console.error('YouTube streaming error:', error)

    return NextResponse.json(
      {
        error: 'Failed to get streaming url',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

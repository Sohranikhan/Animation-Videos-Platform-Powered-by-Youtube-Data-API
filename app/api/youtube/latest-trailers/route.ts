
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'YOUTUBE_API_KEY is not configured.' },
        { status: 500 }
      );
    }

    const params = new URLSearchParams({
      part: 'snippet',
      q: 'latest animated movie official trailer',
      type: 'video',
      order: 'date',
      maxResults: '20',
      videoEmbeddable: 'true',
      key: apiKey,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params}`,
      {
        cache: 'no-store',
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            'YouTube API request failed.',
        },
        { status: response.status }
      );
    }

    const results = (data.items || [])
      .filter((item: any) => item.id?.videoId)
      .map((item: any) => ({
        videoId: item.id.videoId,
        title: item.snippet?.title || '',
        description: item.snippet?.description || '',
        publishedAt: item.snippet?.publishedAt || '',
        channelId: item.snippet?.channelId || '',
        channelTitle: item.snippet?.channelTitle || '',
        thumbnail:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          '',
      }));

    return NextResponse.json({
      results,
      totalResults:
        data.pageInfo?.totalResults || results.length,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: 'Failed to fetch latest trailers.' },
      { status: 500 }
    );
  }
}


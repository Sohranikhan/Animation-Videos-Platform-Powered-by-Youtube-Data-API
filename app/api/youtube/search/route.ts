
import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      console.error('YOUTUBE_API_KEY is missing from environment variables.');

      return NextResponse.json(
        {
          error: 'YouTube API key is not configured on the server.',
        },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q');
    const maxResults = Math.min(
      Math.max(Number(searchParams.get('maxResults') || 12), 1),
      50
    );

    if (!query?.trim()) {
      return NextResponse.json(
        { error: 'Search query is required.' },
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      part: 'snippet',
      q: query.trim(),
      type: 'video',
      maxResults: String(maxResults),
      key: apiKey,
    });

    const youtubeResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
      {
        cache: 'no-store',
      }
    );

    const data = await youtubeResponse.json();

    if (!youtubeResponse.ok) {
      console.error('YouTube API error:', data);

      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            'YouTube API request failed.',
        },
        { status: youtubeResponse.status }
      );
    }

    const results = (data.items || [])
      .filter((item: any) => item.id?.videoId)
      .map((item: any) => ({
        id: item.id.videoId,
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
      totalResults: data.pageInfo?.totalResults || results.length,
    });
  } catch (error) {
    console.error('YouTube search error:', error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Something went wrong.',
      },
      { status: 500 }
    );
  }
}

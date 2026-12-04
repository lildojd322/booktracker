import { NextResponse } from 'next/server'

export async function GET(request) {
    const fileUrl = request.nextUrl.searchParams.get('url')

    if (!fileUrl) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    try {
        const response = await fetch(fileUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/epub+zip,application/octet-stream,*/*',
            },
        })

        if (!response.ok) {
            return NextResponse.json(
                { error: `Failed to fetch epub: ${response.status}` },
                { status: response.status }
            )
        }

        const arrayBuffer = await response.arrayBuffer()
        return new NextResponse(arrayBuffer, {
            headers: {
                'Content-Type': 'application/epub+zip',
                'Cache-Control': 'public, max-age=86400',
            },
        })
    } catch (error) {
        console.error('EPUB download error:', error)
        return NextResponse.json(
            { error: 'Error downloading epub file' },
            { status: 500 }
        )
    }
}

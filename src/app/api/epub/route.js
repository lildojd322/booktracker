import { NextResponse } from 'next/server'

export async function GET(request) {
    const fileUrl = request.nextUrl.searchParams.get('url')

    if (!fileUrl) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    try {
        const response = await fetch(fileUrl)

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
        return NextResponse.json(
            { error: 'Error downloading epub file' },
            { status: 500 }
        )
    }
}

import { NextResponse } from 'next/server'

export async function GET(request) {
    const search = request.nextUrl.searchParams.get('search')

    if (!search) {
        return NextResponse.json({ error: 'Search query is required' }, { status: 400 })
    }

    try {
        const response = await fetch(
            `https://gutendex.com/books?search=${encodeURIComponent(search)}`,
            {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; BookReaderApp/1.0)',
                    'Accept': 'application/json',
                },
                next: { revalidate: 86400 },
            }
        )

        if (response.status === 503) {
            return NextResponse.json(
                { error: 'The Gutendex server is temporarily unavailable (503). Please try refreshing the page in a couple of minutes.' },
                { status: 503 }
            )
        }

        if (!response.ok) {
            return NextResponse.json(
                { error: `Gutendex error: ${response.status}` },
                { status: response.status }
            )
        }

        const data = await response.json()
        return NextResponse.json(data)
    } catch (error) {
        console.error('Gutendex fetch error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch from Gutendex' },
            { status: 500 }
        )
    }
}

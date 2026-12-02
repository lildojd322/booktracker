import { NextResponse } from 'next/server'

export async function GET(request, { params }) {

    const { id } = await params
    const apiKey = process.env.API_KEY

    const url = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(id)}${apiKey ? `?key=${apiKey}` : ''}`

    const response = await fetch(url, { next: { revalidate: 3600 } })
    const data = await response.json()

    return NextResponse.json(data, { status: response.status })
}
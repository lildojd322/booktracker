import { NextResponse } from 'next/server'
import { getBookByIdFromDB } from '../../../../lib/db'


export async function GET(request, { params }) {
    try {
        const { id } = await params

        if (!id) {
            return NextResponse.json({ error: "ID is mandatory" },
                { status: 404 })
        }

        const book = await getBookByIdFromDB(id)

        if (!book) {
            return NextResponse.json({ error: "book not found" },
                { status: 404 })
        }

        return NextResponse.json({ status: 200, book })

    } catch (error) {
        return NextResponse.json({ error: error.message },
            { status: 500 })
    }







}
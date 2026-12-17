import { NextResponse } from 'next/server'
import { getBooksFromDB } from "../../../lib/db"


export async function GET(request) {

    try {

        const books = await getBooksFromDB()


        if (!books) {
            return NextResponse.json(
                { error: "books not found" },
                { status: 404 }
            )
        }
        console.log(books)
        return NextResponse.json({
            success: true,
            books
        })


    } catch (error) {
        return NextResponse.json({ error: 'load failed' }, { status: 500 })
    }



}
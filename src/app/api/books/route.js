import { NextResponse } from 'next/server'
import { getBooksFromDB, getBooksByKeywordFromDB } from "../../../lib/db"


export async function GET(request) {



    try {
        const { searchParams } = new URL(request.url)
        const keyword = searchParams.get('keyword')


        if (keyword) {
            const books = await getBooksByKeywordFromDB(keyword)
            return NextResponse.json({
                success: true,
                books
            })
        }



        const books = await getBooksFromDB()


        if (!books) {
            return NextResponse.json(
                { error: "books not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            success: true,
            books
        })


    } catch (error) {

        return NextResponse.json({ error: 'load failed' }, { status: 500 })
    }



}
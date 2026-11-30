'use client'
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import Script from "next/script"

const Book = () => {

    const bookRef = useRef(null)
    const params = useParams()
    const id = params.id


    const [isScriptLoaded, setIsScriptLoaded] = useState(false)
    const [notFound, setNotFound] = useState(false)


    useEffect(() => {
        if (!window.google?.books || !bookRef.current || !id) return

        const initViewer = () => {
            if (!bookRef.current || !window.google.books.DefaultViewer) return
            bookRef.current.innerHTML = ''
            const viewer = new window.google.books.DefaultViewer(bookRef.current)
            viewer.load(id, () => setNotFound(true))
        }


        if (window.google.books.DefaultViewer) {
            initViewer()
        } else {

            window.google.books.setOnLoadCallback(initViewer)


            window.google.books.load()
        }
    }, [isScriptLoaded, id])

    return (
        <div style={{ padding: '20px' }}>
            <Script
                src="https://www.google.com/books/jsapi.js"
                strategy="afterInteractive"
                onLoad={() => setIsScriptLoaded(true)}
            />

            {notFound ? (
                <p>Unfortunately, a preview of this book is not available..</p>
            ) : (
                <div
                    ref={bookRef}
                    style={{ width: '100%', height: '800px', border: '1px solid #e0e0e0' }}
                />
            )}
        </div>
    )
}

export default Book
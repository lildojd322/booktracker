'use client'
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import ErrorMessage from "../../components/ErrorMessage/ErrorMessage"
import Loading from '../../components/Loading/Loading'
import { ReactReader } from "react-reader"

const Book = () => {
    const [epubUrl, setEpubUrl] = useState(null)
    const [bookMeta, setBookMeta] = useState({ title: '', author: '' })
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    const [location, setLocation] = useState(null)
    const [progress, setProgress] = useState(0)
    const [rendition, setRendition] = useState(null)

    const params = useParams()
    const id = params.id

    useEffect(() => {
        if (!id) return

        const fetchBookInfo = async () => {
            try {
                setIsLoading(true)
                setError('') 
                
                const response = await fetch(`/api/books/${encodeURIComponent(id)}`)
                if (!response.ok) {
                    throw new Error(`API error: ${response.status}`)
                }

                const bookData = await response.json()
                console.log('Book information:', bookData.volumeInfo)
                
                const bookAuthor = bookData.volumeInfo?.authors?.[0] || ''
                const bookTitle = bookData.volumeInfo?.title || ''

                setBookMeta({ title: bookTitle, author: bookAuthor })

                if (!bookTitle) {
                    setError('Book title not found.')
                    return
                }


                const cleanTitle = bookTitle.split(':')[0].trim()
                const searchQuery = bookAuthor ? `${cleanTitle} ${bookAuthor}` : cleanTitle

                const gutendexRes = await fetch(`https://gutendex.com/books?search=${encodeURIComponent(searchQuery)}`)
                if (!gutendexRes.ok) {
                    throw new Error(`Gutendex error: ${gutendexRes.status}`)
                }

                const gutendexData = await gutendexRes.json()
                

                const matchedBook = gutendexData.results?.find(
                    (item) => item.formats && item.formats['application/epub+zip']
                )

                if (!matchedBook) {
                    setError('The full text (EPUB) for this book is not available. It may be protected by copyright.')
                    return
                }


                const savedLocation = localStorage.getItem(`book-location-${id}`)
                const savedProgress = localStorage.getItem(`book-progress-${id}`)
                
                if (savedLocation) setLocation(savedLocation)
                if (savedProgress) setProgress(Number(savedProgress))

                const rawUrl = matchedBook.formats['application/epub+zip']

                setEpubUrl(`/api/epub?url=${encodeURIComponent(rawUrl)}`)

            } catch (err) {
                console.error(err)
                setError(err instanceof Error ? err.message : 'Failed to load the book.')
            } finally {
                setIsLoading(false)
            }
        }

        fetchBookInfo()
    }, [id])

    const handleLocationChanged = (epubcfi) => {
        setLocation(epubcfi)

        if (epubcfi) {
            localStorage.setItem(`book-location-${id}`, epubcfi)
        }

        if (rendition?.book?.locations?.length() > 0 && epubcfi) {
            const currentPercent = rendition.book.locations.percentageFromCfi(epubcfi)
            const roundedPercent = Math.round(currentPercent * 100)
            setProgress(roundedPercent)
            localStorage.setItem(`book-progress-${id}`, String(roundedPercent))
        }
    }

    const handleGetRendition = (newRendition) => {
        setRendition(newRendition)
        
        newRendition.book.ready.then(() => {

            return newRendition.book.locations.generate(1000)
        }).then(() => {

            if (location) {
                const currentPercent = newRendition.book.locations.percentageFromCfi(location)
                setProgress(Math.round(currentPercent * 100))
            }
        }).catch((err) => {
            console.error("Error while generating EPUB locations:", err)
        })
    }

    if (isLoading) return <Loading />
    if (error) return <ErrorMessage error={error} />

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '20px', margin: 0 }}>{bookMeta.title}</h1>
                    {bookMeta.author && <p style={{ margin: 0, color: '#666' }}>{bookMeta.author}</p>}
                </div>
                <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
                    Прочитано: {progress}%
                </div>
            </div>


            <div style={{ width: '100%', height: '6px', background: '#eee', borderRadius: '4px', marginBottom: '16px' }}>
                <div style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: '#4caf50',
                    borderRadius: '4px',
                    transition: 'width 0.3s ease'
                }} />
            </div>


            {epubUrl && (
                <div style={{ height: '80vh', position: 'relative', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
                    <ReactReader
                        url={epubUrl}
                        location={location}
                        locationChanged={handleLocationChanged}
                        getRendition={handleGetRendition}
                        epubOptions={{
                            allowScriptedContent: true, 
                        }}
                    />
                </div>
            )}
        </div>
    )
}

export default Book
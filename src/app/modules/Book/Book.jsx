'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage'
import Loading from '../../components/Loading/Loading'

const Book = () => {
  const [book, setBook] = useState(null)
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const params = useParams()
  const id = params.id

  useEffect(() => {
    if (!id) return

    const fetchBook = async () => {
      try {
        setIsLoading(true)
        setError('')

        const response = await fetch(`/api/books/${encodeURIComponent(id)}`)
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }

        const data = await response.json()
        const loadedBook = data.book

        if (!loadedBook) {
          setError('Book not found.')
          return
        }

        setBook(loadedBook)

        const savedIndex = localStorage.getItem(`book-chapter-${id}`)
        if (savedIndex !== null) {
          const parsed = Number(savedIndex)
          if (parsed >= 0 && parsed < (loadedBook.chapters?.length || 0)) {
            setCurrentChapterIndex(parsed)
          }
        }
      } catch (err) {
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load the book.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchBook()
  }, [id])

  const handleSelectChapter = (index) => {
    setCurrentChapterIndex(index)
    localStorage.setItem(`book-chapter-${id}`, String(index))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isLoading) return <Loading />
  if (error) return <ErrorMessage error={error} />
  if (!book) return null

  const chapters = book.chapters || []
  const currentChapter = chapters[currentChapterIndex]

  const readChars = chapters
    .slice(0, currentChapterIndex + 1)
    .reduce((sum, ch) => sum + (ch.chars_count || 0), 0)

  const progress = book.total_chars
    ? Math.min(100, Math.round((readChars / book.total_chars) * 100))
    : chapters.length > 0
      ? Math.round(((currentChapterIndex + 1) / chapters.length) * 100)
      : 0

  return (
    <div style={{ padding: '20px', maxWidth: '820px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', margin: 0 }}>{book.title}</h1>
          {book.author && <p style={{ margin: '4px 0 0', color: '#666' }}>{book.author}</p>}
        </div>
        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
          Read: {progress}%
        </div>
      </div>

      <div style={{ width: '100%', height: '6px', background: '#eee', borderRadius: '4px', marginBottom: '20px' }}>
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: '#4caf50',
            borderRadius: '4px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      {chapters.length === 0 ? (
        <p>There are no chapters uploaded for this book yet.</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
            <button
              onClick={() => handleSelectChapter(currentChapterIndex - 1)}
              disabled={currentChapterIndex === 0}
            >
              ← Previous
            </button>

            <select
              value={currentChapterIndex}
              onChange={(e) => handleSelectChapter(Number(e.target.value))}
              style={{ flex: 1, padding: '8px' }}
            >
              {chapters.map((ch, idx) => (
                <option key={ch.id} value={idx}>
                  {ch.title || `Chapter ${ch.chapter_number}`}
                </option>
              ))}
            </select>

            <button
              onClick={() => handleSelectChapter(currentChapterIndex + 1)}
              disabled={currentChapterIndex >= chapters.length - 1}
            >
              Next →
            </button>
          </div>

          <article style={{ lineHeight: 1.75, fontSize: '18px' }}>
            <h2 style={{ marginBottom: '16px' }}>
              {currentChapter.title || `Chapter ${currentChapter.chapter_number}`}
            </h2>

            {(currentChapter.paragraphs || []).map((paragraph, idx) => (
              <p key={idx} style={{ marginBottom: '14px', textIndent: '1.5em' }}>
                {paragraph}
              </p>
            ))}
          </article>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', paddingTop: '16px', borderTop: '1px solid #eee' }}>
            <button
              onClick={() => handleSelectChapter(currentChapterIndex - 1)}
              disabled={currentChapterIndex === 0}
            >
              ← Previous chapter
            </button>

            <button
              onClick={() => handleSelectChapter(currentChapterIndex + 1)}
              disabled={currentChapterIndex >= chapters.length - 1}
            >
              Next chapter →
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default Book

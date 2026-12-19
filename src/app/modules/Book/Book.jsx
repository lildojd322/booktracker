'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage'
import Loading from '../../components/Loading/Loading'
import Button from '../../components/Button/Button'
import styles from './Book.module.scss'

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
    <div className={styles.reader}>
      <div className={`card ${styles.headerCard}`}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.title}>{book.title}</h1>
            {book.author && <p className={styles.author}>{book.author}</p>}
          </div>
          <div className={styles.progressBadge}>
            Read: {progress}%
          </div>
        </div>

        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {chapters.length === 0 ? (
        <p className={`card ${styles.empty}`}>
          There are no chapters uploaded for this book yet.
        </p>
      ) : (
        <>
          <div className={styles.controls}>
            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex - 1)}
              disabled={currentChapterIndex === 0}
            >
              ← Previous
            </Button>

            <select
              className={styles.chapterSelect}
              value={currentChapterIndex}
              onChange={(e) => handleSelectChapter(Number(e.target.value))}
            >
              {chapters.map((ch, idx) => (
                <option key={ch.id} value={idx}>
                  {ch.title || `Chapter ${ch.chapter_number}`}
                </option>
              ))}
            </select>

            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex + 1)}
              disabled={currentChapterIndex >= chapters.length - 1}
            >
              Next →
            </Button>
          </div>

          <article className={`card ${styles.article}`}>
            <h2 className={styles.chapterTitle}>
              {currentChapter.title || `Chapter ${currentChapter.chapter_number}`}
            </h2>

            {(currentChapter.paragraphs || []).map((paragraph, idx) => (
              <p key={idx} className={styles.paragraph}>
                {paragraph}
              </p>
            ))}
          </article>

          <div className={styles.footerControls}>
            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex - 1)}
              disabled={currentChapterIndex === 0}
            >
              ← Previous chapter
            </Button>

            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex + 1)}
              disabled={currentChapterIndex >= chapters.length - 1}
            >
              Next chapter →
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export default Book

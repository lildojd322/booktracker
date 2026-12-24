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
  const [maxChapterIndex, setMaxChapterIndex] = useState(0)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [fontSize, setFontSize] = useState(17)
  const [theme, setTheme] = useState('light')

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


        const savedFontStyle = localStorage.getItem(`book-font-size`) || 17
        const parsedFontStyle = savedFontStyle !== null && Number(savedFontStyle) >= 10 && Number(savedFontStyle) <= 30 ? Number(savedFontStyle) : 17
        setFontSize(parsedFontStyle)


        const totalChapters = loadedBook.chapters?.length || 0
        const savedIndex = localStorage.getItem(`book-chapter-${id}`)
        const maxIndex = localStorage.getItem(`book-max-chapter-${id}`)


        const parsedSaved = savedIndex !== null ? Number(savedIndex) : 0
        const validSaved = parsedSaved >= 0 && parsedSaved < totalChapters ? parsedSaved : 0

        const parsedMax = maxIndex !== null ? Number(maxIndex) : 0
        const validMax = parsedMax >= 0 && parsedMax < totalChapters ? parsedMax : 0

        setCurrentChapterIndex(validSaved)
        setMaxChapterIndex(Math.max(validSaved, validMax))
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
    const nextMax = Math.max(maxChapterIndex, index)

    setCurrentChapterIndex(index)
    setMaxChapterIndex(nextMax)

    localStorage.setItem(`book-chapter-${id}`, String(index))
    localStorage.setItem(`book-max-chapter-${id}`, String(nextMax))

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isLoading) return <Loading />
  if (error) return <ErrorMessage error={error} />
  if (!book) return null

  const chapters = book.chapters || []
  const currentChapter = chapters[currentChapterIndex]

  const readChars = chapters
    .slice(0, maxChapterIndex + 1)
    .reduce((sum, ch) => sum + (ch.chars_count || 0), 0)

  const progress = book.total_chars
    ? Math.min(100, Math.round((readChars / book.total_chars) * 100))
    : chapters.length > 0
      ? Math.round(((maxChapterIndex + 1) / chapters.length) * 100)
      : 0


  const increaseFont = () => {
    if (fontSize >= 30) {
      return
    }
    const nextSize = fontSize + 1

    localStorage.setItem(`book-font-size`, String(nextSize))
    setFontSize(nextSize)
  }

  const decreaseFont = () => {
    if (fontSize <= 10) {
      return
    }
    const nextSize = fontSize - 1

    localStorage.setItem(`book-font-size`, String(nextSize))
    setFontSize(nextSize)
  }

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

          <div className={styles.contentLayout}>
            <article className={`card ${styles.article} ${styles[theme]}`} style={{ fontSize: `${fontSize}px` }}>
              <h2 className={styles.chapterTitle}>
                {currentChapter.title || `Chapter ${currentChapter.chapter_number}`}
              </h2>

              {(currentChapter.paragraphs || []).map((paragraph, idx) => (
                <p key={idx} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}
            </article>

            <aside className={`card ${styles.stickySidebar}`}>
              <p className={styles.sidebarLabel}>Font size</p>

              <div className={styles.fontControls}>
                <button
                  type="button"
                  className={styles.fontBtn}
                  aria-label="Increase font size"
                  onClick={increaseFont}
                  disabled={fontSize >= 30}
                >
                  ▲
                </button>

                <div className={styles.fontValue}>{fontSize}</div>

                <button
                  type="button"
                  className={styles.fontBtn}
                  aria-label="Decrease font size"
                  onClick={decreaseFont}
                  disabled={fontSize <= 10}
                >
                  ▼
                </button>
              </div>
              <div className={styles.bgColorControls}>
                <button type="button" className={styles.fontBtn} aria-label="White theme" onClick={() => setTheme('light')}>
                  <div className={styles.lightBlock} />
                </button>

                <button type="button" className={styles.fontBtn} aria-label="Ivory theme" onClick={() => setTheme('cream')}>
                  <div className={styles.creamBlock} />
                </button>

                <button type="button" className={styles.fontBtn} aria-label="Sage theme" onClick={() => setTheme('sage')}>
                  <div className={styles.sageBlock} />
                </button>

                <button type="button" className={styles.fontBtn} aria-label="Slate theme" onClick={() => setTheme('slate')}>
                  <div className={styles.slateBlock} />
                </button>

                <button type="button" className={styles.fontBtn} aria-label="Dark theme" onClick={() => setTheme('dark')}>
                  <div className={styles.darkBlock} />
                </button>
              </div>

            </aside>
          </div>
          <div className={styles.footerControls}>
            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex - 1)}
              disabled={currentChapterIndex === 0}
            >
              ← Previous
            </Button>

            <Button
              className={styles.navButton}
              onClick={() => handleSelectChapter(currentChapterIndex + 1)}
              disabled={currentChapterIndex >= chapters.length - 1}
            >
              Next  →
            </Button>
          </div>
        </>
      )
      }
    </div >
  )
}

export default Book

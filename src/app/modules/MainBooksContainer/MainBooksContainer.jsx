'use client'

import { useEffect, useState } from "react"
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage'
import styles from './MainBooksContainer.module.scss'
import BookAnim from '../../components/BookAnim/BookAnim'
import SearchBook from './SearchBook/SearchBook'
import getHighResImage from '../../../hooks/getHighResImage'
import Loading from '../../components/Loading/Loading'
import BookCover from '../../components/BookCover/BookCover'
import Link from "next/link"

const MainBooksContainer = () => {
    const [books, setBooks] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setIsLoading(true)
                setError('')

                const url = `/api/books/`

                const response = await fetch(url, { next: 3600 })

                if (!response.ok) {
                    throw new Error(`server error: ${response.status}`)
                }

                const data = await response.json()

                if (data.books) {
                    setBooks(data.books)
                    console.log(data.books)
                } else {
                    setBooks([])
                    setError('books not found')
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'unknown error')
            } finally {
                setIsLoading(false)
            }
        }

        fetchBooks()
    }, [])

    if (isLoading) return (
        <Loading />
    )
    if (error) return <ErrorMessage error={error} />

    return (
        <div className={styles.mainBlock}>
            <SearchBook />

            <ul className={styles.list}>
                {books.map((book, index) => {
                    const title = book.title ?? 'no title'
                    const author = book.author ?? 'no author'

                    return (
                        <li key={book.id}>
                            <article className={`card ${styles.card}`}
                                style={{ animationDelay: `${index * 60}ms` }}>
                                <div className={styles.coverWrapper}>
                                    {book.cover_url ? (
                                        <BookCover
                                            src={getHighResImage(book.cover_url)}
                                            alt={title ?? 'Cover'}
                                        />
                                    ) : (
                                        <div className={styles.placeholder}>no cover</div>
                                    )}

                                </div>

                                <Link className={styles.title} href={`/books/${book.id}`}>
                                    {title}
                                </Link>

                                {author && <p className={styles.authors}> {author}</p>}

                            </article>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export default MainBooksContainer

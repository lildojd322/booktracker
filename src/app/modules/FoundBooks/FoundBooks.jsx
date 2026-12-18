

import getHighResImage from '../../../hooks/getHighResImage'
import styles from './FoundBooks.module.scss'
import SearchBook from '../MainBooksContainer/SearchBook/SearchBook'
import BookCover from '../../components/BookCover/BookCover'
import Link from 'next/link'

const FoundBooks = async ({ searchQuery }) => {

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const url = `${baseUrl}/api/books?keyword=${encodeURIComponent(searchQuery)}`

    const response = await fetch(url)

    if (!response.ok) {
        throw new Error(`Google API error: ${response.status}`)
    }

    const data = await response.json()
    const foundBooks = data.books ?? []


    return (
        <div style={{ margin: '20px' }}>
            <SearchBook searchQuery={searchQuery} />

            {foundBooks.length < 1
                ? <p className={styles.empty}>books not found :(</p>
                : <ul className={styles.list}>
                    {foundBooks.map((book, index) => {


                        return (
                            <li key={book.id}>
                                <article
                                    className={`card ${styles.card}`}
                                    style={{ animationDelay: `${index * 60}ms` }}
                                >
                                    <div className={styles.coverWrapper}>
                                        {book.cover_url ? (
                                            <BookCover
                                                src={getHighResImage(book.cover_url)}
                                                alt={book.title ?? 'Cover'}
                                            />
                                        ) : (
                                            <div className={styles.placeholder}>no cover</div>
                                        )}

                                    </div>

                                    <Link className={styles.title} href={`/books/${book.id}`}>
                                        {book.title}
                                    </Link>

                                    {book.author && <p className={styles.authors}>{book.author}</p>}
                                </article>
                            </li>
                        )
                    })}
                </ul>
            }
        </div>
    )
}

export default FoundBooks

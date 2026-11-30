import getHighResImage from '../../../hooks/getHighResImage'
import styles from './FoundBooks.module.scss'
import SearchBook from '../MainBooksContainer/SearchBook/SearchBook'
import BookCover from '../../components/BookCover/BookCover'
import Link from 'next/link'

const FoundBooks = async ({ searchQuery }) => {
    const decodedQuery = decodeURIComponent(searchQuery)
    const isCyrillic = /[а-яё]/i.test(decodedQuery)
    const langParam = isCyrillic ? '&langRestrict=ru' : ''

    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(decodedQuery)}&printType=books${langParam}&maxResults=20&key=${process.env.API_KEY}`

    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Google API error: ${response.status}`)
    }

    const data = await response.json()
    const foundBooks = data.items ?? []

    return (
        <div style={{ margin: '20px' }}>
            <SearchBook searchQuery={searchQuery} />

            {foundBooks.length < 1
                ? <p className={styles.empty}>books not found :(</p>
                : <ul className={styles.list}>
                    {foundBooks.map((book, index) => {
                        const info = book.volumeInfo ?? {}
                        const isReadable = Boolean(book.accessInfo?.embeddable)

                        return (
                            <li key={book.id}>
                                <article
                                    className={`card ${styles.card}`}
                                    style={{ animationDelay: `${index * 60}ms` }}
                                >
                                    <div className={styles.coverWrapper}>
                                        {info.imageLinks?.thumbnail ? (
                                            <BookCover
                                                src={getHighResImage(info.imageLinks.thumbnail)}
                                                alt={info.title ?? 'Cover'}
                                            />
                                        ) : (
                                            <div className={styles.placeholder}>no cover</div>
                                        )}
                                        {!isReadable && (
                                            <span className={styles.noReadBadge}>no read</span>
                                        )}
                                    </div>
                                    {isReadable ? (
                                        <Link className={styles.title} href={`/books/${book.id}`}>
                                            {info.title}
                                        </Link>
                                    ) : (
                                        <h3 className={styles.title}>{info.title}</h3>
                                    )}
                                    {info.authors && <p className={styles.authors}>{info.authors.join(', ')}</p>}
                                    {info.publishedDate && <span className={styles.year}>{info.publishedDate.slice(0, 4)}</span>}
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

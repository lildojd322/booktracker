
import { Pool } from 'pg'

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
})


function cleanGutenbergText(raw) {
    const startMatch = raw.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*?\*\*\*/i)
    const endMatch = raw.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*?\*\*\*/i)

    let text = raw
    if (startMatch) text = text.slice(startMatch.index + startMatch[0].length)
    if (endMatch) text = text.slice(0, endMatch.index)
    return text.trim()
}

async function seedBooks() {
    const res = await fetch('https://gutendex.com/books')
    const data = await res.json()


    const booksToDownload = data.results
        .filter((b) => b.formats['text/plain; charset=utf-8'] || b.formats['text/plain'])
        .slice(0, 15)

    for (const item of booksToDownload) {
        const title = item.title.split(';')[0].trim()
        const author = item.authors?.[0]?.name || 'Unknown Author'
        const coverUrl = item.formats['image/jpeg'] || null
        const txtUrl = item.formats['text/plain; charset=utf-8'] || item.formats['text/plain']

        console.log(`Скачиваем: "${title}" (${author})...`)

        try {
            const txtRes = await fetch(txtUrl)
            if (!txtRes.ok) continue

            const rawText = await txtRes.text()
            const cleanText = cleanGutenbergText(rawText)
            if (cleanText.length < 1000) continue


            let rawChapters = cleanText.split(/\r?\n\s*(?:CHAPTER|Chapter)\s+[0-9IVXLCDM]+[^\r\n]*/g).filter(c => c.trim().length > 200)

            if (rawChapters.length <= 1) {
                rawChapters = cleanText.match(/[\s\S]{1,15000}(?:\r?\n\r?\n|$)/g) || [cleanText]
            }

            const client = await pool.connect()
            try {
                await client.query('BEGIN')

                const bookInsert = await client.query(
                    'INSERT INTO books (title, author, cover_url, total_chars) VALUES ($1, $2, $3, $4) RETURNING id',
                    [title, author, coverUrl, cleanText.length]
                )
                const bookId = bookInsert.rows[0].id

                for (let i = 0; i < rawChapters.length; i++) {
                    const chText = rawChapters[i].trim()
                    const paragraphs = chText
                        .split(/\r?\n\r?\n+/)
                        .map((p) => p.replace(/\r?\n/g, ' ').trim())
                        .filter(Boolean)

                    if (paragraphs.length === 0) continue

                    await client.query(
                        `INSERT INTO chapters (book_id, chapter_number, title, paragraphs, chars_count)
                         VALUES ($1, $2, $3, $4::jsonb, $5)`,
                        [bookId, i + 1, `Глава ${i + 1}`, JSON.stringify(paragraphs), chText.length]
                    )
                }

                await client.query('COMMIT')
            } catch (err) {
                await client.query('ROLLBACK')
            } finally {
                client.release()
            }
        } catch (err) {
        }
    }

    await pool.end()
}

seedBooks()

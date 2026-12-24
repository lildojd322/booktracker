'use client'

import styles from '../Book/Book.module.scss'

const ReaderSidebar = ({
  fontSize,
  increaseFont,
  decreaseFont,
  font,
  changeFont,
  theme,
  changeTheme,
}) => {
  return (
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

      <div className={styles.fontFamilyControls}>
        <button
          type="button"
          className={`${styles.fontBtn} ${styles.jetbrains} ${font === 'jetbrains' ? styles.active : ''}`}
          onClick={() => changeFont('jetbrains')}
        >
          Mono
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${styles.lora} ${font === 'lora' ? styles.active : ''}`}
          onClick={() => changeFont('lora')}
        >
          Lora
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${styles.merriweather} ${font === 'merriweather' ? styles.active : ''}`}
          onClick={() => changeFont('merriweather')}
        >
          Serif
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${styles.inter} ${font === 'inter' ? styles.active : ''}`}
          onClick={() => changeFont('inter')}
        >
          Sans
        </button>
      </div>

      <div className={styles.bgColorControls}>
        <button
          type="button"
          className={`${styles.fontBtn} ${theme === 'light' ? styles.active : ''}`}
          aria-label="White theme"
          onClick={() => changeTheme('light')}
        >
          <span className={styles.lightBlock}></span>
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${theme === 'cream' ? styles.active : ''}`}
          aria-label="Ivory theme"
          onClick={() => changeTheme('cream')}
        >
          <span className={styles.creamBlock}></span>
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${theme === 'sage' ? styles.active : ''}`}
          aria-label="Sage theme"
          onClick={() => changeTheme('sage')}
        >
          <span className={styles.sageBlock}></span>
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${theme === 'slate' ? styles.active : ''}`}
          aria-label="Slate theme"
          onClick={() => changeTheme('slate')}
        >
          <span className={styles.slateBlock}></span>
        </button>
        <button
          type="button"
          className={`${styles.fontBtn} ${theme === 'dark' ? styles.active : ''}`}
          aria-label="Dark theme"
          onClick={() => changeTheme('dark')}
        >
          <span className={styles.darkBlock}></span>
        </button>
      </div>
    </aside>
  )
}

export default ReaderSidebar

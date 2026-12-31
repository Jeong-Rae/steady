import styles from '@/app/Header/Header.module.css'
import type { ReactNode } from 'react'

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={`wrap row ${styles.content}`}>
        <h1 className={styles.brand}>
          <svg width="34" height="32" viewBox="0 0 34 32" aria-hidden="true">
            <g fill="currentColor" transform="skewX(-14)">
              <rect x="6" y="17" width="7.5" height="13" rx="3.75" />
              <rect x="16" y="10" width="7.5" height="20" rx="3.75" />
              <rect x="26" y="2" width="7.5" height="28" rx="3.75" />
            </g>
          </svg>
          Steady
        </h1>
        {children}
      </div>
    </header>
  )
}

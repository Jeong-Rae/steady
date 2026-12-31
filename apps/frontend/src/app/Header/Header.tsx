import steadyLogo from '@/assets/logos/brand/steady.svg'
import styles from '@/app/Header/Header.module.css'
import type { ReactNode } from 'react'

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={`wrap row ${styles.content}`}>
        <h1 className={styles.brand}>
          <span className={styles.logo} aria-hidden="true" style={{ maskImage: `url("${steadyLogo}")` }} />
          Steady
        </h1>
        {children}
      </div>
    </header>
  )
}

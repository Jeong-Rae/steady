import { SteadyLogo } from './SteadyLogo'
import styles from './Header.module.css'
import type { ReactNode } from 'react'

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={`wrap row ${styles.content}`}>
        <h1 className={styles.brand}>
          <SteadyLogo />
          Steady
        </h1>
        {children}
      </div>
    </header>
  )
}

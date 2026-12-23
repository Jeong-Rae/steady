import type { ReactNode } from 'react'

export function Numeral({ children }: { children: ReactNode }) {
  return <span className="numeral">{children}</span>
}

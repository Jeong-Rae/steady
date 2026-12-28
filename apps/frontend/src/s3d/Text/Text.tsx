import type { ReactNode } from 'react'

const weights = { regular: 400, medium: 500, semibold: 600, bold: 700 }

type TextProps = {
  as?: 'span' | 'div' | 'small' | 'h2' | 'dt' | 'dd'
  className?: string
  children: ReactNode
  size?: 'xs' | 's' | 'm' | 'l' | 'xl'
  weight?: keyof typeof weights
}

export function Text({ as: Tag = 'span', className, children, size, weight }: TextProps) {
  const style = {
    fontSize: size && `var(--font-${size})`,
    lineHeight: size && `var(--leading-${size})`,
    fontWeight: weight && weights[weight],
  }
  return <Tag className={className} style={style}>{children}</Tag>
}

import type { ComponentProps, ElementType } from 'react'

type PropName<C extends ElementType> = keyof ComponentProps<C> | {
  [K in keyof C & string]: C[K] extends ElementType
    ? `${K}.${keyof ComponentProps<C[K]> & string}`
    : never
}[keyof C & string]

interface Prop {
  description: string
  type?: string
  required?: boolean
  defaultValue?: string
}

export interface ComponentMeta<C extends ElementType = never> {
  component: {
    name: string
    layer: 'Primitive' | 'Composition'
    type: 'interactive' | 'input' | 'display'
    description: string
    path: string
  }
  props: [C] extends [never] ? Record<string, Prop> : Partial<Record<PropName<C>, Prop>>
  variants: { axes: Record<string, readonly string[]>; purpose: Record<string, string> }
  behavior: {
    initial: string
    states: Record<string, string>
    transitions: readonly {
      from: string
      event: string
      to: string
      condition?: string
      effect?: string
    }[]
  }
  relationships: { role: string; keyboardSupport: string; screenReader: string; triggers: string[] }
  tokens: { color: Record<string, string> }
  aiHints: {
    priority: 'high' | 'medium'
    keywords: string[]
    selectionCriteria: Record<string, string>
    usage: {
      useCases: string[]
      commonPatterns: { name: string; composition: string }[]
      antiPatterns: { scenario: string; reason: string; alternative: string }[]
    }
  }
}

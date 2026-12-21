export interface ComponentMeta {
  component: {
    name: string
    category: 'atoms' | 'molecules'
    type: 'interactive' | 'input'
    description: string
    path: string
  }
  props: Record<string, string>
  variants: { axes: Record<string, readonly string[]>; purpose: Record<string, string> }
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

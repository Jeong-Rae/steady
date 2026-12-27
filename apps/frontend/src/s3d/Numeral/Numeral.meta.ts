import type { Numeral } from './Numeral'
import type { ComponentMeta } from '../meta.types'

export default {
  component: {
    name: 'Numeral',
    category: 'atoms',
    type: 'display',
    description: '금액이나 수익률의 숫자를 강조합니다.',
    path: 's3d/Numeral',
  },
  props: {
    children: { type: 'ReactNode', required: true, description: '화면에 표시할 숫자와 단위' },
  },
  variants: { axes: {}, purpose: {} },
  relationships: {
    role: '텍스트',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '숫자와 함께 단위를 표시합니다.',
    triggers: [],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['숫자', '금액'],
    selectionCriteria: { 금액: 'Numeral' },
    usage: { useCases: ['평가 자산 표시'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof Numeral>

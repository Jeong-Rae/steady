import type { Numeral } from '@/s3d/Numeral/Numeral'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'Numeral',
    layer: 'Primitive',
    type: 'display',
    description: '금액이나 수익률의 숫자를 강조합니다.',
    path: 's3d/Numeral',
  },
  props: {
    children: { description: '부호와 퍼센트 기호를 포함한 숫자' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '숫자 표시',
    states: {
      '숫자 표시': 'children으로 전달한 숫자와 부호를 그대로 표시합니다.',
    },
    transitions: [
      { from: '숫자 표시', event: 'children 변경', to: '숫자 표시', effect: '새 숫자로 교체' },
    ],
  } as const,
  relationships: {
    role: '텍스트',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '한글 단위는 Numeral 바깥에 표시합니다.',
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

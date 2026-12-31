import type { ComponentMeta } from '@/s3d/meta.types'
import type { IconButton } from '@/s3d/IconButton/IconButton'

export default {
  component: {
    name: 'IconButton',
    layer: 'Composition',
    type: 'interactive',
    description: '아이콘으로 동작을 실행하는 버튼을 표시합니다.',
    path: 's3d/IconButton',
  },
  props: {
    icon: { description: '버튼에 표시할 아이콘 이름' },
    iconSize: { description: '아이콘 한 변의 길이(px)', defaultValue: '18' },
    'aria-label': { description: '버튼을 누르면 실행할 동작', required: true },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '활성',
    states: { 활성: '동작 이름으로 버튼을 찾고 실행할 수 있습니다.' },
    transitions: [{ from: '활성', event: '클릭', to: '활성', effect: '동작 실행' }],
  } as const,
  relationships: {
    role: 'button',
    keyboardSupport: 'Enter, Space',
    screenReader: 'aria-label로 동작 안내',
    triggers: ['onClick'],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['아이콘 버튼', '닫기'],
    selectionCriteria: { '아이콘 버튼': 'IconButton' },
    usage: { useCases: ['닫기'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof IconButton>

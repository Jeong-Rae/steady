import type { ComponentMeta } from '@/s3d/meta.types'
import type { HelpBubble } from '@/s3d/HelpBubble/HelpBubble'

export default {
  component: {
    name: 'HelpBubble',
    layer: 'Primitive',
    type: 'display',
    description: '기준 요소 옆에 짧은 설명을 띄웁니다. 쉼표와 마침표 뒤의 공백에서 줄을 바꿉니다.',
    path: 's3d/HelpBubble',
  },
  props: {
    anchor: { description: '말풍선이 가리킬 요소', required: true },
    side: { description: '공간이 충분할 때 말풍선을 표시할 방향', defaultValue: 'right' },
    description: { description: '항목을 이해하는 데 필요한 짧은 설명' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '설명 표시',
    states: { '설명 표시': '문장부호 뒤에서 줄을 바꿔 설명을 표시합니다.' },
    transitions: [],
  } as const,
  relationships: {
    role: 'tooltip',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '기준 요소에도 같은 설명을 제공합니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'helpbubble-bg': '--s3d-sem-bg-neutral-solid',
      'helpbubble-fg': '--s3d-sem-fg-on-neutral-solid',
      'helpbubble-shadow-bg': '--s3d-sem-bg-shadow',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['도움말', '말풍선'],
    selectionCriteria: {},
    usage: {
      useCases: ['차트 읽는 법'],
      commonPatterns: [{ name: '선택 항목 설명', composition: 'Select + HelpBubble' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof HelpBubble>

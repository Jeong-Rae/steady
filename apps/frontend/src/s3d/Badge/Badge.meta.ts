import type { ComponentMeta } from '@/s3d/meta.types'
import type { Badge } from '@/s3d/Badge/Badge'

export default {
  component: {
    name: 'Badge',
    layer: 'Primitive',
    type: 'display',
    description: '짧은 문구를 배경색으로 강조합니다.',
    path: 's3d/Badge',
  },
  props: {
    children: { description: '강조할 문구', required: true },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '문구 표시',
    states: { '문구 표시': '배경 위에 문구를 표시합니다.' },
    transitions: [],
  } as const,
  relationships: {
    role: '텍스트',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '문구를 그대로 읽습니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'badge-bg': '--s3d-sem-bg-neutral-weak',
      'badge-fg': '--s3d-sem-fg-on-neutral-weak',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['배지', '강조'],
    selectionCriteria: { '문구 강조': 'Badge' },
    usage: {
      useCases: ['짧은 문구를 배경색으로 강조합니다.'],
      commonPatterns: [{ name: '강조', composition: '<Badge>진행 중</Badge>' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Badge>

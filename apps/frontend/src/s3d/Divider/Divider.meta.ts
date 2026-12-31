import type { ComponentMeta } from '@/s3d/meta.types'
import type { Divider } from '@/s3d/Divider/Divider'

export default {
  component: {
    name: 'Divider',
    layer: 'Primitive',
    type: 'display',
    description: '인접한 영역 사이에 가로선을 표시합니다.',
    path: 's3d/Divider',
  },
  props: {
    decorative: { description: '상위 요소가 경계를 알릴 때 사용합니다.', type: 'boolean', defaultValue: 'false' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '구분선',
    states: {
      '구분선': '가로선 하나로 영역을 구분합니다.',
      '장식선': '선을 유지하고 접근성 트리에서 숨깁니다.',
    },
    transitions: [{ from: '구분선', event: 'decorative 지정', to: '장식선' }],
  } as const,
  relationships: {
    role: 'separator',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '장식선은 읽지 않습니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'divider-stroke': '--s3d-sem-stroke-neutral-subtle',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['구분선', '경계'],
    selectionCriteria: { '라벨 없는 구분선': 'Divider' },
    usage: {
      useCases: ['인접한 영역 사이에 가로선을 표시합니다.'],
      commonPatterns: [{ name: '경계', composition: '<Divider />' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Divider>

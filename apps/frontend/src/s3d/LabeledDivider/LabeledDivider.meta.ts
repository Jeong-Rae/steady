import type { ComponentMeta } from '@/s3d/meta.types'
import type { LabeledDivider } from '@/s3d/LabeledDivider/LabeledDivider'

export default {
  component: {
    name: 'LabeledDivider',
    layer: 'Composition',
    type: 'display',
    description: '양쪽 구분선 사이에 그룹 이름을 표시합니다.',
    path: 's3d/LabeledDivider',
  },
  props: {
    label: { description: '상위 컴포넌트가 정한 그룹 이름', required: true },
    variant: { description: '라벨을 표시하는 방식', defaultValue: 'text' },
  },
  variants: {
    axes: { variant: ['text', 'badge'] },
    purpose: { 'variant.text': '일반 그룹 이름', 'variant.badge': '강조할 그룹 이름' },
  },
  behavior: {
    initial: '텍스트',
    states: {
      '텍스트': '두 선 사이에 문구를 표시합니다.',
      '배지': '같은 문구를 배지로 강조합니다.',
    },
    transitions: [{ from: '텍스트', event: '배지로 변경', to: '배지' }],
  } as const,
  relationships: {
    role: 'separator',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '두 표현 모두 그룹 이름이 있는 구분선 하나로 읽습니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'labeleddivider-fg': '--s3d-sem-fg-neutral-muted',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['구분선', '라벨', '그룹'],
    selectionCriteria: { '라벨이 있는 구분선': 'LabeledDivider' },
    usage: {
      useCases: ['양쪽 구분선 사이에 그룹 이름을 표시합니다.'],
      commonPatterns: [{ name: '그룹', composition: '<LabeledDivider label="2026년 12월" />' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof LabeledDivider>

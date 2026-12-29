import type { SegmentedControl } from './SegmentedControl'
import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'SegmentedControl',
    category: 'molecules',
    type: 'interactive',
    description: '선택한 항목의 콘텐츠 표시',
    path: 's3d/SegmentedControl',
  },
  props: {
    value: { description: '외부에서 관리하는 선택값. onChange를 함께 지정합니다.' },
    defaultValue: { description: '내부에서 관리할 때 필수인 초기 선택값. value와 함께 지정할 수 없습니다.' },
    onChange: { description: '새로 선택한 값을 받는 함수' },
    children: { description: '선택 목록과 콘텐츠' },
    'List.aria-label': { type: 'string', description: '선택 목록의 이름' },
    'Item.value': { type: 'string', required: true, description: '항목의 고유한 값' },
    'Item.disabled': { type: 'boolean', defaultValue: 'false', description: '항목 선택 차단 여부' },
    'Content.value': { type: 'string', required: true, description: '연결할 Item의 값' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '첫 탭 선택',
    states: {
      '첫 탭 선택': '첫 탭에 선택 표시가 있고 첫 탭의 내용이 보입니다.',
      '둘째 탭 선택': '둘째 탭에 선택 표시가 있고 둘째 탭의 내용이 보입니다.',
    },
    transitions: [
      { from: '첫 탭 선택', event: 'ArrowRight', to: '둘째 탭 선택', effect: '둘째 탭으로 초점 이동' },
      { from: '둘째 탭 선택', event: 'Home', to: '첫 탭 선택', condition: '동작 줄이기', effect: '첫 탭으로 즉시 이동' },
      { from: '첫 탭 선택', event: 'ArrowRight', to: '첫 탭 선택', condition: '둘째 탭 비활성', effect: '선택 변경 차단' },
    ],
  } as const,
  relationships: {
    role: 'tablist',
    keyboardSupport: 'Arrow keys, Home, End',
    screenReader: 'List의 aria-label로 탭 그룹 안내',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'segmentedcontrol-bg': '--s3d-sem-bg-neutral-weak',
      'segmentedcontrol-stroke': '--s3d-sem-stroke-neutral-subtle',
      'segmentedcontrol-fg': '--s3d-sem-fg-neutral-subtle',
      'segmentedcontrol-bg-hover': '--s3d-sem-bg-neutral-weak-hover',
      'segmentedcontrol-bg-selected': '--s3d-sem-bg-surface-raised',
      'segmentedcontrol-fg-selected': '--s3d-sem-fg-neutral',
      'segmentedcontrol-shadow-bg': '--s3d-sem-bg-shadow',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['탭', '전환'],
    selectionCriteria: { '선택한 항목의 콘텐츠 표시': 'SegmentedControl' },
    usage: {
      useCases: ['선택한 항목의 콘텐츠 표시'],
      commonPatterns: [
        { name: '선택한 항목의 콘텐츠 표시', composition: 'SegmentedControl + List + Item + Content' },
      ],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof SegmentedControl>

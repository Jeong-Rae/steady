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
    value: { description: '외부에서 관리하는 선택값' },
    defaultValue: { description: '내부에서 관리할 때 처음 선택할 값' },
    onChange: { description: '새로 선택한 값을 받는 함수' },
    children: { description: '선택 목록과 콘텐츠' },
    'List.aria-label': { type: 'string', description: '선택 목록의 이름' },
    'Item.value': { type: 'string', required: true, description: '항목의 고유한 값' },
    'Item.disabled': { type: 'boolean', defaultValue: 'false', description: '항목 선택 차단 여부' },
    'Content.value': { type: 'string', required: true, description: '연결할 Item의 값' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: 'value 또는 defaultValue에 해당하는 탭 선택',
    transitions: {
      next: { from: '첫 탭 선택', event: 'ArrowRight', condition: '탭 2개', to: '둘째 탭 선택', effect: '초점과 선택 표시 이동' },
      home: { from: '둘째 탭 선택', event: 'Home', condition: '동작 줄이기', to: '첫 탭 선택', effect: '선택 표시 즉시 이동' },
      skip: { from: '첫 탭 선택', event: 'ArrowRight', condition: '둘째 탭 비활성, 탭 2개', to: '첫 탭 선택', effect: '선택 유지' },
    },
  },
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

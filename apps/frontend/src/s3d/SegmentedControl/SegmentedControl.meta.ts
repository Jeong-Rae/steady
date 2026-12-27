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
    value: { type: 'string', description: '외부에서 관리하는 선택값' },
    defaultValue: { type: 'string', description: '내부에서 관리할 때 처음 선택할 값' },
    onChange: { type: '(value: string) => void', description: '새로 선택한 값을 받는 함수' },
    children: { type: 'ReactNode', description: '선택 목록과 콘텐츠' },
    'List.aria-label': { type: 'string', description: '선택 목록의 이름' },
    'Item.value': { type: 'string', required: true, description: '항목의 고유한 값' },
    'Item.disabled': { type: 'boolean', defaultValue: 'false', description: '항목 선택 차단 여부' },
    'Content.value': { type: 'string', required: true, description: '연결할 Item의 값' },
  },
  variants: { axes: {}, purpose: {} },
  relationships: {
    role: 'tablist',
    keyboardSupport: 'Arrow keys, Home, End',
    screenReader: 'List의 aria-label로 탭 그룹 안내',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'segmentedcontrol-background': '--s3d-sem-fill-neutral',
      'segmentedcontrol-border': '--s3d-sem-border-default',
      'segmentedcontrol-foreground': '--s3d-sem-text-tertiary',
      'segmentedcontrol-hover': '--s3d-sem-fill-neutral-hover',
      'segmentedcontrol-active-background': '--s3d-sem-surface-raised',
      'segmentedcontrol-active-foreground': '--s3d-sem-text-primary',
      'segmentedcontrol-shadow': '--s3d-sem-shadow-default',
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

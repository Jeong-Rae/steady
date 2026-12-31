import type { SegmentedControl } from './SegmentedControl'
import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'SegmentedControl',
    layer: 'Composition',
    type: 'interactive',
    description: '선택한 항목의 콘텐츠 표시',
    path: 's3d/SegmentedControl',
  },
  props: {
    value: { description: '외부에서 관리하는 선택값. onChange를 함께 지정합니다.' },
    defaultValue: { description: '내부에서 관리할 때 필수인 초기 선택값. value와 함께 지정할 수 없습니다.' },
    onChange: { description: '새로 선택한 값을 받는 함수' },
    children: { description: '선택 목록과 콘텐츠' },
    'List.size': { type: 'small | large', defaultValue: 'small', description: '입력 옆에는 small, 독립된 전환 영역에는 large를 사용합니다.' },
    'List.alignment': { type: 'fixed | fluid', defaultValue: 'fixed', description: 'fixed는 같은 너비, fluid는 내용 너비와 가로 스크롤을 사용합니다.' },
    'List.aria-label': { type: 'string', description: '선택 목록의 이름' },
    'Item.value': { type: 'string', required: true, description: '항목의 고유한 값' },
    'Item.disabled': { type: 'boolean', defaultValue: 'false', description: '항목 선택 차단 여부' },
    'Content.value': { type: 'string', required: true, description: '연결할 Item의 값' },
  },
  variants: {
    axes: { size: ['small', 'large'], alignment: ['fixed', 'fluid'] },
    purpose: {
      'size.small': '입력란 옆에 배치합니다. 기본 높이는 PC 32px, 모바일 44px입니다.',
      'size.large': '독립된 영역에 배치합니다. 기본 높이는 PC 40px, 모바일 48px입니다.',
      'alignment.fixed': '짧은 항목을 같은 너비로 표시합니다.',
      'alignment.fluid': '긴 항목을 내용 너비로 표시하고 가로로 스크롤합니다.',
    },
  },
  behavior: {
    initial: '첫 탭 선택',
    states: {
      'PC 크기': '작은 목록은 32px, 큰 목록은 40px입니다.',
      '터치 크기': '작은 목록은 44px, 큰 목록은 48px입니다.',
      '긴 목록 시작': '첫 탭이 보이고 마지막 탭은 화면 밖에 있습니다.',
      '긴 목록 끝': '마지막 탭이 선택되고 목록 안에 보입니다.',
      '첫 탭 선택': '첫 탭에 선택 표시가 있고 첫 탭의 내용이 보입니다.',
      '둘째 탭 선택': '둘째 탭에 선택 표시가 있고 둘째 탭의 내용이 보입니다.',
    },
    transitions: [
      { from: 'PC 크기', event: '960px로 축소', to: '터치 크기' },
      { from: '터치 크기', condition: 'large', event: '961px로 확대', to: 'PC 크기' },
      { from: '긴 목록 시작', event: 'End', to: '긴 목록 끝' },
      { from: '첫 탭 선택', event: 'ArrowRight', to: '둘째 탭 선택', effect: '둘째 탭으로 초점 이동' },
      { from: '둘째 탭 선택', event: 'Home', to: '첫 탭 선택', condition: '동작 줄이기', effect: '첫 탭으로 즉시 이동' },
      { from: '첫 탭 선택', event: 'ArrowRight', to: '첫 탭 선택', condition: '둘째 탭 비활성', effect: '선택 변경 차단' },
    ],
  } as const,
  relationships: {
    role: 'tablist',
    keyboardSupport: '방향키와 Home, End로 이동합니다. 키보드 초점은 항목 안쪽 테두리로 표시합니다.',
    screenReader: 'List의 aria-label로 탭 그룹 안내',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'segmentedcontrol-bg': '--s3d-sem-bg-neutral-weak',
      'segmentedcontrol-stroke': '--s3d-sem-stroke-neutral-subtle',
      'segmentedcontrol-stroke-focus': '--s3d-sem-stroke-brand-focus',
      'segmentedcontrol-fg': '--s3d-sem-fg-neutral-subtle',
      'segmentedcontrol-bg-hover': '--s3d-sem-bg-neutral-weak-hover',
      'segmentedcontrol-bg-selected': '--s3d-sem-bg-surface-raised',
      'segmentedcontrol-fg-selected': '--s3d-sem-fg-neutral',
      'segmentedcontrol-shadow-bg': '--s3d-sem-bg-shadow',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['탭', '전환', '세그먼트', '단일 선택'],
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

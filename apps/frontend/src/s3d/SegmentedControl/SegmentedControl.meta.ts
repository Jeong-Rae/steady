import type { SegmentedControl } from '@/s3d/SegmentedControl/SegmentedControl'
import type { ComponentMeta } from '@/s3d/meta.types'
export default {
  component: {
    name: 'SegmentedControl',
    layer: 'Composition',
    type: 'interactive',
    description: '여러 항목 중 하나 선택',
    path: 's3d/SegmentedControl',
  },
  props: {
    value: { description: '외부에서 관리하는 선택값. onChange를 함께 지정합니다.' },
    defaultValue: { description: '내부에서 관리할 때 필수인 초기 선택값. value와 함께 지정할 수 없습니다.' },
    onChange: { description: '새로 선택한 값을 받는 함수' },
    children: { description: '선택할 SegmentedControl.Item 목록' },
    'size': { type: 'small | large', defaultValue: 'small', description: '입력 옆에는 small, 독립된 전환 영역에는 large를 사용합니다.' },
    'alignment': { type: 'fixed | fluid', defaultValue: 'fixed', description: 'fixed는 같은 너비, fluid는 내용 너비와 가로 스크롤을 사용합니다.' },
    'aria-label': { type: 'string', description: '라디오 그룹의 이름' },
    'aria-labelledby': { type: 'string', description: '그룹 이름으로 사용할 화면 요소의 ID' },
    'Item.value': { type: 'string', required: true, description: '항목의 고유한 값' },
    'Item.disabled': { type: 'boolean', defaultValue: 'false', description: '항목 선택 차단 여부' },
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
    initial: '첫 항목 선택',
    states: {
      'PC 크기': '작은 목록은 32px, 큰 목록은 40px입니다.',
      '터치 크기': '작은 목록은 44px, 큰 목록은 48px입니다.',
      '긴 목록 시작': '첫 항목이 보이고 마지막 항목은 화면 밖에 있습니다.',
      '마지막 항목 선택': '마지막 항목만 선택되어 있습니다.',
      '긴 목록 끝': '선택을 유지하고 마지막 항목에 초점이 있습니다.',
      '첫 항목 선택': '첫 항목만 선택되어 있습니다.',
      '넷째 항목 선택': '선택 배경이 넷째 항목으로 이동합니다.',
      '둘째 항목 선택': '둘째 항목만 선택되어 있습니다.',
    },
    transitions: [
      { from: 'PC 크기', event: '960px로 축소', to: '터치 크기' },
      { from: '터치 크기', condition: 'large', event: '961px로 확대', to: 'PC 크기' },
      { from: '긴 목록 끝', event: 'Space', to: '마지막 항목 선택' },
      { from: '긴 목록 시작', event: 'End', to: '긴 목록 끝' },
      { from: '첫 항목 선택', condition: '항목 네 개', event: '넷째 항목 클릭', to: '넷째 항목 선택' },
      { from: '첫 항목 선택', event: 'ArrowRight', to: '둘째 항목 선택', effect: '둘째 항목으로 초점 이동' },
      { from: '둘째 항목 선택', event: 'ArrowLeft', to: '첫 항목 선택', condition: '동작 줄이기', effect: '첫 항목으로 즉시 이동' },
      { from: '첫 항목 선택', event: 'ArrowRight', to: '첫 항목 선택', condition: '둘째 항목 비활성', effect: '선택 변경 차단' },
    ],
  } as const,
  relationships: {
    role: 'radiogroup',
    keyboardSupport: '방향키로 선택을 바꿉니다. Home과 End로 초점을 옮긴 뒤 Space로 선택합니다. 키보드 초점은 글자색으로 구분합니다.',
    screenReader: 'aria-label로 라디오 그룹의 이름을 제공하고 aria-checked로 선택 상태를 알립니다.',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'segmentedcontrol-bg': '--s3d-sem-bg-neutral-weak',
      'segmentedcontrol-stroke': '--s3d-sem-stroke-neutral-subtle',
      'segmentedcontrol-fg-focus': '--s3d-sem-fg-brand',
      'segmentedcontrol-fg': '--s3d-sem-fg-neutral-subtle',
      'segmentedcontrol-bg-hover': '--s3d-sem-bg-neutral-weak-hover',
      'segmentedcontrol-bg-selected': '--s3d-sem-bg-surface-raised',
      'segmentedcontrol-fg-selected': '--s3d-sem-fg-neutral',
      'segmentedcontrol-shadow-bg': '--s3d-sem-bg-shadow',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['라디오 그룹', '전환', '세그먼트', '단일 선택'],
    selectionCriteria: { '여러 항목 중 하나 선택': 'SegmentedControl' },
    usage: {
      useCases: ['여러 항목 중 하나 선택'],
      commonPatterns: [
        { name: '여러 항목 중 하나 선택', composition: 'SegmentedControl + Item' },
      ],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof SegmentedControl>

import type { ComponentMeta } from '@/s3d/meta.types'
import type { List } from '@/s3d/List/List'

export default {
  component: {
    name: 'List',
    layer: 'Composition',
    type: 'interactive',
    description: '그룹별 항목을 하나의 스크롤 영역에 표시합니다.',
    path: 's3d/List',
  },
  props: {
    label: { description: '스크롤 영역의 접근성 이름', required: true },
    children: { description: 'List.Group으로 묶은 목록', required: true },
    divider: { description: '같은 그룹의 행 사이에만 구분선을 표시합니다.', defaultValue: 'false' },
    scrollFog: { description: '더 이동할 수 있는 가장자리를 흐리게 표시합니다.', defaultValue: 'false' },
    hideScrollbar: { description: '스크롤바만 숨깁니다.', defaultValue: 'false' },
    'Group.divider': { description: '그룹의 행 구분선을 지정합니다. 생략하면 List의 divider를 따릅니다.' },
    'Group.label': { description: '그룹 제목과 목록의 접근성 이름' },
    'Row.left': { description: '배지, 아이콘 등 항목을 구분하는 요소' },
    'Row.contents': { description: '항목의 주요 내용', required: true },
    'Row.right': { description: '오른쪽에 정렬할 내용' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '기본 목록',
    states: {
      '기본 목록': '행 사이에 구분선이 없고 가장자리가 선명합니다.',
      '목록 처음': '아래쪽만 흐립니다.',
      '목록 중간': '위아래가 모두 흐립니다.',
      '목록 끝': '위쪽만 흐립니다.',
      '좁은 목록': '배지 옆에 본문을 두고 오른쪽 내용은 공간이 부족하면 다음 줄로 보냅니다.',
      '짧은 목록': '모든 항목이 선명합니다.',
    },
    transitions: [
      { from: '기본 목록', event: '좁은 영역에 그룹만 표시', to: '좁은 목록' },
      { from: '기본 목록', event: '옵션 적용', to: '목록 처음', effect: '그룹 안에서만 행 구분' },
      { from: '목록 처음', event: 'PageDown', to: '목록 중간', effect: '스크롤바 숨김 유지' },
      { from: '목록 중간', event: 'End', to: '목록 끝' },
      { from: '목록 처음', event: '항목 축소', to: '짧은 목록' },
    ],
  } as const,
  relationships: {
    role: 'list',
    keyboardSupport: '스크롤 영역에서 방향키와 PageDown으로 이동합니다.',
    screenReader: '그룹별 목록 이름과 항목을 읽습니다. 행 사이의 장식선은 읽지 않습니다.',
    triggers: [],
  },
  tokens: { color: { 'list-caption-fg': '--s3d-sem-fg-neutral-subtle', 'list-description-fg': '--s3d-sem-fg-neutral-muted' } },
  aiHints: {
    priority: 'medium',
    keywords: ['목록', '행', '스크롤'],
    selectionCriteria: { '그룹별 항목 탐색': 'List', '스크롤 없는 목록': 'List.Group 단독 사용' },
    usage: { useCases: ['거래 내역'], commonPatterns: [
      { name: '두 줄 금액', composition: '<List.Row.Texts top="결제 금액" bottom="8,000원" emphasis="bottom" />' },
    ], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof List>

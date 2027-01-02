import type { ComponentMeta } from '@/s3d/meta.types'
import type { GridList } from './GridList'

export default {
  component: {
    name: 'GridList',
    layer: 'Composition',
    type: 'display',
    description: '목록 항목을 같은 너비의 열에 순서대로 배치합니다.',
    path: 's3d/GridList',
  },
  props: {
    column: { description: '기본 열 수. 컨테이너에 따라 --grid-list-columns로 조정합니다.', defaultValue: '3' },
    children: { description: 'GridList.Item으로 구성한 목록', required: true },
    className: { description: '열 수와 간격을 조절하는 스타일' },
    'Item.children': { description: '각 항목의 내용', required: true },
    'Item.className': { description: '행 범위나 구분선을 지정하는 스타일' },
  },
  variants: {
    axes: { column: ['1', '2', '3', '4'] },
    purpose: {
      'column.1': '긴 내용을 한 줄에 하나씩 표시합니다.',
      'column.2': '두 항목을 나란히 비교합니다.',
      'column.3': '세 항목을 같은 너비로 배치합니다.',
      'column.4': '짧은 수치 네 개를 한 줄에 표시합니다.',
    },
  },
  behavior: {
    initial: '세 열',
    states: {
      '세 열': '기본 세 열에 항목을 순서대로 배치합니다.',
      '두 열': '두 열에 항목을 순서대로 배치합니다.',
      '한 열': '각 항목이 한 행을 차지합니다.',
      '네 열': '네 항목이 한 행에 표시됩니다.',
    },
    transitions: [
      { from: '세 열', event: '두 열로 변경', to: '두 열' },
      { from: '세 열', event: '한 열로 변경', to: '한 열' },
      { from: '세 열', event: '네 열로 변경', to: '네 열' },
    ],
  } as const,
  relationships: {
    role: 'list',
    keyboardSupport: '항목 안의 조작 요소가 키보드 동작을 처리합니다.',
    screenReader: '열 수와 관계없이 목록 항목을 문서 순서대로 읽습니다.',
    triggers: [],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['그리드', '목록', '열'],
    selectionCriteria: { '같은 너비의 항목': 'GridList' },
    usage: {
      useCases: ['거래 통계', '캔들 가격'],
      commonPatterns: [{ name: '두 열', composition: '<GridList column={2}><GridList.Item>오전</GridList.Item><GridList.Item>오후</GridList.Item></GridList>' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof GridList>

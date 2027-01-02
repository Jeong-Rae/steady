import type { ComponentMeta } from '@/s3d/meta.types'
import type { TableRow } from './TableRow'

export default {
  component: {
    name: 'TableRow',
    layer: 'Composition',
    type: 'display',
    description: '설명 목록에서 항목명과 값을 한 행에 정렬합니다.',
    path: 's3d/TableRow',
  },
  props: {
    left: { description: '항목명', required: true },
    right: { description: '값', required: true },
    align: { description: '두 열의 정렬 방식', required: true },
    leftRatio: { description: '왼쪽 정렬 시 항목명 열의 너비(%)', defaultValue: '40' },
    below: { description: '행 아래에 표시할 추가 설명' },
  },
  variants: {
    axes: { align: ['space-between', 'left'] },
    purpose: { 'align.space-between': '값의 오른쪽 끝을 맞춥니다.', 'align.left': '값의 시작점을 맞춥니다.' },
  },
  behavior: {
    initial: '양끝',
    states: { 양끝: '값을 오른쪽 끝에 표시합니다.', 왼쪽: '지정한 비율에서 값이 시작합니다.' },
    transitions: [{ from: '양끝', event: '왼쪽 정렬', to: '왼쪽' }],
  } as const,
  relationships: {
    role: 'term, definition',
    keyboardSupport: '행 자체에는 키보드 조작이 없습니다.',
    screenReader: 'dl 안에서 항목명과 값, 추가 설명을 순서대로 읽습니다.',
    triggers: [],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['항목명', '값', '열 정렬'],
    selectionCriteria: { '항목과 값의 쌍': 'TableRow' },
    usage: {
      useCases: ['여러 행의 값을 같은 기준으로 정렬합니다.'],
      commonPatterns: [{ name: '양끝', composition: '<dl><TableRow align="space-between" left="수량" right={3} /></dl>' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof TableRow>

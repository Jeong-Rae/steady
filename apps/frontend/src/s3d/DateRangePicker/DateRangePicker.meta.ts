import type { ComponentMeta } from '../meta.types'
import type { DateRangePicker } from './DateRangePicker'

export default {
  component: {
    name: 'DateRangePicker',
    category: 'molecules',
    type: 'input',
    description: '시작일과 종료일을 한 줄에서 입력하거나 달력에서 기간을 선택합니다.',
    path: 's3d/DateRangePicker',
  },
  props: {
    label: { description: '달력 열기 버튼과 대화상자의 이름' },
    ids: { description: '시작일과 종료일 입력란의 ID' },
    value: { description: '시작일과 종료일을 YYYY-MM-DD로 받습니다. 입력 중인 문자열도 허용합니다.' },
    min: { description: '선택 가능한 첫날' },
    max: { description: '선택 가능한 마지막 날' },
    invalid: { description: '각 날짜의 오류 여부' },
    errorId: { description: '오류 안내 요소의 ID' },
    onChange: { description: '직접 입력하거나 달력에서 확인한 두 날짜를 받습니다.' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '닫힘',
    states: {
      닫힘: '두 날짜가 한 줄에 표시됩니다.',
      열림: '기존 선택 기간을 유지하고 선택 가능한 마지막 날짜에 초점을 둡니다.',
      '종료일 대기': '시작일을 정하면 종료일을 선택할 때까지 확인이 비활성화됩니다.',
      '기간 선택': '시작일과 종료일은 모서리가 둥근 사각형으로 표시하고 그 사이를 옅은 배경으로 연결합니다.',
      '기간 안의 날짜에 마우스 올림': '마우스를 올린 날짜도 같은 모양으로 강조합니다.',
    },
    transitions: [
      { from: '닫힘', event: '열기', to: '열림', effect: '이동 범위 제한' },
      { from: '열림', event: '시작일 선택', to: '종료일 대기' },
      { from: '종료일 대기', event: '종료일 선택', to: '기간 선택', effect: '변경 보류' },
      { from: '기간 선택', event: '중간 날짜에 마우스 올림', to: '기간 안의 날짜에 마우스 올림', effect: '변경 보류' },
      { from: '기간 선택', event: '확인', to: '닫힘', effect: '두 날짜 전달' },
      { from: '기간 선택', event: 'Escape', to: '닫힘', effect: '변경 보류' },
    ],
  } as const,
  relationships: {
    role: 'textbox / dialog',
    keyboardSupport: '방향키로 날짜 이동, Enter로 선택, Escape로 취소',
    screenReader: '시작일과 종료일을 구분하고 선택한 날짜를 안내합니다.',
    triggers: ['onChange'],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['기간', '날짜 범위', '달력'],
    selectionCriteria: { '기간 입력': 'DateRangePicker' },
    usage: {
      useCases: ['두 날짜로 이루어진 기간 선택'],
      commonPatterns: [{ name: '기간 선택', composition: '허용 기간과 시작일, 종료일을 전달합니다.' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof DateRangePicker>

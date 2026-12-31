import type { DatePicker } from '@/s3d/DatePicker/DatePicker'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'DatePicker',
    layer: 'Composition',
    type: 'input',
    description: '날짜를 입력하거나 연도와 월을 이동해 하루를 선택합니다.',
    path: 's3d/DatePicker',
  },
  props: {
    id: { description: '입력란과 라벨을 연결하는 ID' },
    label: { description: '입력란과 달력에서 안내할 날짜 이름' },
    value: { description: 'YYYY-MM-DD 날짜 또는 입력 중인 문자열' },
    min: { description: '선택 가능한 첫날(YYYY-MM-DD)' },
    max: { description: '선택 가능한 마지막 날(YYYY-MM-DD)' },
    onChange: { description: '입력 중인 문자열이나 달력에서 확인한 날짜를 받는 함수' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '달력 닫힘',
    states: {
      '달력 닫힘': '날짜를 직접 입력할 수 있습니다.',
      '달력 열림': '모바일은 하단 시트, 태블릿과 데스크톱은 입력란에 붙는 팝오버로 열립니다. 선택한 날짜에 초점이 있습니다.',
      '연월 선택': '연도와 월 휠이 달력에 표시 중인 연월에서 시작합니다.',
      '마지막 달 표시': '다음 달로 이동할 수 없고 이전 달로 돌아갈 수 있습니다.',
      '첫 달 표시': '이전 달로 이동할 수 없고 다음 달로 이동할 수 있습니다.',
      '다음 달 탐색': '월 휠을 바꿔도 입력한 날짜는 유지됩니다.',
      '확인 대기': '새 날짜가 달력에서만 선택되고 입력값은 유지됩니다.',
      '다음 날에 초점': '달이 바뀌어도 선택값을 유지합니다.',
    },
    transitions: [
      { from: '달력 닫힘', event: '열기', to: '달력 열림', effect: '범위 밖 선택 차단' },
      { from: '달력 열림', event: '다음 달 클릭', to: '마지막 달 표시', effect: '선택 유지' },
      { from: '마지막 달 표시', event: '이전 달 클릭', to: '첫 달 표시', effect: '선택 유지' },
      { from: '달력 열림', event: '연월 클릭', to: '연월 선택' },
      { from: '연월 선택', event: '월 휠에서 ArrowDown', to: '다음 달 탐색', effect: '선택 유지' },
      { from: '다음 달 탐색', event: 'Enter', to: '다음 날에 초점', effect: '선택 유지' },
      { from: '달력 열림', event: 'ArrowRight', to: '다음 날에 초점', effect: '선택 유지' },
      { from: '다음 날에 초점', event: 'Escape', to: '달력 닫힘', effect: '선택 유지' },
      { from: '다음 날에 초점', event: 'Enter', to: '확인 대기', effect: '선택 유지' },
      { from: '확인 대기', event: '닫기', to: '달력 닫힘', effect: '선택 유지' },
      { from: '확인 대기', event: '확인', to: '달력 닫힘', effect: '날짜 전달과 초점 복원' },
    ],
  } as const,
  relationships: {
    role: 'textbox / dialog',
    keyboardSupport: '위아래 방향키로 연월 조정, 달력에서 방향키로 하루 또는 일주일 이동, Enter로 선택, Escape로 닫기',
    screenReader: '시작일이나 종료일을 달력 이름으로 안내하고 날짜와 요일, 선택 여부를 읽습니다.',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'form-bg': '--s3d-sem-bg-surface',
      'form-fg': '--s3d-sem-fg-neutral',
      'form-stroke': '--s3d-sem-stroke-neutral-weak',
      'form-stroke-hover': '--s3d-sem-stroke-neutral-weak-hover',
      'form-stroke-focus': '--s3d-sem-stroke-brand-focus',
      'datepicker-shadow-bg': '--s3d-sem-bg-shadow',
      'datepicker-bg-current': '--s3d-sem-bg-neutral-weak',
      'datepicker-bg-selected': '--s3d-sem-bg-brand-solid',
      'datepicker-fg-selected': '--s3d-sem-fg-on-brand-solid',
      'datepicker-bg-hover': '--s3d-sem-bg-brand-weak',
      'datepicker-fg-muted': '--s3d-sem-fg-neutral-subtle',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['날짜', '달력'],
    selectionCriteria: { '날짜 입력': 'DatePicker' },
    usage: {
      useCases: ['투자 시작일과 종료일 선택'],
      commonPatterns: [{ name: '기간 선택', composition: '시작일과 종료일의 min, max를 서로 연결합니다.' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof DatePicker>

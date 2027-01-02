import type { ComponentMeta } from '@/s3d/meta.types'
import type { SearchSelect } from '@/s3d/SearchSelect/SearchSelect'

export default {
  component: {
    name: 'SearchSelect',
    layer: 'Composition',
    type: 'input',
    description: '목록을 검색해 한 항목을 선택합니다.',
    path: 's3d/SearchSelect',
  },
  props: {
    label: { description: '선택 기준' },
    placeholder: { description: '검색할 수 있는 정보' },
    options: { description: '항목별 값과 검색 문구, 표시할 내용' },
    value: { description: '선택한 값' },
    onChange: { description: '새로 선택한 값을 받는 함수' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '닫힘',
    states: {
      닫힘: '현재 선택한 항목을 표시합니다.',
      호버: '선택 버튼의 배경을 강조합니다.',
      열림: '검색란에 초점이 있고 전체 목록을 표시합니다.',
      '다음 항목': '선택을 유지하고 다음 항목을 강조합니다.',
      검색됨: '검색어를 포함한 항목을 표시합니다.',
      빈목록: '검색 결과가 없다고 안내합니다.',
    },
    transitions: [
      { from: '닫힘', event: '포인터 진입', to: '호버' },
      { from: '닫힘', event: '클릭', to: '열림' },
      { from: '열림', event: 'ArrowDown', to: '다음 항목' },
      { from: '다음 항목', event: 'Enter', to: '닫힘', effect: '선택 전달과 초점 복원' },
      { from: '열림', event: '검색', to: '검색됨' },
      { from: '열림', event: '없는 값 검색', to: '빈목록' },
      { from: '검색됨', event: 'Enter', to: '닫힘', effect: '선택 전달과 초점 복원' },
      { from: '검색됨', event: 'Escape', to: '닫힘', effect: '선택 유지와 초점 복원' },
    ],
  } as const,
  relationships: {
    role: 'button / combobox / listbox',
    keyboardSupport: '방향키, Enter, Escape',
    screenReader: '검색란에서 활성 항목과 선택 상태 안내',
    triggers: ['onChange'],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['검색', '선택'],
    selectionCriteria: { '검색 가능한 단일 선택': 'SearchSelect' },
    usage: { useCases: ['이름이나 코드로 항목 검색'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof SearchSelect>

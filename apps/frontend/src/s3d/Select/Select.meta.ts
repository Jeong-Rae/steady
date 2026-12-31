import type { Select } from '@/s3d/Select/Select'
import type { ComponentMeta } from '@/s3d/meta.types'
export default {
  component: {
    name: 'Select',
    layer: 'Composition',
    type: 'input',
    description: '한 가지 값 선택',
    path: 's3d/Select',
  },
  props: {
    id: { description: '라벨과 선택 버튼을 연결하는 ID' },
    label: { description: '선택 기준을 설명하는 이름' },
    value: { description: 'options에 있는 현재 선택 키' },
    options: { description: '키별 표시 문구' },
    icons: { description: '아이콘 모드를 사용하면 모든 선택지의 아이콘을 지정합니다.' },
    descriptions: { description: '마우스를 올리거나 키보드 초점을 옮기면 표시할 설명입니다. 호버를 지원하지 않는 환경에서는 물음표를 눌러 확인합니다.' },
    disabled: { defaultValue: 'false', description: '선택 차단 여부' },
    onChange: { description: '새로 선택한 키를 받는 함수' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '목록 닫힘',
    states: {
      '목록 닫힘': '선택 상자에 value에 해당하는 문구나 아이콘을 표시합니다.',
      '목록 열림': '선택 목록이 보이고 현재 선택한 항목에 초점이 있습니다.',
      '다른 항목에 초점': '초점이 이동해도 선택값은 확정 전까지 유지됩니다.',
    },
    transitions: [
      { from: '목록 닫힘', event: 'Enter', to: '목록 열림', effect: '선택 항목에 초점' },
      { from: '목록 열림', event: 'ArrowDown', to: '다른 항목에 초점', condition: '도움말', effect: '초점 항목 설명 표시' },
      { from: '다른 항목에 초점', event: 'Escape', to: '목록 닫힘', condition: '도움말', effect: '설명 닫기' },
      { from: '목록 열림', event: 'ArrowDown', to: '다른 항목에 초점', effect: '선택 유지' },
      { from: '다른 항목에 초점', event: 'Enter', to: '목록 닫힘', effect: '새 값 표시와 초점 복원' },
      { from: '다른 항목에 초점', event: 'Escape', to: '목록 닫힘', effect: '기존 값과 초점 복원' },
      { from: '목록 닫힘', event: 'Enter', to: '목록 열림', condition: '강제 색상', effect: '항목 초점 테두리 표시' },
      { from: '목록 닫힘', event: '클릭', to: '목록 열림', condition: '동작 줄이기', effect: '애니메이션 생략' },
      { from: '목록 열림', event: '다른 항목 클릭', to: '목록 닫힘', condition: '아이콘', effect: '새 값 표시와 초점 테두리 숨김' },
      { from: '다른 항목에 초점', event: 'Enter', to: '목록 닫힘', condition: '아이콘에서 마우스 선택 후', effect: '새 값과 초점 테두리 표시' },
      { from: '목록 닫힘', event: '클릭 시도', to: '목록 닫힘', condition: 'disabled', effect: '선택 유지' },
    ],
  } as const,
  relationships: {
    role: 'combobox',
    keyboardSupport: 'Arrow keys, Enter, Esc',
    screenReader: 'label로 선택 기준 안내',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'form-bg': '--s3d-sem-bg-surface',
      'form-fg': '--s3d-sem-fg-neutral',
      'form-stroke': '--s3d-sem-stroke-neutral-weak',
      'form-stroke-hover': '--s3d-sem-stroke-neutral-weak-hover',
      'form-stroke-focus': '--s3d-sem-stroke-brand-focus',
      'select-icon-fg': '--s3d-sem-fg-neutral-subtle',
      'select-bg': '--s3d-sem-bg-surface-raised',
      'select-bg-highlighted': '--s3d-sem-bg-neutral-weak',
      'select-fg-selected': '--s3d-sem-fg-brand',
      'select-shadow-bg': '--s3d-sem-bg-shadow',
      'select-shadow-light-bg': '--s3d-sem-bg-shadow-light',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['목록', '선택'],
    selectionCriteria: { enum: 'Select' },
    usage: {
      useCases: ['전략 선택', '차트 모양 선택'],
      commonPatterns: [{ name: '필드', composition: 'Select + options' }],
      antiPatterns: [
        { scenario: '자유 입력', reason: '목록 밖의 값은 선택 불가', alternative: '자유롭게 입력하려면 input을 사용합니다.' },
      ],
    },
  },
} satisfies ComponentMeta<typeof Select>

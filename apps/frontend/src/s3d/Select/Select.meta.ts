import type { Select } from './Select'
import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'Select',
    category: 'molecules',
    type: 'input',
    description: '한 가지 값 선택',
    path: 's3d/Select',
  },
  props: {
    label: { description: '선택 기준을 설명하는 이름' },
    value: { description: '현재 선택한 문자열 키' },
    options: { description: '키별 표시 문구' },
    icons: { description: '키별 아이콘' },
    disabled: { defaultValue: 'false', description: '선택 차단 여부' },
    onChange: { description: '새로 선택한 키를 받는 함수' },
  },
  variants: { axes: {}, purpose: {} },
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

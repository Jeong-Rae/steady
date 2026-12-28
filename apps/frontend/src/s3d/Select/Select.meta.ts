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
    label: 'string',
    disabled: 'boolean',
    value: 'string',
    options: 'Record<string,string>',
    icons: 'Record<string,ReactNode>',
    onChange: '(value:string)=>void',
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
        { scenario: '자유 입력', reason: '목록 밖의 값은 선택 불가', alternative: 'input' },
      ],
    },
  },
} satisfies ComponentMeta

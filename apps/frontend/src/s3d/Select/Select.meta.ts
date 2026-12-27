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
      'form-background': '--s3d-sem-surface-default',
      'form-foreground': '--s3d-sem-text-primary',
      'form-border': '--s3d-sem-border-input',
      'form-hover': '--s3d-sem-border-hover',
      'form-focus': '--s3d-sem-border-brand-focus',
      'select-icon': '--s3d-sem-text-tertiary',
      'select-background': '--s3d-sem-surface-raised',
      'select-highlight': '--s3d-sem-fill-neutral',
      'select-selected': '--s3d-sem-text-brand',
      'select-shadow': '--s3d-sem-shadow-default',
      'select-shadow-light': '--s3d-sem-shadow-light',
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

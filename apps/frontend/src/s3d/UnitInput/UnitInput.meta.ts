import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'UnitInput',
    category: 'molecules',
    type: 'input',
    description: '단위가 있는 숫자 입력',
    path: 's3d/UnitInput',
  },
  props: {
    unit: 'string',
    value: 'string | number',
    onChange: 'ChangeEventHandler<HTMLInputElement>',
  },
  variants: { axes: {}, purpose: {} },
  relationships: {
    role: 'textbox / spinbutton',
    keyboardSupport: '숫자 키, 방향키',
    screenReader: 'label로 입력 항목 안내',
    triggers: ['onChange'],
  },
  tokens: {
    color: {
      'form-bg': '--s3d-sem-bg-surface',
      'form-fg': '--s3d-sem-fg-neutral',
      'form-stroke': '--s3d-sem-stroke-neutral-weak',
      'form-stroke-hover': '--s3d-sem-stroke-neutral-weak-hover',
      'form-stroke-focus': '--s3d-sem-stroke-brand-focus',
      'unitinput-unit-fg': '--s3d-sem-fg-neutral-muted',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['숫자', '단위'],
    selectionCriteria: { '단위가 있는 숫자 입력': 'UnitInput' },
    usage: {
      useCases: ['단위가 있는 숫자 입력'],
      commonPatterns: [{ name: '단위가 있는 숫자 입력', composition: 'UnitInput unit="원"' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta

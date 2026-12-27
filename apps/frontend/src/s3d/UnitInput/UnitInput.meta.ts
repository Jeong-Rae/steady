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
  tokens: { color: { 'unitinput-border': '--field-line' } },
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

import type { UnitInput } from './UnitInput'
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
    unit: { description: '숫자 뒤에 표시할 단위' },
    value: { type: 'string | number | readonly string[]', description: '외부에서 관리하는 입력값' },
    defaultValue: { type: 'string | number | readonly string[]', description: '초기 입력값' },
    inputMode: { type: 'HTMLInputElement 입력 모드', defaultValue: 'numeric', description: '화면 키보드 종류' },
    onChange: { type: 'ChangeEventHandler<HTMLInputElement>', description: '입력 이벤트를 받는 함수' },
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
} satisfies ComponentMeta<typeof UnitInput>

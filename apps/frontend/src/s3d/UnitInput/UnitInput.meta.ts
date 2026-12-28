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
  behavior: {
    initial: '초점 없음, 초기값과 단위 표시',
    transitions: {
      focus: { from: '초점 없음', event: '초점 진입', condition: '강제 색상', to: '입력란과 단위 전체에 테두리 표시' },
      edit: { from: '빈 입력란', event: '숫자 입력', condition: '외부에서 값을 제어하지 않음', to: '값 표시', effect: '단위 유지' },
      controlled: { from: '값 표시', event: '숫자 입력', condition: '상위에서 value 유지', to: '값 표시', effect: '입력 이벤트 전달, 기존 값 유지' },
    },
  },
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

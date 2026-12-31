import type { Input } from '@/s3d/Input/Input'
import type { ComponentMeta } from '@/s3d/meta.types'
export default {
  component: {
    name: 'Input',
    layer: 'Primitive',
    type: 'input',
    description: '텍스트와 숫자를 입력하고 뒤에 단위나 버튼을 표시합니다.',
    path: 's3d/Input',
  },
  props: {
    suffix: { description: '숫자 뒤에 표시할 단위' },
    right: { description: '입력란 오른쪽에 표시할 버튼' },
    value: { type: 'string | number | readonly string[]', description: '외부에서 관리하는 입력값' },
    defaultValue: { type: 'string | number | readonly string[]', description: '초기 입력값' },
    inputMode: { type: 'HTMLInputElement 입력 모드', defaultValue: 'text', description: '화면 키보드 종류' },
    onChange: { type: 'ChangeEventHandler<HTMLInputElement>', description: '입력 이벤트를 받는 함수' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '빈 입력란',
    states: {
      '빈 입력란': '입력값 없이 단위만 보입니다.',
      '전체 초점 표시': '입력란과 단위를 감싸는 테두리가 보입니다.',
      '값 표시': '입력값과 단위가 함께 보입니다.',
    },
    transitions: [
      { from: '빈 입력란', event: '초점 진입', to: '전체 초점 표시', condition: '강제 색상' },
      { from: '빈 입력란', event: '숫자 입력', to: '값 표시', effect: '입력 이벤트 전달' },
      { from: '값 표시', event: '숫자 입력', to: '값 표시', condition: '상위에서 value 유지', effect: '입력 이벤트 전달과 기존 값 유지' },
    ],
  } as const,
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
      'form-stroke-error': '--s3d-sem-fg-danger',
      'input-suffix-fg': '--s3d-sem-fg-neutral-muted',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['숫자', '단위'],
    selectionCriteria: { '단위가 있는 숫자 입력': 'Input' },
    usage: {
      useCases: ['단위가 있는 숫자 입력'],
      commonPatterns: [{ name: '단위가 있는 숫자 입력', composition: 'Input suffix="원"' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Input>

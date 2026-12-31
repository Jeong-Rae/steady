import type { Field } from './Field'
import type { ComponentMeta } from '../meta.types'

export default {
  component: {
    name: 'Field',
    category: 'molecules',
    type: 'input',
    description: '라벨과 입력 요소를 한 행에 배치합니다.',
    path: 's3d/Field',
  },
  props: {
    label: { description: '입력 항목 이름' },
    help: { description: '입력 기준이나 오류 안내' },
    htmlFor: { description: '입력 요소의 ID' },
    labelId: { description: '여러 버튼을 묶을 때 aria-labelledby로 참조할 라벨 ID' },
    children: { description: '라벨을 연결할 입력 요소' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '라벨 표시',
    states: {
      '라벨 표시': '라벨이 입력란과 연결됩니다.',
      '입력 초점': '연결된 입력란에 초점이 있습니다.',
    },
    transitions: [
      { from: '라벨 표시', event: '라벨 클릭', to: '입력 초점' },
    ],
  } as const,
  relationships: {
    role: 'label',
    keyboardSupport: 'Tab으로 입력란 이동',
    screenReader: '라벨로 입력 항목을 안내합니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'field-label-fg': '--s3d-sem-fg-neutral-muted',
      'field-error-fg': '--s3d-sem-fg-danger',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['입력', '라벨', '배치'],
    selectionCriteria: { '선택 및 날짜 필드': 'Field' },
    usage: {
      useCases: ['라벨과 입력 요소를 한 행에 배치합니다.'],
      commonPatterns: [{ name: '입력 항목', composition: 'Field + Select' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Field>

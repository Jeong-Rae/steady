import type { Field } from '@/s3d/Field/Field'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'Field',
    layer: 'Composition',
    type: 'input',
    description: '모바일은 입력란 위에, 태블릿 이상은 왼쪽에 라벨을 표시합니다.',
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
      '상단 라벨': '라벨이 입력란 위에 있고 도움말은 입력란 아래에 있습니다.',
      '왼쪽 라벨': '라벨이 입력란 왼쪽에 있고 도움말은 입력란 아래에 있습니다.',
      '라벨 표시': '라벨이 입력란과 연결됩니다.',
      '입력 초점': '연결된 입력란에 초점이 있습니다.',
    },
    transitions: [
      { from: '상단 라벨', event: '641px로 확대', to: '왼쪽 라벨', effect: '입력값 유지' },
      { from: '왼쪽 라벨', event: '640px로 축소', to: '상단 라벨', effect: '입력값 유지' },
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
      useCases: ['모바일은 입력란 위에, 태블릿 이상은 왼쪽에 라벨을 표시합니다.'],
      commonPatterns: [{ name: '입력 항목', composition: 'Field + Select' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Field>

import type { TextField } from '@/s3d/TextField/TextField'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'TextField',
    layer: 'Composition',
    type: 'input',
    description: '라벨과 입력란, 단위, 도움말을 함께 표시합니다.',
    path: 's3d/TextField',
  },
  props: {
    label: { description: '입력 항목 이름' },
    help: { description: '입력 기준이나 오류 안내' },
    suffix: { description: '입력값 뒤에 표시할 단위' },
    right: { description: '테두리 안에 표시할 요소' },
    actions: { description: '테두리 밖에 배치할 버튼' },
    'aria-invalid': { description: '오류가 있으면 true로 지정합니다.' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '도움말 표시',
    states: {
      '도움말 표시': '입력란의 설명으로 도움말을 읽습니다.',
      '오류 표시': '입력란의 오류 상태와 이유를 읽습니다.',
    },
    transitions: [
      { from: '도움말 표시', event: '잘못된 값 입력', to: '오류 표시' },
      { from: '오류 표시', event: '값 수정', to: '도움말 표시' },
    ],
  } as const,
  relationships: {
    role: 'textbox / spinbutton',
    keyboardSupport: 'Tab으로 입력란 이동',
    screenReader: '라벨로 입력 항목을 안내합니다.',
    triggers: ['onChange'],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['입력', '라벨', '텍스트'],
    selectionCriteria: { '텍스트와 숫자 입력': 'TextField' },
    usage: {
      useCases: ['라벨과 입력란, 단위, 도움말을 함께 표시합니다.'],
      commonPatterns: [{ name: '입력 항목', composition: 'TextField label="금액" suffix="원"' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof TextField>

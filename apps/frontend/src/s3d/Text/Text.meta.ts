import type { Text } from '@/s3d/Text/Text'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'Text',
    layer: 'Primitive',
    type: 'display',
    description: '글자 크기와 줄 높이, 굵기를 지정합니다.',
    path: 's3d/Text',
  },
  props: {
    as: { description: '내용의 역할에 맞는 HTML 요소', defaultValue: 'span' },
    className: { description: '색상이나 배치를 지정할 CSS 클래스' },
    children: { description: '표시할 내용' },
    size: { description: '글자 크기와 줄 높이에 함께 적용할 단계', defaultValue: '요소의 기존 스타일' },
    weight: { description: '글자 굵기', defaultValue: '요소의 기존 스타일' },
  },
  variants: {
    axes: {
      size: ['xs', 's', 'm', 'l', 'xl'],
      weight: ['regular', 'medium', 'semibold', 'bold'],
    },
    purpose: {
      'size.xs': '보조 설명',
      'size.s': '표와 차트의 짧은 문구',
      'size.m': '본문',
      'size.l': '소제목',
      'size.xl': '대표 수치',
      'weight.regular': '본문(400)',
      'weight.medium': '항목명(500)',
      'weight.semibold': '주요 값(600)',
      'weight.bold': '제목(700)',
    },
  },
  behavior: {
    initial: '부모 스타일 상속',
    states: {
      '제목 표시': '지정한 클래스와 글자 스타일을 제목 요소에 적용합니다.',
      '부모 스타일 상속': '기본 span은 부모의 글자 스타일을 따릅니다.',
      '굵기 지정': '글자 크기와 줄 높이를 유지하고 굵기만 바꿉니다.',
      '크기 지정': '글자 크기와 줄 높이에 같은 단계의 토큰을 적용합니다.',
    },
    transitions: [
      { from: '부모 스타일 상속', event: '제목으로 변경', to: '제목 표시' },
      { from: '부모 스타일 상속', event: 'weight 지정', to: '굵기 지정' },
      { from: '부모 스타일 상속', event: 'size 지정', to: '크기 지정' },
    ],
  } as const,
  relationships: {
    role: '텍스트',
    keyboardSupport: '키보드 조작 없음',
    screenReader: '내용의 중요성을 전달해야 할 때는 strong을 사용합니다.',
    triggers: [],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['텍스트', '타이포그래피', '글자 굵기'],
    selectionCriteria: { '글자 스타일': 'Text' },
    usage: {
      useCases: ['항목명과 금액 표시'],
      commonPatterns: [{ name: '금액', composition: 'Text 안에서 숫자만 Numeral로 감쌉니다.' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof Text>

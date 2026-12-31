import type { ComponentMeta } from '@/s3d/meta.types'
import type { Icon } from '@/s3d/Icon/Icon'

export default {
  component: {
    name: 'Icon',
    layer: 'Primitive',
    type: 'display',
    description: '주변 글자 색으로 기호를 표시합니다.',
    path: 's3d/Icon',
  },
  props: {
    name: { description: '표시할 그림 이름' },
    size: { description: '한 변의 길이(px)' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '장식',
    states: { 장식: '화면 읽기 프로그램이 그림을 건너뜁니다.' },
    transitions: [],
  } as const,
  relationships: {
    role: 'presentation',
    keyboardSupport: '초점 이동 대상에서 제외',
    screenReader: '그림의 의미는 함께 표시하는 텍스트로 안내',
    triggers: [],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['아이콘', '기호'],
    selectionCriteria: { '아이콘': 'Icon' },
    usage: { useCases: ['기호'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof Icon>

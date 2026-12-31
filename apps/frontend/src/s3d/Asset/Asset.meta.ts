import type { ComponentMeta } from '@/s3d/meta.types'
import type { Asset } from '@/s3d/Asset/Asset'

export default {
  component: {
    name: 'Asset',
    layer: 'Primitive',
    type: 'display',
    description: '결과 안내에 쓰는 그림을 정사각형 안에 표시합니다.',
    path: 's3d/Asset',
  },
  props: {
    src: { description: '표시할 그림의 URL' },
    color: { description: 'currentColor는 글자색으로, original은 그림의 원래 색상으로 표시합니다.', defaultValue: 'currentColor' },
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
    keywords: ['에셋', '오류', '문서'],
    selectionCriteria: { '에셋': 'Asset' },
    usage: { useCases: ['오류', '문서'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof Asset>

import type { ComponentMeta } from '@/s3d/meta.types'
import type { ResultSection } from '@/s3d/ResultSection/ResultSection'

export default {
  component: {
    name: 'ResultSection',
    layer: 'Composition',
    type: 'display',
    description: '작업 결과와 다음에 할 수 있는 일을 안내합니다.',
    path: 's3d/ResultSection',
  },
  props: {
    figure: { description: '제목 위에 표시할 장식용 이미지' },
    title: { description: '결과를 요약하는 제목', required: true },
    description: { description: '원인과 해결 방법은 p로 나누고 입력할 값이나 주의할 내용은 strong으로 강조합니다.' },
    action: { description: '가능한 작업을 안내 순서대로 나열한 버튼이나 링크' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '제목',
    states: {
      '제목': '결과 제목을 표시합니다.',
      '상세 안내': '그림과 설명, 다음 작업을 함께 표시합니다.',
    },
    transitions: [{ from: '제목', event: '상세 정보 제공', to: '상세 안내' }],
  } as const,
  relationships: {
    role: '제목과 안내문',
    keyboardSupport: '전달한 버튼이나 링크의 키보드 조작을 유지합니다.',
    screenReader: '제목은 h2로 읽고 장식용 그림은 건너뜁니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'resultsection-description-fg': '--s3d-sem-fg-neutral-muted',
      'resultsection-emphasis-fg': '--s3d-sem-fg-neutral',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['결과', '오류', '빈 상태'],
    selectionCriteria: { '작업 결과 안내': 'ResultSection' },
    usage: {
      useCases: ['조회 결과가 없을 때 다음 작업을 안내합니다.'],
      commonPatterns: [{ name: '다시 조회', composition: 'action에 Button을 전달합니다.' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof ResultSection>

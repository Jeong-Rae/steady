import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'Button',
    category: 'atoms',
    type: 'interactive',
    description: '사용자 작업 실행',
    path: 's3d/Button',
  },
  props: {
    appearance: 'fill | soft | ghost',
    children: 'ReactNode',
    'aria-pressed': 'boolean',
    disabled: 'boolean',
    type: 'button | submit | reset',
  },
  variants: {
    axes: { appearance: ['fill', 'soft', 'ghost'] },
    purpose: {
      'appearance.fill': '주요 작업',
      'appearance.soft': '보조 작업',
      'appearance.ghost': '도구 모음',
    },
  },
  relationships: {
    role: 'button',
    keyboardSupport: 'Enter, Space',
    screenReader: '아이콘만 있으면 aria-label 필수',
    triggers: ['onClick'],
  },
  tokens: {
    color: {
      'button-fill': '--action',
      'button-fill-hover': '--action-hover',
      'button-fill-pressed': '--action-pressed',
      'button-soft': '--overlay',
      'button-ghost': 'transparent',
      'button-hover': '--overlay',
    },
  },
  aiHints: {
    priority: 'high',
    keywords: ['실행', '버튼'],
    selectionCriteria: { submit: 'fill', reset: 'ghost' },
    usage: {
      useCases: ['조건 제출'],
      commonPatterns: [{ name: '실행', composition: 'Button + 아이콘 + 동사' }],
      antiPatterns: [
        {
          scenario: '같은 폼에 fill 두 개',
          reason: '우선순위 혼동',
          alternative: '보조 작업은 soft 사용',
        },
      ],
    },
  },
} satisfies ComponentMeta

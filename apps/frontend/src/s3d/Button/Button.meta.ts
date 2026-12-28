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
      'button-brand-solid-bg': '--s3d-sem-bg-brand-solid',
      'button-brand-solid-bg-hover': '--s3d-sem-bg-brand-solid-hover',
      'button-brand-solid-bg-pressed': '--s3d-sem-bg-brand-solid-pressed',
      'button-brand-solid-bg-disabled': '--s3d-sem-bg-brand-solid-disabled',
      'button-brand-solid-fg': '--s3d-sem-fg-on-brand-solid',
      'button-brand-solid-stroke-focus': '--s3d-sem-stroke-brand-focus',
      'button-neutral-weak-bg': '--s3d-sem-bg-neutral-weak',
      'button-neutral-weak-bg-pressed': '--s3d-sem-bg-neutral-weak-pressed',
      'button-neutral-weak-bg-hover': '--s3d-sem-bg-neutral-weak-hover',
      'button-neutral-weak-fg': '--s3d-sem-fg-on-neutral-weak',
      'button-brand-weak-bg': '--s3d-sem-bg-brand-weak',
      'button-brand-weak-bg-hover': '--s3d-sem-bg-brand-weak-hover',
      'button-brand-weak-bg-pressed': '--s3d-sem-bg-brand-weak-pressed',
      'button-brand-weak-fg': '--s3d-sem-fg-brand',
      'button-brand-ghost-bg': '--s3d-sem-bg-transparent',
      'button-brand-ghost-bg-hover': '--s3d-sem-bg-brand-weak',
      'button-brand-ghost-bg-pressed': '--s3d-sem-bg-brand-weak-pressed',
      'button-brand-ghost-fg': '--s3d-sem-fg-brand',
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

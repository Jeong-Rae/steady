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
      'button-primary-background': '--s3d-sem-fill-brand',
      'button-primary-hover': '--s3d-sem-fill-brand-hover',
      'button-primary-pressed': '--s3d-sem-fill-brand-pressed',
      'button-primary-disabled': '--s3d-sem-fill-brand-disabled',
      'button-primary-foreground': '--s3d-sem-text-on-brand',
      'button-primary-focus': '--s3d-sem-border-brand-focus',
      'button-secondary-background': '--s3d-sem-fill-neutral',
      'button-secondary-pressed': '--s3d-sem-fill-neutral-pressed',
      'button-secondary-hover': '--s3d-sem-fill-neutral-hover',
      'button-secondary-foreground': '--s3d-sem-text-on-neutral',
      'button-weak-background': '--s3d-sem-fill-brand-weak',
      'button-weak-hover': '--s3d-sem-fill-brand-weak-hover',
      'button-weak-pressed': '--s3d-sem-fill-brand-weak-pressed',
      'button-weak-foreground': '--s3d-sem-text-brand',
      'button-ghost-background': '--s3d-sem-fill-transparent',
      'button-ghost-hover': '--s3d-sem-fill-brand-weak',
      'button-ghost-pressed': '--s3d-sem-fill-brand-weak-pressed',
      'button-ghost-foreground': '--s3d-sem-text-brand',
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

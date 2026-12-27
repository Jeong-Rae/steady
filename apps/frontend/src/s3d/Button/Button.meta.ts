import type { Button } from './Button'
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
    variant: { type: 'fill | weak | ghost', defaultValue: 'ghost', description: '작업의 강조 수준' },
    children: { type: 'ReactNode', description: '작업 이름 또는 아이콘' },
    'aria-pressed': { type: 'boolean', description: '토글 버튼의 선택 상태' },
    disabled: { type: 'boolean', defaultValue: 'false', description: '실행 차단 여부' },
    type: { type: 'button | submit | reset', defaultValue: 'button', description: '폼 동작' },
    onClick: { type: 'MouseEventHandler<HTMLButtonElement>', description: '클릭할 때 실행할 함수' },
  },
  variants: {
    axes: { variant: ['fill', 'weak', 'ghost'] },
    purpose: {
      'variant.fill': '주요 작업',
      'variant.weak': '보조 작업',
      'variant.ghost': '도구 모음',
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
          alternative: '보조 작업에는 weak를 사용합니다.',
        },
      ],
    },
  },
} satisfies ComponentMeta<typeof Button>

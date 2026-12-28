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
    variant: { description: '작업의 강조 수준' },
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
  behavior: {
    initial: '대기',
    transitions: {
      focus: { from: '대기', event: '키보드 초점 진입', condition: 'fill', to: '초점 테두리 표시' },
      hover: { from: '대기', event: '포인터 진입', condition: 'fill', to: '호버' },
      press: { from: '호버', event: '마우스 버튼 누름', condition: 'fill', to: '누름' },
      pressWeak: { from: '미선택', event: '마우스 버튼 누름', condition: 'weak', to: '누름 유지, 미선택' },
      select: { from: '누름 유지, 미선택', event: '마우스 버튼 놓기', condition: 'weak, 상위에서 aria-pressed를 true로 변경', to: '선택, 호버' },
      keep: { from: '선택, 호버', event: 'Space', condition: 'weak, 상위에서 선택 유지', to: '선택, 호버' },
      leave: { from: '선택, 호버', event: '포인터 이탈', condition: 'weak', to: '선택' },
      blocked: { from: '비활성', event: '클릭 시도', condition: 'disabled', to: '비활성', effect: '실행 차단' },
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
          alternative: '보조 작업에는 weak를 사용합니다.',
        },
      ],
    },
  },
} satisfies ComponentMeta<typeof Button>

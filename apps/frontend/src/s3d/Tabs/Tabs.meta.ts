import type { ComponentMeta } from '../meta.types'
export default {
  component: {
    name: 'Tabs',
    category: 'molecules',
    type: 'interactive',
    description: '탭으로 콘텐츠 전환',
    path: 's3d/Tabs',
  },
  props: { defaultValue: 'string', children: 'ReactNode' },
  variants: { axes: {}, purpose: {} },
  relationships: {
    role: 'tablist',
    keyboardSupport: 'Arrow keys, Home, End',
    screenReader: 'List의 aria-label로 탭 그룹 안내',
    triggers: ['onValueChange'],
  },
  tokens: {
    color: {
      'tabs-background': '--s3d-sem-fill-neutral',
      'tabs-border': '--s3d-sem-border-default',
      'tabs-foreground': '--s3d-sem-text-tertiary',
      'tabs-hover': '--s3d-sem-fill-neutral-hover',
      'tabs-active-background': '--s3d-sem-surface-raised',
      'tabs-active-foreground': '--s3d-sem-text-primary',
      'tabs-shadow': '--s3d-sem-shadow-default',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['탭', '전환'],
    selectionCriteria: { '탭으로 콘텐츠 전환': 'Tabs' },
    usage: {
      useCases: ['탭으로 콘텐츠 전환'],
      commonPatterns: [
        { name: '탭으로 콘텐츠 전환', composition: 'Root + List + Trigger + Content' },
      ],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta

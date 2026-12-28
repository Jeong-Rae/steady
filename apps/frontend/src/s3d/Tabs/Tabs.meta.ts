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
      'tabs-bg': '--s3d-sem-bg-neutral-weak',
      'tabs-stroke': '--s3d-sem-stroke-neutral-subtle',
      'tabs-fg': '--s3d-sem-fg-neutral-subtle',
      'tabs-bg-hover': '--s3d-sem-bg-neutral-weak-hover',
      'tabs-bg-selected': '--s3d-sem-bg-surface-raised',
      'tabs-fg-selected': '--s3d-sem-fg-neutral',
      'tabs-shadow-bg': '--s3d-sem-bg-shadow',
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

import type { ComponentMeta } from '../meta.types'
import type { HelpBubble } from './HelpBubble'

export default {
  component: {
    name: 'HelpBubble',
    category: 'molecules',
    type: 'interactive',
    description: '물음표 버튼을 누르면 해당 항목의 설명을 표시합니다. OverlayProvider 안에서 사용합니다.',
    path: 's3d/HelpBubble',
  },
  props: {
    title: { description: '도움말 버튼과 말풍선에 사용할 항목 이름' },
    description: { description: '항목을 이해하는 데 필요한 짧은 설명' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '닫힘',
    states: {
      닫힘: '도움말 버튼만 보입니다.',
      열림: '버튼 옆에 제목과 설명이 보입니다.',
    },
    transitions: [
      { from: '닫힘', event: 'Enter', to: '열림' },
      { from: '열림', event: 'Escape', to: '닫힘', effect: '초점 복원' },
      { from: '열림', event: '닫기', to: '닫힘', effect: '초점 복원' },
      { from: '열림', event: '버튼 다시 클릭', to: '닫힘' },
      { from: '열림', event: '바깥 클릭', to: '닫힘' },
    ],
  } as const,
  relationships: {
    role: 'dialog',
    keyboardSupport: 'Enter, Space, Escape',
    screenReader: '항목 이름과 열림 상태를 알리고 제목과 설명을 읽습니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'helpbubble-bg': '--s3d-sem-bg-neutral-solid',
      'helpbubble-fg': '--s3d-sem-fg-on-neutral-solid',
      'helpbubble-icon-fg': '--s3d-sem-fg-neutral-subtle',
      'helpbubble-active-fg': '--s3d-sem-fg-brand',
      'helpbubble-shadow-bg': '--s3d-sem-bg-shadow',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['도움말', '말풍선'],
    selectionCriteria: {},
    usage: {
      useCases: ['차트 읽는 법'],
      commonPatterns: [{ name: '선택 항목 설명', composition: 'Select + HelpBubble' }],
      antiPatterns: [{ scenario: '필수 안내', reason: '버튼을 눌러야 보임', alternative: '본문에 표시합니다.' }],
    },
  },
} satisfies ComponentMeta<typeof HelpBubble>

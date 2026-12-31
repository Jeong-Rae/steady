import type { ComponentMeta } from '@/s3d/meta.types'
import type { Avatar } from '@/s3d/Avatar/Avatar'

export default {
  component: {
    name: 'Avatar',
    layer: 'Primitive',
    type: 'display',
    description: '이미지나 아이콘, 이니셜을 스쿼클 모양으로 표시합니다.',
    path: 's3d/Avatar',
  },
  props: {
    children: { description: '장식용 이미지, 아이콘 또는 짧은 글자' },
    label: { description: '아바타만으로 대상을 구분할 때 읽어 줄 이름' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '장식',
    states: {
      장식: '이름 옆의 아바타는 화면 읽기 프로그램이 건너뜁니다.',
      단독: '아바타에 지정한 이름을 이미지 설명으로 제공합니다.',
    },
    transitions: [
      { from: '장식', event: '이름 지정', to: '단독' },
    ],
  } as const,
  relationships: {
    role: 'img / presentation',
    keyboardSupport: '초점 이동 대상에서 제외',
    screenReader: 'label이 있는 경우에만 이미지 이름 안내',
    triggers: [],
  },
  tokens: {
    color: {
      'avatar-bg': '--s3d-sem-bg-neutral-weak',
      'avatar-fg': '--s3d-sem-fg-on-neutral-weak',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['아바타', '로고', '아이콘', '이니셜'],
    selectionCriteria: { '대상을 나타내는 그림': 'Avatar' },
    usage: { useCases: ['이름 옆 로고', '프로필 이미지'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof Avatar>

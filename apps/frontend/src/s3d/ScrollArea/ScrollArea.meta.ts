import type { ScrollArea } from '@/s3d/ScrollArea/ScrollArea'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'ScrollArea',
    layer: 'Composition',
    type: 'interactive',
    description: '내용이 넘칠 때 스크롤바를 내용 위에 겹쳐 표시합니다.',
    path: 's3d/ScrollArea',
  },
  props: {
    scrollFog: { description: '더 스크롤할 수 있는 위아래 가장자리를 흐리게 표시합니다.', defaultValue: 'false' },
    hideScrollbar: { description: '스크롤 동작을 유지하며 스크롤바만 숨깁니다.', defaultValue: 'false' },
    label: { description: '스크롤 영역의 접근성 이름' },
    children: { description: '높이나 너비가 제한된 영역에서 탐색할 내용' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '숨김',
    states: {
      '숨김': '스크롤바가 보이지 않습니다.',
      '표시': '내용의 너비를 유지하며 스크롤바를 표시합니다.',
    },
    transitions: [
      { from: '숨김', event: '포인터 진입', to: '표시' },
      { from: '숨김', condition: '내용이 짧음', event: '포인터 진입', to: '숨김' },
      { from: '숨김', event: '키보드 스크롤', to: '표시' },
      { from: '표시', event: '포인터 이탈', to: '숨김' },
    ],
  } as const,
  relationships: {
    role: 'region',
    keyboardSupport: '영역에 초점을 두고 방향키나 PageDown으로 이동합니다.',
    screenReader: 'label로 탐색할 내용을 안내합니다.',
    triggers: [],
  },
  tokens: { color: { 'scrollarea-thumb': '--s3d-sem-fg-neutral-muted' } },
  aiHints: {
    priority: 'medium',
    keywords: ['스크롤', '오버레이'],
    selectionCriteria: { '너비 유지': 'ScrollArea' },
    usage: { useCases: ['긴 표 탐색'], commonPatterns: [], antiPatterns: [] },
  },
} satisfies ComponentMeta<typeof ScrollArea>

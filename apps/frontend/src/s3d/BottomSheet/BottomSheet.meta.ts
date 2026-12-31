import type { BottomSheet } from '@/s3d/BottomSheet/BottomSheet'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'BottomSheet',
    layer: 'Composition',
    type: 'interactive',
    description: '화면 하단에 제목과 스크롤 가능한 본문, 고정된 작업 영역을 표시합니다.',
    path: 's3d/BottomSheet',
  },
  props: {
    controller: { description: 'overlay.open이 전달한 열림 상태와 닫기, 제거 함수' },
    trigger: { description: '테마를 상속하고 닫은 뒤 초점을 돌려줄 요소' },
    title: { description: '화면과 스크린 리더에서 사용할 제목' },
    children: { description: '스크롤할 본문' },
    footer: { description: '본문 아래에 고정할 작업' },
    initialFocus: { description: '열 때 초점을 받을 요소. 생략하면 닫기에 초점을 둡니다.' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '닫힘',
    states: {
      '닫힘': '시트를 연 화면을 조작할 수 있습니다.',
      '열림': '시트 안에서만 초점을 옮길 수 있습니다.',
    },
    transitions: [
      { from: '닫힘', event: '열기', to: '열림' },
      { from: '열림', event: 'Escape', to: '닫힘', effect: '초점 복원' },
      { from: '열림', event: '닫기', condition: '동작 줄이기', to: '닫힘', effect: '초점 복원' },
      { from: '열림', event: '배경 누르기', to: '닫힘', effect: '초점 복원' },
    ],
  } as const,
  relationships: {
    role: 'dialog',
    keyboardSupport: 'Tab으로 내부 이동, Escape로 닫기',
    screenReader: '제목을 대화상자 이름으로 읽습니다.',
    triggers: ['close'],
  },
  tokens: { color: {} },
  aiHints: {
    priority: 'medium',
    keywords: ['바텀시트', '모바일'],
    selectionCriteria: { '모바일 대화상자': 'BottomSheet' },
    usage: {
      useCases: ['날짜 선택', '이용 가이드'],
      commonPatterns: [{ name: '반응형 표시', composition: 'useBottomSheetLayout으로 모바일 표시 여부를 결정합니다.' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof BottomSheet>

import type { BottomActions } from '@/s3d/BottomActions/BottomActions'
import type { ComponentMeta } from '@/s3d/meta.types'

export default {
  component: {
    name: 'BottomActions',
    layer: 'Composition',
    type: 'interactive',
    description: '하단 작업을 배치합니다. 화면에 고정하려면 FixedBottomActions를 사용합니다.',
    path: 's3d/BottomActions',
  },
  props: {
    children: { description: 'Single에 표시할 Button' },
    'Double.leftButton': { description: '왼쪽 보조 작업' },
    'Double.rightButton': { description: '오른쪽 주요 작업' },
    fixed: { type: 'boolean', defaultValue: 'false', description: '화면 하단에 고정하고 본문 끝에 공간 확보' },
    hideOnScroll: { type: 'boolean', description: '고정한 작업을 아래로 스크롤할 때 숨기고 위로 스크롤할 때 표시' },
    background: { description: '고정 영역의 배경. none이면 투명하게 표시합니다.' },
    topAccessory: { description: '버튼 위 안내' },
    bottomAccessory: { description: '버튼 아래 안내' },
  },
  variants: {
    axes: { layout: ['Single', 'Double'] },
    purpose: {
      'layout.Single': '한 단계에서 작업 하나를 실행할 때',
      'layout.Double': '닫기와 확인을 동시에 제공할 때',
    },
  },
  behavior: {
    initial: '단일 작업',
    states: {
      '단일 작업': '주요 작업 하나가 표시됩니다.',
      '두 작업': '왼쪽에 보조 작업, 오른쪽에 주요 작업이 표시됩니다.',
      '스크롤로 숨김': '작업 영역이 화면 아래로 사라집니다.',
      '하단 고정': '스크롤해도 작업 영역이 화면 아래에 있습니다.',
    },
    transitions: [
      { from: '단일 작업', event: '확인', to: '단일 작업', effect: '확인 전달' },
      { from: '두 작업', event: '취소', to: '두 작업', effect: '취소 전달' },
      { from: '두 작업', event: '확인', to: '두 작업', effect: '확인 전달' },
      { from: '하단 고정', event: '아래로 스크롤', to: '하단 고정' },
      { from: '하단 고정', condition: 'hideOnScroll', event: '아래로 스크롤', to: '스크롤로 숨김' },
      { from: '스크롤로 숨김', condition: 'hideOnScroll', event: '위로 스크롤', to: '하단 고정' },
    ],
  } as const,
  relationships: {
    role: 'button',
    keyboardSupport: 'Tab으로 왼쪽부터 이동하고 Enter 또는 Space로 실행',
    screenReader: '각 버튼에 작업을 구분할 수 있는 이름을 제공합니다.',
    triggers: ['onClick'],
  },
  tokens: { color: { 'bottomactions-bg': '--s3d-sem-bg-surface' } },
  aiHints: {
    priority: 'high',
    keywords: ['하단', '확인', '취소', 'CTA', 'FixedBottomActions'],
    selectionCriteria: { '바텀시트 하단': 'BottomActions', '화면 하단 고정': 'FixedBottomActions' },
    usage: {
      useCases: ['날짜 확정'],
      commonPatterns: [{ name: '확인', composition: 'BottomActions.Single + Button' }],
      antiPatterns: [{
        scenario: 'BottomSheet.footer에 FixedBottomActions 배치',
        reason: '시트와 화면에서 위치를 중복 지정',
        alternative: '시트 안에서는 BottomActions를 사용합니다.',
      }],
    },
  },
} satisfies ComponentMeta<typeof BottomActions>

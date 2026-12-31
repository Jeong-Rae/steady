import { Select } from '@/s3d/Select'
import { modes } from '@/backtest/performance/equity'
import { chartIcons } from '@/backtest/performance/ChartPanel/chartIcons'

export type ChartMode = keyof typeof modes

const descriptions = {
  range: '직전 거래일과 자산을 비교해요. 막대 길이로 매일 손익을 보여 줘요.',
  candle: '몸통은 시작·마감 자산을, 꼬리는 최고·최저를 나타내요.',
  area: '매일 마감 자산을 연결했어요. 자산의 흐름을 볼 수 있어요.',
  baseline: '자산이 시작 투자금보다 높았던 기간과 낮았던 기간을 보여 줘요.',
}

type ChartModeSelectProps = { value: ChartMode; onChange: (mode: ChartMode) => void }

export function ChartModeSelect({ value, onChange }: ChartModeSelectProps) {
  return (
    <Select
      label="차트 모양"
      value={value}
      options={modes}
      icons={chartIcons}
      descriptions={descriptions}
      onChange={onChange}
    />
  )
}

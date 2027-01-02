import { InstrumentName } from '@/backtest/run/InstrumentSelect/InstrumentName'
import { useStore } from 'zustand'
import { SearchSelect } from '@/s3d/SearchSelect'
import { Text } from '@/s3d/Text'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'
import { draftForInstrument, requestConditions, useDraftStore } from '@/backtest/run/draft'

type InstrumentSelectProps = {
  instruments: Instrument[]
  submitted: string
  resultName: string
  onCalculate: (value: InvestmentConditions) => void
}

export function InstrumentSelect({ instruments, submitted, resultName, onCalculate }: InstrumentSelectProps) {
  const store = useDraftStore()
  const symbol = useStore(store, draft => draft.symbol)

  function changeSymbol(nextSymbol: string) {
    const current = instruments.find(item => item.symbol === symbol)
    const next = instruments.find(item => item.symbol === nextSymbol)
    if (!next) return
    store.setState(draft => draftForInstrument(draft, current, next))
    const request = requestConditions(store.getState(), next)
    if (request) onCalculate(request)
  }

  return (
    <>
      <h2>
        <SearchSelect
          label="종목 선택"
          placeholder="기업명 또는 종목 코드 검색"
          value={symbol}
          options={instruments.map(item => ({
            value: item.symbol,
            label: item.name === item.symbol ? item.name : item.name + ' ' + item.symbol,
            content: <InstrumentName {...item} />,
          }))}
          onChange={changeSymbol}
        />
      </h2>
      {symbol !== submitted && (
        <Text as="div" size="xs" weight="medium">다시 계산하기 전까지 {resultName} 결과를 보여 드려요.</Text>
      )}
    </>
  )
}

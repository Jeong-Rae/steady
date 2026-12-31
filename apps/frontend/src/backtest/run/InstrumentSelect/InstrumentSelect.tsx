import { useStore } from 'zustand'
import { Avatar } from '@/s3d/Avatar'
import { SearchSelect } from '@/s3d/SearchSelect'
import { Text } from '@/s3d/Text'
import { Numeral } from '@/s3d/Numeral'
import type { Instrument } from '@/backtest/instruments'
import { draftForInstrument, useDraftStore } from '@/backtest/run/draft'
import styles from '@/backtest/run/InstrumentSelect/InstrumentSelect.module.css'

const logos = new Set(['005930', 'AAPL', 'QQQ', 'SPY'])

function InstrumentName({ symbol, name }: Instrument) {
  return (
    <>
      <Avatar>
        {logos.has(symbol)
          ? <img className={styles.logo} src={'/instruments/' + symbol + '.svg'} alt="" />
          : name[0]}
      </Avatar>
      <span className={styles.identity}>
        <span>{name}</span>
        {name !== symbol && <Text as="small" size="xs" weight="medium"><Numeral>{symbol}</Numeral></Text>}
      </span>
    </>
  )
}

type InstrumentSelectProps = {
  instruments: Instrument[]
  submitted: string
  resultName: string
}

export function InstrumentSelect({ instruments, submitted, resultName }: InstrumentSelectProps) {
  const store = useDraftStore()
  const symbol = useStore(store, draft => draft.symbol)

  function changeSymbol(nextSymbol: string) {
    const current = instruments.find(item => item.symbol === symbol)
    const next = instruments.find(item => item.symbol === nextSymbol)
    if (next) store.setState(draft => draftForInstrument(draft, current, next))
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
        <Text as="div" size="xs" weight="medium">실행 전까지 {resultName} 결과를 표시해요.</Text>
      )}
    </>
  )
}

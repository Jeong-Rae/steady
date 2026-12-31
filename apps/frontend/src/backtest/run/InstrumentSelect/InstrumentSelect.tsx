import samsungLogo from '@/assets/logos/instruments/005930.svg'
import appleLogo from '@/assets/logos/instruments/AAPL.svg'
import qqqLogo from '@/assets/logos/instruments/QQQ.svg'
import spyLogo from '@/assets/logos/instruments/SPY.svg'
import { useStore } from 'zustand'
import { Avatar } from '~/Avatar'
import { SearchSelect } from '~/SearchSelect'
import { Text } from '~/Text'
import { Numeral } from '~/Numeral'
import type { Instrument } from '../../instruments'
import { draftForInstrument, useDraftStore } from '../draft'
import styles from './InstrumentSelect.module.css'

const logos = new Map([
  ['005930', { src: samsungLogo, className: styles.samsung }],
  ['AAPL', { src: appleLogo }],
  ['QQQ', { src: qqqLogo }],
  ['SPY', { src: spyLogo }],
])

function InstrumentName({ symbol, name }: Instrument) {
  const logo = logos.get(symbol)

  return (
    <>
      <Avatar>
        {logo ? <img {...logo} alt="" /> : name[0]}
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

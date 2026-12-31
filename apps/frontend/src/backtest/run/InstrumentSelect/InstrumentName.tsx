import samsungLogo from '@/assets/logos/instruments/005930.svg'
import appleLogo from '@/assets/logos/instruments/AAPL.svg'
import qqqLogo from '@/assets/logos/instruments/QQQ.svg'
import spyLogo from '@/assets/logos/instruments/SPY.svg'
import { Avatar } from '@/s3d/Avatar'
import { Text } from '@/s3d/Text'
import { Numeral } from '@/s3d/Numeral'
import type { Instrument } from '@/backtest/instruments'
import styles from '@/backtest/run/InstrumentSelect/InstrumentSelect.module.css'

const logos = new Map([
  ['005930', { src: samsungLogo, className: styles.samsung }],
  ['AAPL', { src: appleLogo }],
  ['QQQ', { src: qqqLogo }],
  ['SPY', { src: spyLogo }],
])

export function InstrumentName({ symbol, name }: Instrument) {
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

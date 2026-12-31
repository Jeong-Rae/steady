import { Money } from '@/backtest/Money'
import { Percentage } from '@/backtest/Percentage'
import { format, moneyFormatters } from '@/backtest/format'
import { Button } from '@/s3d/Button'
import { Select } from '@/s3d/Select'
import { SegmentedControl } from '@/s3d/SegmentedControl'

const options = { recent: '최신순', oldest: '오래된순' }
const onChange = (value: string) => value

export const valid = {
  money: <Money value={moneyFormatters('KRW').equity(0)} />,
  profit: <Money value={moneyFormatters('KRW').profit(undefined)} />,
  percentage: <Percentage ratio={0} format={format.returnRate} />,
  pressed: <Button variant="weak" pressed={false}>기간</Button>,
  mixed: <Button aria-pressed="mixed" aria-label="전체 선택" />,
  controlled: <SegmentedControl value="recent" onChange={onChange} />,
  uncontrolled: <SegmentedControl defaultValue="recent" />,
  select: <Select label="정렬" options={options} value="recent" onChange={onChange} />,
}

export const invalid = {
  // @ts-expect-error 금액은 표시 형식을 적용한 값 필요
  unformattedMoney: <Money value={100} />,
  // @ts-expect-error 비율에 금액 형식 사용 불가
  wrongFormat: <Percentage ratio={0.1} format={moneyFormatters('KRW').profit(1)} />,
  // @ts-expect-error 선택 상태의 출처는 하나만 허용
  conflictingPressed: <Button variant="weak" pressed aria-pressed={false} />,
  // @ts-expect-error 선택 표시를 제공하는 weak 버튼에만 허용
  wrongVariant: <Button variant="fill" pressed />,
  // @ts-expect-error 제어값과 초기값을 동시에 지정할 수 없음
  conflictingValues: <SegmentedControl value="recent" defaultValue="oldest" onChange={onChange} />,
  // @ts-expect-error 제어 모드는 변경 경로 필수
  missingHandler: <SegmentedControl value="recent" />,
  // @ts-expect-error 내부 상태를 사용할 때 초기 선택값 필수
  missingSelection: <SegmentedControl />,
  // @ts-expect-error 선택지에 없는 키
  unknownOption: <Select label="정렬" options={options} value="popular" onChange={onChange} />,
  // @ts-expect-error 아이콘 모드에서는 모든 선택지의 아이콘 필수
  missingIcon: <Select label="정렬" options={options} value="recent" icons={{ recent: '↓' }} onChange={onChange} />,
}

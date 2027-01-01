import { useStore } from 'zustand'
import { Field } from '@/s3d/Field'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import type { Currency } from '@/backtest/result'
import { CashInput } from '@/backtest/run/CashInput'
import { contributionIn, useDraftStore, validCash } from '@/backtest/run/draft'

const schedule = {
  DAILY: '장이 열리는 날마다 넣어요.',
  WEEKLY: '매주 월요일에 넣어요. 장이 열리지 않으면 다음 거래일에 넣어요.',
  MONTHLY: '매월 1일에 넣어요. 장이 열리지 않으면 다음 거래일에 넣어요.',
}

function ContributionFrequency() {
  const store = useDraftStore()
  const frequency = useStore(store, draft => draft.recurringContribution?.frequency)

  function changeFrequency(value: string) {
    if (value === 'NONE') {
      store.setState({ recurringContribution: undefined })
      return
    }
    if (value !== 'DAILY' && value !== 'WEEKLY' && value !== 'MONTHLY') return
    store.setState(({ recurringContribution, currency }) => ({
      recurringContribution: { amount: 0, currency, ...recurringContribution, frequency: value },
    }))
  }

  return (
    <Field label="정기 납입" labelId="frequency-label">
      <SegmentedControl aria-labelledby="frequency-label" value={frequency ?? 'NONE'} onChange={changeFrequency}>
        <SegmentedControl.Item value="NONE">없음</SegmentedControl.Item>
        <SegmentedControl.Item value="DAILY">매일</SegmentedControl.Item>
        <SegmentedControl.Item value="WEEKLY">매주</SegmentedControl.Item>
        <SegmentedControl.Item value="MONTHLY">매월</SegmentedControl.Item>
      </SegmentedControl>
    </Field>
  )
}

function revealAmount(node: HTMLDivElement | null) {
  node?.scrollIntoView({ block: 'nearest' })
}

function ContributionAmount({ source }: { source: Currency }) {
  const store = useDraftStore()
  const plan = useStore(store, draft => draft.recurringContribution)
  const currency = useStore(store, draft => draft.currency)
  const cash = useStore(store, draft => contributionIn(draft, draft.currency))
  const submitted = useStore(store, draft => contributionIn(draft, source))
  if (!plan) return null
  const invalid = plan.amount > 0 && (!validCash(cash, currency) || !validCash(submitted, source))
  const help = invalid
    ? <span role="alert">환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.</span>
    : schedule[plan.frequency]

  return (
    <div ref={revealAmount}>
      <Field label="한 번에 넣을 금액" htmlFor="contributionAmount" help={help}>
        <CashInput
          id="contributionAmount"
          currency={currency}
          cash={cash}
          invalid={invalid}
          onEdit={amount => store.setState({ recurringContribution: { ...plan, amount, currency } })}
        />
      </Field>
    </div>
  )
}

export function ContributionFields({ source }: { source: Currency }) {
  return (
    <>
      <ContributionFrequency />
      <ContributionAmount source={source} />
    </>
  )
}

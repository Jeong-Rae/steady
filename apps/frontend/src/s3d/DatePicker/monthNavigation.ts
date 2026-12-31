import { buildContext } from 'react-simplikit'

export const [MonthNavigation, useMonthNavigation] = buildContext<{
  year: number
  month: number
  lastDay: number
  min: string
  max: string
  showMonth: (year: number, month: number) => void
}>('MonthNavigation')

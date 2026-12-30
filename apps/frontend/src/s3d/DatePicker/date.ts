export function isCalendarDate(value: string) {
  return value.length === 10 && new Date(value).toJSON()?.slice(0, 10) === value
}

export function dateAt(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10)
}

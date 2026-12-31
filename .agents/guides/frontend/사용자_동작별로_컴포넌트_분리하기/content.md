# 사용자 동작별로 컴포넌트 분리하기

접근성 이름, 옵션, 비활성 조건과 이벤트 처리를 함께 읽어야 용도를 알 수 있는 JSX를 분리합니다. 부모에서는 컴포넌트 이름만으로 사용자가 할 수 있는 일을 파악할 수 있게 합니다.

검색 결과에 포함된 JSX에서 속성과 이벤트가 함께 하나의 사용자 동작을 나타내는지 먼저 확인합니다. 단순히 모양이나 배치만 지정하는 요소는 그대로 둡니다.

## 작성 지침

- [사용자 동작으로 이름을 짓고](../이름에_업무_의미_담기/content.md) 그 동작을 결정하는 속성과 이벤트 처리를 함께 옮깁니다. 부모가 같은 속성을 모두 다시 지정해야 한다면 분리한 컴포넌트가 무엇을 결정하는지 확인합니다.
- 한 화면 안에서만 쓰는 동작은 같은 파일에서 부모 함수 밖에 비공개 컴포넌트로 선언합니다. 부모가 다시 렌더링돼도 컴포넌트의 상태와 초점이 유지됩니다.
- 여러 곳에서 반복되거나 독립적인 도메인·서비스 규칙을 맡으면 [해당 기능 폴더에 별도 파일을 만듭니다](../기능과_컴포넌트별로_파일_묶기/content.md). 한 곳에서만 쓰더라도 거래일 탐색처럼 자체 규칙이 있으면 이 기준을 적용합니다.
- 여러 동작이 공유하는 상태는 기존 소유자에게 둡니다. 필요한 값과 동작은 props로 전달하거나 해당 기능의 Context에서 읽습니다.

## 같은 파일에서 달력의 월 이동 버튼 분리하기

### Do Not 예시

```tsx
// 이동 방향과 허용 범위를 확인하려면 부모에서 아이콘과 조건, 클릭 처리까지 대조해야 함
<IconButton
  icon="chevronLeft"
  aria-label="이전 달"
  disabled={dateAt(year, month, 1) <= min}
  onClick={() => showMonth(year, month - 1)}
/>
```

### Do 예시

```tsx
// 부모에서 월 이동 방향과 배치 순서를 바로 확인
<div className={styles.navigation}>
  <ToggleMonthPickerButton expanded={showWheels} onToggle={toggle} />
  <LastMonthButton />
  <NextMonthButton />
</div>

// 이전 달로 이동하는 조건과 동작을 한곳에서 관리
function LastMonthButton() {
  const { year, month, min, showMonth } = useMonthNavigation()
  return (
    <IconButton
      icon="chevronLeft"
      aria-label="이전 달"
      disabled={dateAt(year, month, 1) <= min}
      onClick={() => showMonth(year, month - 1)}
    />
  )
}
```

## 반복되는 날짜 입력을 별도 파일로 분리하기

### Do Not 예시

```tsx
// 날짜 입력을 분리해도 부모가 입력마다 라벨, 선택 범위와 저장 방식을 조합해야 함
<PeriodDateField
  label="시작일"
  max={inDateRange(dates.end, range) ? dates.end : range.lastDate}
  value={dates.start}
  onChange={start => store.setState({ start })}
/>
```

### Do 예시

```tsx
// PeriodField.tsx — 부모는 두 입력에 공통인 기간과 각 입력의 검증 결과만 전달
<PeriodDateField name="start" dates={dates} range={range} invalid={error?.start ?? false} />
<PeriodDateField name="end" dates={dates} range={range} invalid={error?.end ?? false} />

// PeriodDateField.tsx — 입력별 선택 범위와 저장 규칙을 함께 수정할 수 있음
function PeriodDateField({ name, dates, range, invalid }: PeriodDateFieldProps) {
  const store = useDraftStore()
  const label = name === 'start' ? '시작일' : '종료일'
  const min = name === 'end' && inDateRange(dates.start, range) ? dates.start : range.firstDate
  const max = name === 'start' && inDateRange(dates.end, range) ? dates.end : range.lastDate

  return (
    <DatePicker
      id={name}
      label={label}
      min={min}
      max={max}
      value={dates[name]}
      aria-invalid={invalid}
      aria-describedby={invalid ? 'period-error' : undefined}
      onChange={date => store.setState({ [name]: date })}
    />
  )
}
```

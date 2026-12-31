# 사용자 동작별로 컴포넌트 분리하기

접근성 이름, 옵션, 비활성 조건과 이벤트 처리를 함께 읽어야 용도를 알 수 있는 JSX를 분리합니다. 부모에서는 컴포넌트 이름만으로 사용자가 할 수 있는 일을 파악할 수 있게 합니다.

검색 결과에 포함된 JSX에서 속성과 이벤트가 함께 하나의 사용자 동작을 나타내는지 먼저 확인합니다. 단순히 모양이나 배치만 지정하는 요소는 그대로 둡니다.

## 작성 지침

- [사용자 동작으로 이름을 짓고](/.agents/guides/frontend/이름에_업무_의미_담기/content.md) 그 동작을 결정하는 속성과 이벤트 처리를 함께 옮깁니다. 부모가 같은 속성을 모두 다시 지정해야 한다면 분리한 컴포넌트가 무엇을 결정하는지 확인합니다.
- 한 화면 안에서만 쓰는 동작은 같은 파일에서 부모 함수 밖에 비공개 컴포넌트로 선언합니다. 부모가 다시 렌더링돼도 컴포넌트의 상태와 초점이 유지됩니다.
- 여러 곳에서 반복되거나 독립적인 도메인·서비스 규칙을 맡으면 [해당 기능 폴더에 별도 파일을 만듭니다](/.agents/guides/frontend/기능과_컴포넌트별로_파일_묶기/content.md). 한 곳에서만 쓰더라도 거래일 탐색처럼 자체 규칙이 있으면 이 기준을 적용합니다.
- 여러 동작이 공유하는 상태는 기존 소유자에게 둡니다. 필요한 값과 동작은 props로 전달하거나 해당 기능의 Context에서 읽습니다.

## 한 번 더 분리할지 판단하기

분리 전후에 호출자가 결정하는 조건과 잘못 조합할 수 있는 속성을 비교합니다. 이름만 바뀌고 같은 속성과 분기를 그대로 전달한다면 거기서 멈춥니다. 역할마다 다른 제약을 맡기거나 잘못된 조합을 없앨 수 있다면 한 번 더 분리합니다. 공통인 저장과 오류 연결은 한곳에 둡니다.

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

## 시작일과 종료일의 선택 범위 분리하기

입력 이름과 오류를 따로 지정하면 서로 다른 날짜를 가리킬 수 있습니다. 각 입력이 자신의 선택 범위를 결정하고 공통 입력이 같은 키로 값과 오류를 읽도록 합니다.

[검색 범위 판단 예시](/.agents/guides/authoring/검색_누락을_줄이는_조건_작성하기/content.md#날짜-입력-예시)에서 `invalid`를 전달하는 호출부의 검색 누락(False Negative)과 단순 날짜 표시의 올바른 제외(True Negative)를 비교합니다.

### Do Not 예시

```tsx
// 입력 이름과 오류를 따로 지정해 시작일에 종료일 오류를 연결해도 타입 검사를 통과
<PeriodDateField name="start" dates={dates} range={range} invalid={error?.end ?? false} />

// 한 입력의 선택 범위를 바꿀 때 다른 입력의 조건까지 확인해야 함
function PeriodDateField({ name, dates, range, invalid }) {
  const min = name === 'end' && inDateRange(dates.start, range) ? dates.start : range.firstDate
  const max = name === 'start' && inDateRange(dates.end, range) ? dates.end : range.lastDate
  return <DatePicker min={min} max={max} aria-invalid={invalid} />
}
```

### Do 예시

```tsx
// PeriodField.tsx — 부모가 입력마다 오류를 골라 전달할 필요가 없음
const period = { dates, range, error }
return (
  <>
    <StartPeriodDateField {...period} />
    <EndPeriodDateField {...period} />
  </>
)

// PeriodDateField.tsx — 시작일의 상한과 종료일의 하한을 각각 독립적으로 결정
function StartPeriodDateField({ dates, range, error }) {
  const max = inDateRange(dates.end, range) ? dates.end : range.lastDate
  return <PeriodDateField name="start" min={range.firstDate} max={max} dates={dates} error={error} />
}

function EndPeriodDateField({ dates, range, error }) {
  const min = inDateRange(dates.start, range) ? dates.start : range.firstDate
  return <PeriodDateField name="end" min={min} max={range.lastDate} dates={dates} error={error} />
}

// 같은 키로 값, 저장 대상과 오류를 연결해 입력 간 혼동 방지
function PeriodDateField({ name, min, max, dates, error }) {
  const store = useDraftStore()
  const invalid = error?.[name] ?? false
  return (
    <DatePicker
      id={name}
      label={name === 'start' ? '시작일' : '종료일'}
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

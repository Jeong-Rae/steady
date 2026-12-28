# S3D 상태 전이로 테스트 작성하기

S3D 컴포넌트의 키보드 조작, 선택 표시, 초점이나 콜백을 검증할 때 [선언적 UI 상태 머신](../../../../apps/frontend/src/s3d/README.md)에 전이를 정의합니다. 제품 화면의 업무 흐름은 [Actor 테스트](../화면_테스트를_사용자_행동으로_작성하기/content.md)로 검증합니다.

## 작성 지침

- `*.meta.ts`의 `behavior.transitions`에 핵심 이벤트 하나와 전후 상태를 적습니다. 외부 조건은 `condition`에, 해당 전이에서 확인할 결과는 `effect`에 둡니다.
- `testTransitions`에 테스트마다 새 픽스처를 만드는 함수를 전달합니다. 시작 상태를 만드는 `prepare`와 화면을 확인하는 `states`를 분리합니다. 이벤트 전후에 같은 상태 검증을 재사용합니다.
- 준비와 조작, 검증 사이에 빈 줄을 한 줄씩 둡니다. 같은 결과를 확인하는 단언은 함께 둡니다.
- 공통 픽스처의 `s3d-indigo` 브랜드를 사용합니다. 강제 색상과 동작 줄이기처럼 결과를 바꾸는 조건만 해당 전이에 지정합니다.

## Do Not 예시

```tsx
import { render } from 'vitest-browser-react'

test('선택 취소', async () => {
  await render(<Sort />)
  await userEvent.keyboard('{Enter}{ArrowDown}{Escape}')

  // 목록이 열리지 않아도 통과하고 선택값 변경을 놓침
  await expect.element(menu).not.toBeInTheDocument()
})
```

## Do 예시

```tsx
// 같은 닫힘 상태에서도 선택 확정과 취소의 결과를 구분
{ from: '다른 항목에 초점', event: 'Escape', to: '목록 닫힘', effect: '기존 값과 초점 복원' }

testTransitions(meta, () => {
  // ... 테스트별 요소와 콜백 준비
  return {
    prepare: {
      async '다른 항목에 초점'() {
        await open()

        await userEvent.keyboard('{ArrowDown}')
      },
    },

    states: {
      // Escape 전에 초점 이동을 검증해 목록이 열리지 않은 경우 감지
      async '다른 항목에 초점'() {
        await expect.element(oldest).toHaveFocus()
      },

      async '목록 닫힘'() {
        await expect.element(menu).not.toBeInTheDocument()
      },
    },

    events: { Escape: () => userEvent.keyboard('{Escape}') },

    effects: {
      async '기존 값과 초점 복원'() {
        expect(change).not.toHaveBeenCalled()

        await expect.element(select).toHaveTextContent('최신순')
        await expect.element(select).toHaveFocus()
      },
    },
    // ... 다른 전이와 조건 생략
  }
})
```

전체 구현은 [Select 테스트](../../../../apps/frontend/tests/s3d/Select.test.tsx)와 [공통 실행기](../../../../apps/frontend/tests/s3d/transitions.ts)에서 확인합니다.

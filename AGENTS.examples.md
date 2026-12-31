# 문서와 답변을 간결하게 쓰는 예시

## 실행 순서와 화면 경로

**수정 전**

저장소 루트에서 `./mise run frontend:setup`을 실행한 뒤 `apps/frontend`로 이동해 `pnpm storybook`을 실행합니다. Storybook의 [Components]에서 컴포넌트를 선택하고 [Docs]를 엽니다.

**수정 후**

저장소 루트에서 실행

```bash
./mise run frontend:setup
cd apps/frontend
pnpm storybook
```

[Storybook](http://localhost:6006) > [Components] > 컴포넌트 선택 > [Docs]

## 답변과 문서 참조

| 상황 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 결과 보고 | 요청하신 내용을 반영하기 위해 관련 문서를 검토한 뒤 중복된 API 비교표를 삭제했습니다. | 중복된 API 비교표를 삭제했습니다. |
| 코드 설명 | `<Button disabled>실행</Button>`에서 `disabled`는 버튼을 비활성화합니다. | `<Button disabled>실행</Button>` |
| 다른 문서에서 실행법 안내 | 저장소 루트에서 의존성을 설치한 뒤 프런트엔드 폴더에서 Storybook을 실행합니다. | [Storybook 실행 방법](/apps/frontend/README.md#s3d-storybook) |

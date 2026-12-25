# steady

## 로컬 개발

[mise 설치](https://mise.jdx.dev/installing-mise.html) 후 저장소 루트에서 실행합니다.

```sh
mise trust
mise install
mise run setup
mise run app:dev
```

백엔드만 실행하려면 `mise run backend-run`, 전체 빌드 검증은 `mise run verify`, 빌드 결과 실행은 `mise run app:serve`를 사용합니다. Docker Compose 배포는 `docker compose up --build`로 실행합니다.

Node 의존성은 루트 pnpm Workspace/Catalog, JVM 의존성은 루트 Gradle Multi-project/Version Catalog에서 관리합니다. 최초 setup은 기존 lockfile을 새 workspace 구조에 맞게 갱신합니다.

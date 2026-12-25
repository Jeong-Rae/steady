# steady

## 로컬 개발

mise Wrapper가 최초 실행 시 플랫폼에 맞는 고정 버전의 mise를 다운로드하고 공식 릴리스 SHA-256 목록으로 검증합니다. 전역 mise 설치는 필요하지 않습니다. Git과 네트워크 연결, Linux/macOS에서는 curl 및 SHA-256 도구, Windows에서는 PowerShell 5.1 이상이 필요합니다.

Linux/macOS:

```sh
./mise trust
./mise install
./mise run app:dev
```

Windows PowerShell:

```powershell
.\mise.cmd trust
.\mise.cmd install
.\mise.cmd run app:dev
```

백엔드만 실행하려면 `./mise run backend-run`, 전체 빌드 검증은 `./mise run verify`, 빌드 결과 실행은 `./mise run app:serve`를 사용합니다. Windows에서는 `./mise` 대신 `.\mise.cmd`를 사용합니다. Docker Compose 배포는 `docker compose up --build`로 실행합니다.

Node 의존성은 루트 pnpm Workspace/Catalog, JVM 의존성은 루트 Gradle Multi-project/Version Catalog에서 관리합니다. 최초 setup은 기존 lockfile을 새 workspace 구조에 맞게 갱신합니다.

# steady

## 실행 환경

| 프로파일 | 의미 | 상태 |
| --- | --- | --- |
| local | 개발자 개인 환경 | 구현 |
| develop | 운영과 동일한 실행 구조를 사용하는 격리된 공유 개발 인프라 | 미구현 |
| production | 실제 사용자에게 제공하는 운영 인프라 | 미구현 |

mise Wrapper는 최초 실행 시 고정 버전의 mise를 다운로드하고 SHA-256을 검증합니다. Git, 네트워크, Linux/macOS의 curl 및 SHA-256 도구 또는 Windows PowerShell 5.1 이상이 필요합니다.

```sh
./mise trust
./mise install
./mise run setup
./mise run test
./mise run build
./mise -E local run start
```

Windows에서는 `./mise` 대신 `.\mise.cmd`를 사용합니다.

| 명령 | 의미 |
| --- | --- |
| install | 런타임 및 CLI 설치 |
| run setup | 프로젝트 의존성 준비 |
| run test | JVM 테스트, 프런트엔드 lint 및 Playwright 테스트 |
| run build | 전체 빌드 산출물 생성 |
| -E local run start | 로컬 개발 서버 병렬 실행 |
| -E develop run start | 공유 개발 환경 실행 (미구현) |
| -E production run start | 실제 운영 환경 실행 (미구현) |

프런트엔드는 자체 package.json과 pnpm-lock.yaml을 관리합니다. JVM은 Gradle Multi-project를 유지합니다. 최초 setup은 기존 lockfile을 갱신할 수 있습니다. develop과 production은 환경 설정 및 실행 구현을 추가하기 전까지 오류로 종료합니다.

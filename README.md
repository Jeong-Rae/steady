# steady

## 실행 환경

| 프로파일 | 의미 | 상태 |
| --- | --- | --- |
| local-dev | 개발자 개인 환경 | 구현 |
| develop | 운영과 동일한 실행 구조를 사용하는 격리된 공유 개발 인프라 | 미구현 |
| production | 실제 사용자에게 제공하는 운영 인프라 | 미구현 |

Mise Wrapper는 첫 실행 때 `tools/mise/version`에 고정된 공식 mise를 내려받고 SHA-256을 확인한 뒤 `.mise-wrapper/`에 보관합니다. Wrapper로 실행하면 프로젝트에 지정된 Gradle과 다른 개발 도구를 사용합니다. Linux와 macOS에서는 `curl`과 SHA-256 도구가 필요합니다. Windows PowerShell에서는 `./mise` 대신 `.\mise.cmd`를 사용합니다.

```sh
./mise trust
./mise install
./mise run setup
./mise run test
./mise run build
./mise -E local-dev run start
```

| 명령 | 의미 |
| --- | --- |
| install | 런타임 및 CLI 설치 |
| run setup | 잠금 파일에 따라 프런트엔드 의존성 설치 |
| run test | JVM 테스트, 프런트엔드 lint 및 Playwright 테스트 |
| run build | 전체 빌드 산출물 생성 |
| -E local-dev run start | 로컬 개발 서버 병렬 실행 |
| -E develop run start | 공유 개발 환경 실행 (미구현) |
| -E production run start | 실제 운영 환경 실행 (미구현) |

프런트엔드는 자체 `package.json`과 `pnpm-lock.yaml`을 사용합니다. Gradle은 JVM 테스트와 빌드를 실행할 때 필요한 의존성을 내려받습니다. develop과 production은 환경 설정 및 실행 구현을 추가하기 전까지 오류로 종료합니다.

## 디자인

[Steady 디자인 기준](docs/design/Design.md)에서 백테스트 화면과 디자인 시스템의 사양을 확인할 수 있습니다.

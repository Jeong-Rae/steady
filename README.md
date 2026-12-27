# steady

## 실행 환경

| 프로파일 | 의미 | 상태 |
| --- | --- | --- |
| local-dev | 개발자 개인 환경 | 구현 |
| develop | 운영과 동일한 실행 구조를 사용하는 격리된 공유 개발 인프라 | 미구현 |
| production | 실제 사용자에게 제공하는 운영 인프라 | 미구현 |

[공식 설치 안내](https://mise.jdx.dev/installing-mise.html)에 따라 mise를 설치합니다. 저장소 루트에서 다음 명령을 실행합니다.

```sh
mise trust
mise install
mise run setup
mise run test
mise run build
mise -E local-dev run start
```

| 명령 | 의미 |
| --- | --- |
| install | 런타임 및 CLI 설치 |
| run setup | 잠금 파일에 따라 프런트엔드 의존성 설치 |
| run test | JVM 테스트, 프런트엔드 lint 및 Playwright 테스트 |
| run build | 전체 빌드 산출물 생성 |
| run verify | 테스트를 통과하면 전체 빌드 실행 |
| -E local-dev run start | 로컬 개발 서버 병렬 실행 |
| -E develop run start | 공유 개발 환경 실행 (미구현) |
| -E production run start | 실제 운영 환경 실행 (미구현) |

프런트엔드는 자체 `package.json`과 `pnpm-lock.yaml`을 사용합니다. Gradle은 JVM 테스트와 빌드를 실행할 때 필요한 의존성을 내려받습니다. develop과 production은 환경 설정 및 실행 구현을 추가하기 전까지 오류로 종료합니다.

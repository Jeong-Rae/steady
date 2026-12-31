# steady

## 실행 환경

[초기 인프라 계획](/docs/infrastructure.md)에서 개발 환경 간 시세 데이터 공유 절차와 전환 기준을 확인합니다.

| 프로파일 | 의미 | 상태 |
| --- | --- | --- |
| local | 개발자 개인 환경(기본값) | 구현 |
| develop | 운영과 동일한 실행 구조를 사용하는 격리된 공유 개발 인프라 | 미구현 |
| production | 실제 사용자에게 제공하는 운영 인프라 | 미구현 |

프로파일을 생략하면 `local`을 사용합니다. `./mise run start`와 `./mise -E local run dev`는 같은 개발 서버를 실행합니다. 공통 설정과 프로파일별 명령은 [.config/mise](/.config/mise)에서 관리합니다.

Mise Wrapper는 첫 실행 때 `tools/mise/version`에 고정된 공식 mise를 내려받고 SHA-256을 확인한 뒤 `.mise-wrapper/`에 보관합니다. Wrapper로 실행하면 프로젝트에 지정된 Gradle과 다른 개발 도구를 사용합니다. Linux와 macOS에서는 `curl`과 SHA-256 도구가 필요합니다. Windows PowerShell에서는 `./mise` 대신 `.\mise.cmd`를 사용합니다.

엔진을 처음 실행하거나 공유 일봉을 갱신할 때는 [개발용 일봉 공유](/infra/README.md)에 따라 Google Cloud CLI에 로그인합니다. 내려받은 뒤에는 오프라인에서도 실행할 수 있습니다.

```sh
./mise trust
./mise install
./mise run setup
./mise run test
./mise run build
./infra/scripts/prices.ts pull
./mise run start
```

| 명령 | 의미 |
| --- | --- |
| install | 런타임 및 CLI 설치 |
| run setup | 잠금 파일에 따라 프런트엔드 의존성 설치 |
| run test | JVM 테스트, 프런트엔드 lint 및 Playwright 테스트 |
| run build | 전체 빌드 산출물 생성 |
| run start | 기본 프로파일로 dev 실행 |
| run dev | Vite 개발 서버와 Spring Boot 서버 실행 |
| run serve | 프런트엔드와 두 서버를 빌드한 뒤 정적 파일과 실행 JAR로 서비스 실행 |
| -E develop run start | 공유 개발 환경 실행 (미구현) |
| -E production run start | 실제 운영 환경 실행 (미구현) |

실행할 대상을 선택하려면 다음 명령을 사용합니다. `be`는 `backend`로, `fe`는 `frontend`로도 쓸 수 있습니다.

| 실행 대상 | 기본 실행 | 개발 모드 | 빌드 후 실행 |
| --- | --- | --- | --- |
| 전체 | `./mise run start` | `./mise run dev` | `./mise run serve` |
| 서비스와 엔진만 | `./mise run be:start` | `./mise run be:dev` | `./mise run be:serve` |
| 프런트엔드만 | `./mise run fe:start` | `./mise run fe:dev` | `./mise run fe:serve` |

프런트엔드만 실행하면 API 요청을 `127.0.0.1:8080`으로 전달합니다. 백테스트를 실행하려면 별도 터미널에서 서비스와 엔진을 시작합니다.

`dev`에서는 [개발 화면](http://127.0.0.1:5173)을 엽니다. Vite가 화면 변경을 반영합니다. Gradle이 변경된 Java 소스를 컴파일하면 Spring Boot DevTools가 해당 서버를 재시작합니다.

`serve`에서는 [빌드한 화면](http://127.0.0.1:4173)을 엽니다. 변경 사항을 반영하려면 명령을 다시 실행합니다. 두 방식 모두 서비스는 8080 포트를 사용하고 엔진은 8081 포트를 사용합니다. 실행 방식을 바꾸기 전에 기존 서버를 종료합니다.

프런트엔드는 자체 `package.json`과 `pnpm-lock.yaml`을 사용합니다. Gradle은 JVM 테스트와 빌드를 실행할 때 필요한 의존성을 내려받습니다. develop과 production은 환경 설정 및 실행 구현을 추가하기 전까지 오류로 종료합니다.

## 디자인

[Steady 디자인 기준](/docs/design/Design.md)에서 백테스트 화면과 디자인 시스템의 사양을 확인할 수 있습니다.

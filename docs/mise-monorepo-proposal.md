# mise 기반 모노레포 관리 구조

루트에서 개발 도구와 작업을 관리하고, pnpm과 Gradle은 각 생태계의 라이브러리 의존성을 관리합니다. 백엔드 실행에 프런트엔드의 node_modules가 필요한 현재 구조를 단계적으로 제거합니다.

## 목표 구조

```text
steady/
  mise.toml
  Makefile
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  settings.gradle
  build.gradle
  gradlew
  gradlew.bat
  gradle/
    wrapper/
    libs.versions.toml
  apps/
    frontend/package.json
    backend/
      app/build.gradle
      app/backtest/build.gradle
      engine/build.gradle
  packages/
  tools/
  compose.yaml
```

## 개발 환경과 작업 실행

이번 초안의 mise.toml은 기존 빌드 경로를 유지하면서 Java, Node.js, pnpm과 concurrently를 루트에서 선언합니다.

```sh
mise trust
mise install
mise run setup
mise run backend-run
mise run app:dev
mise run verify
```

backend-run은 프런트엔드 패키지 설치 없이 실행할 수 있도록 설계합니다. concurrently CLI의 Windows 콘솔 코드 페이지 변경 및 하위 프로세스 종료 전파는 검증해야 합니다. 기존 API 기반 실행 방식이 필요하면 루트 도구 패키지로 옮기고, mise의 직접 병렬 실행이 동일한 계약을 충족하면 concurrently를 제거합니다.

Makefile은 전환 이후 기존 타깃 이름을 유지하는 호환 계층으로 축소합니다.

```makefile
.PHONY: verify backend-run app\\:dev
verify:
	mise run verify
backend-run:
	mise run backend-run
app\\:dev:
	mise run app:dev
```

## pnpm Workspace

루트 package.json에는 private 및 packageManager를 선언하고, pnpm-workspace.yaml에서 프런트엔드와 공유 패키지를 관리합니다.

```yaml
packages:
  - apps/frontend
  - packages/*
catalog:
  react: ^19.3.1
  react-dom: ^19.3.1
  typescript: ^7.1.2
  vite: ^8.4.4
```

프런트엔드 package.json의 해당 의존성 버전을 catalog:로 변경합니다. 각 패키지는 직접 사용하는 라이브러리를 계속 선언합니다. 기존 lockfile을 루트로 이전하고 pnpm으로 갱신한 뒤 frozen-lockfile 설치를 검증합니다. 프런트엔드의 concurrently 의존성과 기존 실행 스크립트는 새 실행 계약이 검증된 후 제거합니다.

## Gradle Multi-project

루트 settings.gradle에서 기존 프로젝트를 연결합니다.

```groovy
rootProject.name = 'steady'
include ':app', ':engine', ':backtest'
project(':app').projectDir = file('apps/backend/app')
project(':engine').projectDir = file('apps/backend/engine')
project(':backtest').projectDir = file('apps/backend/app/backtest')
```

루트 gradle/libs.versions.toml에서 버전과 좌표를 선언합니다.

```toml
[versions]
spring-boot = "4.0.6"
ta4j = "0.18"

[libraries]
spring-boot-bom = { module = "org.springframework.boot:spring-boot-dependencies", version.ref = "spring-boot" }
ta4j-core = { module = "org.ta4j:ta4j-core", version.ref = "ta4j" }

[plugins]
spring-boot = { id = "org.springframework.boot", version.ref = "spring-boot" }
```

각 하위 build.gradle은 필요한 의존성을 선언하고 Spring Boot BOM을 사용합니다. 루트에서 공통 Java 25 toolchain과 저장소 설정을 관리하고, 기존 dev/serve 및 bootJar 계약을 유지합니다. Wrapper를 루트로 통합하고 하위 settings.gradle을 제거한 뒤 mise 작업을 :app:dev, :engine:dev 등으로 변경합니다.

## 검증 및 전환 조건

- Windows와 Linux에서 mise install 및 각 작업 실행
- 프런트엔드 node_modules 없이 backend-run 실행
- 서비스 정상/비정상 종료 및 Ctrl+C 시 하위 프로세스 종료, 콘솔 로그 보존
- pnpm 루트 lockfile 생성 및 frozen-lockfile 설치, 프런트엔드 빌드
- Gradle 루트 빌드와 테스트, app의 backtest 의존성 및 서비스 포트 유지
- CI, Compose, 기존 Make 호출 경로 점검

이번 초안은 mise 설정과 목표 구조를 제안합니다. 기존 Makefile, lockfile, Gradle Wrapper 및 CI는 아직 변경하지 않았으며 실제 실행 검증도 수행하지 않았습니다.

# 기본 4종의 10년 일봉 공유

**Cloud Storage에 게시한 CSV가 공유 시세의 기준입니다.** Git에는 인프라 코드와 분할 이력을 둡니다. 원본 추적과 품질 검증은 추후 데이터 관리 작업으로 분리합니다.

## 로컬 개발

Node.js 24와 [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)를 사용합니다. 기본 버킷은 `gs://dusst-steady-prices`입니다. 처음 실행하거나 시세를 갱신할 때 저장소 루트에서 실행합니다.

```sh
gcloud auth login --no-launch-browser
./infra/scripts/prices.ts pull
./mise run start
```

`pull`은 거래소별 종목 경로에서 `adjusted.csv`를 내려받아 `.prices/adjusted/<종목>.csv`로 저장합니다. 원·달러 종가도 같은 디렉터리에 `USDKRW.csv`로 저장합니다. 엔진은 시작할 때 이 파일들을 읽습니다. 백테스트에는 네트워크와 KIS 인증 정보가 필요하지 않습니다.

## 일일 동기화

로컬과 Cloud Run Job은 같은 Java 25 애플리케이션에 `storage sync`를 전달합니다. [등록 종목](instruments.json)의 기존 원주가와 원·달러 종가를 갱신합니다. 로컬에서 실행해도 **공유 버킷에 게시**합니다.

- 종목별 마지막 저장일 14일 전부터 거래소 현지 18시 기준으로 확정된 날까지 KIS 응답으로 교체합니다. 거래일 누락을 추정하거나 채우지 않습니다.
- 최근 10년 원주가로 분할을 다시 적용합니다. 기간에서 벗어난 연도는 Manifest에서 제외하고 버킷에는 남겨 둡니다.
- 환율은 마지막 저장일 14일 전부터 가장 최근 주가 날짜까지 ECOS 응답을 병합합니다. 처음에는 가장 이른 주가 날짜 14일 전부터 수집합니다.
- 등록 종목의 거래소, 코드, 이름, 통화를 `prices/instruments.json`에 게시합니다. Java 앱은 빌드 시점의 목록을 사용하므로 목록이 바뀌면 Job을 다시 배포하세요. 백테스트 엔진의 종목 등록은 별도입니다.
- 변경된 종목 정보와 CSV만 교체한 뒤 `prices/manifest.json`에 경로별 객체 버전, 행 수를 기록합니다. 시세와 환율에는 시작일과 종료일도 기록합니다. 같은 응답으로 다시 실행하면 버전을 유지합니다.
- `pull`은 Manifest가 있으면 지정된 버전을 내려받습니다. 게시가 중단되면 이전 Manifest를 유지합니다. 최초 전환 중에는 이전 Manifest가 없으므로 게시가 끝난 뒤 내려받으세요.

### 로컬에서 실행

버킷 관리자는 최초 실행 전에 객체 버전 관리를 활성화합니다. 게시 계정에는 버킷 메타데이터 조회 권한(`storage.buckets.get`)과 객체 읽기·쓰기 권한이 필요합니다. 이전 버전에도 저장 비용이 발생합니다. Manifest가 참조하는 버전은 보관하세요.

```sh
gcloud storage buckets update gs://dusst-steady-prices --versioning
```

저장소 루트의 `.env`에 `KIS_APP_KEY`, `KIS_APP_SECRET`, `ECOS_API_KEY`를 설정합니다. 다른 버킷은 `STEADY_BUCKET` 환경 변수로 지정합니다.

```sh
gcloud auth application-default login
./market storage sync
```

### 매일 예약 실행

배포 환경에는 Gradle 9, Java 25, Docker, Google Cloud CLI와 Artifact Registry 인증이 필요합니다. 실행 서비스 계정에 위 버킷 권한과 같은 이름의 Secret Manager 보안 비밀 읽기 권한을 부여합니다. Scheduler 계정은 배포 스크립트가 Job 호출자로 등록합니다.

```sh
export MARKET_IMAGE=asia-northeast3-docker.pkg.dev/dusst-steady/steady/market-data:latest
export MARKET_RUNNER=market-data@dusst-steady.iam.gserviceaccount.com
export MARKET_SCHEDULER=market-scheduler@dusst-steady.iam.gserviceaccount.com
./infra/scripts/deploy-market.sh
```

기존 저장소와 서비스 계정에 맞게 예시 값을 변경하세요. 서울 리전의 `steady-market-data` Job을 매일 한국 시간 오전 9시 10분에 실행합니다. [Cloud Scheduler 연동](https://docs.cloud.google.com/run/docs/execute/jobs-on-schedule)

## 초기 수집과 게시

Manifest가 없는 버킷에서만 사용합니다. 전환 후에는 `./market storage sync`로 갱신합니다.

게시 담당자는 [KIS 인증 정보](../docs/server.md#데이터-갱신과-검증)를 설정하고 Java 25와 Gradle 9로 수집기를 실행합니다. 공급처에서 공유를 허용한 범위에서만 게시하세요.

```sh
./infra/scripts/prices.ts collect
./infra/scripts/prices.ts publish
```

`collect`는 최근 10년 원주가를 `.prices/candidates/`에 저장합니다. `publish`는 [분할 이력](splits.json)을 자동으로 적용한 뒤 `prices/<거래소>/<종목>/` 아래에 원주가를 연도별 `raw/YYYY.csv`로, 전체 기간의 환산본을 `adjusted.csv`로 게시합니다. 파일별로 교체하므로 게시가 끝난 뒤 내려받으세요.

| 종목 | 버킷 내 경로 |
| --- | --- |
| 삼성전자 | `prices/KRX/005930/` |
| Apple | `prices/NAS/AAPL/` |
| QQQ | `prices/NAS/QQQ/` |
| SPY | `prices/AMS/SPY/` |

### 환율

[한국은행 ECOS](https://ecos.bok.or.kr/api/StatisticItemList/sample/json/kr/1/10/731Y003)의 일별 원·달러 종가(15:30)를 사용합니다. 통계표는 `731Y003`, 항목은 `0000003`입니다. [한국투자증권 환율 일봉](https://github.com/koreainvestment/open-trading-api/blob/main/examples_llm/overseas_stock/inquire_daily_chartprice/inquire_daily_chartprice.py)은 비교 조회에서 삼성전자 거래일 일부가 빠져 있어 ECOS를 선택했습니다.

`collect`는 주가 기록 시작일 14일 전부터 마지막 날까지 조회합니다. `ECOS_API_KEY`가 있으면 365일씩, 없으면 공개 샘플 API의 요청당 10건 제한에 맞춰 14일씩 조회합니다. `publish`는 `.prices/candidates/USDKRW.csv`를 `prices/FX/USDKRW/close.csv`에 저장합니다. 열은 `date,close`입니다.

이미 일봉을 내려받은 환경에서 환율만 다시 수집하려면 `node infra/scripts/prices.ts rates`를 실행합니다. [계산 기준](/docs/server.md#http-계약)은 서버 문서를 참고하세요.

### 연도별 원주가 갱신

`adjust`와 `publish`는 거래일을 기준으로 원주가를 `.prices/candidates/raw/<종목>/YYYY.csv`에 나눠 저장합니다. 각 파일에 같은 헤더를 넣습니다. 최근 10년의 시작과 끝이 연중이면 첫해와 마지막 해는 일부 거래일만 포함합니다.

`publish`는 체크섬을 비교해 변경된 연도만 전송하고 수집 범위에서 빠진 연도 파일을 삭제합니다. `raw/`는 최근 10년 동기화 전용입니다. 분할이 과거 가격에도 영향을 주므로 환산본은 전체 기간을 한 번에 계산합니다.

## 분할 이력 갱신

발행사 공시를 확인해 [분할 이력](splits.json)에 새 단위로 거래를 시작한 날(`firstTradingDay`), 기존 1주당 새 주식 수(`sharesPerOldShare`), 공시 링크(`source`)를 추가합니다. 거래정지가 있으면 시작일(`suspendedFrom`)도 기록합니다. 가격 급락만으로 분할을 등록하지 않습니다. [환산 기준](../docs/stock-splits.md)에 따라 정수 배율의 분할만 지원합니다.

게시 전에 다음 명령으로 로컬에서 검증할 수 있습니다. `adjust`는 원주가에서 다시 계산해 `.prices/candidates/adjusted/`에 저장합니다. 같은 이력을 반복 적용해도 배율이 누적되지 않습니다.

```sh
node --test infra/scripts/splits.test.ts
./infra/scripts/prices.ts adjust
```

## 새 버킷과 권한 설정

기존 버킷을 사용하는 개발자는 이 단계를 건너뜁니다. 기본 프로젝트는 `dusst-steady`입니다. 다른 환경에는 `STEADY_PROJECT`와 `STEADY_BUCKET`을 지정합니다.

```sh
./infra/scripts/storage.ts create
./infra/scripts/storage.ts publisher user:publisher@example.com
./infra/scripts/storage.ts reader group:developers@example.com
```

서울 리전에 공개 접근을 차단한 Standard 버킷을 만듭니다. 게시자는 객체를 교체할 수 있는 Object User, 개발자는 Object Viewer 권한을 받습니다. 권한 추가는 버킷 생성과 독립적으로 실행합니다.

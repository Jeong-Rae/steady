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

## 수집과 게시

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

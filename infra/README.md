# 기본 4종의 10년 일봉 공유

**Cloud Storage에 게시한 CSV가 공유 시세의 기준입니다.** Git에는 인프라 코드와 분할 이력을 둡니다. 원본 추적과 품질 검증은 추후 데이터 관리 작업으로 분리합니다.

## 로컬 개발

Node.js 24와 [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)를 사용합니다. 기본 버킷은 `gs://dusst-steady-prices`입니다. 처음 실행하거나 시세를 갱신할 때 저장소 루트에서 실행합니다.

```sh
gcloud auth login --no-launch-browser
./infra/scripts/prices.ts pull
./mise run start
```

`pull`은 거래소별 종목 경로에서 `adjusted.csv`만 내려받아 `.prices/adjusted/<종목>.csv`로 저장합니다. 로컬 엔진은 삼성전자 파일을 직접 읽습니다. 백테스트에는 네트워크와 KIS 인증 정보가 필요하지 않습니다.

## 수집과 게시

게시 담당자는 [KIS 인증 정보](../docs/server.md#데이터-갱신과-검증)를 설정하고 Java 25와 Gradle 9로 수집기를 실행합니다. 공급처에서 공유를 허용한 범위에서만 게시하세요.

```sh
./infra/scripts/prices.ts collect
./infra/scripts/prices.ts publish
```

`collect`는 최근 10년 원주가를 `.prices/candidates/`에 저장합니다. `publish`는 [분할 이력](splits.json)을 자동으로 적용한 뒤 `prices/<거래소>/<종목>/` 아래에 원주가를 `raw.csv`로, 환산본을 `adjusted.csv`로 게시합니다. 파일별로 교체하므로 게시가 끝난 뒤 내려받으세요.

| 종목 | 버킷 내 경로 |
| --- | --- |
| 삼성전자 | `prices/KRX/005930/` |
| Apple | `prices/NAS/AAPL/` |
| QQQ | `prices/NAS/QQQ/` |
| SPY | `prices/AMS/SPY/` |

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

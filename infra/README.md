# 기본 4종의 10년 일봉 공유

**Cloud Storage에 게시한 CSV가 공유 시세의 기준입니다.** Git에는 인프라 코드만 둡니다. 원본 추적과 품질 검증은 추후 데이터 관리 작업으로 분리합니다.

## 로컬 개발

Node.js 24와 [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)를 사용합니다. 기본 버킷은 `gs://dusst-steady-prices`입니다. 처음 실행하거나 시세를 갱신할 때 저장소 루트에서 실행합니다.

```sh
gcloud auth login --no-launch-browser
./infra/scripts/prices.ts pull
./mise run start
```

`pull`은 `prices/adjusted/`의 삼성전자(005930), Apple(AAPL), SPY, QQQ 일봉을 `.prices/adjusted/<종목>.csv`로 복사합니다. 로컬 엔진은 삼성전자 파일을 직접 읽습니다. 백테스트에는 네트워크와 KIS 인증 정보가 필요하지 않습니다.

## 수집과 게시

게시 담당자는 [KIS 인증 정보](../docs/server.md#데이터-갱신과-검증)를 설정하고 Java 25와 Gradle 9로 수집기를 실행합니다. 공급처에서 공유를 허용한 범위에서만 게시하세요.

```sh
./infra/scripts/prices.ts collect
./infra/scripts/prices.ts publish
```

`collect`는 각 시장의 최근 10년 원주가를 `.prices/candidates/`에 저장합니다. `publish`는 [분할 이력](splits.json)을 적용한 CSV를 버킷에 게시합니다. [환산 기준](../docs/stock-splits.md)에 따라 거래정지일을 제외합니다. 하나의 파일마다 갱신되므로 게시가 끝난 뒤 내려받으세요.

## 새 버킷과 권한 설정

기존 버킷을 사용하는 개발자는 이 단계를 건너뜁니다. 기본 프로젝트는 `dusst-steady`입니다. 다른 환경에는 `STEADY_PROJECT`와 `STEADY_BUCKET`을 지정합니다.

```sh
./infra/scripts/storage.ts create
./infra/scripts/storage.ts publisher user:publisher@example.com
./infra/scripts/storage.ts reader group:developers@example.com
```

서울 리전에 공개 접근을 차단한 Standard 버킷을 만듭니다. 게시자는 객체를 교체할 수 있는 Object User, 개발자는 Object Viewer 권한을 받습니다. 권한 추가는 버킷 생성과 독립적으로 실행합니다.

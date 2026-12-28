# 개발용 삼성전자 일봉 공유

각 Codespace에서 로컬 서버를 실행하고 같은 Git 커밋의 일봉을 사용합니다. 처음 게시하기 전에는 기존 CSV로 실행합니다. 게시 후에는 `infra/gcp/005930.json`이 지정한 파일을 `.prices/005930.csv`로 내려받습니다. 원본 CSV와 인증 정보를 새로 커밋하지 않습니다.

## 버킷 준비

저장소 루트에서 Python 3와 [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)를 사용합니다. 기존 프로젝트의 결제 설정과 실행 계정을 확인합니다. 아래 예시의 프로젝트와 계정을 실제 값으로 바꿉니다. 버킷 이름은 전역에서 중복되지 않아야 합니다.

```sh
gcloud auth login --no-launch-browser
gcloud auth list
export STEADY_PROJECT=example-project
export STEADY_BUCKET="${STEADY_PROJECT}-steady-prices"
export STEADY_PUBLISHER=user:publisher@example.com
# 다른 개발자에게 읽기를 허용할 때만 지정합니다.
export STEADY_READER=group:developers@example.com

./mise run infra:check
./mise run infra:setup
./mise run infra:check
```

`infra:check`는 조회만 수행합니다. 최초 실행 시 버킷이 없으면 실패합니다. `infra:setup`은 대상 프로젝트의 버킷 목록을 확인하고 필요하면 서울에 비공개 Standard 버킷을 만듭니다. 공개 접근 차단과 버킷 단위 접근 제어를 적용합니다.

게시 담당자에게 객체 조회와 생성 권한을 부여합니다. 선택한 개발자나 그룹에는 조회 권한만 부여합니다. 스크립트는 기존 권한을 삭제하지 않습니다. 같은 설정으로 재실행하면 누락된 권한만 추가합니다. 예상 밖의 개별 권한이나 위치, 접근 설정 차이가 있으면 중단합니다. 프로젝트 기본 역할과 상속 권한은 별도로 확인합니다. 프로젝트 소유자는 버킷에 지정한 권한보다 넓은 권한을 가질 수 있습니다.

## 수집과 게시

[시세 수집 설정](../../docs/server.md)을 따라 KIS 인증 정보를 작업 공간의 `.env`에 설정합니다. 공유가 허용된 범위에서만 게시합니다. 첫 수집은 저장소 CSV를 기준으로 삼습니다. 다음 수집부터는 Git에 지정한 버전과 비교합니다.

```sh
./mise run prices:collect
# .prices/candidate.csv의 거래일과 가격을 검토한 뒤 실행합니다.
./mise run prices:publish
git status --short
```

`prices:collect`는 KIS에서 최근 5년을 조회하고 이전 거래일을 보존합니다. 거래일 순서와 중복, 주말, 가격과 거래량을 검사합니다. 거래소 휴장일 대조는 별도로 수행합니다.

`prices:publish`는 CSV의 SHA-256 값을 파일명으로 사용합니다. 같은 이름의 객체를 덮어쓰지 않습니다. 게시한 파일을 다시 받아 원본과 일치할 때만 로컬 파일과 버전 목록을 교체합니다. 재시도할 때도 저장된 파일의 내용이 일치해야 합니다. 검증한 `infra/gcp/005930.json`만 Git에 반영합니다.

## 다른 Codespace에서 실행

일반 개발자는 읽기 권한이 있는 계정으로 로그인하고 같은 `STEADY_BUCKET`만 지정합니다. KIS 인증 정보는 필요하지 않습니다.

```sh
./mise run prices:pull
./mise run start
```

지정한 파일이 이미 있으면 네트워크 요청을 생략합니다. 다운로드 검증에 실패하면 기존 파일을 유지합니다. 버전 목록이 있는데 파일이 없거나 체크섬이 다르면 엔진 시작을 중단합니다. 이전 버전으로 복구하려면 해당 커밋의 목록을 복원하고 다시 내려받습니다.

스크립트 테스트는 `python3 -m unittest discover -s infra/gcp`로 실행합니다. 실제 계정과 버킷은 사용하지 않습니다.

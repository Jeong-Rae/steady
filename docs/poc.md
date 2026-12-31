# Steady — Phase 1. PoC

이번 [서버 검증](/docs/server.md)은 국내 주식부터 진행합니다. 금융위원회 주식시세정보 V3에서 삼성전자 일봉을 수집합니다. 미국 주식과 웹 클라이언트는 후속 범위입니다.

## 목적

Steady는 과거 증권 데이터를 기반으로 투자 전략을 실행하고 시뮬레이션 결과를 분석할 수 있는 퀀트 트레이딩 백테스팅 서비스입니다.

개발은 다음 두 단계로 진행합니다.

- Phase 1. PoC: 실제 증권 데이터 수집, 전략 실행 및 결과 분석의 기술적 실현 가능성 검증
- Phase 2. MVP: PoC 결과를 기반으로 실제 사용자가 투자 전략을 분석할 수 있는 최소 기능 제품 개발

이번 과제는 Phase 1에 한정합니다.

## 핵심 구현 목표

- 국내 및 미국 증권시장의 실제 일봉 데이터 수집 및 활용
- 사용자가 종목, 전략, 실행 기간, 초기 투자금 및 전략별 파라미터를 설정하고 백테스팅을 실행할 수 있는 웹 애플리케이션 구현
- 기존 백테스팅 라이브러리를 활용한 독립적인 Trading Engine 구축
- 백테스팅 결과에 대한 성과 지표, 차트 및 거래 내역 시각화
- 전체 시스템의 실행 환경 구축 및 실제 증권 데이터를 기반으로 한 유스케이스 검증

## 필수 요구 사항

### 아키텍처

시스템은 다음 3개의 독립적인 애플리케이션으로 구성합니다.

| 구성 요소 | 기술 | 책임 |
|---|---|---|
| Web Client | React, TypeScript | 백테스팅 설정, 실행 요청 및 결과 시각화 |
| Service App | Spring Boot, Java 25 | 서비스 API 제공 및 백테스팅 유스케이스 수행 |
| Trading Engine | Spring Boot, Java 25 및 기존 백테스팅 라이브러리 | 전략 실행, 주문·체결 시뮬레이션 및 성과 계산 |

- Web Client는 Service App을 통해 백테스팅 기능을 사용합니다.
- Service App과 Trading Engine은 독립적인 HTTP API 계약을 통해 연동합니다.
- Trading Engine의 라이브러리 교체가 Web Client 및 Service App의 외부 API 계약에 영향을 미치지 않도록 구성합니다.
- 기존 백테스팅 라이브러리의 기능, 데이터 호환성, 라이선스 및 확장성을 비교하여 Trading Engine에 적용할 라이브러리를 선정합니다.
- Service App과 Trading Engine의 HTTP 서버는 Spring Boot, Java 25를 사용합니다. Python 기반 백테스팅 라이브러리를 선정하더라도 Trading Engine의 HTTP 서버는 Spring Boot로 유지하며, Python 실행 환경과의 연동 방식은 수행자에게 위임합니다.
- Mise Wrapper를 통해 전체 시스템을 실행할 수 있어야 합니다.

### 증권 데이터

- 데이터 제공처: 한국투자증권 KIS Open API
- 수집 기간: 최근 5년
- 데이터 해상도: 일봉 OHLCV
- 지원 종목: 삼성전자(KRX: 005930), Apple(NASDAQ: AAPL)
- 개인 개발자가 발급받을 수 있는 API 인증 정보 사용
- 수집한 데이터를 CSV로 저장하고 Trading Engine에서 재사용
- 데이터 출처, 수집 기간, 수정주가 적용 여부 및 통화 식별
- API 인증 정보는 소스 코드 및 버전 관리 대상에서 제외

### 백테스팅 전략

| 전략 | 동작 | 사용자 설정 |
|---|---|---|
| Buy and Hold | 최초 매수 후 실행 기간 동안 보유 | 종목, 기간, 초기 투자금 |
| SMA Crossover | 단기·장기 단순 이동평균선 교차에 따른 매수·매도 | 공통 설정 및 단기·장기 이동평균 기간 |

- 한 번의 백테스팅은 단일 종목과 단일 전략을 대상으로 실행합니다.
- 사용자 설정값을 실제 전략 실행에 반영합니다.
- 미래 시점의 데이터를 참조하지 않고 전략을 실행합니다.
- 이동평균 계산에 필요한 선행 데이터를 고려합니다.
- 주문 체결, 포지션 크기, 거래 비용, 기업행위 및 자산 평가 정책을 명시하고 일관되게 적용합니다.
- 종목별 거래 통화를 유지합니다.

### Web Client

단일 웹 화면에서 다음 기능을 제공합니다.

- 종목 및 전략 선택
- 실행 기간 및 초기 투자금 설정
- 전략별 파라미터 설정
- 백테스팅 실행
- 실행 상태 및 오류 확인
- 백테스팅 결과 조회

실행 결과에는 다음 정보를 포함합니다.

- 누적 수익률
- 최종 자산 가치
- 최대 낙폭(MDD)
- 주가 차트
- 자산 가치 변화 차트
- 매수·매도 체결 내역

### 디자인 시스템

서비스명은 Steady를 사용합니다.

기존 백테스팅 화면 시안의 정보 구조와 레이아웃을 참고하고 다음 디자인 시스템을 적용합니다.

[Color Palette — EPV · TDS Blue · A Green v3](https://jrjr519.notion.site/Color-Palette-EPV-TDS-Blue-A-Green-v3-43bd918e3e6d8149abc8e142768da414?source=copy_link)

- Primary 팔레트: EPV(Electric Periwinkle)
- Primary 500: #7B80FF
- Primitive 및 Semantic 컬러 토큰 적용
- 공통 Cool Grey, Semantic Typography 및 Semantic Surface 적용
- Component Semantic Composition 기준 적용
- 실제 사용 색상 조합의 접근성 확보

### 테스트 정책

테스트는 Actor 기반 시나리오 방식으로 작성합니다. 구체적인 테스트 설계 및 작성 방식은 별도의 테스트 지침 문서와 관련 Agent Skills를 따릅니다.

**Server**

- Domain Unit Test: 도메인 객체의 행위, 계약 및 불변식 검증
- HTTP Contract Test: HTTP API의 요청·응답 및 오류 계약 검증
- Acceptance Test: Service부터 데이터 저장소까지 이어지는 유스케이스 검증

**Frontend**

- 정상 유스케이스 중심의 사용자 시나리오 회귀 테스트
- 예외 시나리오 테스트, Monkey Testing 및 Fuzz Testing은 수행 범위에서 제외

각 테스트는 해당 책임 경계에서 필요한 동작과 계약을 검증합니다.

### 작업 범위

PoC의 목적을 달성하는 데 필요한 최소 기능을 구현합니다.

모바일 클라이언트, 사용자 인증, 실거래 주문, 전략 편집기, 실행 이력 영속화, 데이터베이스, 자동 데이터 수집 스케줄러 및 운영 환경 배포는 Phase 2 이후의 검토 대상으로 둡니다.

## 필수 검증 사항

### 증권 데이터

- 삼성전자와 Apple의 최근 5년 실제 일봉 데이터 수집
- 수집 기간, 거래일 및 OHLCV 데이터 정합성 확인
- Trading Engine에서 수집한 데이터의 정상적인 조회 및 활용

### 백테스팅

- 두 종목에서 Buy and Hold 및 SMA Crossover 전략 실행
- 사용자 설정 파라미터의 실제 전략 실행 반영
- 체결 내역, 자산 가치 및 성과 지표의 정합성
- 동일한 데이터와 실행 조건에서 동일한 결과 재현

### Server

- 도메인 행위 및 불변식 검증
- 외부 HTTP API 계약 및 오류 응답 검증
- Service부터 실제 데이터 저장소까지 이어지는 유스케이스 검증
- Service App과 Trading Engine 간 연동 계약 검증

### Frontend

- 사용자가 백테스팅 조건을 설정하고 전략을 실행하여 결과를 확인하는 정상 유스케이스 회귀 테스트 통과
- 실제 실행 결과와 화면에 표시된 성과 지표, 차트 및 거래 내역의 일치 확인
- EPV 디자인 시스템 적용 및 주요 화면의 접근성 확인

### 시스템 통합 및 완료 산출물

- 실행 가능한 전체 소스 코드
- Mise Wrapper 실행 환경
- 실제 증권 데이터 수집 기능 및 수집 결과
- HTTP API 계약
- Server 테스트 및 Frontend 회귀 테스트 코드와 실행 결과
- 시스템 실행 방법 및 주요 설계 결정 문서

전체 시스템에서 실제 증권 데이터를 활용한 백테스팅 유스케이스가 정상적으로 수행되고 필수 검증 사항을 충족해야 PoC가 완료된 것으로 판단합니다.

외부 API 제약이나 인증 정보 부족으로 검증을 완료하지 못한 경우에는 미완료 범위와 원인을 명시합니다. 필수 요구사항을 변경해야 하는 경우 사용자 승인을 받습니다.

## 가능한 방법론

- Frontend: Vite, TradingView Lightweight Charts
- Trading Engine 후보: Backtesting.py, LEAN, ta4j, VectorBT
- Frontend 회귀 테스트: Playwright
- 증권 데이터 수집: [KIS Open API 공식 저장소](https://github.com/koreainvestment/open-trading-api)
- 전략 참고: [퀀트 트레이딩 백테스트 전략 카탈로그](https://app.notion.com/p/43ad918e3e6d81feb935fb03f29baf1e)

필수 요구사항과 완료 기준을 충족하는 범위에서 상세 설계 및 구현 방법은 수행자에게 위임합니다.

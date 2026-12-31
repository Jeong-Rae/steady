# 구현체 이름에 역할과 방식 드러내기

같은 역할을 맡은 함수나 클래스가 여러 개라면 이름만 보고 사용할 구현을 선택할 수 있게 합니다.

타입은 호출자가 기대하는 역할로, 구현은 데이터 출처나 처리 방식으로 구분합니다. 타입임을 표시하는 `I`와 구현임을 표시하는 `Impl`은 생략합니다. 이름을 구분하기 위해 새 인터페이스나 클래스를 만들 필요는 없습니다.

## Do Not 예시

```ts
// 타입과 구현의 구분만 드러나 주문을 어디서 읽는지 알 수 없음
type IOrderLoader = (id: string) => Promise<Order>
const loadOrderImpl: IOrderLoader = id => api.getOrder(id)
const loadOrderImpl2: IOrderLoader = id => cache.readOrder(id)
```

## Do 예시

```ts
type OrderLoader = (id: string) => Promise<Order>

// 호출부에서 서버 조회와 캐시 조회를 구별할 수 있는 이름
const fetchOrder: OrderLoader = id => api.getOrder(id)
const readCachedOrder: OrderLoader = id => cache.readOrder(id)
```

구현에 의존하지 않는 소비자는 `loadOrder: OrderLoader`처럼 역할만 받습니다. 클래스에도 [Java의 구현체 이름 기준](/.agents/guides/java/구현체_이름에_역할과_방식_드러내기/content.md)을 적용합니다.

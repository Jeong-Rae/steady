# Spring Web 매핑 인자 간소화하기

Spring Web의 요청 매핑에서 기본값이나 선언 이름으로 결정되는 어노테이션 인자를 생략합니다.

인자를 생략하면 적용 대상이나 동작이 달라지는 경우에는 값을 명시합니다.

## Do Not 예시

```java
@GetMapping(value = "/players", produces = {})
public List<Player> players() { return query.execute(); }
```

## Do 예시

```java
@GetMapping("/players")
public List<Player> players() { return query.execute(); }
```

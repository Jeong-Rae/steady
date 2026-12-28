# Spring Bean 및 설정 인자 간소화하기

Spring Bean과 설정에서 기본값이나 선언 이름으로 결정되는 어노테이션 인자를 생략합니다.

인자를 생략하면 적용 대상이나 동작이 달라지는 경우에는 값을 명시합니다.

## Do Not 예시

```java
@Bean(name = "clock")
Clock clock() { return Clock.systemUTC(); }

@Autowired(required = true)
void setClock(Clock clock) { this.clock = clock; }
```

## Do 예시

```java
@Bean
Clock clock() { return Clock.systemUTC(); }

@Autowired
void setClock(Clock clock) { this.clock = clock; }
```

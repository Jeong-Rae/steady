# Steady Agents Guide

[프로젝트 지침](../../AGENTS.md)을 먼저 읽고 변경할 파일과 작업 목적에 맞는 지침을 선택합니다.

| 대상 | 참고할 내용 |
| --- | --- |
| [Java](java/) | 객체의 책임과 메서드 설계, 예외 처리, Spring과 JPA 사용 |
| [Kotlin](kt/) | 함수 구성과 예외 처리, Guidebook의 기능별 구조와 인수 테스트 |
| [프런트엔드](frontend/README.md) | 파일 배치와 패키지 관리, React 구현, 상태 관리, 화면 테스트 |

Agent Guidebook은 [허용한 확장자](../../.guidebook.toml)의 파일이 바뀌면 각 지침의 `guideline.yaml`에서 언어와 정규식을 확인합니다. 조건에 맞으면 같은 디렉터리의 `content.md`를 제공합니다.

정규식은 올바른 구현과 주석까지 포함해 관련 코드를 넓게 찾습니다. 변경 목적과 호출 관계를 살펴 적용할 지침을 판단합니다. 특히 Kotlin의 가이드북 전용 예시는 해당 도구의 구조를 다루는 경우에 참고합니다.

## Steady에서 자동으로 제공되는 범위

저장소 범위와 검색 조건을 모두 확인합니다. Java 32개와 Kotlin 1개, 프런트엔드 10개는 Steady에서 검색할 수 있습니다. 다음 문서는 필요할 때 직접 열어 봅니다.

- Java의 Javadoc 지침 1개는 `Jeong-Rae/MasterServer` 전용
- Kotlin의 가이드북 지침 4개는 `Jeong-Rae/LyghtKit` 전용
- Kotlin 지침 18개는 검색 조건이 비어 있음(`match.any: []`)

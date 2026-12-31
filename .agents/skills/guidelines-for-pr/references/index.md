# 참조 안내

평소 PR 작성은 [SKILL.md](/.agents/skills/guidelines-for-pr/SKILL.md)의 핵심 원칙과 최종 대조만으로 수행합니다. 다음 자료는 작업 목적에 맞게 선택합니다.

| 목적 | 자료 | 확인할 내용 |
| --- | --- | --- |
| 위반 진단과 수정 | [Problem Catalog](/.agents/skills/guidelines-for-pr/references/problem-catalog.md) | PRC-001~014의 판정 조건과 예외 |
| 정식 품질 평가·전후 비교 | [Rubric](/.agents/skills/guidelines-for-pr/references/rubric.md) | 6개 평가 축, 근거 있는 점수 |
| 어려운 사례와 반례 | [Cases](/.agents/skills/guidelines-for-pr/references/cases.md) | 유사한 판단 문제와 서로 다른 적용 조건 |
| 복잡한 문단·표·관계도 설계 | [시각 구조](/.agents/skills/guidelines-for-pr/references/visual-structure.md) | 실제 관계, 공통 비교 기준, 대표값 |
| 저장소 템플릿이 없을 때 형식이 필요함 | [PR Template](/.agents/skills/guidelines-for-pr/assets/pr-template.md) | 필요한 섹션 선택 |
| 구조상 개선 후보 탐지 | [check_pr.py](/.agents/skills/guidelines-for-pr/scripts/check_pr.py) | 기계적 경고(의미 위반 확정 아님) |

진단 자료에서 확인할 문제 유형:

- 작업 기록·부적절한 조건 선별·최종 상태 불명: PRC-001~003
- 의미 있는 변경·선택 이유·영향 누락: PRC-004, PRC-005, PRC-007, PRC-013
- 증거 왜곡·범위 초과·실패 누락·재작성 중 정보 손실: PRC-006, PRC-008, PRC-014
- 윤문과 정책 변경 혼동: PRC-009
- 핵심이 묻히거나 관계 탐색이 어려움: PRC-010~013

사례는 실제 PR의 사실을 확인한 뒤 판단 기준과 예외를 이해하는 데 사용합니다. 사례나 자동 검사 결과가 실제 Diff와 검증 근거보다 우선하지 않습니다.

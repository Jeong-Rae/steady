---
name: publish-gist
description: PR이나 작업 답변에 첨부할 스크린샷, 검증 자료, 예제 파일을 GitHub CLI로 Gist에 게시하거나 기존 Gist의 자료와 링크를 갱신할 때 사용합니다.
---

# 검증 자료를 Gist로 공유하기

자료를 올리기 위한 브랜치나 별도 PR은 만들지 않습니다. 같은 작업의 자료를 갱신할 때는 기존 Gist를 재사용합니다.

## 게시 전 확인

- PR이나 작업 답변에 첨부할 자료는 별도 승인 없이 secret Gist에 게시하거나 갱신합니다.
- secret Gist는 링크를 아는 누구나 볼 수 있습니다. 게시 전에 개인정보, 인증 정보, 내부 주소 등 민감한 정보가 담긴 자료를 제외합니다.
- `gh auth status`로 계정과 권한을 확인합니다. Gist 쓰기 권한이 부족하면 사용자에게 해당 권한을 요청합니다. 인증 토큰은 출력하거나 공유하지 않습니다.

## 게시와 검증

새 Gist는 설명이나 검증 결과를 담은 Markdown 파일로 만듭니다. 기존 Gist가 있으면 생성 단계를 건너뜁니다. PNG 같은 바이너리는 Gist를 임시 디렉터리에 복제한 뒤 Git으로 올립니다.

```bash
gist_url=$(gh gist create --desc "날짜 선택기 검증 화면" result.md)
gist_id=${gist_url##*/}
work_dir=$(mktemp -d)
gh gist clone "$gist_id" "$work_dir"
cp calendar.png "$work_dir/"
git -C "$work_dir" add -- calendar.png
git -C "$work_dir" commit -m "달력 검증 화면 갱신"
git -C "$work_dir" push origin HEAD
raw_url=$(gh api "gists/$gist_id" --jq '.files["calendar.png"].raw_url')
curl -fsSL "$raw_url" -o "$work_dir/download.png"
cmp calendar.png "$work_dir/download.png"
```

- 텍스트만 공유하면 생성 후 Gist 링크를 사용합니다. 게시 결과가 불확실하면 `gh gist list`로 먼저 확인해 중복 생성을 피합니다.
- 이미지마다 GitHub가 반환한 최신 `raw_url`과 원본을 대조합니다. PR의 검증 결과에는 화면 상태를 설명하는 대체 텍스트와 함께 이미지를 삽입합니다. 갱신한 파일은 기존 참조도 새 URL로 바꿉니다.

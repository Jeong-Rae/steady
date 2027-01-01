# Codespaces에서 개발 서버 실행

## main 실행 및 공개

`main`을 체크아웃한 저장소 루트에서 다음 명령을 실행합니다.

```sh
./codespace-dev main
```

`mise`로 프런트엔드와 백엔드를 실행합니다. 프런트엔드가 준비되면 5173 포트를 전달하고 공개 주소를 출력합니다. 주소를 아는 사람은 로그인 없이 프런트엔드와 프런트엔드가 전달하는 API에 접근할 수 있습니다.

## Change별 개발 서버 실행

공용 백엔드를 루트에서 한 번 실행합니다. 명령마다 터미널을 하나 열어 필요한 worktree의 프런트엔드를 실행합니다. 각 프런트엔드는 `/api` 요청을 공용 백엔드(`8080`)로 전달합니다.

```sh
./mise -E local run backend:dev
./mise run worktree:fe std-38
./mise run worktree:fe std-39
```

특정 worktree의 프런트엔드와 백엔드를 함께 쓰려면 해당 worktree에 새 개발 설정을 반영한 뒤 아래 명령을 각각 실행합니다. `--backend worktree`는 프런트엔드의 `/api` 요청을 같은 worktree의 Service App으로 전달합니다.

```sh
./mise run worktree:be std-39
./mise run worktree:fe std-39 --backend worktree
```

Windows PowerShell 7(`pwsh`)에서는 `.\mise.cmd`로 실행합니다.

```powershell
.\mise.cmd run worktree:be std-39
.\mise.cmd run worktree:fe std-39 --backend worktree
```

| 서비스 | 포트 | `std-39` |
| --- | --- | --- |
| 프런트엔드 | `50000 + Change 번호` | `50039` |
| Service App | `10000 + Change 번호` | `10039` |
| Trading Engine | `30000 + Change 번호` | `30039` |

Linux Codespaces에서 `worktree:fe`와 `worktree:be`는 서버가 준비되면 `gh`로 각각 프런트엔드와 Service App 포트를 전달하고 공개 URL을 출력합니다. URL을 아는 사람은 로그인 없이 해당 서비스에 접근할 수 있습니다. 프런트엔드의 공개 URL에는 프록시를 통한 `/api` 접근도 포함됩니다.

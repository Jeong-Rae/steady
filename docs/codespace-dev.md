# Codespaces에서 개발 서버 실행

## main 실행 및 공개

`main`을 체크아웃한 저장소 루트에서 다음 명령을 실행합니다.

```sh
./codespace-dev main
```

`mise`로 프런트엔드와 백엔드를 실행합니다. 프런트엔드가 준비되면 5173 포트를 전달하고 공개 주소를 출력합니다. 주소를 아는 사람은 로그인 없이 프런트엔드와 프런트엔드가 전달하는 API에 접근할 수 있습니다.

## Change별 프런트엔드 실행

저장소 루트에서 공용 백엔드를 한 번 실행합니다. 다른 터미널에서 기존 Change 워크트리의 프런트엔드를 실행합니다. 각 프런트엔드는 루트의 백엔드에 `/api` 요청을 전달합니다.

```sh
# 공용 백엔드
./codespace-dev backend

# Change마다 별도 터미널에서 실행
./codespace-dev frontend std-38
./codespace-dev frontend std-39
```

프런트엔드 포트는 `50000 + Change 번호`입니다. Codespaces의 [Ports] 탭에서 `50038`과 `50039`의 주소를 각각 브라우저 창으로 열 수 있습니다. 자동으로 전달되지 않으면 [Ports] > [Forward a Port]에서 포트를 추가합니다.

외부에 공유하려면 프런트엔드를 실행한 뒤 다음 명령을 실행합니다. 전달되지 않은 포트는 `gh`로 전달한 뒤 공개합니다.

```sh
./codespace-dev public std-39
```

# 기술 명세와 배포 설계

## 실행 구조

~~~mermaid
flowchart LR
  A[React Native · Expo] --> B[App / Welcome / Logo]
  W[개발용 브라우저] --> B
  B --> C[POST /api]
  C --> D[Node 24 server.mjs]
  D --> E[(SQLite)]
  F[로컬 운영 CLI] --> E
~~~

웹은 esbuild가 웹 전용 세션·SVG 구현을 연결한다. 앱에서는 SecureStore와 react-native-svg를 사용한다. 브라우저는 localStorage를 쓰므로 실제 서비스 인증용으로 승인하지 않는다. Expo 공개 변수 EXPO_PUBLIC_API_URL은 네이티브 번들 생성 전 설정한다. DB 기본값은 프로젝트의 took.db, HOST 기본값은 127.0.0.1, PORT는 3000이다.

## 개발판 API 계약

POST /api, Content-Type은 application/json. 인증 후 Authorization 값은 서버가 발급한 토큰 문자열이다. 공통 실패 응답은 error 문자열 또는 expired=true이다. 개발판은 오류도 HTTP 200으로 반환하는 경우가 있다. 클라이언트는 내용을 검사한다. 운영 전 오류 코드, HTTP 상태, 요청 ID, 버전과 변경 정책을 확정한다.

| action | 요청값 | 성공 응답과 부작용 |
|---|---|---|
| signup | username, password, consent=true, remember | key 발급. 아이디 영문·숫자·밑줄 4~24, 비밀번호 8~128 |
| login | username, password, remember | key 회전, 이전 기기 세션 무효 |
| state | 없음 | agreed, wait 또는 room과 messages. 일반 홈에는 방이 없음 |
| send | body, k, 채팅 시 room | 새 요청·매칭·메시지 후 상태. k는 발신자별 재시도 키 |
| cancel | 없음 | 대기 삭제 후 현재 상태. 이미 매칭되면 방 상태 반환 |
| report | room, id, reason | 상대 메시지만 가능. 사유 1~200자, 접수 후 상태 |
| block / end | room | 차단은 상대 관계를 기록하고 종료, 단순 종료는 관계 미기록 |
| logout / delete | 없음 | 세션 폐기. 삭제는 계정·본인 메시지에도 적용 |
| agree | 없음 | 구형 동의 시각 갱신 경로. 성인 인증 증거로 쓰지 않고 운영 전 제거 |

wait에는 body·seconds, 메시지에는 id·mine·body·t가 있다. t는 epoch 밀리초다. 사용자 기본키와 아이디는 상대방에게 주지 않는다. 요청 크기 상한은 JSON 전체 8 MiB다. 전송 간격은 650ms, 대기·채팅 상태 조회는 약 1초마다 수행한다. 대화 전문을 매번 돌려주므로 장시간 방의 비용을 먼저 계측한다.

## 데이터 사전

| 테이블 | 키·내용 | 제약과 과제 |
|---|---|---|
| users | id, token 해시, seen, agreed, last, banned | 인증키 원문 미저장. 탈퇴 후 행 잔존 검토 |
| accounts | uid, handle, salt, digest, expires | uid 기본키, handle 고유, scrypt. 자동 유지 30일, 일반 세션 최대 1일 |
| queue | u, body, t | u 기본키. 45초 이상 미접속 시 정리 대상 |
| rooms | id, a, b, started, ended | 활성 참여자 고유성은 앱에서 검사. 180초 미접속 시 종료 대상 |
| messages | id, r, u, body, t, k | (u,k) 고유. 대기자의 첫 메시지는 키 미보존 |
| blocks | u, v | 쌍 고유, 매칭은 양방향 제외 |
| reports | id, u, v, reason, evidence, t, status | 신고 당시 문장 복사. 제한 접근과 처리 결과 기록 필요 |
| audit | t, action, target | 운영자 식별·변조 방지·열람 목적 미구현 |

30초 간격 정리 작업은 서버가 실행 중일 때만 동작한다. BEGIN IMMEDIATE로 쓰기를 직렬화하고 적격 대기자 중 오래된 5명에서 무작위로 선정한다. 대기 제거, 방과 첫 두 문장 생성이 한 트랜잭션이다. 대기 안내는 30초, 추가 선택은 90초 기준이며 비동기 저장 기능은 없다.

## 운영 전 전환 작업

1. 인증정보와 대화 접근 권한을 분리한다. 동기 scrypt가 주 처리 흐름을 막으므로 인증 작업을 비동기화하고 요청량 제한·세션 폐기·복구를 검증한다. 원문 저장소 암호화, 비밀 관리와 TLS를 적용한다.
2. 대기부터 k를 유지하고 네트워크 재시도에는 같은 키를 재사용한다. 취소와 연결이 겹치면 서버 확정 상태를 사용한다. 활성 참여자 고유 인덱스, 외래 키, 메시지 순번과 커서 조회를 추가한다.
3. 운영 전 관리형 관계형 DB 후보를 검증한다. 스테이징의 가상 데이터로 마이그레이션과 역전환을 연습하고 방·메시지 수와 삭제 내역을 대조한다. 실제 대화를 개발 환경에 복사하지 않는다.
4. 10·50·100 동시 방에서 단계별로 폴링 비용과 지연을 기록한다. 전송 후 상대 표시 p95 2초, API 오류율 1% 미만, 누락·중복 0을 임시 목표로 둔다. 불충족 시 증분 조회·이벤트 전달을 비교한다. 규모에 따라 Redis와 WebSocket 도입을 결정한다.
5. 개발용 정적 파일 서버와 운영 API를 분리한다. 릴리스 전 마이그레이션 버전, 서비스 헬스체크, 큐 중지 스위치, 대시보드와 경보 수신 담당을 등록한다.

## 개인 숲 · v0.4

상태 응답의 forest는 요청한 계정의 days, last, flowers만 포함한다. SQLite forests(uid, days, last, flowers)에서 관리한다. 서버는 두 첫 문장을 저장하는 트랜잭션에서 한국 시간 기준 마지막 성장일과 누적 일수를 갱신한다. 대기·취소·재전송은 성장 조건을 충족하지 않는다.

현재 방 참여자의 end 요청에 gift가 불리언 true일 때만 상대의 꽃 수를 최대 12까지 올리고 같은 트랜잭션에서 방을 닫는다. 방 종료 뒤에는 요청을 재사용할 수 없다. 차단과 신고는 지급하지 않는다. 꽃에 발신자·메시지·시각을 붙이지 않는다. 탈퇴 시 forests 및 구 closets 행을 함께 삭제한다. v0.3의 첫 문장 적립은 매칭과 무관했으므로 성장 일수로 변환하지 않는다.

## 개인 풍경 · v0.6

gardens(uid, data)의 기존 장식, 배치, 시간대와 계절을 유지한다. place는 보유한 장식 또는 null만 받는다. scenery는 자동값 −1 또는 지정한 시간대와 계절만 받는다. openBox와 credit 요청은 거부한다. 더 이상 잔액을 계산하거나 결제 식별자를 전달하지 않는다. 주문 테이블은 이전 버전 데이터 보전과 탈퇴 처리에만 남겨 둔다.

초지의 21개 투명 레이어는 tools/paint.py에서 생성한다. grass.js에는 각 레이어의 원래 좌표와 크기가 들어 있다. Meadow.jsx는 12.6초의 공통 시간축에 위치와 깊이별 위상차를 적용한다. 기기에서 동작 줄이기를 켜면 반복을 멈춘다. 실제 기기에서 프레임 유지율과 배터리 사용량을 측정해야 한다.

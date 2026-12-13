# took.　마음에 있는 말을, 그저 툭.

각자 첫 문장을 보내면 두 사람이 서로의 글을 동시에 읽고 하루를 나누는 1:1 대화 앱입니다.

**2026-12-13 · v0.7.0 · 내부 개발판**
React Native와 Expo가 앱의 기준 소스입니다. 브라우저는 같은 화면과 동작을 검토하는 개발 도구입니다. 실제 성인 확인과 운영 안전장치가 준비될 때까지 실사용자 모집과 공개 배포를 보류합니다.

| 필요할 때 | 문서 |
|---|---|
| 오늘의 작업과 다음 순서 | [인수인계와 결정 기록](docs/00-handoff.md) |
| 화면 흐름·기능별 수용 기준·측정 | [제품 명세](docs/01-product.md) |
| 서버·API·데이터·전환 계획 | [기술 명세](docs/02-engineering.md) |
| 미성년자 보호·개인정보·신고 처리 | [안전 운영 계획](docs/03-safety.md) |
| 12주 간트·의존 관계·책임 | [출시 일정](docs/04-roadmap.md) |
| 초대 테스트 모집·매칭 시간 관리 | [2주 실험과 모집문](docs/10-pilot.md) |
| 1인 개발 비용·광고 가정 | [사업 계획](docs/05-business.md) · [계산 가능한 Excel](docs/Took-Plan.xlsx) |
| 성장·꽃 선물·시간대와 계절 | [나의 숲 명세](docs/09-forest.md) |
| 기기 검증·심사·배포와 복구 | [QA 및 출시 절차](docs/06-release.md) |
| 정책 근거와 미확정 항목 | [공식 출처](docs/07-sources.md) |

## 시작하기

Node.js 24와 npm을 사용합니다. 새 작업 폴더에서는 아래 순서로 실행합니다.

~~~sh
git clone https://github.com/hnsxxn/pjt_took.git
cd pjt_took
npm ci
npm run check
npm test
npm run web
~~~

[기본 화면](http://localhost:3000) · [첫 소개 다시 보기](http://localhost:3000/?embedded&intro) · [두 계정 비교](http://localhost:3000/?pair) · [숲 미리보기](http://localhost:3000/?embedded&forest)

PC에서 A·B에 서로 다른 테스트 아이디를 만들고 양쪽에 가상의 첫 문장을 보냅니다. 실제 연락처나 다른 곳에서 사용하는 비밀번호를 넣지 마세요. 로컬 DB는 첫 실행 시 생성됩니다. 임시 검증은 macOS/Linux에서 DB=:memory: npm run web 으로 실행합니다.

### 기기와 번들

- 별도 테스트 서버를 준비하고 .env.example을 .env로 복사해 기기에서 접근 가능한 HTTPS 주소를 입력합니다. 공개 변수에는 비밀을 넣지 않습니다. localhost는 휴대폰 자체입니다.
- npm start는 Metro, npm run android 및 npm run ios는 플랫폼 개발 환경이 필요합니다. iOS 로컬 빌드에는 macOS와 Xcode가 필요합니다.
- npm run bundles는 두 플랫폼 JS와 에셋을 내보냅니다. 배포용 AAB·IPA는 별도 서명과 빌드가 필요합니다.
- [기여 규칙](CONTRIBUTING.md) · [보안 보고](SECURITY.md) · [변경 기록](CHANGELOG.md)

모바일과 웹에서 [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9를 사용한다. [SIL Open Font License](fonts/LICENSE.txt)를 함께 배포한다. 잔디 레이어는 tools/paint.py가 생성한다.

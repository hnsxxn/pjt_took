# 검토 근거

공식 페이지 확인 기준 2026-12-12. 정책은 변동될 수 있으며 제출 직전 담당자가 다시 확인한다. 해외 문서의 지역별 차이, 국내 법률 해석과 구체적 의무는 별도 판단 대상이다.

1. [Apple App Review Guidelines §1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content) — 무작위 또는 익명 채팅이 주목적인 앱은 허용 대상에서 제외된다. 성인 확인이나 신고 버튼만으로 이 제약이 사라지지 않는다.
2. [Play Console 등록](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) — 일회성 USD 25. 계정과 신원 검증 여부 확인.
3. [신규 개인 개발자 계정의 비공개 테스트](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) — 2023년 11월 13일 이후 생성된 해당 개인 계정은 최소 12명 연속 14일 참여 후 프로덕션 접근 신청이 필요하다. 실제 계정의 콘솔 요구가 우선한다.
4. [Google Play 사용자 제작 콘텐츠](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en) — 이용조건, 콘텐츠 관리, 신고·차단과 조치 필요 사항 확인.
5. [Google Play 계정 삭제](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) — 계정 생성 지원 앱의 앱 내 경로와 웹 삭제 요청 수단, 데이터 보안 신고.
6. [Apple Developer Program](https://developer.apple.com/programs/enroll/) — 연간 USD 99, 지역 가격과 세금은 결제 시 확인.
7. [Google Play 아동 안전 기준](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en) — 소셜·데이트 분류 적용 여부, 공개 기준, 신고 수단, 아동 안전 담당자와 대응 절차 확인.
8. [Google Play 서비스 수수료](https://support.google.com/googleplay/android-developer/answer/112622?hl=en) — 지역, 상품, 프로그램별 차이가 있어 시나리오 순수취율과 분리한다.

9. [AWS Lightsail 요금표](https://aws.amazon.com/lightsail/pricing/) — 공개 IPv4 Linux 월 USD 7 플랜을 소형 실험 예시로 사용했다. 실제 리전·세금·초과 요금·백업·부하 한도 확인 후 결정한다.

## 추가 검토 · 출시 전 미결

[개인정보 보호법](https://www.law.go.kr/법령/개인정보보호법), [청소년 보호법](https://www.law.go.kr/법령/청소년보호법), [국가법령정보센터](https://www.law.go.kr/)의 랜덤채팅 관련 현행 고시, 청소년유해매체물 해당성, 본인확인 조치, 정보 보관 및 사업자 의무를 한국 법률 전문가와 검토한다. [Android 대상 API](https://developer.android.com/google/play/requirements/target-sdk)와 [Apple 제출 요건](https://developer.apple.com/news/upcoming-requirements/)은 제출 빌드 시점에 다시 확인한다.

기능 ID와 가설의 출발점은 2026-12-12 서비스 기획서 V3 04·07~11장이다. 실제 구현 및 이후 사용자 결정과 다른 부분은 각 명세에 기록했다. 원본 자료는 공개 저장소에 싣지 않는다.

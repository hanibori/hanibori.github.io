# 우리 사이, 몇 %? — 연애 심리 테스트 허브

연애·커플 테스트 8종을 한 곳에서 플레이하는 **100% 정적 웹앱**입니다.
서버도, 데이터베이스도, 로그인도 없고 모든 계산은 브라우저 안에서 이뤄집니다.

- 라이브: https://hanibori.github.io/couple-lab/

## 테스트

| id | 테스트 | 문항 | 특징 |
|----|--------|------|------|
| `couple` | 우리 사이, 몇 %? | 12 | 1인 연애 유형 + 2인 초대 링크 궁합 + 9:16 결과 카드 |
| `flirt` | 플러팅 무드 테스트 | 12 | 플러팅 8유형 (속도·표현·톤 3축) + 시그널·처방전 |
| `cheat` | 바람 판정 시트 | 12 | 바람 판정 8유형 (몸·마음·온라인 3축) + 판정표·지뢰밭·처방전 |
| `attachment` | 연애 애착 레이더 | 12 | 애착 8유형 (불안·회피·표현 3축) + 지뢰밭·처방전 |
| `dark` | 연애 흑화 유형 | 10 | 흑화 캐릭터 8종 + 흑화 지수 + 처방전 |
| `ember` | 권태기 & 설렘 온도 | 10 | 관계 온도 °C + 영역별 온도 + 미션 |
| `manual` | 겉바속촉 사용설명서 | 10 | 겉온도·속온도 + 취급주의서 |
| `teto` | 테토·에겐 연애 에너지 | 12 | 테토·에겐 8유형 (에너지·표현·리듬 3축) |

## 구조

```
index.html            테스트 허브(카테고리 필터)
test.html?id=<id>     플레이 + 결과 (?p=<payload> 로 궁합 초대 진입)
guide.html            유형 도감 55종 (tools/build-guide.js 로 생성)
guide-couple.html     커플 궁합 가이드
about.html / privacy.html
js/engine.js          링크 인코딩·통계 유틸
js/tests.js           8종 테스트 데이터 + 채점
js/card.js            Canvas 결과 카드 PNG
js/app.js             허브·플레이·결과 렌더
tools/test.js         채점·인코딩 검증 (node)
tools/build-guide.js  guide.html 생성
```

## 검증

```
node tools/test.js        # 유형 도달성·점수 범위·링크 인코딩
node tools/build-guide.js # 유형 도감 재생성
```

## 궁합 링크

`test.html?id=couple&p=1.<base64url(닉네임)>.<답변12자리>` 형태입니다.
닉네임과 응답만 담기고 서버로 전송되지 않습니다.

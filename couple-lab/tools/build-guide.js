/* guide.html 생성기 — tests.js 데이터에서 유형 도감 페이지를 만든다 */
const fs = require("fs");
const path = require("path");
const T = require("../js/tests.js");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const coupleTypes = Object.values(T.coupleTypes);
const darkTypes = Object.values(T.darkTypes);
const manualTypes = Object.values(T.manualTypes);

const head = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>연애 유형 도감 23종 | 우리 사이, 몇 %? — 커플·흑화·겉바속촉 유형 설명</title>
<meta name="description" content="커플 연애 유형 11종, 연애 흑화 유형 8종, 겉바속촉 연애 포지션 4종을 한 페이지에 정리했습니다. 유형별 강점과 주의할 점, 잘 맞는 상대까지 확인하세요.">
<meta name="keywords" content="연애 유형, 커플 유형, 흑화 유형, 겉바속촉, 연애 테스트 유형, 애착 유형">
<meta name="google-adsense-account" content="ca-pub-3523393668102318">
<meta property="og:type" content="article">
<meta property="og:title" content="연애 유형 도감 23종 — 우리 사이, 몇 %?">
<meta property="og:description" content="커플 연애 유형 11종, 흑화 유형 8종, 겉바속촉 4종을 한 번에 정리했어요.">
<meta property="og:image" content="https://hanibori.github.io/couple-lab/og.png">
<meta name="theme-color" content="#fff7f3">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Article","headline":"연애 유형 도감 23종","inLanguage":"ko","author":{"@type":"Organization","name":"우리 사이, 몇 %?"}}
</script>
</head>
<body data-page="guide">

<div class="bg-orbs" aria-hidden="true"><i></i><i></i><i></i></div>

<header class="topbar">
  <a class="brand" href="index.html">
    <span class="brand-mark">💗</span>
    <span class="brand-txt">우리 사이, 몇 %?<small>연애 심리 테스트</small></span>
  </a>
  <a class="top-link" href="index.html">테스트 전체</a>
</header>

<main class="wrap">

  <section class="hero">
    <p class="eyebrow">TYPE DICTIONARY</p>
    <h1>연애 유형 <em>23종</em> 도감</h1>
    <p class="lead">내 결과가 어떤 의미인지, 상대는 왜 그런지. 테스트에 나오는 유형을 한 페이지에 정리했어요. 결과를 받은 뒤 여기서 더 자세히 읽어보세요.</p>
  </section>
`;

let body = "";

body += `  <section class="hub-note" style="margin-top:8px">
    <h2>한눈에 보기</h2>
    <p>· <a href="#couple">커플 연애 유형 11종</a> — 궁합 테스트 결과로 나오는 유형<br>
       · <a href="#dark">연애 흑화 유형 8종</a> — 흑화 테스트 결과 캐릭터<br>
       · <a href="#manual">겉바속촉 포지션 4종</a> — 연애 사용설명서 결과</p>
  </section>
`;

body += `  <section id="couple" style="margin-top:30px">
    <div class="hero" style="padding-top:10px">
      <p class="eyebrow">PART 1</p>
      <h1 style="font-size:30px">커플 연애 유형 <em>11종</em></h1>
      <p class="lead">연락·애정표현·갈등해결·데이트취향·가치관 다섯 축에서 가장 두드러진 성향으로 정해져요.</p>
    </div>
    <div class="blocks">
`;

coupleTypes.forEach((t) => {
  body += `      <article class="block" id="type-${t.key}">
        <h3>${esc(t.emoji)} ${esc(t.full)}</h3>
        <div class="chips" style="margin:0 0 10px">${t.keywords.map((k) => `<span class="chip chip--light">${esc(k)}</span>`).join("")}</div>
        <p>${esc(t.tagline)}. ${esc(t.strengths[0])} ${esc(t.strengths[1])}</p>
        <p style="margin-top:10px"><b>조심할 점</b> — ${esc(t.watch)}</p>
        <p style="margin-top:8px"><b>찰떡 상대</b> — ${esc(t.match)}</p>
      </article>
`;
});

body += `    </div>
  </section>
`;

body += `  <section id="dark" style="margin-top:34px">
    <div class="hero" style="padding-top:10px">
      <p class="eyebrow">PART 2</p>
      <h1 style="font-size:30px">연애 흑화 유형 <em>8종</em></h1>
      <p class="lead">흑화는 나쁜 게 아니라, 내가 어디서 불안해지는지 알려주는 신호예요. 타입을 아는 것만으로 절반은 고친 셈이에요.</p>
    </div>
    <div class="blocks">
`;

darkTypes.forEach((t) => {
  body += `      <article class="block" id="dark-${t.key}">
        <h3>${esc(t.emoji)} ${esc(t.full)}</h3>
        <div class="chips" style="margin:0 0 10px">${t.keywords.map((k) => `<span class="chip chip--light">${esc(k)}</span>`).join("")}</div>
        <p>${esc(t.tagline)}.</p>
        <p style="margin-top:10px"><b>발동 조건</b> — ${esc(t.trigger)}</p>
        <p style="margin-top:8px"><b>이렇게 나와요</b> — ${esc(t.show)}</p>
        <p style="margin-top:8px"><b>상대의 마음</b> — ${esc(t.partner)}</p>
        <ul style="margin-top:10px">${t.fix.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      </article>
`;
});

body += `    </div>
  </section>
`;

body += `  <section id="manual" style="margin-top:34px">
    <div class="hero" style="padding-top:10px">
      <p class="eyebrow">PART 3</p>
      <h1 style="font-size:30px">겉바속촉 포지션 <em>4종</em></h1>
      <p class="lead">겉으로 보이는 온도(겉)와 마음속 온도(속)의 조합이에요. 어느 쪽이 더 좋은 건 아니고, 대하는 방법이 다를 뿐이에요.</p>
    </div>
    <div class="blocks">
`;

manualTypes.forEach((t) => {
  body += `      <article class="block" id="manual-${t.key}">
        <h3>${esc(t.emoji)} ${esc(t.code)} · ${esc(t.name)}</h3>
        <div class="chips" style="margin:0 0 10px">${t.chips.map((k) => `<span class="chip chip--light">${esc(k)}</span>`).join("")}</div>
        <p>${esc(t.tagline)}</p>
        <p style="margin-top:10px"><b>취급 주의</b> — ${esc(t.caution[0])}</p>
        <p style="margin-top:8px"><b>이렇게 대해주면 좋아요</b> — ${esc(t.use[0])}</p>
        <p style="margin-top:8px"><b>화해법</b> — ${esc(t.as)}</p>
      </article>
`;
});

body += `    </div>
    <div class="hub-note" style="margin-top:18px">
      <h2>내 유형이 안 보여요?</h2>
      <p>유형은 답변 조합에 따라 정해져요. 같은 사람이라도 그날 기분에 따라 결과가 달라질 수 있으니, 한 번 더 해보고 겹치는 부분을 보면 더 정확해요.</p>
      <p><a href="test.html?id=couple">커플 궁합 테스트</a> · <a href="test.html?id=dark">흑화 유형 테스트</a> · <a href="test.html?id=manual">연애 사용설명서 테스트</a></p>
    </div>
  </section>
`;

const foot = `
</main>

<footer class="foot">
  <nav class="foot-links">
    <a href="index.html">테스트 전체</a>
    <a href="guide.html">유형 도감</a>
    <a href="guide-couple.html">커플 궁합 가이드</a>
    <a href="about.html">소개</a>
    <a href="privacy.html">개인정보처리방침</a>
  </nav>
  <p>우리 사이, 몇 %? — 무료 연애 심리 테스트. 결과는 재미를 위한 것이며, 실제 관계의 판단을 대신하지 않아요.</p>
  <p>© 2026 우리 사이, 몇 %? · 이름과 답변은 서버로 전송되지 않습니다.</p>
</footer>

</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "..", "guide.html"), head + body + foot, "utf8");
console.log("guide.html written:", coupleTypes.length, "couple types,", darkTypes.length, "dark,", manualTypes.length, "manual");

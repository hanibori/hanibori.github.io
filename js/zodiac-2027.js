/* ============================================================
   운세도사 · 2027 띠별운세 (zodiac-2027.js)
   - 12띠 빠른 선택 → 2027 정미년 총운·재물·애정·건강·좋은 달·조심할 달
   - 좋아지는 달 / 조심할 달: 2027년 월건 지지와 띠 지지의 관계로 계산
   - 내 일간 바로 찾기: 생년월일 → 일간(천간) 계산 후 10일간 표 행 강조
   ============================================================ */
(function (global) {
  'use strict';

  var S = global.Saju;
  var doc = global.document;
  if (!S || !doc) return;

  var ANIMALS = S.ANIMALS;
  var JI_H = S.JI_HANJA || '子丑寅卯辰巳午未申酉戌亥'.split('');
  var CHEON = S.CHEON, CHEON_H = S.CHEON_HANJA || '甲乙丙丁戊己庚辛壬癸'.split('');

  /* ---------- 지지 관계 표 ---------- */
  var YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  var BANGHAP = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HYUNG = [[2, 5, 8], [1, 10, 7], [0, 3]];
  var PAIR_PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
  var HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];

  function inPairs(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      if ((list[i][0] === a && list[i][1] === b) || (list[i][0] === b && list[i][1] === a)) return true;
    }
    return false;
  }
  function inGroup(list, a, b) {
    if (a === b) return false;
    for (var i = 0; i < list.length; i++) if (list[i].indexOf(a) >= 0 && list[i].indexOf(b) >= 0) return true;
    return false;
  }
  function relOf(a, b) {
    if (a === b) return { label: '같은 기운', tone: 'mid' };
    if (inPairs(YUKHAP, a, b)) return { label: '육합', tone: 'good' };
    if (inGroup(SAMHAP, a, b)) return { label: '삼합', tone: 'good' };
    if (inGroup(BANGHAP, a, b)) return { label: '방합', tone: 'good' };
    if (inPairs(CHUNG, a, b)) return { label: '충', tone: 'bad' };
    if (inGroup(HYUNG, a, b)) return { label: '형', tone: 'bad' };
    if (inPairs(PAIR_PA, a, b)) return { label: '파', tone: 'bad' };
    if (inPairs(HAE, a, b)) return { label: '해', tone: 'bad' };
    return { label: '무난', tone: 'mid' };
  }

  /* 2027년 월건(월지): 1월 축 · 2월 인 … 12월 자 */
  var MONTH_JI = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 0 };
  function monthRels(branch) {
    var good = [], bad = [];
    for (var m = 1; m <= 12; m++) {
      var rel = relOf(branch, MONTH_JI[m]);
      if (rel.tone === 'good') good.push({ m: m, label: rel.label });
      else if (rel.tone === 'bad') bad.push({ m: m, label: rel.label });
    }
    return { good: good, bad: bad };
  }
  function yearsFor(branch) {
    var y = 2026;
    while ((((y - 4) % 12) + 12) % 12 !== branch) y--;
    var out = [];
    for (var i = 0; i < 4; i++) out.push(y - i * 12);
    return out;   /* 최근 해부터: 2020, 2008, 1996, 1984 */
  }
  function shortYear(y) {
    var s = String(y % 100);
    return (s.length < 2 ? '0' : '') + s;
  }

  /* ---------- 12띠 2027 정미년 데이터 (자체 명리 규칙 기반 오리지널) ---------- */
  var ZODIAC = [
    {
      r: 0, rel: '자미해(子未害) · 해', tone: 'bad', sanjae: false,
      headline: '말과 문서에서 오해가 생기기 쉬운 해',
      total: '자(子)와 미(未)가 해(害)를 이루는 해예요. 말로 끝낸 약속이 문제가 되기 쉬우니 문자·계약·견적을 남겨 두면 마찰이 줄어듭니다. 사람을 줄이기보다 확인을 늘리는 해입니다.',
      money: '작은 지출이 새기 쉬워요. 고정비를 점검하고 큰 결제는 하루 묵혔다가 결정하세요.',
      love: '말투에서 오해가 생기기 쉬워요. 감정은 짧게라도 자주 표현하세요.',
      health: '허리·방광·수면을 챙기세요. 밤늦은 카페인은 줄이세요.',
      tip: '중요한 일은 문자와 계약서로 남기세요.'
    },
    {
      r: 1, rel: '축미충(丑未沖) · 충', tone: 'bad', sanjae: false,
      headline: '이동과 변화 — 판을 옮기기 좋은 해',
      total: '축(丑)과 미(未)가 정면으로 부딪히는 충(沖)의 해예요. 이사·이직·관계의 재편처럼 판을 옮기는 일이 생기기 쉽지만, 충은 막힌 것을 뚫는 힘이기도 합니다. 오래 미뤄 온 결정을 하나만 골라 실행해 보세요.',
      money: '판이 흔들릴 때라 큰 지출과 보증은 피하고 현금을 남겨 두세요.',
      love: '관계의 경계가 다시 그어지는 해예요. 흔들리면 하루 묵혀서 대화하세요.',
      health: '소화기·체중·관절을 챙기세요. 규칙적인 식사가 약입니다.',
      tip: '한 번에 하나만 바꾸고, 큰 결정은 하루 묵히세요.'
    },
    {
      r: 2, rel: '목의 묘지(墓支)', tone: 'warn', sanjae: false,
      headline: '벌인 일을 마무리하는 해',
      total: '인(寅)은 목이고 미토는 목이 묻히는 묘지 자리예요. 새로 벌이기보다 해 온 일을 끝내고 정리할 때 결과가 남습니다. 큰 시작은 가을 이후로 미루고 상반기는 마감과 정산에 쓰세요.',
      money: '벌이보다 수금·정산이 남는 해예요. 미뤄 둔 청구와 정리를 끝내세요.',
      love: '바쁜 일정 속에 관계가 뒷전이 되기 쉬워요. 짧은 약속도 날짜를 정해 두세요.',
      health: '간·눈·목, 스트레스성 소화 문제를 챙기고 잠을 규칙적으로 자세요.',
      tip: '새 일보다 마무리. 새 시작은 가을 이후로 미루세요.'
    },
    {
      r: 3, rel: '해묘미 삼합 반합 · 날삼재', tone: 'good', sanjae: true,
      headline: '사람을 통해 기회가 오는 해',
      total: '묘(卯)는 미와 함께 해묘미(亥卯未) 목 삼합의 반합을 이뤄요. 혼자 하면 막히던 일이 소개와 협업으로 풀립니다. 모임에 얼굴을 내비치고 부탁을 주고받는 관계를 만들어 두세요. 2027년은 돼지·토끼·양띠의 날삼재(삼재 3년의 마지막 해)이기도 하니, 사람을 통해 들어온 기회를 매듭짓고 약속과 문서를 한 번 더 확인하면 좋습니다.',
      money: '사람을 통해 기회가 들어와요. 동업·소개는 조건을 글로 남기세요.',
      love: '소개·모임에서 인연이 붙기 좋은 해예요. 고르는 눈은 한 번 더 쓰세요.',
      health: '목 기운이 살아나지만 과로에 주의하세요. 스트레칭과 산책을 챙기세요.',
      tip: '사람에게 먼저 부탁하고 함께하세요.'
    },
    {
      r: 4, rel: '토가 겹침(辰+未)', tone: 'warn', sanjae: false,
      headline: '토가 겹쳐 답답함보다 정리가 남는 해',
      total: '진(辰)도 토라 미토와 흙이 겹치는 해예요. 의욕에 비해 진도가 더디게 느껴질 수 있습니다. 새 일을 벌이기보다 쌓인 것을 정리하고 저축을 늘리는 쪽이 유리하며, 문서와 자격을 손보면 실속이 남습니다.',
      money: '저축과 정산에 힘이 붙어요. 새는 고정비부터 정리하세요.',
      love: '답답함이 쌓이면 소통이 굳기 쉬워요. 작은 약속을 지키는 데서 신뢰가 돌아옵니다.',
      health: '위·소화기와 몸이 무거운 느낌을 챙기세요. 저녁은 가볍게.',
      tip: '정리하고 저축하세요. 무리한 새 시작은 내년으로.'
    },
    {
      r: 5, rel: '사오미 화 방합', tone: 'good', sanjae: false,
      headline: '표현이 성과로 이어지는 해',
      total: '사(巳)는 사오미(巳午未) 화 방합의 일부로 미토와 열기를 함께해요. 말과 콘텐츠, 영업처럼 드러내는 일에서 성과가 나옵니다. 다만 열이 오르는 해라 감정 소모가 크니, 성과를 내는 만큼 쉬는 시간을 확보하세요.',
      money: '드러내는 만큼 수입이 붙어요. 성과급·부업 정산을 꼼꼼히 챙기세요.',
      love: '표현이 통하는 해예요. 감정 기복은 한 박자 쉬어 말하세요.',
      health: '심장·혈압·눈이 과열되기 쉬워요. 수분과 수면을 챙기세요.',
      tip: '드러내고 표현하되, 열이 오를 때는 한 박자 쉬세요.'
    },
    {
      r: 6, rel: '오미 육합(午未合)', tone: 'good', sanjae: false,
      headline: '인연이 제도로 굳어지는 해',
      total: '오(午)와 미(未)는 육합으로 단단히 붙어요. 결혼·동업·계약처럼 관계를 공식화하는 일에 힘이 붙습니다. 반대로 이미 어긋난 관계는 이 해에 정리되기도 하니, 붙는 것과 떨어지는 것을 함께 받아들이세요.',
      money: '계약·결합으로 들어오는 돈이 있어요. 조건은 종이에 남기세요.',
      love: '인연이 제도로 굳어지는 해예요. 고백·약속·상견례에 좋은 흐름입니다.',
      health: '화 기운이 오르니 더위·불면·두통을 조심하세요.',
      tip: '관계를 공식화하고 조건은 문서로 남기세요.'
    },
    {
      r: 7, rel: '본명년(태세) · 날삼재', tone: 'self', sanjae: true,
      headline: '태세가 겹치는 해 — 신중하게 정비하기',
      total: '해의 지지가 내 띠와 같아지는 본명년이자, 돼지·토끼·양띠의 날삼재(삼재 3년의 마지막 해)예요. 변화의 기운이 크고 주변의 시선도 많아집니다. 큰 결정은 서두르지 말고 건강과 생활 습관을 다시 세우는 데 집중하세요. 일부러 큰 지출을 피하는 것도 방법입니다.',
      money: '큰 지출·보증은 피하고 비상금을 늘리세요. 내년을 위한 정비의 해예요.',
      love: '나를 먼저 돌보는 해예요. 감정적으로 급하게 사람을 정하지 마세요.',
      health: '위·소화기와 생활 습관을 점검하세요. 정기검진이 좋은 해입니다.',
      tip: '서두르지 말고 정비하세요. 큰 결정은 한 달 묵혀 보세요.'
    },
    {
      r: 8, rel: '토생금(土生金)', tone: 'good', sanjae: false,
      headline: '귀인과 자격이 들어오는 해',
      total: '신(申)은 금이고 미토가 금을 낳아 주는 해예요. 윗사람이나 기관의 도움을 받기 쉽습니다. 승진·시험·자격·공모처럼 제출하고 평가받는 일에 지원해 보세요.',
      money: '도움·자격이 들어오는 해예요. 공부와 자격에 쓴 돈이 회수됩니다.',
      love: '윗사람 소개나 기관 모임에서 인연이 닿기 쉬워요. 부탁을 빨리 하세요.',
      health: '폐·호흡기·피부를 챙기세요. 무리한 운전과 확장은 피하세요.',
      tip: '도움을 요청하고, 준비한 것을 제출하세요.'
    },
    {
      r: 9, rel: '토생금(土生金)', tone: 'good', sanjae: false,
      headline: '실무와 계약에서 성과가 나는 해',
      total: '유(酉)도 금이라 미토의 도움을 받는 해예요. 눈에 띄는 큰 성과보다 실무의 완성도가 인정받습니다. 계약서와 정산을 꼼꼼히 챙기면 그대로 남는 것이 많고, 몸을 혹사하지 않도록 규칙적인 생활이 중요합니다.',
      money: '실무·계약·정산에서 성과가 나요. 단가와 조건을 확인하고 서명하세요.',
      love: '말이 칼이 되기 쉬운 해예요. 고마운 말을 한 번 더 얹어 표현하세요.',
      health: '호흡기·피부·치아를 챙기고 밤샘보다 규칙적인 생활이 약입니다.',
      tip: '정확하게 마무리하고 조건을 확인하세요.'
    },
    {
      r: 10, rel: '술미파(戌未破) · 파', tone: 'bad', sanjae: false,
      headline: '일정이 어긋나기 쉬운 해',
      total: '술(戌)과 미(未)는 파(破)의 관계예요. 계획이 중간에 틀어지거나 약속이 바뀌는 일이 생깁니다. 일정에 여유를 두고 플랜 B를 미리 준비해 두면 손실이 크지 않아요. 사람과의 약속은 시간을 확인하는 습관이 약이 됩니다.',
      money: '예상치 못한 지출이 생기기 쉬워요. 예비비를 따로 두고 큰 계약은 재확인하세요.',
      love: '약속 시간·장소가 틀어지면 오해로 번져요. 변경은 바로 알리세요.',
      health: '소화기·피부·목을 챙기고 일정 과부하는 줄이세요.',
      tip: '플랜 B를 준비하고 일정은 여유 있게 잡으세요.'
    },
    {
      r: 11, rel: '해묘미 삼합 반합 · 날삼재', tone: 'good', sanjae: true,
      headline: '배움과 협업이 힘이 되는 해',
      total: '해(亥)는 미와 함께 해묘미(亥卯未) 목 삼합을 이뤄요. 공부를 시작하거나 여러 사람과 함께하는 일에서 힘이 납니다. 새로운 기술과 자격을 익히기에 좋은 해이니 배움에 시간을 쓰세요. 사람을 통해 기회가 들어옵니다. 2027년은 돼지·토끼·양띠의 날삼재(삼재 3년의 마지막 해)이니, 배워 둔 것을 정리하고 자격·협업의 결실을 매듭짓기에 좋습니다.',
      money: '배움에 쓴 돈이 나중에 수입으로 돌아와요. 모임·협업 비용은 기록하세요.',
      love: '함께 배우거나 만나는 자리에서 인연이 자라요. 자리를 만들어 보세요.',
      health: '신장·방광·허리와 찬 기운을 조심하세요. 따뜻하게 입고 물을 자주 드세요.',
      tip: '배우고 함께하세요. 남는 공부와 자격이 힘이 됩니다.'
    }
  ];

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function qs(sel) { return doc.querySelector(sel); }
  function track(name, params) {
    try { if (typeof global.gtag === 'function') global.gtag('event', name, params || {}); } catch (e) { }
  }
  var toastTimer = null;
  function toast(msg) {
    var t = qs('#toast');
    if (!t) { t = doc.createElement('div'); t.id = 'toast'; t.className = 'toast'; doc.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  var current = 7;   /* 기본: 2027년 띠 양(未) */

  function renderPicker() {
    var host = qs('#zc-grid');
    if (!host) return;
    host.innerHTML = ZODIAC.map(function (z) {
      var ys = yearsFor(z.r).slice().reverse();   /* 1984·96·08·20 */
      var small = ys.map(function (y, i) { return i === 0 ? String(y) : shortYear(y); }).join('·');
      var on = z.r === current;
      return '<button type="button" class="zc-pick' + (on ? ' on' : '') + '" data-z="' + z.r + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<b>' + ANIMALS[z.r] + '<i>' + JI_H[z.r] + '</i></b>' +
        '<small>' + small + '</small></button>';
    }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('.zc-pick'), function (b) {
      b.addEventListener('click', function () { select(+b.getAttribute('data-z'), true); });
    });
  }

  function renderCard() {
    var host = qs('#zc-card');
    if (!host) return;
    var z = ZODIAC[current];
    var ys = yearsFor(z.r).slice().reverse();
    var mr = monthRels(z.r);
    var toneCls = z.tone === 'good' ? 't-good' : z.tone === 'bad' ? 't-bad' : z.tone === 'self' ? 't-self' : 't-warn';
    var goodChips = mr.good.length
      ? mr.good.map(function (g) { return '<span class="zc-mchip m-good">' + g.m + '월 ' + g.label + '</span>'; }).join('')
      : '<span>유난히 힘이 실리는 달은 적어요</span>';
    var badChips = mr.bad.length
      ? mr.bad.map(function (b) { return '<span class="zc-mchip m-bad">' + b.m + '월 ' + b.label + '</span>'; }).join('')
      : '<span>크게 부딪히는 달은 없어요</span>';
    var sanjaeNote = z.sanjae
      ? '<p class="zc-note"><b>2027 날삼재 안내</b> — 2027년 정미년은 돼지·토끼·양(해묘미) 띠의 <b>날삼재</b>예요. 2025년 들삼재, 2026년 눌삼재를 지나 삼재가 나가는 마지막 해입니다. 삼재는 나쁜 일이 꼭 생긴다는 뜻이 아니라 조심하라는 표시예요. 무리한 확장·보증·운전을 줄이고 해 온 일을 매듭짓는 데 쓰면 무난합니다. <a href="samjae-2027.html">삼재·아홉수 내 생년으로 확인 →</a></p>'
      : '';

    host.innerHTML =
      '<div class="card zc-card" data-z="' + z.r + '">' +
        '<div class="zc-head">' +
          '<span class="zc-symbol">' + JI_H[z.r] + '</span>' +
          '<div class="zc-names"><h3>' + ANIMALS[z.r] + '띠 · 2027 정미년</h3>' +
          '<p>' + ys.join('·') + '년생 · 미토와의 관계: ' + esc(z.rel) + '</p></div>' +
          '<span class="zc-tag ' + toneCls + '">' + (z.tone === 'good' ? '길' : z.tone === 'bad' ? '주의' : z.tone === 'self' ? '본명년' : '신중') + '</span>' +
        '</div>' +
        '<p class="zc-headline">' + esc(z.headline) + '</p>' +
        '<p class="zc-total">' + esc(z.total) + '</p>' +
        '<div class="zc-3">' +
          '<div class="zc-box"><h4>재물</h4><p>' + esc(z.money) + '</p></div>' +
          '<div class="zc-box"><h4>애정</h4><p>' + esc(z.love) + '</p></div>' +
          '<div class="zc-box"><h4>건강</h4><p>' + esc(z.health) + '</p></div>' +
        '</div>' +
        '<div class="zc-months">' +
          '<div class="zc-mrow"><b>좋아지는 달</b><div class="fx-chips">' + goodChips + '</div></div>' +
          '<div class="zc-mrow"><b>조심할 달</b><div class="fx-chips">' + badChips + '</div></div>' +
        '</div>' +
        '<p class="zc-note"><b>한 해 조언</b> — ' + esc(z.tip) + '</p>' +
        sanjaeNote +
        '<div class="zc-cta">' +
          '<a class="btn btn-primary btn-block" href="newyear-2027.html">2027 정미년 내 사주로 자세히 보기 ✦</a>' +
          '<a class="btn btn-ghost btn-block" href="index.html#form-section">내 일간·여덟 글자 보기</a>' +
        '</div>' +
        '<p class="zc-note">좋아지는 달과 조심할 달은 2027년 각 달의 월건(월지)과 이 띠의 지지가 육합·삼합·방합을 이루면 좋은 달, 충·형·파·해를 이루면 조심할 달로 본 것입니다. 띠는 년지 하나만 보는 기준이라 실제 체감은 사주 전체와 대운에 따라 달라집니다.</p>' +
      '</div>';
  }

  function select(r, userAction) {
    current = r;
    renderPicker();
    renderCard();
    try { global.localStorage.setItem('zc-zodiac', String(r)); } catch (e) { }
    try {
      var url = global.location.pathname + '?z=' + r + (global.location.hash || '');
      global.history.replaceState(null, '', url);
    } catch (e) { }
    if (userAction) track('zc_zodiac_select', { zodiac: ANIMALS[r], year: 2027 });
  }

  /* ---------- 내 일간 바로 찾기 ---------- */
  function highlightDM(gan) {
    Array.prototype.forEach.call(doc.querySelectorAll('#zc-dm-table tr[data-dm]'), function (tr) {
      var on = +tr.getAttribute('data-dm') === gan;
      tr.classList.toggle('is-me', on);
      if (on && tr.scrollIntoView) {
        try { tr.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { }
      }
    });
  }
  function findDM() {
    var inp = qs('#zc-birth'), out = qs('#zc-find-out');
    if (!inp || !out) return;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inp.value || '');
    if (!m) { out.hidden = false; out.innerHTML = '생년월일을 골라 주세요. (예: 1999-03-22)'; return; }
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || y > 2026) { out.hidden = false; out.innerHTML = '1900~2026년 사이 생년월일만 찾을 수 있어요.'; return; }
    var chart = S.build({ year: y, month: mo, day: d, hour: null, calendar: 'solar', gender: 'm' });
    if (!chart || chart.error) { out.hidden = false; out.innerHTML = esc((chart && chart.error) || '날짜를 확인해 주세요.'); return; }
    var dm = chart.dayMaster, y27 = chart.years[1];
    var row = doc.querySelector('#zc-dm-table tr[data-dm="' + dm.gan + '"]');
    var line = row ? row.querySelector('td:last-child').textContent : '';
    out.hidden = false;
    out.innerHTML =
      '<b>당신의 일간은 ' + dm.name + dm.hanja + '(' + dm.elem + '·' + (dm.yang ? '양' : '음') + ')</b> — 일주 ' + dm.ilju + '(' + dm.iljuHanja + '), ' + dm.animal + '띠예요.<br>' +
      '2027 정미년은 천간 <b>' + y27.ganSipsin + '</b> · 지지 <b>' + y27.jiSipsin + '</b>의 해입니다.' +
      (line ? '<br>' + esc(line) : '') +
      '<div class="fx-chips"><span>일간 <b>' + dm.name + dm.hanja + '</b></span><span>일주 <b>' + dm.ilju + '</b></span><span>2027 <b>' + y27.ganSipsin + '·' + y27.jiSipsin + '</b></span></div>' +
      '<a class="btn btn-ghost btn-sm btn-block" href="index.html#form-section">내 사주 여덟 글자 전체 보기</a>';
    highlightDM(dm.gan);
    try { global.localStorage.setItem('zc-birth', inp.value); } catch (e) { }
    track('zc_find_daymaster', { daymaster: dm.name });
  }

  function init() {
    var fromUrl = null;
    try {
      var z = +new URLSearchParams(global.location.search).get('z');
      if (z >= 0 && z <= 11 && /(?:^|[?&])z=\d/.test(global.location.search)) fromUrl = z;
    } catch (e) { }
    var saved = null;
    try {
      var s = global.localStorage.getItem('zc-zodiac');
      if (s !== null && s !== '' && +s >= 0 && +s <= 11) saved = +s;
    } catch (e) { }
    current = fromUrl !== null ? fromUrl : (saved !== null ? saved : 7);
    renderPicker();
    renderCard();

    var inp = qs('#zc-birth'), btn = qs('#zc-find-btn');
    if (inp) {
      try { var b = global.localStorage.getItem('zc-birth'); if (b) inp.value = b; } catch (e) { }
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); findDM(); } });
    }
    if (btn) btn.addEventListener('click', findDM);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  global.Zodiac2027 = { ZODIAC: ZODIAC, monthRels: monthRels, yearsFor: yearsFor, relOf: relOf };
})(window);

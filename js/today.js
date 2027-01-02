/* ============================================================
   운세도사 · 오늘의 운세 (today.js)
   - 오늘(KST) 일진(천간·지지·오행) 계산 — 60갑자 순환
   - 12띠 오늘의 순위(상·중·하) · 총운·재물·연애·직장 점수
     · 관계(육합·삼합·방합·충·형·파·해) · 행운의 색·숫자 · 한 줄 조언
   - 날짜 전환(어제/오늘/내일 · 7일 일진 캘린더) · 내 띠 선택 저장
   ============================================================ */
(function (global) {
  'use strict';

  var S = global.Saju;
  var doc = global.document;
  if (!S || !doc) return;

  var GAN = S.CHEON, JI = S.JI, ANIMALS = S.ANIMALS;
  var JI_H = S.JI_HANJA || '子丑寅卯辰巳午未申酉戌亥'.split('');
  var DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var ELEM_CLASS = { '목': 'mok', '화': 'hwa', '토': 'to', '금': 'geum', '수': 'su' };

  var SAENG = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };
  var GEUK = { '목': '토', '화': '금', '토': '수', '금': '목', '수': '화' };
  var SAENG_REV = { '화': '목', '토': '화', '금': '토', '수': '금', '목': '수' };

  var GAN_INFO = [
    '큰 나무 — 곧게 뻗어 시작하는 기운',
    '덩굴과 풀 — 유연하게 파고드는 기운',
    '한낮의 태양 — 환하게 드러내는 기운',
    '촛불·모닥불 — 데워서 익히는 기운',
    '큰 산 — 무게 중심을 잡는 기운',
    '기름진 밭 — 품고 키우는 기운',
    '단단한 쇠 — 베고 결단하는 기운',
    '보석과 칼날 — 다듬어 빛내는 기운',
    '큰 바다와 강 — 넓게 흐르는 기운',
    '이슬과 빗물 — 스며들어 채우는 기운'
  ];
  var JI_INFO = [
    '새벽 — 시작과 고요', '정리 — 저장과 마무리', '시작 — 도전과 뻗음', '성장 — 인연과 싹',
    '변화 — 정리와 전환', '표현 — 집중과 드러냄', '열정 — 한낮과 드러남', '결실 — 마무리와 창고',
    '결단 — 새출발과 다듬기', '성취 — 정산과 결실', '충성 — 마감과 지킴', '휴식 — 배움과 채움'
  ];

  var LUCKY = {
    '목': { color: '연두·청록', num: '3·8' },
    '화': { color: '빨강·주황', num: '2·7' },
    '토': { color: '노랑·베이지', num: '5·0' },
    '금': { color: '흰색·은색', num: '4·9' },
    '수': { color: '검정·남색', num: '1·6' }
  };
  var ELEM_DAY = {
    '목': { good: '기획·공부·산책', avoid: '성급한 확장', color: '연두·청록', num: '3·8', dir: '동쪽' },
    '화': { good: '발표·모임·영업', avoid: '감정적 소비', color: '빨강·주황', num: '2·7', dir: '남쪽' },
    '토': { good: '정리·저축·약속', avoid: '과식과 미루기', color: '노랑·베이지', num: '5·0', dir: '중앙' },
    '금': { good: '정산·계약·결단', avoid: '말다툼', color: '흰색·은색', num: '4·9', dir: '서쪽' },
    '수': { good: '공부·휴식·이동', avoid: '밤샘', color: '검정·남색', num: '1·6', dir: '북쪽' }
  };

  /* ---------- 지지 관계 표 (사주 엔진과 같은 규칙) ---------- */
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
    for (var i = 0; i < list.length; i++) {
      if (list[i].indexOf(a) >= 0 && list[i].indexOf(b) >= 0) return true;
    }
    return false;
  }
  function relOf(a, b) {
    if (a === b) return { key: 'same', label: '같은 기운', score: 5, tone: 'mid' };
    if (inPairs(YUKHAP, a, b)) return { key: 'yukhap', label: '육합', score: 12, tone: 'good' };
    if (inGroup(SAMHAP, a, b)) return { key: 'samhap', label: '삼합', score: 9, tone: 'good' };
    if (inGroup(BANGHAP, a, b)) return { key: 'banghap', label: '방합', score: 7, tone: 'good' };
    if (inPairs(CHUNG, a, b)) return { key: 'chung', label: '충', score: -10, tone: 'bad' };
    if (inGroup(HYUNG, a, b)) return { key: 'hyung', label: '형', score: -6, tone: 'bad' };
    if (inPairs(PAIR_PA, a, b)) return { key: 'pa', label: '파', score: -5, tone: 'bad' };
    if (inPairs(HAE, a, b)) return { key: 'hae', label: '해', score: -5, tone: 'bad' };
    return { key: 'neutral', label: '무난', score: 0, tone: 'mid' };
  }
  function elemRel(dayElem, rElem) {
    if (SAENG[dayElem] === rElem) return { score: 5, label: '기운이 실림' };
    if (SAENG[rElem] === dayElem) return { score: 3, label: '기운이 나옴' };
    if (dayElem === rElem) return { score: 4, label: '같은 기운' };
    if (GEUK[dayElem] === rElem) return { score: -5, label: '눌리는 날' };
    return { score: -3, label: '긴장되는 날' };
  }

  /* 관계별 한 줄 조언 — 같은 날 같은 관계의 띠가 겹쳐도 문장이 반복되지 않게 변형을 둔다 */
  var ADVICE = {
    yukhap: [
      '사람과의 연결이 잘 붙는 날 — 미뤄 둔 연락이나 부탁을 먼저 꺼내 보세요.',
      '누군가와 손을 잡으면 일이 풀리는 날 — 소개·미팅·약속을 잡기 좋아요.'
    ],
    samhap: [
      '여럿이 힘을 모으면 풀리는 날 — 혼자 고민하지 말고 한 사람에게 함께하자고 해 보세요.',
      '팀워크가 빛나는 날 — 역할을 나누면 막힌 일이 술술 풀려요.',
      '사람을 통해 기회가 오는 날 — 모임에서 먼저 인사하고 연락처를 남기세요.'
    ],
    banghap: [
      '같은 방향의 기운이 모이는 날 — 팀이나 가족과 계획을 맞추기 좋아요.',
      '가까운 사람과 뜻이 통하는 날 — 함께할 일정을 정해 두면 힘이 실려요.'
    ],
    same: [
      '같은 기운이 겹치는 날 — 내 페이스대로 밀기 좋지만 고집은 한 뼘 줄이세요.',
      '오늘의 기운이 나와 닮은 날 — 내 일을 앞세우되 상대의 속도도 살펴보세요.'
    ],
    chung: [
      '부딪힘이 생기기 쉬운 날 — 급한 대답은 한 박자 늦추고 일정에 여유를 두세요.',
      '예상 밖의 변수가 생기기 쉬운 날 — 중요한 결정은 내일로 미루고 확인을 두 번 하세요.'
    ],
    hyung: [
      '규칙과 예절에서 흠이 생기기 쉬운 날 — 약속 시간·서류·말투를 한 번 더 확인하세요.',
      '작은 실수가 눈에 띄기 쉬운 날 — 마감 전에 한 번 더 훑어보고 말을 골라 하세요.'
    ],
    pa: [
      '계획이 틀어지기 쉬운 날 — 플랜 B를 준비하고 큰 지출과 약속 변경은 피하세요.',
      '중간에 일이 어긋나기 쉬운 날 — 일정에 여유를 두고 변경은 바로 알리세요.'
    ],
    hae: [
      '오해가 쌓이기 쉬운 날 — 말로만 하지 말고 문자나 기록으로 남겨 두세요.',
      '말이 비껴가기 쉬운 날 — 짧게라도 확인하고 서운한 건 그날 안에 풀어 두세요.'
    ],
    neutral: [
      '무난하게 흐르는 날 — 하던 일을 이어 가며 작은 정리 하나를 끝내기 좋아요.',
      '잔잔한 날 — 새 일을 벌이기보다 밀린 일을 하나씩 지우기 좋아요.'
    ]
  };
  var TAIL = {
    '상': ' — 결정을 앞당기기 좋아요.',
    '중': '',
    '하': ' — 오늘은 욕심을 줄이고 몸을 챙기세요.'
  };

  /* ---------- 날짜 도구 ---------- */
  function mod(n, m) { return ((n % m) + m) % m; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function parseDate(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    if (y < 2000 || y > 2035) return null;
    return { y: y, m: mo, d: d };
  }
  function kstToday() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      var o = parseDate(p);
      if (o) return o;
    } catch (e) { }
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }
  function addDays(o, n) {
    var dt = new Date(Date.UTC(o.y, o.m - 1, o.d + n));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  function keyOf(o) { return o.y + '-' + pad2(o.m) + '-' + pad2(o.d); }
  function dowOf(o) { return new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay(); }

  /* ---------- 일진 계산 ---------- */
  function dayInfo(dateObj) {
    var jd = S.jdn(dateObj.y, dateObj.m, dateObj.d);
    var g = mod(jd + 9, 10), j = mod(jd + 1, 12);
    return {
      date: dateObj, jd: jd, g: g, j: j,
      ganzi: S.ganjiName(g, j), hanja: S.ganjiHanja(g, j),
      ge: S.GAN_ELEM[g], je: S.JI_ELEM[j], yang: S.GAN_YANG[g],
      animal: ANIMALS[j]
    };
  }
  function dayDesc(di) {
    var relTxt;
    if (SAENG[di.ge] === di.je) relTxt = '천간의 ' + di.ge + ' 기운이 지지의 ' + di.je + ' 기운을 살리는 상생의 날 — 시작한 일을 키워서 익히기 좋아요.';
    else if (SAENG[di.je] === di.ge) relTxt = '지지의 ' + di.je + ' 기운이 천간의 ' + di.ge + ' 기운을 살리는 상생의 날 — 도움을 받기 쉽고 흐름이 부드러워요.';
    else if (di.ge === di.je) relTxt = '천간과 지지가 같은 ' + di.ge + ' 기운으로 겹친 날 — 한 가지에 집중하면 힘이 실려요.';
    else if (GEUK[di.ge] === di.je) relTxt = '천간의 ' + di.ge + ' 기운이 지지의 ' + di.je + ' 기운을 누르는 날 — 서두르기보다 확인하며 움직이세요.';
    else relTxt = '지지의 ' + di.je + ' 기운이 천간의 ' + di.ge + ' 기운을 누르는 날 — 급한 결정보다 한 박자 쉬어 가세요.';
    return '오늘의 일진은 ' + di.ganzi + '일. 천간 ' + GAN[di.g] + ' — ' + GAN_INFO[di.g] + ' / 지지 ' + JI[di.j] + ' — ' + JI_INFO[di.j] + '. ' + relTxt;
  }

  /* ---------- 날짜별 결정적 해시 (같은 날 = 같은 결과) ---------- */
  function hash(a, b, c) {
    var h = ((a >>> 0) * 374761393 + ((b + 11) >>> 0) * 668265263 + ((c + 3) >>> 0) * 2147483647) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function rankAll(di) {
    var list = [];
    for (var r = 0; r < 12; r++) {
      var rel = relOf(r, di.j);
      var er = elemRel(di.ge, S.JI_ELEM[r]);
      var jitter = (hash(di.jd, r, 1) % 13) - 6;           /* -6 .. +6 */
      var total = clamp(66 + rel.score + er.score + jitter, 35, 97);
      var money = clamp(total + ((hash(di.jd, r, 2) % 21) - 10), 30, 99);
      var love = clamp(total + ((hash(di.jd, r, 3) % 23) - 11), 30, 99);
      var work = clamp(total + ((hash(di.jd, r, 4) % 21) - 10), 30, 99);
      var rElem = S.JI_ELEM[r];
      var luckyElem = rel.tone === 'bad' ? SAENG_REV[rElem]
        : (hash(di.jd, r, 5) % 2 === 0 ? rElem : SAENG[rElem]);
      list.push({
        r: r, rel: rel, er: er, total: total,
        money: money, love: love, work: work,
        luckyElem: luckyElem, lucky: LUCKY[luckyElem],
        tie: hash(di.jd, r, 9)
      });
    }
    list.sort(function (a, b) { return b.total - a.total || a.tie - b.tie; });
    list.forEach(function (x, i) {
      x.rank = i + 1;
      x.grade = i < 4 ? '상' : i < 8 ? '중' : '하';
      var pool = ADVICE[x.rel.key];
      x.advice = pool[(hash(di.jd, x.r, 7) >>> 4) % pool.length] + TAIL[x.grade];
    });
    return list;
  }

  /* ---------- 상태 ---------- */
  var state = { date: null, today: null, myYear: null };
  var STORE_KEY = 'today-zodiac-year';

  function qs(sel) { return doc.querySelector(sel); }
  var toastTimer = null;
  function toast(msg) {
    var t = qs('#toast');
    if (!t) { t = doc.createElement('div'); t.id = 'toast'; t.className = 'toast'; doc.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function track(name, params) {
    try { if (typeof global.gtag === 'function') global.gtag('event', name, params || {}); } catch (e) { }
  }
  function myBranch() {
    return state.myYear === null ? null : mod(state.myYear - 4, 12);
  }

  /* ---------- 렌더 ---------- */
  function renderHero(di) {
    var host = qs('#td-hero');
    if (!host) return;
    var date = di.date, dow = DAY_KO[dowOf(date)];
    var tip = ELEM_DAY[di.je];
    host.innerHTML =
      '<div class="td-hero-k">' + date.y + '년 ' + date.m + '월 ' + date.d + '일 · ' + dow + '요일 · 오늘의 일진</div>' +
      '<div class="td-hero-ganzi">' + di.ganzi + '일</div>' +
      '<div class="td-hero-hanja">' + di.hanja + '</div>' +
      '<div class="fx-chips">' +
        '<span>천간 <b class="e-' + ELEM_CLASS[di.ge] + '">' + GAN[di.g] + ' · ' + di.ge + '</b></span>' +
        '<span>지지 <b class="e-' + ELEM_CLASS[di.je] + '">' + JI[di.j] + ' · ' + di.je + '</b></span>' +
        '<span>' + (di.yang ? '양의 날' : '음의 날') + '</span>' +
        '<span>일진 띠 <b>' + di.animal + '</b></span>' +
      '</div>' +
      '<p class="td-hero-desc">' + esc(dayDesc(di)) + '</p>' +
      '<p class="td-hero-tip"><b>오늘 이렇게 쓰세요</b> — 잘 맞는 일: ' + tip.good + ' · 조심할 것: ' + tip.avoid + ' · 행운의 색: ' + tip.color + ' · 숫자: ' + tip.num + ' · 방향: ' + tip.dir + '</p>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="td-share" style="margin-top:11px">오늘 운세 공유하기</button>';
    var sh = qs('#td-share');
    if (sh) sh.addEventListener('click', shareToday);
  }

  function renderDateBar(di) {
    var date = di.date;
    var label = qs('#td-date-label'), sub = qs('#td-date-sub'), todayBtn = qs('#td-today-btn');
    if (label) label.textContent = date.y + '. ' + date.m + '. ' + date.d + ' (' + DAY_KO[dowOf(date)] + ')';
    if (sub) sub.textContent = di.ganzi + '일 · ' + di.ge + '·' + di.je;
    if (todayBtn) todayBtn.hidden = keyOf(date) === keyOf(state.today);

    var week = qs('#td-week');
    if (week) {
      var html = '';
      for (var k = -3; k <= 3; k++) {
        var o = addDays(date, k);
        var info = dayInfo(o);
        var cls = 'td-day' + (keyOf(o) === keyOf(date) ? ' on' : '') + (keyOf(o) === keyOf(state.today) ? ' today' : '');
        html += '<button type="button" class="' + cls + '" data-date="' + keyOf(o) + '" aria-label="' + o.m + '월 ' + o.d + '일 ' + info.ganzi + '일">' +
          '<em>' + (keyOf(o) === keyOf(state.today) ? '오늘' : DAY_KO[dowOf(o)] + '요일') + '</em>' +
          '<b>' + o.m + '/' + o.d + '</b>' +
          '<i>' + info.ganzi + '일</i></button>';
      }
      week.innerHTML = html;
      Array.prototype.forEach.call(week.querySelectorAll('.td-day'), function (b) {
        b.addEventListener('click', function () {
          var d = parseDate(b.getAttribute('data-date'));
          if (d) setDate(d, true);
        });
      });
    }
  }

  function subHTML(label, val) {
    return '<div class="tdc-sub"><i>' + label + '</i><b><u style="width:' + val + '%"></u></b><em>' + val + '</em></div>';
  }
  function cardHTML(x, mb) {
    var an = ANIMALS[x.r], hanja = JI_H[x.r];
    var relCls = x.rel.tone === 'good' ? ' is-good' : x.rel.tone === 'bad' ? ' is-bad' : '';
    var gCls = x.grade === '상' ? 'g-sang' : x.grade === '중' ? 'g-jung' : 'g-ha';
    var me = mb === x.r;
    return '<button type="button" class="td-card r' + x.rank + (me ? ' is-me' : '') + '" data-z="' + x.r + '" aria-pressed="' + (me ? 'true' : 'false') + '">' +
      '<div class="tdc-top">' +
        '<span class="tdc-rank">' + x.rank + '</span>' +
        '<span class="tdc-zodiac">' + an + '띠</span>' +
        '<span class="tdc-hanja">' + hanja + '</span>' +
        '<span class="tdc-grade ' + gCls + '">' + x.grade + '</span>' +
        '<em class="tdc-rel' + relCls + '">' + x.rel.label + '</em>' +
        (me ? '<span class="tdc-me">내 띠</span>' : '') +
        '<span class="tdc-total"><b>' + x.total + '</b><small>총운</small></span>' +
      '</div>' +
      '<div class="tdc-body">' +
        '<p class="tdc-line">' + esc(x.advice) + '</p>' +
        '<div class="tdc-subs">' + subHTML('재물', x.money) + subHTML('연애', x.love) + subHTML('직장', x.work) + '</div>' +
        '<div class="tdc-lucky"><span>행운의 색 <b>' + x.lucky.color + '</b></span><span>숫자 <b>' + x.lucky.num + '</b></span><span>오행 <b>' + x.luckyElem + '</b></span></div>' +
      '</div>' +
    '</button>';
  }

  function renderRanking(di, list, mb) {
    var date = di.date;
    var t = qs('#td-rank-title'), sub = qs('#td-rank-sub');
    if (t) t.textContent = date.m + '월 ' + date.d + '일(' + DAY_KO[dowOf(date)] + ') 오늘의 12띠 순위';
    if (sub) sub.textContent = '오늘 일진은 ' + di.ganzi + '일(지지 ' + JI[di.j] + '·' + di.je + '). 띠를 누르면 내 띠로 저장돼요.';

    var bar = qs('#td-me-bar');
    if (bar) {
      if (mb === null) {
        bar.innerHTML = '<div class="td-me-bar"><span>내 띠를 고르면 오늘 순위를 바로 위에 표시해 드려요.</span><i>' + di.ganzi + '일 기준</i></div>';
      } else {
        var mine = null;
        for (var i = 0; i < list.length; i++) if (list[i].r === mb) mine = list[i];
        bar.innerHTML = '<div class="td-me-bar"><span>오늘 <b>' + ANIMALS[mb] + '띠</b>는 <b>' + mine.rank + '위 · ' + mine.grade + '</b> — ' + mine.rel.label + ' 관계 (' + mine.er.label + ')</span><i>' + mine.total + '점</i></div>';
      }
    }

    var host = qs('#td-list');
    if (!host) return;
    host.innerHTML = list.map(function (x) { return cardHTML(x, mb); }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('.td-card'), function (b) {
      b.addEventListener('click', function () {
        var r = +b.getAttribute('data-z');
        var y = pickYearFor(r);
        state.myYear = y;
        try { global.localStorage.setItem(STORE_KEY, String(y)); } catch (e) { }
        var sel = qs('#td-year');
        if (sel) sel.value = String(y);
        track('today_zodiac_select', { zodiac: ANIMALS[r] });
        renderRanking(di, list, r);
        toast(ANIMALS[r] + '띠를 내 띠로 저장했어요');
      });
    });
  }

  function pickYearFor(branch) {
    /* 저장된 해가 같은 띠면 그대로, 아니면 올해 이하 가장 최근 해 */
    if (state.myYear !== null && mod(state.myYear - 4, 12) === branch) return state.myYear;
    var y0 = state.today.y;
    while (mod(y0 - 4, 12) !== branch) y0 -= 1;
    return Math.max(1940, y0);
  }

  function fillYearSelect() {
    var sel = qs('#td-year');
    if (!sel) return;
    var out = ['<option value="">내 띠 · 출생연도 선택</option>'];
    for (var y = 2026; y >= 1940; y--) {
      out.push('<option value="' + y + '">' + y + '년생 · ' + ANIMALS[mod(y - 4, 12)] + '띠</option>');
    }
    sel.innerHTML = out.join('');
    if (state.myYear !== null) sel.value = String(state.myYear);
    sel.addEventListener('change', function () {
      var v = sel.value ? +sel.value : null;
      state.myYear = v;
      try {
        if (v === null) global.localStorage.removeItem(STORE_KEY);
        else global.localStorage.setItem(STORE_KEY, String(v));
      } catch (e) { }
      if (v !== null) track('today_zodiac_select', { zodiac: ANIMALS[mod(v - 4, 12)] });
      paint();
    });
  }

  function shareToday() {
    var di = dayInfo(state.date);
    var url = global.location.origin + global.location.pathname + (keyOf(state.date) === keyOf(state.today) ? '' : '?date=' + keyOf(state.date));
    var mb = myBranch();
    var text = '🔮 ' + di.date.m + '월 ' + di.date.d + '일 오늘의 운세 — 일진 ' + di.ganzi + '일' +
      (mb !== null ? ' · ' + ANIMALS[mb] + '띠 ' + rankAll(di).filter(function (x) { return x.r === mb; })[0].rank + '위' : '') +
      '\n12띠 순위와 오늘 일진 보기\n' + url;
    track('today_share', { date: keyOf(state.date) });
    if (global.navigator && global.navigator.share) {
      try {
        var p = global.navigator.share({ title: '오늘의 운세 — 운세도사', text: text });
        if (p && p.catch) p.catch(function () { copy(text); });
        return;
      } catch (e) { }
    }
    copy(text);
  }
  function copy(text) {
    function fallback() {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy'); toast('복사했어요. 카톡에 붙여넣어 보세요!'); } catch (e) { toast('복사에 실패했어요'); }
      doc.body.removeChild(ta);
    }
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(function () { toast('복사했어요. 카톡에 붙여넣어 보세요!'); }, fallback);
    } else fallback();
  }

  function paint() {
    var di = dayInfo(state.date);
    var list = rankAll(di);
    renderHero(di);
    renderDateBar(di);
    renderRanking(di, list, myBranch());
  }

  function setDate(d, userAction) {
    state.date = d;
    try {
      var isT = keyOf(d) === keyOf(state.today);
      global.history.replaceState(null, '', global.location.pathname + (isT ? '' : '?date=' + keyOf(d)));
    } catch (e) { }
    if (userAction) track('today_date_view', { date: keyOf(d) });
    paint();
  }

  function init() {
    state.today = kstToday();
    var fromUrl = null;
    try { fromUrl = parseDate(new URLSearchParams(global.location.search).get('date')); } catch (e) { }
    state.date = fromUrl || state.today;
    try {
      var saved = global.localStorage.getItem(STORE_KEY);
      if (saved && +saved >= 1940 && +saved <= 2026) state.myYear = +saved;
    } catch (e) { }

    fillYearSelect();

    var prev = qs('#td-prev'), next = qs('#td-next'), todayBtn = qs('#td-today-btn');
    if (prev) prev.addEventListener('click', function () { setDate(addDays(state.date, -1), true); });
    if (next) next.addEventListener('click', function () { setDate(addDays(state.date, 1), true); });
    if (todayBtn) todayBtn.addEventListener('click', function () { setDate(state.today, true); });

    paint();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  global.TodayFortune = { dayInfo: dayInfo, rankAll: rankAll, relOf: relOf };
})(window);

/* ============================================================
   운세도사 · 2027 정미년 삼재·아홉수 (samjae-2027.js)
   ------------------------------------------------------------
   - 삼재(三災): 열두 띠를 삼합(三合) 네 무리로 나누고, 그 무리의
     생지(生支)와 충(沖)하는 해부터 세 해가 삼재.
       해묘미(돼지·토끼·양)  → 뱀·말·양 해(巳午未)   2025~2027
       인오술(호랑이·말·개)  → 원숭이·닭·개 해(申酉戌) 2028~2030
       사유축(뱀·닭·소)      → 돼지·쥐·소 해(亥子丑)  2031~2033
       신자진(원숭이·쥐·용)  → 호랑이·토끼·용 해(寅卯辰) 2034~2036
     첫해 들삼재 · 둘째 해 눌삼재 · 마지막 해 날삼재.
   - 아홉수: 2027년 세는 나이 끝자리가 9인 해 (19·29·39·49·59·69세 …)
   - 2027 정미년: 입춘 2027-02-04 10:46 ~ 2028-02-04 16:31
   ============================================================ */
(function (global) {
  'use strict';

  var YEAR = 2027;
  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var JI_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var CHEON = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var CHEON_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var JI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var STAGES = ['들삼재', '눌삼재', '날삼재'];
  var STAGE_TXT = {
    '들삼재': '삼재가 들어오는 첫해예요. 새로 벌이는 일의 조건과 일정을 한 번 더 확인하면 좋습니다.',
    '눌삼재': '삼재가 머무는 가운데 해예요. 무리하게 판을 키우기보다 지키고 다지는 데 힘을 쓰세요.',
    '날삼재': '2025년 들삼재, 2026년 눌삼재를 지나 삼재가 나가는 마지막 해예요. 해 온 일을 매듭짓고 정리하기에 좋습니다.'
  };

  /* 삼합 무리 — startJi: 삼재가 시작하는 해의 지지(생지와 충하는 지지) */
  var GROUPS = [
    { id: 'haemo', name: '해묘미', hanja: '亥卯未', animals: '돼지·토끼·양', branches: [11, 3, 7], startJi: 5, yearsLabel: '뱀·말·양 해(巳午未)' },
    { id: 'inohsul', name: '인오술', hanja: '寅午戌', animals: '호랑이·말·개', branches: [2, 6, 10], startJi: 8, yearsLabel: '원숭이·닭·개 해(申酉戌)' },
    { id: 'sayuchuk', name: '사유축', hanja: '巳酉丑', animals: '뱀·닭·소', branches: [5, 9, 1], startJi: 11, yearsLabel: '돼지·쥐·소 해(亥子丑)' },
    { id: 'sinjachin', name: '신자진', hanja: '申子辰', animals: '원숭이·쥐·용', branches: [8, 0, 4], startJi: 2, yearsLabel: '호랑이·토끼·용 해(寅卯辰)' }
  ];

  function mod(n, m) { return ((n % m) + m) % m; }
  function branchOf(year) { return mod(year - 4, 12); }
  function animalOf(year) { return ANIMALS[branchOf(year)]; }
  function yearName(year) { return CHEON[mod(year - 4, 10)] + JI_H[branchOf(year)]; }
  function yearNameKo(year) { return CHEON_KO[mod(year - 4, 10)] + JI_KO[branchOf(year)]; }
  function groupOfBranch(b) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].branches.indexOf(b) >= 0) return GROUPS[i];
    return GROUPS[0];
  }

  /* 기준 해(2027)가 속했거나 바로 다음에 오는 삼재 3년 구간 */
  function windowOf(branch, refYear) {
    var g = groupOfBranch(branch);
    var s = refYear - 2;
    while (branchOf(s) !== g.startJi) s++;
    return { group: g, start: s, end: s + 2, prevStart: s - 12, nextStart: s + 12 };
  }

  function samjaeOf(year) {
    var w = windowOf(branchOf(year), YEAR);
    var stage = (YEAR >= w.start && YEAR <= w.end) ? STAGES[YEAR - w.start] : null;
    return {
      active: !!stage, stage: stage, start: w.start, end: w.end,
      prevStart: w.prevStart, nextStart: w.nextStart, group: w.group
    };
  }

  function ahopsuOf(year) {
    var koreanAge = YEAR - year + 1;
    return { koreanAge: koreanAge, manAge: YEAR - year, isAhopsu: mod(koreanAge, 10) === 9 };
  }

  function assess(year) {
    var b = branchOf(year);
    var sj = samjaeOf(year);
    var ah = ahopsuOf(year);
    var bonmyeong = b === 7;   /* 2027 정미년의 지지 미(未) = 양(羊) 띠 본명년 */
    var badges = [];
    if (sj.active) badges.push(sj.stage);
    if (bonmyeong) badges.push('본명년');
    if (ah.isAhopsu) badges.push('아홉수');
    return {
      year: year, branch: b, animal: ANIMALS[b], hanja: JI_H[b],
      samjae: sj, ahopsu: ah, bonmyeong: bonmyeong,
      badges: badges, overlap: badges.length
    };
  }

  /* ---------- 문장 만들기 ---------- */
  function samjaeLine(a) {
    var sj = a.samjae, g = sj.group;
    if (sj.active) {
      return YEAR + '년 정미년은 ' + g.animals + '띠(해묘미)의 <strong>' + sj.stage + '</strong>예요. ' + STAGE_TXT[sj.stage];
    }
    var line = YEAR + '년은 삼재가 아니에요. ' + g.animals + '띠(' + g.name + ')의 삼재는 ' +
      sj.start + '년 ' + yearNameKo(sj.start) + '년 <strong>들삼재</strong> → ' +
      (sj.start + 1) + '년 눌삼재 → ' + (sj.end) + '년 날삼재예요.';
    if (sj.prevStart >= 2010 && sj.prevStart < YEAR) {
      line += ' (최근 삼재는 ' + sj.prevStart + '~' + (sj.prevStart + 2) + '년)';
    }
    return line;
  }

  function ahopsuLine(a) {
    var ah = a.ahopsu;
    if (ah.isAhopsu) {
      return YEAR + '년 세는 나이 <strong>' + ah.koreanAge + '세</strong> — 끝자리가 9라 <strong>아홉수</strong>에 해당해요. (만 나이 ' + ah.manAge + '세)';
    }
    var d = mod(9 - mod(ah.koreanAge, 10), 10);
    if (d === 0) d = 10;
    return YEAR + '년 세는 나이 <strong>' + ah.koreanAge + '세</strong> — 아홉수가 아니에요. 다음 아홉수는 세는 나이 ' +
      (ah.koreanAge + d) + '세(' + (YEAR + d) + '년)예요.';
  }

  function overlapLine(a) {
    var sj = a.samjae, ah = a.ahopsu, bm = a.bonmyeong;
    if (sj.active && ah.isAhopsu && bm) {
      return '2027년은 <strong>날삼재 · 본명년(태세) · 아홉수</strong>가 한꺼번에 겹치는 해예요. 셋 다 “조심하라”는 신호일 뿐 불운이 정해진 것은 아니에요. 큰 지출·보증·무리한 확장은 피하고, 건강검진과 문서 정리처럼 내 몸과 살림을 다시 세우는 데 쓰면 오히려 다음 10년이 가벼워집니다.';
    }
    if (sj.active && ah.isAhopsu) {
      return '<strong>날삼재와 아홉수가 겹쳤어요.</strong> 삼재가 나가는 해이자 나이의 끝자리가 9로 바뀌는 해라, 벌여 둔 일을 매듭짓고 다음 10년 계획을 정리하기에 좋은 때예요. 큰 결정은 서두르지 말고 하루 묵혀서 확인하세요.';
    }
    if (sj.active && bm) {
      return '<strong>날삼재와 본명년(태세)이 겹쳤어요.</strong> 내 띠의 해가 삼재의 마지막 해와 겹친 때라 변화의 기운이 크게 느껴질 수 있어요. 큰 결정은 서두르지 말고 건강과 생활 리듬을 먼저 챙기세요.';
    }
    if (sj.active) {
      return '2027년은 <strong>날삼재</strong>에 해당하지만 아홉수·본명년은 아니에요. 삼재 3년의 마지막 해로, 해 온 일을 매듭짓고 정리하는 데 쓰면 좋습니다.';
    }
    if (ah.isAhopsu) {
      return '2027년은 <strong>아홉수</strong>에 해당하지만 삼재는 아니에요. 나이의 끝자리가 9로 바뀌는 해이니 큰 결정은 서두르지 말고 서류와 계약을 한 번 더 확인하세요.';
    }
    if (bm) {
      return '2027년은 <strong>본명년(태세)</strong>이지만 삼재·아홉수는 아니에요. 내 띠의 해인 만큼 변화의 기운이 크니 건강과 생활 습관을 다시 세우기 좋아요.';
    }
    return '2027년은 삼재·아홉수·본명년 어디에도 해당하지 않아요. 겹침 없이 지나가는 해예요.';
  }

  function flagText(n) {
    if (n >= 3) return n + '중 겹침';
    if (n === 2) return '2중 겹침';
    if (n === 1) return '1개 해당';
    return '겹침 없음';
  }
  function flagCls(n) { return n >= 3 ? 'f3' : n === 2 ? 'f2' : n === 1 ? 'f1' : 'f0'; }

  function badge(on, cls, label) {
    return '<span class="sj-bd ' + (on ? 'on ' + cls : 'off') + '">' + label + '</span>';
  }

  function stepsHtml(a) {
    var sj = a.samjae, out = [];
    var active = sj.active;
    for (var i = 0; i < 3; i++) {
      var y = sj.start + i;
      var cls = active ? (y < YEAR ? 'done' : y === YEAR ? 'now' : '') : 'next';
      out.push('<span class="sj-step ' + cls + '"><i>' + y + ' · ' + yearNameKo(y) + '</i><b>' + STAGES[i] + '</b></span>');
    }
    var cap = active
      ? '삼재 3년 (' + sj.start + '~' + sj.end + ') — 2027년이 ' + sj.stage
      : '다음 삼재 (' + sj.start + '~' + sj.end + ')';
    return '<div class="sj-steps-cap">' + cap + '</div><div class="sj-steps">' + out.join('') + '</div>';
  }

  /* ---------- DOM ---------- */
  var doc = global.document;
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function qs(sel) { return doc.querySelector(sel); }
  function track(name, params) {
    try { if (typeof global.gtag === 'function') global.gtag('event', name, params || {}); } catch (e) { }
  }

  function resultHtml(a) {
    var sj = a.samjae, ah = a.ahopsu;
    var nextHtml = '';
    if (sj.active) {
      nextHtml = '<div class="sj-row"><b>다음 삼재</b><p>' + sj.nextStart + '년 ' + yearNameKo(sj.nextStart) + '년 들삼재 → ' +
        (sj.nextStart + 1) + '년 눌삼재 → ' + (sj.nextStart + 2) + '년 날삼재예요. (12년 뒤)</p></div>';
    }
    var prevAnimal = animalOf(a.year - 1);
    var ageBit = ah.manAge <= 0 ? '만 0세' : '만 ' + ah.manAge + '세(생일 전 ' + (ah.manAge - 1) + '세)';
    return '<div class="card sj-result">' +
      '<div class="sj-rhead">' +
        '<span class="sj-symbol">' + a.hanja + '</span>' +
        '<div class="sj-rnames"><h3>' + a.year + '년생 ' + a.animal + '띠</h3>' +
        '<p>2027 정미년 · 세는 나이 <b>' + ah.koreanAge + '세</b> · ' + ageBit + '</p></div>' +
        '<span class="sj-flag ' + flagCls(a.overlap) + '">' + flagText(a.overlap) + '</span>' +
      '</div>' +
      '<div class="sj-bds">' +
        badge(sj.active, 'b-sj', sj.active ? sj.stage : '삼재 아님') +
        badge(ah.isAhopsu, 'b-ah', ah.isAhopsu ? '아홉수' : '아홉수 아님') +
        badge(a.bonmyeong, 'b-bm', a.bonmyeong ? '본명년(태세)' : '본명년 아님') +
      '</div>' +
      stepsHtml(a) +
      '<div class="sj-rows">' +
        '<div class="sj-row"><b>삼재</b><p>' + samjaeLine(a) + '</p></div>' +
        '<div class="sj-row"><b>아홉수</b><p>' + ahopsuLine(a) + '</p></div>' +
        '<div class="sj-row"><b>겹침</b><p>' + overlapLine(a) + '</p></div>' +
        nextHtml +
      '</div>' +
      '<p class="sj-ipchun">사주에서 해와 띠는 입춘에 바뀌어요. ' + a.year + '년 1~2월 초(입춘 전)에 태어났다면 ' +
        (a.year - 1) + '년생 ' + prevAnimal + '띠로 보아 2027년 삼재·아홉수 판정이 달라질 수 있어요. ' +
        '2027년 입춘은 2월 4일 10:46(정미년 시작), 2028년 입춘은 2월 4일 16:31이에요.</p>' +
      '<div class="sj-cta">' +
        '<a class="btn btn-primary btn-block" href="zodiac-2027.html?z=' + a.branch + '">2027 ' + a.animal + '띠 운세 보기 ✦</a>' +
        '<a class="btn btn-ghost btn-block" href="index.html#form-section">내 사주 여덟 글자로 정확히 보기</a>' +
      '</div>' +
    '</div>';
  }

  var current = null;

  function render(year, userAction) {
    var out = qs('#sj-result');
    if (!out) return;
    if (!year || year < 1930 || year > 2027) {
      out.innerHTML = '<div class="sj-hint">출생연도를 고르면 2027년 삼재·아홉수 결과가 여기에 바로 나와요.</div>';
      return;
    }
    current = year;
    var a = assess(year);
    out.innerHTML = resultHtml(a);
    try { global.localStorage.setItem('sj-birth-year', String(year)); } catch (e) { }
    try {
      var url = global.location.pathname + '?y=' + year;
      global.history.replaceState(null, '', url);
    } catch (e) { }
    Array.prototype.forEach.call(doc.querySelectorAll('.sj-quick button[data-y], .sj-spot button[data-y]'), function (b) {
      b.classList.toggle('on', +b.getAttribute('data-y') === year);
    });
    if (userAction) track('samjae_year_select', { year: year, zodiac: a.animal, overlap: a.overlap });
  }

  function init() {
    var sel = qs('#sj-year');
    if (!sel) return;
    var out = ['<option value="">출생연도 선택</option>'];
    for (var y = 2027; y >= 1930; y--) {
      out.push('<option value="' + y + '">' + y + '년생 · ' + animalOf(y) + '띠</option>');
    }
    sel.innerHTML = out.join('');

    var fromUrl = null;
    try {
      var q = new URLSearchParams(global.location.search).get('y');
      if (q && +q >= 1930 && +q <= 2027) fromUrl = +q;
    } catch (e) { }
    var saved = null;
    try {
      var s = global.localStorage.getItem('sj-birth-year');
      if (s && +s >= 1930 && +s <= 2027) saved = +s;
    } catch (e) { }

    var start = fromUrl !== null ? fromUrl : saved;
    if (start !== null) sel.value = String(start);
    render(start, false);

    sel.addEventListener('change', function () {
      var v = sel.value ? +sel.value : null;
      render(v, true);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.sj-quick button[data-y], .sj-spot button[data-y]'), function (b) {
      b.addEventListener('click', function () {
        var v = +b.getAttribute('data-y');
        sel.value = String(v);
        render(v, true);
      });
    });
  }

  if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else if (doc) init();

  global.Samjae2027 = {
    YEAR: YEAR, ANIMALS: ANIMALS, JI_H: JI_H, GROUPS: GROUPS, STAGES: STAGES,
    branchOf: branchOf, animalOf: animalOf, yearName: yearName, yearNameKo: yearNameKo,
    samjaeOf: samjaeOf, ahopsuOf: ahopsuOf, assess: assess
  };
})(typeof window !== 'undefined' ? window : this);

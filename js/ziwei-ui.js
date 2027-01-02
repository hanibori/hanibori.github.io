/* ============================================================
   운세도사 · 자미두수 명반 화면 (ziwei-ui.js)
   - 입력 폼 → 명반 계산 → 웹툰 컷 → 12궁 명반 → 종합정리본 → 심층 리포트
   - 계산과 문장은 js/ziwei.js, 컷 무대는 js/story.js 가 맡는다
   ============================================================ */
(function (global) {
  'use strict';

  var doc = document;
  var Z = global.Ziwei;
  var PROFILE_KEY = 'ziwei-profile';
  var SHARE_URL = 'https://hanibori.github.io/ziwei.html';
  var TINT = { gold: 'gold', jade: 'jade', blue: 'blue', steel: 'steel', rose: 'rose', sand: 'sand', crimson: 'crimson', violet: 'violet' };
  var current = null;

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad(n) { return String(n).length < 2 ? '0' + n : String(n); }

  /* ---------------- 입력 폼 ---------------- */
  function fillYears() {
    var sel = $('#year');
    var out = [];
    for (var y = 1900; y <= 2035; y++) out.push('<option value="' + y + '">' + y + '년</option>');
    sel.innerHTML = out.join('');
    sel.value = '1999';
  }
  function fillMonths() {
    var out = [];
    for (var m = 1; m <= 12; m++) out.push('<option value="' + m + '">' + m + '월</option>');
    $('#month').innerHTML = out.join('');
    $('#month').value = '1';
  }
  function daysIn(y, m, lunar, leap) {
    if (lunar && global.Saju) {
      var row = null, t = global.LUNAR_TABLE || [];
      for (var i = 0; i < t.length; i++) if (t[i].y === y) row = t[i];
      if (row) {
        var seq = [], k;
        for (k = 1; k <= 12; k++) {
          seq.push({ m: k, leap: false });
          if (row.leap === k) seq.push({ m: k, leap: true });
        }
        for (k = 0; k < seq.length; k++) {
          if (seq[k].m === m && seq[k].leap === !!leap) {
            return row.len.charAt(k) === '3' ? 30 : 29;
          }
        }
      }
      return 29;
    }
    return new Date(y, m, 0).getDate();
  }
  function fillDays() {
    var y = +$('#year').value, m = +$('#month').value;
    var lunar = $('#cal-seg .on').getAttribute('data-cal') === 'lunar';
    var leap = $('#leap').checked;
    var n = daysIn(y, m, lunar, leap);
    var cur = +$('#day').value || 1;
    var out = [];
    for (var d = 1; d <= n; d++) out.push('<option value="' + d + '">' + d + '일</option>');
    $('#day').innerHTML = out.join('');
    $('#day').value = String(Math.min(cur, n));
  }
  function fillTime() {
    var out = ['<option value="">시 모름</option>'];
    var names = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
    for (var i = 0; i < 12; i++) {
      var h0 = (i * 2 + 23) % 24;
      var h1 = (i * 2 + 1) % 24;
      out.push('<option value="' + (i * 2) + '">' + names[i] + '시 (' + pad(h0) + '~' + pad(h1) + '시)</option>');
    }
    $('#hour').innerHTML = out.join('');
    var mo = [];
    for (var mm = 0; mm < 60; mm += 10) mo.push('<option value="' + mm + '">' + pad(mm) + '분</option>');
    $('#minute').innerHTML = mo.join('');
  }

  function bindForm() {
    $$('#cal-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#cal-seg button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        $('#leap-wrap').hidden = b.getAttribute('data-cal') !== 'lunar';
        $('#cal-hint').textContent = b.getAttribute('data-cal') === 'lunar'
          ? '음력 생일을 그대로 넣으면 돼. 윤달이면 윤달도 체크하고. 1900~2035년 지원.'
          : '주민등록상 생일 그대로 넣으면 돼. 자미두수는 이걸 음력으로 바꿔서 명반을 세워.';
        fillDays();
      });
    });
    $$('#gender-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#gender-seg button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    ['#year', '#month', '#leap'].forEach(function (s) {
      $(s).addEventListener('change', fillDays);
    });
    $('#hour').addEventListener('change', function () {
      $('#minute').disabled = $('#hour').value === '';
    });
    $('#zw-form').addEventListener('submit', function (e) {
      e.preventDefault();
      run();
    });
  }

  function readForm() {
    return {
      name: $('#name').value.trim(),
      calendar: $('#cal-seg .on').getAttribute('data-cal'),
      leap: $('#leap').checked,
      year: +$('#year').value,
      month: +$('#month').value,
      day: +$('#day').value,
      hour: $('#hour').value === '' ? null : +$('#hour').value,
      minute: +$('#minute').value || 0,
      gender: $('#gender-seg .on').getAttribute('data-g')
    };
  }
  function saveProfile(p) {
    try { global.localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) { }
  }

  /* 링크로 명반을 다시 열 수 있게 주소에 입력값을 남긴다 */
  function chartQuery(p, withName) {
    var q = [];
    q.push('y=' + p.year, 'm=' + p.month, 'd=' + p.day);
    q.push('cal=' + p.calendar, 'g=' + p.gender);
    if (p.leap) q.push('leap=1');
    if (p.hour !== null && p.hour !== undefined && p.hour !== '') q.push('h=' + p.hour, 'mi=' + (p.minute || 0));
    if (withName && p.name) q.push('n=' + encodeURIComponent(p.name));
    return q.join('&');
  }
  function syncURL(p) {
    try {
      var q = chartQuery(p, false);
      global.history.replaceState(null, '', global.location.pathname + '?' + q);
    } catch (e) { }
  }
  function readParams() {
    var sp;
    try { sp = new global.URLSearchParams(global.location.search); } catch (e) { return null; }
    if (!sp.get('y') || !sp.get('m') || !sp.get('d')) return null;
    var o = {
      year: +sp.get('y'), month: +sp.get('m'), day: +sp.get('d'),
      calendar: sp.get('cal') === 'lunar' ? 'lunar' : 'solar',
      leap: sp.get('leap') === '1',
      gender: sp.get('g') === 'f' ? 'f' : 'm',
      hour: sp.get('h') === null || sp.get('h') === '' ? null : +sp.get('h'),
      minute: +sp.get('mi') || 0,
      name: sp.get('n') ? sp.get('n') : ''
    };
    if (!(o.year >= 1900 && o.year <= 2035 && o.month >= 1 && o.month <= 12 && o.day >= 1 && o.day <= 31)) return null;
    return o;
  }
  function applyParamToForm(p) {
    if (p.name) $('#name').value = p.name;
    $$('#cal-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cal') === p.calendar); });
    $('#leap-wrap').hidden = p.calendar !== 'lunar';
    $('#leap').checked = !!p.leap;
    $('#cal-hint').textContent = p.calendar === 'lunar'
      ? '음력 생일을 그대로 넣으면 돼. 윤달이면 윤달도 체크하고. 1900~2035년 지원.'
      : '주민등록상 생일 그대로 넣으면 돼. 자미두수는 이걸 음력으로 바꿔서 명반을 세워.';
    $('#year').value = String(p.year);
    $('#month').value = String(p.month);
    fillDays();
    $('#day').value = String(p.day);
    $$('#gender-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === p.gender); });
    if (p.hour !== null && p.hour !== undefined) {
      $('#hour').value = String(p.hour);
      $('#minute').value = String(p.minute || 0);
      $('#minute').disabled = false;
    }
  }
  function readProfile() {
    try {
      var raw = global.localStorage.getItem(PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function applyProfile(p) {
    if (!p) return;
    if (p.name) $('#name').value = p.name;
    $$('#cal-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cal') === p.calendar); });
    $('#leap-wrap').hidden = p.calendar !== 'lunar';
    $('#leap').checked = !!p.leap;
    if (p.year) $('#year').value = String(p.year);
    if (p.month) $('#month').value = String(p.month);
    fillDays();
    if (p.day) $('#day').value = String(p.day);
    $$('#gender-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === p.gender); });
    if (p.hour !== null && p.hour !== undefined && p.hour !== '') {
      $('#hour').value = String(p.hour);
      $('#minute').value = String(p.minute || 0);
      $('#minute').disabled = false;
    }
  }

  /* ---------------- 결과 ---------------- */
  function run() {
    var opt = readForm();
    var chart = Z.build(opt);
    var errBox = $('#zw-error');
    if (chart.error) {
      errBox.textContent = chart.error;
      errBox.hidden = false;
      return;
    }
    errBox.hidden = true;
    current = chart;
    saveProfile(opt);
    syncURL(opt);
    var res = $('#zw-result');
    res.hidden = false;
    /* 결과가 열린 뒤 애드센스 자리 채우기 (js/ads.js enabled=true 일 때만) */
    if (global.Ads) setTimeout(function () { global.Ads.mount(res); }, 0);

    renderStage(chart);
    renderSecretLock(chart);
    renderBoard(chart);
    renderDigest(chart);
    renderReport(chart);
    bindResultActions(chart);

    /* 입력 폼은 접어서 결과를 비켜준다 */
    var fs = $('#zw-form-sec');
    if (fs) fs.classList.add('is-done');
    setTimeout(function () {
      var top = $('#zw-stage').getBoundingClientRect().top + global.pageYOffset - 56;
      global.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 60);
  }

  /* 시크릿 잠금 — 재백궁·대한·유년을 한 장에 */
  function renderSecretLock(chart) {
    var host = $('#zw-lock');
    if (!host || !global.Dreamy || !global.Dreamy.lockHTML) return;
    var d = Z.digest(chart);
    var y0 = d.years && d.years[0], y1 = d.years && d.years[1];
    host.innerHTML = global.Dreamy.lockHTML({
      kicker: 'SECRET PALACE · 잠금',
      title: '네 재백궁에서 돈이 새는 자리',
      lead: '열두 칸 중 딱 한 칸이 돈의 구멍이야. 그 칸과 지금 대한, 2027 유년을 겹쳐서 볼게.',
      lines: [
        '명궁과 재백궁이 부딪히는 자리',
        '지금 대한이 끝나고 다음 판이 열리는 나이',
        '2027년에 새로 붙는 사화'
      ],
      secretTitle: '이 명반만의 시크릿 타이밍',
      secretItems: [
        '지금 대한 — ' + d.dahan,
        y0 ? (y0.year + ' — ' + y0.line) : '',
        y1 ? (y1.year + ' — ' + y1.line) : '',
        '조심할 자리 — ' + (d.warn && d.warn[0] ? d.warn[0] : '명궁 삼방의 살성부터')
      ].filter(Boolean),
      voiceKey: 'lock-total'
    });
    global.Dreamy.bindLocks(host);
  }

  /* [ SYSTEM ] 정밀 리포트 헤드 — 캐릭터 없이 명반 요약만 */
  function renderStage(chart) {
    var host = $('#zw-stage');
    if (!host) return;
    var g = chart.guardian || {};
    var d = Z.digest(chart);
    var dahan = chart.dahan && chart.dahan[chart.curDahan] ? chart.dahan[chart.curDahan] : null;
    host.innerHTML = '<section class="sys-head">' +
      '<div class="sys-head-k">[ SYSTEM // 정밀 자미두수 리포트 ]</div>' +
      '<h2 class="sys-head-t">' + (chart.input.name ? esc(chart.input.name) + '님의 ' : '내 ') + '명반</h2>' +
      (d && d.oneLine ? '<p class="sys-head-lead">' + esc(d.oneLine) + '</p>' : '') +
      '<div class="sys-head-chips">' +
      '<span>명궁 ' + esc(chart.ming.ganji) + '</span>' +
      (g.name ? '<span>수호 ' + esc(g.name) + '</span>' : '') +
      '<span>' + esc(chart.bureau ? chart.bureau.name : '') + '</span>' +
      '<span>격국 ' + esc(chart.pattern ? chart.pattern.name : '') + '</span>' +
      (dahan ? '<span>' + esc(chart.age) + '세 · ' + esc(dahan.roleName) + '</span>' : '') +
      '</div></section>';
  }

  function scrollTo(sel) {
    var el = $(sel);
    if (!el) return;
    var y = el.getBoundingClientRect().top + global.pageYOffset - 52;
    global.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  /* 12궁 명반 — 사·오·미·신 / 진 … 유 / 묘 … 술 / 인·축·자·해 */
  var CELL_POS = [
    [5, 0, 0], [6, 0, 1], [7, 0, 2], [8, 0, 3],
    [4, 1, 0], [9, 1, 3],
    [3, 2, 0], [10, 2, 3],
    [2, 3, 0], [1, 3, 1], [0, 3, 2], [11, 3, 3]
  ];

  function starHTML(m, tiny) {
    var meta = Z.STAR[m.name] || {};
    var tint = TINT[meta.tint] || 'gold';
    return '<span class="zw-star zw-t-' + tint + '">' + esc(m.name) +
      '<i class="zw-br">' + (Z.BRIGHT_KO[m.bright] || '') + '</i>' +
      (m.sihua ? '<b class="zw-shk zw-shk--' + m.sihua + '">' + m.sihua + '</b>' : '') + '</span>';
  }

  function cellHTML(p, chart) {
    var mains = p.mains;
    var borrow = '';
    if (!mains.length && p.borrowed && p.borrowed.length) {
      borrow = '<span class="zw-c-borrow">차성 ' + p.borrowed.slice(0, 2).map(function (m) {
        return esc(m.name) + '<i>' + (Z.BRIGHT_KO[m.bright] || '') + '</i>';
      }).join('·') + '</span>';
    }
    var out = '';
    out += '<button type="button" class="zw-cell' + (p.isMing ? ' is-ming' : '') + (p.isShen ? ' is-shen' : '') + '" data-idx="' + p.idx + '" aria-label="' + esc(p.roleName + ' ' + p.ganji) + '">';
    out += '<span class="zw-c-role">' + esc(p.roleName.replace('궁', '') + (p.isShen ? '·신' : '')) + '<i>' + esc(Z.JI[p.idx]) + '</i></span>';
    out += '<span class="zw-c-stars">' + (mains.length ? mains.slice(0, 2).map(function (m) { return starHTML(m); }).join('') : '<span class="zw-empty">무주성</span>' + borrow) + '</span>';
    var extra = p.minors.length;
    out += '<span class="zw-c-foot">' + esc(p.ganji) + (extra ? '<i>+' + extra + '</i>' : '') + '</span>';
    out += '</button>';
    return out;
  }

  function renderBoard(chart) {
    var host = $('#zw-board');
    var cells = CELL_POS.map(function (pos) {
      var p = chart.palaces[pos[0]];
      var html = cellHTML(p, chart);
      return html.replace('<button ', '<button style="grid-row:' + (pos[1] + 1) + ';grid-column:' + (pos[2] + 1) + '" ');
    }).join('');
    var d = chart.dahan[chart.curDahan];
    var y0 = chart.years && chart.years[0], y1 = chart.years && chart.years[1];
    var center =
      '<div class="zw-center">' +
      '<div class="zw-c-name">' + (chart.input.name ? esc(chart.input.name) : '나의 명반') + '</div>' +
      '<div class="zw-c-meta">음력 ' + chart.lunar.y + '.' + chart.lunar.m + '.' + chart.lunar.d +
      (chart.lunar.leap ? '(윤)' : '') + ' · ' + chart.hourName + (chart.hourKnown ? '' : '(모름·오시 기준)') + ' · ' +
      chart.yinYang + (chart.input.gender === 'f' ? '녀' : '남') + (chart.leapAdjusted ? ' · 윤달→' + chart.monthUsed + '월' : '') + '</div>' +
      '<div class="zw-c-rows">' +
      '<div><span>명궁</span><b>' + esc(chart.ming.ganji) + '</b></div>' +
      '<div><span>신궁</span><b>' + esc(chart.shen.roleName) + '</b></div>' +
      '<div><span>수호</span><b>' + esc(chart.guardian.name + ' · ' + chart.guardian.title) + '</b></div>' +
      '<div><span>오행국</span><b>' + esc(chart.bureau.name) + '</b></div>' +
      '<div><span>자미성</span><b>' + esc(Z.JI[chart.ziweiIdx]) + '궁</b></div>' +
      '<div><span>격국</span><b>' + esc(chart.pattern.name) + '</b></div>' +
      '</div>' +
      '<div class="zw-c-dahan">지금 ' + chart.age + '세 · ' + esc(d.roleName) + ' ' + d.startAge + '~' + d.endAge + '세' +
      (y0 ? '<br>유년 ' + y0.year + ' ' + esc(y0.palace.roleName.replace('궁', '')) + ' · ' + y1.year + ' ' + esc(y1.palace.roleName.replace('궁', '')) : '') +
      '</div>' +
      '</div>';
    host.innerHTML = cells + center;
    $$('.zw-cell', host).forEach(function (b) {
      b.addEventListener('click', function () { selectPalace(chart, +b.getAttribute('data-idx')); });
    });
    $('#zw-board').setAttribute('data-ready', '1');
    selectPalace(chart, chart.mingIdx);
  }

  /* 궁을 고르면 본궁·삼합 두 곳·대궁(삼방사정)이 함께 밝아진다 */
  function selectPalace(chart, idx) {
    var host = $('#zw-board');
    var sf = Z.sanfangIdxs(idx);
    var dae = (idx + 6) % 12;
    $$('.zw-cell', host).forEach(function (x) {
      var i = +x.getAttribute('data-idx');
      x.classList.toggle('on', i === idx);
      x.classList.toggle('sf-self', i === idx);
      x.classList.toggle('sf-dae', i === dae);
      x.classList.toggle('sf-sam', i !== idx && i !== dae && sf.indexOf(i) >= 0);
      x.classList.toggle('sf-hl', sf.indexOf(i) >= 0);
    });
    showPalace(chart, idx);
  }

  function showPalace(chart, idx) {
    var p = chart.palaces[idx];
    var box = $('#zw-palace-detail');
    if (!box) return;
    var mains = p.mains.length ? p.mains : (p.borrowed || []);
    var sh = chart.sihua.filter(function (s) { return s.palace === idx; });
    var cs = chart.changsheng.filter(function (x) { return x.idx === idx; })[0];
    var bs = chart.boshi.filter(function (x) { return x.idx === idx; })[0];
    var dh = chart.dahan.filter(function (x) { return x.idx === idx; })[0];
    var isCurDahan = dh && dh.no === chart.dahan[chart.curDahan].no;
    var minors = p.minors.map(function (m) {
      var meta = Z.MINOR[m.name] || {};
      return '<span class="zw-min zw-min--' + (meta.kind || 'misc') + '">' + esc(meta.label || m.name) + (m.sihua ? '<b class="zw-shk zw-shk--' + m.sihua + '">' + m.sihua + '</b>' : '') + '</span>';
    }).join('');
    var html = '';
    html += '<div class="zw-d-head"><b>' + esc(p.roleName) + '</b><span>' + esc(p.ganjiHanja) + ' · ' + esc(p.ganji) + '</span>' +
      (p.isMing ? '<em>명궁</em>' : '') + (p.isShen ? '<em>신궁</em>' : '') + (isCurDahan ? '<em>현재 대한</em>' : '') + '</div>';
    html += '<div class="zw-d-stars">' + (mains.length
      ? (p.mains.length ? '' : '<p class="zw-d-none">이 궁은 주성이 비어 있어, 맞은편 ' + '대궁(' + Z.JI[(idx + 6) % 12] + '궁)의 별을 빌려 읽어요. 아래 밝기는 이 궁 자리에서의 밝기예요.</p>') + mains.map(function (m) {
        var meta = Z.STAR[m.name] || {};
        return '<div class="zw-d-star"><b class="zw-t-' + (TINT[meta.tint] || 'gold') + '">' + esc(m.name) + '</b>' +
          '<i>' + esc(Z.BRIGHT_KO[m.bright] || '') + (m.borrowed ? ' · 대궁 ' + esc(Z.JI[m.from]) + '에서 차성' : '') + '</i>' +
          '<p>' + esc(meta.one || '') + '</p></div>';
      }).join('')
      : '<p class="zw-d-none">주성이 없는 자리예요.</p>') + '</div>';
    if (minors) html += '<div class="zw-d-minors">' + minors + '</div>';
    var sf = Z.sanfangIdxs(idx);
    var sfHtml = sf.map(function (i) {
      var q = chart.palaces[i];
      var tag = i === idx ? '본궁' : (i === (idx + 6) % 12 ? '대궁' : '삼합');
      return '<button type="button" class="zw-sf' + (i === idx ? ' is-self' : '') + '" data-sf="' + i + '">' +
        '<span>' + esc(q.roleName) + '<i>' + tag + '</i></span>' +
        '<b>' + esc(Z.JI[i] + ' · ' + ((q.mains.length ? q.mains : (q.borrowed || [])).map(function (m) { return m.name; }).join('·') || '무주성')) + '</b></button>';
    }).join('');
    html += '<div class="zw-d-sf"><div class="zw-d-sf-head">삼방사정 <span>누르면 그 궁으로 옮겨 가요</span></div><div class="zw-d-sf-list">' + sfHtml + '</div></div>';
    var rows = [];
    if (sh.length) rows.push('<div><span>사화</span><b>' + sh.map(function (s) { return s.star + ' ' + Z.SIHUA_KO[s.type]; }).join(' · ') + '</b></div>');
    if (cs) rows.push('<div><span>12신</span><b>' + cs.name + (bs ? ' · ' + bs.name : '') + '</b></div>');
    if (dh) rows.push('<div><span>대한</span><b>' + dh.startAge + '~' + dh.endAge + '세' + (isCurDahan ? ' (지금)' : '') + '</b></div>');
    var yhits = (chart.years || []).map(function (y) {
      var isYear = y.idx === idx;
      var s = y.sihua.filter(function (x) { return x.idx === idx; }).map(function (x) { return x.star + Z.SIHUA_SHORT[x.type]; });
      if (!isYear && !s.length) return null;
      return '<div><span>' + y.year + '</span><b>' + (isYear ? '유년 명궁' : '') + (isYear && s.length ? ' · ' : '') + (s.length ? '유년 사화 ' + s.join('·') : '') + '</b></div>';
    }).filter(Boolean).join('');
    if (yhits) rows.push(yhits);
    if (rows.length) html += '<div class="zw-d-rows">' + rows.join('') + '</div>';
    box.innerHTML = html;
    $$('.zw-sf', box).forEach(function (b) {
      b.addEventListener('click', function () { selectPalace(chart, +b.getAttribute('data-sf')); });
    });
  }

  function renderDigest(chart) {
    var d = Z.digest(chart);
    var g = chart.guardian;
    var host = $('#zw-digest');
    host.innerHTML =
      '<div class="card zwdg">' +
      '<div class="zwdg-head"><span class="zwdg-kicker">한 장 정리</span><h3>내 자미두수 명반</h3>' +
      '<p class="zwdg-line">' + esc(d.oneLine) + '</p></div>' +
      '<div class="zwdg-guard zwdg-guard--text"><span><b>' + esc(g.name) + '</b><i>' + esc(g.title) + '</i><em>' + esc(g.sentence) + '</em></span></div>' +
      '<div class="chips">' + d.keywords.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div>' +
      '<div class="zwdg-pat"><div class="zwdg-pat-top"><b>' + esc(d.pattern.name) + '</b><em>' + esc(d.pattern.grade) + '(' + esc(d.pattern.gradeKo) + ')</em></div><p>' + esc(d.pattern.why) + '</p></div>' +
      '<div class="zwdg-grid">' +
      '<div class="zwdg-box zwdg-good"><h4>이 명반의 강점</h4><ul>' + d.good.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="zwdg-box zwdg-warn"><h4>조심할 자리</h4><ul>' + d.warn.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="zwdg-years">' + d.years.map(function (y) { return '<div><b>' + esc(y.year) + '</b><span>' + esc(y.line) + '</span></div>'; }).join('') + '</div>' +
      '<div class="zwdg-foot">' +
      '<span><i>명궁</i>' + esc(d.ming.star) + '</span>' +
      '<span><i>신궁</i>' + esc(d.ming.shen) + '</span>' +
      '<span><i>오행국</i>' + esc(d.ming.bureau) + '</span>' +
      '<span><i>격국</i>' + esc(d.pattern.name) + '</span>' +
      '<span><i>현재 대한</i>' + esc(d.dahan) + '</span>' +
      '</div>' +
      '<div class="zwdg-sihua">' + d.sihua.map(function (x) { return '<span class="zw-shb zw-shb--' + x.split(' ')[0] + '">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '</div>';
  }

  function renderReport(chart) {
    var r = Z.report(chart);
    var host = $('#zw-report');
    var html = '';
    html += '<div class="report-head">' +
      '<div class="report-kicker">DEEP READING</div>' +
      '<h3>자미두수 심층 리포트 ' + r.sections.length + '가지</h3>' +
      '<p>명궁·신궁·재백·관록·부처·복덕·대한·사화·삼방사정을 겹쳐 읽은 풀이입니다. 약 ' +
      r.totalChars.toLocaleString('ko-KR') + '자, 읽는 시간 약 ' + r.readMin + '분.</p>' +
      '<div class="report-tools"><button type="button" class="btn btn-ghost btn-sm" id="zw-toggle-all">전체 펼치기</button></div>' +
      '</div>';
    html += r.sections.map(function (s, i) {
      var body = '<p class="deep-lead">' + esc(s.lead) + '</p>' +
        s.paras.map(function (p) {
          return '<div class="deep-para"><h4>' + esc(p.h) + '</h4><p>' + esc(p.t) + '</p></div>';
        }).join('');
      return '<article class="card deep-sec' + (i === 0 ? ' open' : '') + '" id="zw-sec-' + s.key + '">' +
        '<button type="button" class="deep-head" aria-expanded="' + (i === 0 ? 'true' : 'false') + '">' +
        '<span class="deep-no">' + s.no + '</span>' +
        '<span class="deep-titlewrap"><span class="deep-title">' + esc(s.title) + '</span>' +
        '<span class="deep-tag">' + esc(s.lead) + '</span></span>' +
        '<span class="deep-meta">' + s.chars + '자</span>' +
        '<span class="deep-toggle" aria-hidden="true"></span></button>' +
        '<div class="deep-body">' + body + '</div></article>';
    }).join('');
    html += '<p class="note">자미두수는 태어난 달과 시각으로 열두 궁에 별을 얹어 읽는 명리학의 한 갈래입니다. 이 명반은 음력 생일과 시진으로 계산했고, 태어난 시각을 모르면 오시(정오)로 세웠습니다.' + (chart.leapAdjusted ? ' 윤달 ' + chart.lunar.d + '일생이라 다음 달(' + chart.monthUsed + '월)로 세웠습니다.' : '') + ' 같은 생일이라도 시각이 다르면 명궁과 신궁이 달라지니 참고로만 봐 주세요.</p>';
    host.innerHTML = html;

    $$('.deep-sec .deep-head', host).forEach(function (head) {
      head.addEventListener('click', function () {
        var sec = head.parentNode;
        var open = sec.classList.toggle('open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    var all = $('#zw-toggle-all');
    if (all) all.addEventListener('click', function () {
      var openAll = !$$('.deep-sec', host).every(function (s) { return s.classList.contains('open'); });
      $$('.deep-sec', host).forEach(function (s) {
        s.classList.toggle('open', openAll);
        var h = $('.deep-head', s);
        if (h) h.setAttribute('aria-expanded', openAll ? 'true' : 'false');
      });
      all.textContent = openAll ? '전체 접기' : '전체 펼치기';
    });
  }

  function shareText(chart) {
    var s = chart.palaces[chart.mingIdx];
    var main = (s.mains.length ? s.mains : (s.borrowed || [])).map(function (m) { return m.name; }).join('·') || '무주성';
    var nm = chart.input.name ? chart.input.name + '의' : '내';
    var y0 = chart.years && chart.years[0];
    var detail = '음력 ' + chart.lunar.m + '.' + chart.lunar.d + ' ' + chart.hourName + ' · ' + chart.bureau.name +
      '\n명궁 ' + s.ganji + ' · ' + main +
      '\n수호 ' + chart.guardian.name + ' · ' + chart.guardian.title +
      '\n격국 ' + chart.pattern.name + '(' + chart.pattern.gradeKo + ')' +
      (y0 ? '\n' + y0.year + ' 유년 명궁 ' + y0.palace.roleName : '') +
      '\n사화 ' + chart.sihua.map(function (x) { return x.star + x.type; }).join(' ');
    return '🔮 ' + nm + ' 자미두수 명반 — 너도 3초면 볼 수 있어\n' + detail + '\n' + SHARE_URL;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    if (!t) { t = doc.createElement('div'); t.id = 'toast'; t.className = 'toast'; doc.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copyText(text, msg) {
    function fallback() {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand('copy'); toast(msg || '복사했어요'); } catch (e) { toast('복사에 실패했어요'); }
      doc.body.removeChild(ta);
    }
    if (global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(function () { toast(msg || '복사했어요'); }, fallback);
    } else fallback();
  }

  /* AI에게 물어보기 — 자미두수 명반 요약 텍스트 */
  function zwSummaryText(chart) {
    var Z = global.Ziwei || {};
    var L = [];
    var nm = chart.input && chart.input.name ? chart.input.name : '';
    var d = Z.digest ? Z.digest(chart) : null;
    var curD = chart.dahan && chart.dahan[chart.curDahan] ? chart.dahan[chart.curDahan] : null;
    L.push('아래는 내 자미두수 명반(紫微斗數)이야. 자미두수의 규칙(명궁·삼방사정·사화·대한·유년)으로 내 성격과 강점, 조심할 점, 재물·관계·일의 흐름을 분석해 줘.');
    L.push('');
    L.push('[기본 정보]');
    if (nm) L.push('- 이름: ' + nm);
    L.push('- 성별: ' + (chart.input.gender === 'f' ? '여성' : '남성') + ' · ' + chart.yinYang + chart.animal + '띠 · ' + chart.yearGanji + '년');
    L.push('- 양력: ' + chart.solar.y + '.' + chart.solar.m + '.' + chart.solar.d + ' / 음력: ' + chart.lunar.y + '.' + chart.lunar.m + '.' + chart.lunar.d + (chart.lunar.leap ? '(윤)' : '') + ' · ' + chart.hourName + (chart.hourKnown ? '' : '(시각 모름 · 오시 기준)'));
    L.push('- 오행국: ' + chart.bureau.name + ' · 명궁: ' + chart.ming.ganjiHanja + '(' + chart.ming.ganji + ') · 신궁: ' + chart.shen.roleName + '(' + chart.shen.ganji + ')');
    var mingStars = (chart.ming.mains && chart.ming.mains.length) ? chart.ming.mains : (chart.ming.borrowed || []);
    L.push('- 명궁 주성: ' + (mingStars.length ? mingStars.map(function (m) { return m.name + '(' + (Z.BRIGHT_KO ? Z.BRIGHT_KO[m.bright] || '' : '') + ')' + (m.borrowed ? ' [대궁 차성]' : '') + (m.sihua ? ' ' + m.sihua : ''); }).join('·') : '무주성'));
    L.push('- 자미성: ' + (Z.JI ? Z.JI[chart.ziweiIdx] : chart.ziweiIdx) + '궁 · 천부성: ' + (Z.JI ? Z.JI[chart.tianfuIdx] : chart.tianfuIdx) + '궁 · 명주 ' + chart.mingzhu + ' · 신주 ' + chart.shenzhu);
    if (chart.pattern) L.push('- 격국: ' + chart.pattern.name + '(' + (chart.pattern.hanja || '') + ') ' + chart.pattern.gradeKo + ' — ' + (chart.pattern.why || ''));
    if (chart.guardian) L.push('- 명궁 수호: ' + chart.guardian.name + ' · ' + chart.guardian.title);
    L.push('');
    L.push('[12궁 명반 · 지지 자~해 순]');
    chart.palaces.forEach(function (p) {
      var mains = p.mains && p.mains.length ? p.mains : (p.borrowed || []);
      var s = mains.length
        ? mains.map(function (m) { return m.name + '(' + (Z.BRIGHT_KO ? Z.BRIGHT_KO[m.bright] || '' : '') + ')' + (m.sihua ? ' ' + m.sihua : '') + (m.borrowed ? '←대궁' : '') + ''; }).join('·')
        : '무주성';
      var mi = (p.minors || []).map(function (m) {
        var meta = (Z.MINOR && Z.MINOR[m.name]) || {};
        return (meta.label || m.name) + (m.sihua ? ' ' + m.sihua : '');
      });
      L.push('- ' + p.ganjiHanja + '(' + (Z.JI ? Z.JI[p.idx] : '') + '궁 자리) ' + p.roleName + ': ' + s + (mi.length ? ' / 보좌성: ' + mi.join('·') : ''));
    });
    L.push('');
    L.push('[생년 사화]');
    L.push('- ' + (chart.sihua || []).map(function (s) {
      var pal = chart.palaces[s.palace];
      return (Z.SIHUA_KO ? Z.SIHUA_KO[s.type] : s.type) + ' ' + s.star + ' → ' + (pal ? pal.roleName : '');
    }).join(' · '));
    L.push('');
    L.push('[대한]');
    L.push('- 지금 ' + chart.age + '세 · ' + (curD ? curD.no + '번째 대한 ' + curD.ganji + ' (' + curD.roleName + ', ' + curD.startAge + '~' + curD.endAge + '세)' : '대한 전') + (chart.dahanForward ? ' · 순행' : ' · 역행'));
    L.push('- 대한 흐름: ' + (chart.dahan || []).map(function (x) { return x.no + '.' + x.ganji + '(' + x.roleName + ' ' + x.startAge + '~' + x.endAge + ')'; }).join(' → '));
    L.push('');
    L.push('[유년]');
    (chart.years || []).forEach(function (y) {
      var sh = (y.sihua || []).map(function (x) { var pal = chart.palaces[x.idx]; return x.star + (Z.SIHUA_SHORT ? Z.SIHUA_SHORT[x.type] : x.type) + '(' + (pal ? pal.roleName : '') + ')'; });
      L.push('- ' + y.year + ' ' + y.ganji + '년: 유년 명궁 ' + y.palace.roleName + ' — ' + (y.stars || '무주성') + (sh.length ? ' / 유년 사화: ' + sh.join(' · ') : ''));
    });
    L.push('');
    L.push('위 명반을 바탕으로 ① 타고난 성격의 강점과 조심할 패턴 ② 재물·일에서 힘이 붙는 자리 ③ 관계와 인연의 흐름 ④ 지금 대한과 2027 정미년에 특히 신경 쓸 부분을 알려줘.');
    return L.join('\n');
  }
  function shareChart(chart) {
    var text = shareText(chart);
    if (!global.navigator.share) { copyText(text, '복사됐어요! 카톡에 붙여넣어 보세요'); return; }
    try {
      var p = global.navigator.share({ title: '운세도사 — 자미두수 명반', text: text });
      if (p && p.catch) p.catch(function (err) { if (!err || err.name !== 'AbortError') copyText(text, '복사됐어요! 카톡에 붙여넣어 보세요'); });
    } catch (e) { copyText(text, '복사됐어요! 카톡에 붙여넣어 보세요'); }
  }

  function bindResultActions(chart) {
    var b1 = $('#zw-share'), b2 = $('#zw-copy'), b3 = $('#zw-again'), b5 = $('#zw-copy-summary');
    if (b1) b1.onclick = function () { shareChart(chart); };
    if (b2) b2.onclick = function () { copyText(SHARE_URL, '링크를 복사했어요. 카톡에 붙여넣어 보세요!'); };
    if (b5) b5.onclick = function () {
      copyText(zwSummaryText(chart), '명반 요약을 복사했어요. ChatGPT에 붙여넣어 보세요!');
      try { if (typeof global.gtag === 'function') global.gtag('event', 'ziwei_summary_copy'); } catch (e) { }
    };
    if (b3) b3.onclick = function () {
      $('#zw-result').hidden = true;
      $('#zw-form-sec').classList.remove('is-done');
      try { global.history.replaceState(null, '', global.location.pathname); } catch (e) { }
      scrollTo('#zw-form-sec');
    };
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    fillYears();
    fillMonths();
    fillDays();
    fillTime();
    bindForm();
    var fromURL = readParams();
    if (fromURL) {
      applyParamToForm(fromURL);
    } else {
      var p = readProfile();
      if (p) applyProfile(p);
    }
    $('#minute').disabled = $('#hour').value === '';
    if (fromURL) run();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  global.ZiweiUI = { run: run };
})(window);

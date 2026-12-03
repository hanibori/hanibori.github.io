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
  var CHARS = {
    doryeong: { name: '도령', face: 'assets/char-doryeong-face.webp?v=3', body: 'assets/char-doryeong.webp?v=3' },
    seonnyeo: { name: '선녀', face: 'assets/char-seonnyeo-face.webp?v=3', body: 'assets/char-seonnyeo.webp?v=3' },
    chic: { name: '역술가', face: 'assets/char-chic-face.webp?v=3', body: 'assets/char-chic.webp?v=3' }
  };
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
    $$('#zw-chars button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#zw-chars button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var key = b.getAttribute('data-char');
        $('#zw-head-char').src = CHARS[key].body;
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
      gender: $('#gender-seg .on').getAttribute('data-g'),
      char: ($('#zw-chars .on') || { getAttribute: function () { return 'chic'; } }).getAttribute('data-char')
    };
  }
  function saveProfile(p) {
    try { global.localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) { }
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
    if (p.char && CHARS[p.char]) {
      $$('#zw-chars button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-char') === p.char); });
      $('#zw-head-char').src = CHARS[p.char].body;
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
    var res = $('#zw-result');
    res.hidden = false;

    renderStage(chart);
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

  function renderStage(chart) {
    var host = $('#zw-stage');
    host.innerHTML = '';
    var story = Z.story(chart);
    try {
      global.Story.mount({
        host: host,
        cast: story.cast,
        role: story.role,
        beats: story.beats,
        onAction: function (runKey) {
          if (runKey === 'chart') scrollTo('#zw-board-sec');
          else if (runKey === 'report') scrollTo('#zw-report');
          else if (runKey === 'share') shareChart(chart);
        }
      });
    } catch (e) {
      host.innerHTML = '<p class="note">무대를 그리지 못했어요. 아래 명반과 리포트로 봐 주세요.</p>';
    }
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
    var mains = p.mains;   /* 무주성 궁은 빈 칸으로 두고, 대궁 별은 궁 상세에서 보여준다 */
    var out = '';
    out += '<button type="button" class="zw-cell' + (p.isMing ? ' is-ming' : '') + (p.isShen ? ' is-shen' : '') + '" data-idx="' + p.idx + '" aria-label="' + esc(p.roleName + ' ' + p.ganji) + '">';
    out += '<span class="zw-c-role">' + esc(p.roleName.replace('궁', '') + (p.isShen ? '·신' : '')) + '<i>' + esc(Z.JI[p.idx]) + '</i></span>';
    out += '<span class="zw-c-stars">' + (mains.length ? mains.slice(0, 2).map(function (m) { return starHTML(m); }).join('') : '<span class="zw-empty">무주성</span>') + '</span>';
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
    var center =
      '<div class="zw-center">' +
      '<div class="zw-c-name">' + (chart.input.name ? esc(chart.input.name) : '나의 명반') + '</div>' +
      '<div class="zw-c-meta">음력 ' + chart.lunar.y + '.' + chart.lunar.m + '.' + chart.lunar.d +
      (chart.lunar.leap ? '(윤)' : '') + ' · ' + chart.hourName + (chart.hourKnown ? '' : '(모름·오시 기준)') + ' · ' +
      chart.yinYang + (chart.input.gender === 'f' ? '녀' : '남') + '</div>' +
      '<div class="zw-c-rows">' +
      '<div><span>명궁</span><b>' + esc(chart.ming.ganji) + '</b></div>' +
      '<div><span>신궁</span><b>' + esc(chart.shen.roleName) + '</b></div>' +
      '<div><span>오행국</span><b>' + esc(chart.bureau.name) + '</b></div>' +
      '<div><span>자미성</span><b>' + esc(Z.JI[chart.ziweiIdx]) + '궁</b></div>' +
      '</div>' +
      '<div class="zw-c-dahan">지금 ' + chart.age + '세 · ' + esc(d.roleName) + ' ' + d.startAge + '~' + d.endAge + '세</div>' +
      '</div>';
    host.innerHTML = cells + center;
    $$('.zw-cell', host).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.zw-cell', host).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        showPalace(chart, +b.getAttribute('data-idx'));
      });
    });
    $('#zw-board').setAttribute('data-ready', '1');
    showPalace(chart, chart.mingIdx);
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
    var minors = p.minors.map(function (m) {
      var meta = Z.MINOR[m.name] || {};
      return '<span class="zw-min zw-min--' + (meta.kind || 'misc') + '">' + esc(meta.label || m.name) + (m.sihua ? '<b class="zw-shk zw-shk--' + m.sihua + '">' + m.sihua + '</b>' : '') + '</span>';
    }).join('');
    var html = '';
    html += '<div class="zw-d-head"><b>' + esc(p.roleName) + '</b><span>' + esc(p.ganjiHanja) + ' · ' + esc(p.ganji) + '</span>' +
      (p.isShen ? '<em>신궁</em>' : '') + '</div>';
    html += '<div class="zw-d-stars">' + (mains.length
      ? (p.mains.length ? '' : '<p class="zw-d-none">이 궁은 주성이 비어 있어, 맞은편 대궁의 별을 빌려 읽어요.</p>') + mains.map(function (m) {
        var meta = Z.STAR[m.name] || {};
        return '<div class="zw-d-star"><b class="zw-t-' + (TINT[meta.tint] || 'gold') + '">' + esc(m.name) + '</b>' +
          '<i>' + esc(Z.BRIGHT_KO[m.bright] || '') + (m.borrowed ? ' · 대궁 ' + esc(Z.JI[m.from]) + '궁' : '') + '</i>' +
          '<p>' + esc(meta.one || '') + '</p></div>';
      }).join('')
      : '<p class="zw-d-none">주성이 없는 자리예요.</p>') + '</div>';
    if (minors) html += '<div class="zw-d-minors">' + minors + '</div>';
    var rows = [];
    if (sh.length) rows.push('<div><span>사화</span><b>' + sh.map(function (s) { return s.star + ' ' + Z.SIHUA_KO[s.type]; }).join(' · ') + '</b></div>');
    if (cs) rows.push('<div><span>12신</span><b>' + cs.name + (bs ? ' · ' + bs.name : '') + '</b></div>');
    if (dh) rows.push('<div><span>대한</span><b>' + dh.startAge + '~' + dh.endAge + '세</b></div>');
    if (rows.length) html += '<div class="zw-d-rows">' + rows.join('') + '</div>';
    box.innerHTML = html;
  }

  function renderDigest(chart) {
    var d = Z.digest(chart);
    var host = $('#zw-digest');
    host.innerHTML =
      '<div class="card zwdg">' +
      '<div class="zwdg-head"><span class="zwdg-kicker">한 장 정리</span><h3>내 자미두수 명반</h3>' +
      '<p class="zwdg-line">' + esc(d.oneLine) + '</p></div>' +
      '<div class="chips">' + d.keywords.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') + '</div>' +
      '<div class="zwdg-grid">' +
      '<div class="zwdg-box zwdg-good"><h4>이 명반의 강점</h4><ul>' + d.good.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="zwdg-box zwdg-warn"><h4>조심할 자리</h4><ul>' + d.warn.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="zwdg-foot">' +
      '<span><i>명궁</i>' + esc(d.ming.star) + '</span>' +
      '<span><i>신궁</i>' + esc(d.ming.shen) + '</span>' +
      '<span><i>오행국</i>' + esc(d.ming.bureau) + '</span>' +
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
    html += '<p class="note">자미두수는 태어난 달과 시각으로 열두 궁에 별을 얹어 읽는 명리학의 한 갈래입니다. 이 명반은 음력 생일과 시진으로 계산했고, 태어난 시각을 모르면 오시(정오)로 세웠습니다. 같은 생일이라도 시각이 다르면 명궁과 신궁이 달라지니 참고로만 봐 주세요.</p>';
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
    var detail = '음력 ' + chart.lunar.m + '.' + chart.lunar.d + ' ' + chart.hourName + ' · ' + chart.bureau.name +
      '\n명궁 ' + s.ganji + ' · ' + main +
      '\n사화 ' + chart.sihua.map(function (x) { return x.star + x.type; }).join(' ');
    return '🔮 ' + nm + ' 자미두수 명반 — 너도 3초면 볼 수 있어\n' + detail + '\n' + SHARE_URL;
  }
  function copyText(text, msg) {
    function fallback() {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand('copy'); } catch (e) { }
      doc.body.removeChild(ta);
      alert(msg);
    }
    if (global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(function () { alert(msg); }, fallback);
    } else fallback();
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
    var b1 = $('#zw-share'), b2 = $('#zw-copy'), b3 = $('#zw-again');
    if (b1) b1.onclick = function () { shareChart(chart); };
    if (b2) b2.onclick = function () { copyText(SHARE_URL, '링크를 복사했어요. 카톡에 붙여넣어 보세요!'); };
    if (b3) b3.onclick = function () {
      $('#zw-result').hidden = true;
      $('#zw-form-sec').classList.remove('is-done');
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
    var p = readProfile();
    if (p) applyProfile(p);
    $('#minute').disabled = $('#hour').value === '';
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  global.ZiweiUI = { run: run };
})(window);

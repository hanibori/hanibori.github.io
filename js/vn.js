/* ============================================================
   이세계 사주 · 참여형 비주얼 노벨 엔진 (vn.js)
   - 아지트 입장 → 생년월일 → 카테고리 → 상황 선택 → 참여형 풀이 → 봉인 해제
   - 원국은 엔진(Saju·Fortune·Compat·Year2027·Ziwei)이 계산한 값을 그대로 쓴다.
   ============================================================ */
(function (global) {
  'use strict';

  var doc = global.document;
  var S = global.Saju, F = global.Fortune;
  var C = global.VNContent, KIT = global.VNKit;
  var PROFILE_KEY = 'saju-profile';
  var RECORD_KEY = 'vn-records';

  function $(s, r) { return (r || doc).querySelector(s); }
  function el(tag, cls, html) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function nice(d) { var x = new Date(d); return (x.getMonth() + 1) + '월 ' + x.getDate() + '일'; }

  var VN = {
    chart: null, f: null, chapter: null, sit: null,
    steps: [], idx: 0, trust: 0, spoken: 0,
    typing: false, typeTimer: null, currentText: '',
    partner: null, ziwei: null, records: []
  };
  /* 지금 고른 방 — 생년월일을 받기 전에도 기억해 둔다 */
  var FLOW = { room: null };

  /* ---------------- 대사 포맷 ---------------- */
  function lineText(line, f) {
    if (!line) return '';
    var t = line.t;
    if (typeof t === 'function') return t(f);
    return C.fill(t, f);
  }

  /* ---------------- 초기 프로필 ---------------- */
  function readProfile() {
    var p = store(PROFILE_KEY);
    if (p && p.year) return p;
    var old = store('saju-last');
    if (old && old.y) return { year: old.y, month: old.m, day: old.d, hour: null, minute: 0, calendar: old.cal || 'solar', leap: false, gender: old.gender || 'm', name: old.name || '' };
    return null;
  }
  function saveProfile(p) {
    store(PROFILE_KEY, p);
    store('saju-last', { name: p.name, y: p.year, m: p.month, d: p.day, cal: p.calendar, gender: p.gender });
  }

  /* ---------------- 신뢰도 ---------------- */
  var TIERS = [
    { min: 0, call: '새로 온 영혼' },
    { min: 26, call: '제법 통하는 손님' },
    { min: 51, call: '아지트 단골' },
    { min: 76, call: '운명을 같이 쓰는 사람' }
  ];
  function tier() {
    var t = TIERS[0];
    TIERS.forEach(function (x) { if (VN.trust >= x.min) t = x; });
    return t;
  }
  function addTrust(n) {
    VN.trust = Math.max(0, Math.min(100, VN.trust + n));
    paintHud();
  }
  function paintHud() {
    var bar = $('#vn-trust-bar');
    if (bar) bar.style.width = VN.trust + '%';
    var c = $('#vn-trust-num');
    if (c) c.textContent = VN.trust + '%';
    var call = $('#vn-call');
    if (call) call.textContent = tier().call;
  }

  /* ---------------- 화면 ---------------- */
  function showSheet(id) {
    var s = $(id);
    if (!s) return;
    s.hidden = false;
    s.classList.add('on');
    var f = s.querySelector('input,button,select');
    if (f && window.innerWidth > 720) setTimeout(function () { f.focus(); }, 120);
  }
  function hideSheet(id) {
    var s = typeof id === 'string' ? $(id) : id;
    if (!s) return;
    s.classList.remove('on');
    setTimeout(function () { s.hidden = true; }, 220);
  }

  /* ---------------- 생년월일 폼 ---------------- */
  function paintForm(prefix) {
    var p = readProfile() || {};
    var y = $('#' + prefix + '-year');
    if (!y) return;
    var ty = new Date().getFullYear();
    var opt = '<option value="">년</option>';
    for (var i = ty; i >= 1930; i--) opt += '<option value="' + i + '">' + i + '</option>';
    y.innerHTML = opt;
    var m = $('#' + prefix + '-month'), d = $('#' + prefix + '-day');
    var mo = '<option value="">월</option>', dd = '<option value="">일</option>';
    for (var j = 1; j <= 12; j++) mo += '<option value="' + j + '">' + j + '</option>';
    for (var k = 1; k <= 31; k++) dd += '<option value="' + k + '">' + k + '</option>';
    m.innerHTML = mo; d.innerHTML = dd;
    if (p.year) { y.value = p.year; m.value = p.month; d.value = p.day; }
    if ($('#' + prefix + '-name')) $('#' + prefix + '-name').value = p.name || '';
    if (p.gender) setRadio(prefix + '-gender', p.gender);
    if (p.calendar) setRadio(prefix + '-cal', p.calendar);
    if (p.hour != null && p.hour !== undefined && p.hour !== '' && $('#' + prefix + '-hour')) {
      $('#' + prefix + '-hour').value = p.hour;
      if ($('#' + prefix + '-minute')) $('#' + prefix + '-minute').value = p.minute || 0;
    }
    if ($('#' + prefix + '-unknown')) lockHour(prefix, $('#' + prefix + '-unknown').checked);
  }
  function setRadio(name, v) {
    var list = doc.getElementsByName(name);
    for (var i = 0; i < list.length; i++) if (list[i].value === v) list[i].checked = true;
  }
  function getRadio(name) {
    var list = doc.getElementsByName(name);
    for (var i = 0; i < list.length; i++) if (list[i].checked) return list[i].value;
    return '';
  }
  function lockHour(prefix, lock) {
    ['hour', 'minute'].forEach(function (k) {
      var e = $('#' + prefix + '-' + k);
      if (e) e.disabled = lock;
    });
  }
  function readForm(prefix) {
    var p = {
      name: ($('#' + prefix + '-name') || {}).value || '',
      year: +$('#' + prefix + '-year').value,
      month: +$('#' + prefix + '-month').value,
      day: +$('#' + prefix + '-day').value,
      calendar: getRadio(prefix + '-cal') || 'solar',
      leap: false,
      gender: getRadio(prefix + '-gender') || 'm',
      hour: null, minute: 0
    };
    var unk = $('#' + prefix + '-unknown');
    if (!unk || !unk.checked) {
      var h = $('#' + prefix + '-hour'), mi = $('#' + prefix + '-minute');
      if (h && h.value !== '') p.hour = +h.value;
      if (mi && mi.value !== '') p.minute = +mi.value;
    }
    return p;
  }
  function validForm(p) { return p.year >= 1900 && p.month >= 1 && p.day >= 1; }
  function hourOptions(prefix) {
    var h = $('#' + prefix + '-hour');
    if (!h || h.tagName !== 'SELECT') return;
    var o = '<option value="">시</option>';
    for (var i = 0; i < 24; i++) o += '<option value="' + i + '">' + (i < 10 ? '0' + i : i) + '시</option>';
    h.innerHTML = o;
    var mi = $('#' + prefix + '-minute');
    if (mi && mi.tagName === 'SELECT') {
      var m = '<option value="">분</option>';
      for (var j = 0; j < 60; j += 5) m += '<option value="' + j + '">' + (j < 10 ? '0' + j : j) + '분</option>';
      mi.innerHTML = m;
    }
  }

  /* ---------------- 사주 카드 ---------------- */
  function chartCard(c, f) {
    var P = c.pillars;
    function pil(k, label) {
      var p = P[k];
      if (!p) return '<div class="vn-pil empty"><span class="lbl">' + label + '</span><b>?</b><i></i></div>';
      return '<div class="vn-pil"><span class="lbl">' + label + '</span><b>' + p.hangul[0] + '</b><i>' + p.hangul[1] + '</i></div>';
    }
    var bars = ['목', '화', '토', '금', '수'].map(function (e) {
      return '<div class="vn-ebar"><span>' + e + '</span><i style="width:' + Math.max(2, c.percents[e]) + '%"></i><em>' + c.percents[e] + '%</em></div>';
    }).join('');
    return '' +
      '<div class="vn-chartcard">' +
      '<div class="vn-chart-title">' + esc(c.input.name || '너') + '의 여덟 글자</div>' +
      '<div class="vn-pils">' + pil('year', '년') + pil('month', '월') + pil('day', '일') + pil('hour', '시') + '</div>' +
      '<div class="vn-chart-sub">' + esc(f.ilju) + ' 일주 · ' + esc(f.animal) + '띠 · ' + esc(f.strength) + '</div>' +
      '<div class="vn-ebars">' + bars + '</div>' +
      '</div>';
  }

  /* ---------------- 명반 카드 (자미두수) ---------------- */
  function boardCard(z) {
    var P = z.palaces, ming = z.mingIdx;
    var cells = '';
    for (var i = 0; i < 12; i++) {
      var p = P[(ming + i) % 12];
      var mains = (p.mains || []).map(function (m) { return m.name; }).join('·');
      cells += '<div class="vn-zw' + (i === 0 ? ' ming' : '') + '">' +
        '<span class="zw-p">' + esc(p.name) + '</span>' +
        '<b>' + esc(mains || '무주성') + '</b>' +
        '<i>' + esc(p.ganji) + '</i>' +
        '</div>';
    }
    return '<div class="vn-board"><div class="vn-board-h">명궁 기준 열두 궁</div><div class="vn-zw-grid">' + cells + '</div></div>';
  }

  /* ---------------- 대화 렌더 ---------------- */
  function setExpr(ex) {
    var c = $('#vn-char');
    if (!c) return;
    var name = ex || 'warm';
    c.dataset.expr = name;
    c.querySelectorAll('img').forEach(function (im) {
      im.classList.toggle('on', im.dataset.ex === name);
    });
  }
  function typeText(text, done) {
    var box = $('#vn-text');
    if (!box) return;
    VN.currentText = text;
    box.textContent = '';
    VN.typing = true;
    var i = 0;
    var plain = text;
    clearInterval(VN.typeTimer);
    VN.typeTimer = setInterval(function () {
      i += 2;
      box.textContent = plain.slice(0, i);
      if (i >= plain.length) {
        clearInterval(VN.typeTimer);
        VN.typing = false;
        if (done) done();
      }
    }, 16);
  }
  function finishTyping() {
    clearInterval(VN.typeTimer);
    VN.typing = false;
    var box = $('#vn-text');
    if (box) box.textContent = VN.currentText;
    var ch = $('#vn-choices');
    if (!ch || !ch.children.length) setNextHint(true);
  }

  /* 대화창 우측 하단 '터치해서 계속' 인디케이터 */
  function setNextHint(on) {
    var n = $('#vn-next');
    if (!n) return;
    n.classList.toggle('on', !!on);
  }

  function setDialogVisible(on) {
    var d = $('#vn-dialog');
    if (d) d.classList.toggle('hidden', !on);
    var ch = $('#vn-choices');
    if (ch && !on) ch.innerHTML = '';
    if (!on) setNextHint(false);
  }

  /* ---------------- 스텝 ---------------- */
  function stepLine(st) {
    setDialogVisible(true);
    setNextHint(false);
    var ch0 = $('#vn-choices');
    if (ch0) ch0.innerHTML = '';
    var card = $('#vn-card');
    if (card) card.innerHTML = '';
    var dlg = $('#vn-dialog');
    dlg.classList.toggle('book', !!st.book);
    if (st.big) { $('#vn-name').textContent = ''; dlg.classList.add('narration'); }
    else { $('#vn-name').textContent = st.book ? ('예언서 · ' + (st.label || '원국')) : (st.who || '루미'); dlg.classList.remove('narration'); }
    setExpr(st.ex);
    typeText(lineText(st, VN.f), function () {
      var ch = $('#vn-choices');
      if (!ch || !ch.children.length) setNextHint(true);
    });
  }

  function stepChart(st) {
    setDialogVisible(true);
    setNextHint(false);
    var chc = $('#vn-choices'); if (chc) chc.innerHTML = '';
    var card = $('#vn-card');
    if (card) card.innerHTML = st.html || '';
    card.classList.add('show');
    $('#vn-name').textContent = '루미';
    setExpr('sharp');
    typeText(lineText(st, VN.f), function () {
      var ch = $('#vn-choices');
      if (!ch || !ch.children.length) setNextHint(true);
    });
  }

  function stepChoice(st) {
    setDialogVisible(true);
    setNextHint(false);
    var cardC = $('#vn-card');
    if (cardC) cardC.innerHTML = '';
    $('#vn-name').textContent = '루미';
    setExpr(st.ex || 'warm');
    typeText(lineText(st, VN.f), function () {
      var ch = $('#vn-choices');
      if (!ch || !ch.children.length) setNextHint(true);
    });
    var box = $('#vn-choices');
    box.dataset.busy = '';
    box.innerHTML = '';
    st.options.forEach(function (o, i) {
      var b = el('button', 'vn-choice');
      b.type = 'button';
      b.innerHTML = '<span class="cnum">' + (i + 1) + '</span><span class="clabel">' + esc(C.fill(o.label, VN.f)) + '</span>' + (o.note ? '<span class="cnote">' + esc(C.fill(o.note, VN.f)) + '</span>' : '');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (box.dataset.busy) return;
        box.dataset.busy = '1';
        addTrust(o.trust == null ? 12 : o.trust);
        st.onPick(o.key);
      });
      box.appendChild(b);
    });
    setTimeout(function () { box.dataset.busy = ''; }, 200);
  }

  function stepSeal(st) {
    setDialogVisible(false);
    var cardS = $('#vn-card');
    if (cardS) cardS.innerHTML = '';
    var box = $('#vn-seal');
    box.hidden = false;
    box.classList.add('on');
    box.innerHTML = '' +
      '<div class="seal-card">' +
      '<div class="seal-glow"></div>' +
      '<div class="seal-lock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.6"/></svg></div>' +
      '<div class="seal-kicker">SEALED PROPHECY</div>' +
      '<h3>' + esc(st.title) + '</h3>' +
      '<p class="seal-sub">' + esc(st.sub || '결정적 변곡점과 피해야 할 함정') + '</p>' +
      '<div class="seal-blur" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<button type="button" class="seal-btn" id="seal-open">무료로 봉인 해제하기</button>' +
      '<p class="seal-note">지금은 무료 운영 중 · 결제 없이 바로 열려</p>' +
      '</div>';
    setExpr('sharp');
    var btn = $('#seal-open');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      btn.disabled = true;
      btn.textContent = '봉인 해제 중…';
      addTrust(15);
      setExpr('awaken');
      var stage = $('#vn-stage');
      stage.classList.add('awakening');
      setTimeout(function () {
        box.classList.add('open');
        setTimeout(function () {
          box.classList.remove('on');
          box.hidden = true;
          stage.classList.remove('awakening');
          st.after();
        }, 620);
      }, 720);
    });
  }

  /* 정밀 사주 리포트 — 캐릭터를 내리고 문서로 쭉 읽는 화면 */
  function stepReport(st) {
    setDialogVisible(false);
    setNextHint(false);
    var card = $('#vn-card'); if (card) { card.innerHTML = ''; card.classList.remove('show'); }
    var host = $('#vn-report');
    if (!host) return;
    host.innerHTML = st.html || '';
    host.hidden = false;
    host.scrollTop = 0;
    doc.body.classList.add('report-mode');
    setExpr('warm');
    global.requestAnimationFrame(function () { host.classList.add('on'); });
    var again = $('#pr-again');
    if (again) again.addEventListener('click', function (e) {
      e.stopPropagation();
      closeReport();
      openChapterSelect();
    });
  }

  function closeReport() {
    var host = $('#vn-report');
    if (!host) return;
    host.classList.remove('on');
    setTimeout(function () { host.hidden = true; host.innerHTML = ''; }, 260);
    doc.body.classList.remove('report-mode');
  }

  function stepBoard(st) {    setDialogVisible(true);
    var chb = $('#vn-choices'); if (chb) chb.innerHTML = '';
    var card = $('#vn-card');
    card.innerHTML = st.html;
    card.classList.add('show');
    $('#vn-name').textContent = '루미';
    setExpr('sharp');
    typeText(lineText(st, VN.f), function () {
      var ch = $('#vn-choices');
      if (!ch || !ch.children.length) setNextHint(true);
    });
  }

  function stepEnd(st) {
    setDialogVisible(false);
    var box = $('#vn-end');
    box.hidden = false;
    box.classList.add('on');
    var rec = VN.records.length;
    box.innerHTML = '' +
      '<div class="end-card">' +
      '<div class="end-kicker">오늘의 풀이 완료</div>' +
      '<h3>' + esc(st.title) + '</h3>' +
      '<p>' + esc(st.sub) + '</p>' +
      '<div class="end-actions">' +
      '<button type="button" class="eb primary" id="end-again">다른 문 열기</button>' +
      '<button type="button" class="eb" id="end-share">결과 공유</button>' +
      '<button type="button" class="eb" id="end-report">정밀 리포트 보기</button>' +
      '</div>' +
      '<p class="end-hint">기록 ' + rec + '개 · 신뢰도 ' + VN.trust + '% <button type="button" class="end-rec" id="end-rec">기록 보기</button></p>' +
      '</div>';
    var again = $('#end-again'), share = $('#end-share'), report = $('#end-report'), recBtn = $('#end-rec');
    if (recBtn) recBtn.addEventListener('click', function (e) { e.stopPropagation(); openRecords(); });
    if (again) again.addEventListener('click', function () { box.hidden = true; box.classList.remove('on'); openChapterSelect(); });
    if (share) share.addEventListener('click', function () { shareLink(); });
    if (report) report.addEventListener('click', function () {
      var url = reportUrl(VN.chapter.key);
      if (url) location.href = url;
    });
  }

  function reportUrl(key) {
    var map = { total: 'result.html?theme=jeontong-total', love: 'result.html?theme=love-main', money: 'result.html?theme=money-main', packpok: 'result.html?theme=packpok-main', newyear: 'result.html?theme=newyear-main', compat: 'compatibility.html', ziwei: 'ziwei.html' };
    return map[key] || 'result.html?theme=jeontong-total';
  }
  function shareLink() {
    var url = location.href.split('#')[0];
    var txt = '이세계 사주에서 내 팔자 봤어 — ' + (VN.chapter ? VN.chapter.title : '운세도사');
    if (navigator.share) {
      navigator.share({ title: '이세계 사주', text: txt, url: url }).catch(function () { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast('링크를 복사했어'); }, function () { toast(url); });
    } else { toast(url); }
  }
  function toast(msg) {
    var t = el('div', 'vn-toast', esc(msg));
    doc.body.appendChild(t);
    setTimeout(function () { t.classList.add('on'); }, 20);
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 300); }, 2200);
  }

  /* ---------------- 스텝 진행 ---------------- */
  function run(steps) {
    VN.steps = steps;
    VN.idx = 0;
    next();
  }
  function next() {
    if (VN.idx >= VN.steps.length) return;
    setNextHint(false);
    var st = VN.steps[VN.idx++];
    if (!st) return next();
    if (st.type === 'line') stepLine(st);
    else if (st.type === 'chart') stepChart(st);
    else if (st.type === 'choice') stepChoice(st);
    else if (st.type === 'seal') stepSeal(st);
    else if (st.type === 'board') stepBoard(st);
    else if (st.type === 'report') stepReport(st);
    else if (st.type === 'end') stepEnd(st);
    else next();
  }
  function tapAdvance() {
    if (doc.querySelector('.vn-sheet.on')) return;
    if (doc.body.classList.contains('report-mode')) return;
    if ($('#vn-select') && !$('#vn-select').hidden) return;
    if ($('#vn-seal') && !$('#vn-seal').hidden) return;
    if ($('#vn-end') && !$('#vn-end').hidden) return;
    var ch = $('#vn-choices');
    if (ch && ch.children.length) return;
    if (VN.typing) { finishTyping(); return; }
    if (!VN.steps.length) return;
    if (VN.idx >= VN.steps.length) return;
    next();
  }

  /* ---------------- 챕터 진행 ---------------- */
  function startChapter(key) {
    var ch = C.chapters[key];
    if (!ch) return;
    if (!VN.chart) { openBirth(key); return; }
    VN.chapter = ch;
    VN.sit = null;
    VN.branchLabel = '';
    VN.feelLabel = '';
    var card = $('#vn-card'); if (card) card.innerHTML = '';
    $('#vn-choices').innerHTML = '';
    var stage = $('#vn-stage');
    stage.dataset.chapter = key;

    if (ch.needPartner && !VN.partner) {
      run([
        { type: 'line', t: ch.enter[0].t, ex: ch.enter[0].ex },
        { type: 'line', t: ch.enter[1].t, ex: ch.enter[1].ex },
        { type: 'choice', t: '그 사람 생일, 지금 알려줄래? 모르면 대략이라도 좋아.', ex: 'warm', options: [
          { key: 'now', label: '지금 입력할게', note: '양력·음력, 시간 모르면 비워도 돼' },
          { key: 'later', label: '나중에 할게', note: '다른 방부터 볼래' }
        ], onPick: function (k) {
          if (k === 'later') { openChapterSelect(); return; }
          showSheet('#vn-partner');
          paintForm('pt');
          hourOptions('pt');
        } }
      ]);
      return;
    }
    if (ch.needZiwei && !VN.ziwei) buildZiwei();

    var steps = [];
    var enterLines = (ch.key === 'compat' && VN.partner) ? ch.enter.slice(1) : ch.enter;
    enterLines.forEach(function (l) { steps.push({ type: 'line', t: l.t, ex: l.ex }); });
    steps.push({ type: 'chart', html: chartCard(VN.chart, VN.f), t: '어디 보자. ' + VN.f.ilju + ' 일주에 ' + VN.f.strength + '. …이 정도면 꽤 진한 사주인데.', ex: 'sharp' });
    if (ch.key === 'ziwei' && VN.ziwei) {
      var zPal = VN.ziwei.palaces[VN.ziwei.mingIdx];
      var zMain = (zPal.mains || []).map(function (m) { return m.name; }).join('·') || '무주성';
      steps.push({ type: 'board', html: boardCard(VN.ziwei), t: '명궁에 ' + zMain + '이 앉았어. 그리고 이 명반의 수호는 ' + (VN.ziwei.guardian ? VN.ziwei.guardian.name : '별') + ' — 오늘은 이 별을 기준으로 볼게.', ex: 'sharp' });
    }
    steps.push({ type: 'choice', t: ch.ask, ex: 'warm', options: Object.keys(ch.sits).map(function (k) {
      return { key: k, label: ch.sits[k].label, note: ch.sits[k].note };
    }), onPick: function (k) { pickSit(k); } });
    run(steps);
  }

  function pickSit(key) {
    var ch = VN.chapter;
    var sit = ch.sits[key];
    if (!sit) return;
    VN.sit = key;
    VN.sitObj = sit;
    var f = VN.f;
    var steps = [];
    (sit.react || []).forEach(function (l, i) { steps.push({ type: 'line', t: l.t, ex: l.ex || (i === 0 ? 'warm' : 'sharp') }); });

    var deep = KIT.deepLines(VN.chart, sit.read, 4);
    deep.forEach(function (d, i) {
      steps.push({ type: 'line', t: d.t, ex: i % 2 ? 'sharp' : 'warm', book: true, label: d.h });
    });

    if (sit.branch) {
      var b = sit.branch;
      steps.push({
        type: 'choice', t: b.q, ex: 'sharp',
        options: [
          { key: 'a', label: b.a.label, trust: 10 },
          { key: 'b', label: b.b.label, trust: 10 }
        ],
        onPick: function (k) {
          var opt = b[k];
          VN.branchLabel = opt && opt.label ? C.fill(opt.label, VN.f) : '';
          var s2 = opt.lines.map(function (l) { return { type: 'line', t: l.t, ex: l.ex || 'sharp' }; });
          s2 = s2.concat(branchTail());
          run(s2);
        }
      });
      run(steps);
    } else {
      run(steps.concat(branchTail()));
    }
  }

  function branchTail() {
    var sit = VN.sitObj, f = VN.f;
    var steps = [];
    if (sit.feel) {
      steps.push({
        type: 'choice', t: sit.feel.q, ex: 'warm',
        options: [
          { key: 'a', label: sit.feel.a.label, trust: 8 },
          { key: 'b', label: sit.feel.b.label, trust: 8 }
        ],
        onPick: function (k) {
          var o = sit.feel[k];
          VN.feelLabel = o && o.label ? C.fill(o.label, VN.f) : '';
          var s2 = o.lines.map(function (l) { return { type: 'line', t: l.t, ex: l.ex || 'warm' }; });
          s2 = s2.concat(adviceSteps());
          run(s2);
        }
      });
      return steps;
    }
    return adviceSteps();
  }

  function adviceSteps() {
    var sit = VN.sitObj;
    var steps = [];
    (sit.tip || []).forEach(function (t, i) {
      steps.push({ type: 'line', t: t, ex: 'warm' });
    });
    steps.push({
      type: 'line', t: '…여기까지가 네가 그냥 들을 수 있는 부분이야.', ex: 'sharp'
    });
    steps.push({
      type: 'seal',
      title: '봉인된 시크릿 예언',
      sub: '결정적 변곡점 & 피해야 할 함정',
      after: function () { sealReveal(); }
    });
    return steps;
  }

  function sealReveal() {
    var sit = VN.sitObj, f = VN.f;
    saveRecord();
    /* 봉인이 풀리면 캐릭터를 내리고 글로 쭉 풀리는 정밀 사주 리포트로 넘어간다 */
    if (global.VNReport) {
      var html = '';
      try {
        html = global.VNReport.build({
          chart: VN.chart, f: f, chapter: VN.chapter, sitObj: sit, sitKey: VN.sit,
          trust: VN.trust, branchLabel: VN.branchLabel || VN.feelLabel || '',
          reportUrl: reportUrl(VN.chapter.key)
        });
      } catch (e) {
        html = '';
        if (global.console && global.console.error) global.console.error('[report]', e);
      }
      if (html) {
        VN.steps = [];
        VN.idx = 0;
        stepReport({ html: html });
        return;
      }
    }
    /* 리포트 모듈을 못 읽었을 때의 예전 흐름 */
    var steps = [];
    function put(o, ex) { steps.push({ type: 'line', t: o, ex: ex || 'sharp' }); }
    put(sit.seal.point, 'awaken');
    put(sit.seal.trap, 'sharp');
    put(sit.seal.word, 'warm');
    steps.push({ type: 'line', t: closeLine(), ex: 'warm' });
    steps.push({
      type: 'end', title: VN.chapter.title, sub: VN.chapter.label + ' · ' + VN.sitObj.label
    });
    VN.steps = steps;
    VN.idx = 0;
    next();
  }

  function closeLine() {
    var ch = VN.chapter;
    if (ch.key === 'packpok') return '아팠으면 아픈 대로 남겨. 그게 네가 다음에 다르게 고를 수 있게 해.';
    if (ch.key === 'love') return '사랑은 결국 네가 어떤 사람인지 드러나는 자리야. 오늘 그걸 봤어.';
    if (ch.key === 'money') return '돈은 네 성격의 거울이야. 오늘 거울은 봤으니까, 이제 통장을 고쳐.';
    if (ch.key === 'newyear') return '2027년은 기다리는 해가 아니야. 오늘 정한 것 하나가 그해를 바꿔.';
    if (ch.key === 'compat') return '두 사람 사이는 점수가 아니라 매일의 선택이야. 오늘 그 지도를 봤어.';
    if (ch.key === 'ziwei') return '별은 정해진 게 아니라, 네가 어느 자리에서 쓰느냐의 문제야.';
    return '여덟 글자는 정해져 있어. 근데 그걸 어떻게 쓰느냐는 네 몫이야.';
  }

  function saveRecord() {
    VN.records = store(RECORD_KEY) || [];
    VN.records.unshift({
      at: Date.now(), chapter: VN.chapter.key, label: VN.chapter.label,
      sit: VN.sitObj.label, trust: VN.trust
    });
    VN.records = VN.records.slice(0, 30);
    store(RECORD_KEY, VN.records);
  }

  /* ---------------- 방 선택 (3D 카드) ---------------- */
  /* 방 카드에 보여줄 짧은 한 줄 소개 */
  var ROOM_DESC = {
    total: '여덟 글자 전체를 한 번에',
    love: '도화살부터 재회 타이밍',
    money: '새는 구멍부터 역전까지',
    packpok: '각오하고 들어와',
    newyear: '정미년 · 대운의 전환',
    compat: '상대 생일까지 받아서',
    ziwei: '열두 궁과 연애 주성'
  };

  /* 방 앞에 붙는 귀여운 아이콘 — 이미지가 없으면 한자 글리프로 대체 */
  var ROOM_ICONS = {
    total: 1, love: 1, money: 1, packpok: 1, newyear: 1, compat: 1, ziwei: 1
  };

  var ACCENTS = {
    total: ['#f0cd92', '#a97d36'],
    love: ['#f7b8cb', '#a04a67'],
    money: ['#6ce3bd', '#12796a'],
    packpok: ['#ffa878', '#a43a2a'],
    newyear: ['#ffd88a', '#a8791f'],
    compat: ['#93dcff', '#2a6f96'],
    ziwei: ['#b0bcff', '#3b4c9e']
  };

  function roomCard(k, i) {
    var c = C.chapters[k], a = ACCENTS[k] || ACCENTS.total;
    var ico = ROOM_ICONS[k]
      ? '<img class="room-ico" src="assets/vn/icons/' + k + '.webp?v=1" alt="" width="192" height="192" loading="lazy" decoding="async">'
      : '<i>' + c.glyph + '</i>';
    return '<button type="button" class="vn-room' + (i === 0 ? ' featured' : '') + '" data-k="' + k + '"' +
      ' style="--a1:' + a[0] + ';--a2:' + a[1] + '">' +
      '<span class="room-bevel" aria-hidden="true"></span>' +
      '<span class="room-glow" aria-hidden="true"></span>' +
      '<span class="room-no" aria-hidden="true">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
      '<span class="room-glyph" aria-hidden="true">' + ico + '</span>' +
      '<span class="room-txt"><b>' + esc(c.label) + '</b><i>' + esc(ROOM_DESC[k] || c.tag) + '</i></span>' +
      (i === 0 ? '<span class="room-arrow" aria-hidden="true">›</span>' : '') +
      '</button>';
  }

  function openChapterSelect() {
    setDialogVisible(false);
    setNextHint(false);
    var box = $('#vn-end');
    if (box) { box.hidden = true; box.classList.remove('on'); }
    var sel = $('#vn-select');
    if (!sel) return;
    sel.hidden = false;
    sel.classList.add('on');
    var keys = Object.keys(C.chapters);
    var list = keys.map(roomCard).join('');
    sel.innerHTML = '' +
      '<div class="select-card room-hall">' +
      '<div class="hall-astro" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<p class="select-kicker">FORTUNE ROOMS</p>' +
      '<h2 class="select-title">어느 문을 열어볼래?</h2>' +
      '<p class="select-sub">일곱 개의 방 · 고른 방의 주제만 깊게 봐</p>' +
      '<div class="room-grid">' + list + '</div>' +
      '<button type="button" class="select-close" id="sel-close">아지트에 그대로 있기</button>' +
      '</div>';
    sel.querySelectorAll('.vn-room').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.busy) return;
        b.dataset.busy = '1';
        b.classList.add('picked');
        hideSheet('#vn-select');
        setTimeout(function () { pickRoom(b.dataset.k); }, 160);
      });
    });
    tiltCards(sel);
    var close = $('#sel-close');
    if (close) close.addEventListener('click', function () {
      hideSheet('#vn-select');
      run([{
        type: 'choice', t: '음… 아직 마음에 드는 문이 없어?', ex: 'play',
        options: [
          { key: 'back', label: '다시 방 볼게' },
          { key: 'stay', label: '그냥 여기 있을래' }
        ],
        onPick: function (k) {
          if (k === 'back') { openChapterSelect(); return; }
          run([{ type: 'line', t: '그래. 여기 앉아서 좀 쉬다 가. 별은 도망 안 가니까.', ex: 'warm' }]);
        }
      }]);
    });
  }

  /* 카드 3D 틸트 — 마우스가 있는 화면에서만 */
  function tiltCards(scope) {
    if (!scope) return;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    scope.querySelectorAll('.vn-room').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '24%');
      });
    });
  }

  /* 방을 골랐을 때 — 생년월일이 있으면 확인, 없으면 입력 */
  function pickRoom(k) {
    if (!C.chapters[k]) { openChapterSelect(); return; }
    FLOW.room = k;
    if (VN.chart) { startChapter(k); return; }
    var p = readProfile();
    if (p && p.year) { askSaved(p, k); return; }
    openBirth(k);
  }

  function profileLabel(p) {
    var d = p.year + '년 ' + p.month + '월 ' + p.day + '일';
    var t = (p.hour === null || p.hour === undefined || p.hour === '') ? '시간 모름' : (p.hour + '시' + (p.minute ? ' ' + p.minute + '분' : ''));
    return d + ' · ' + (p.calendar === 'lunar' ? '음력' : '양력') + ' · ' + t;
  }

  function askSaved(p, k) {
    var ch = C.chapters[k];
    var label = profileLabel(p);
    run([
      {
        type: 'choice',
        t: '어, 네 냄새 기억나. ' + (p.name ? p.name + ', ' : '') + label + '이지. 이 생일 그대로 ' + ch.label + ' 방 열까?',
        ex: 'play',
        options: [
          { key: 'go', label: '이 생일로 바로 볼게', note: label, trust: 4 },
          { key: 'edit', label: '생일을 바꿀게', note: '저장된 값에서 고쳐서' }
        ],
        onPick: function (key) {
          if (key === 'edit') { openBirth(k); return; }
          startWithProfile(p, k);
        }
      }
    ]);
  }

  function startWithProfile(p, k) {
    var c = S.build(p);
    if (c.error) { toast(c.error); openBirth(k); return; }
    VN.chart = c;
    VN.f = KIT.facts(c);
    VN.ziwei = null;
    addTrust(6);
    startChapter(k);
  }

  /* ---------------- 궁합 / 자미두수 계산 ---------------- */
  function buildPartner(p) {
    var c = S.build(p);
    if (c.error) { toast(c.error); return false; }
    VN.partner = c;
    try { VN.compat = global.Compat.report(VN.chart, c); } catch (e) { VN.compat = null; }
    return true;
  }
  function compatExtras() {
    var r = VN.compat, c = VN.partner;
    var g = {}; (r.gauges || []).forEach(function (x) { g[x.key] = x.value; });
    var rel = r.byKey || {};
    var heart = (rel.heart && rel.heart.say && rel.heart.say[0]) || '';
    return {
      aName: (VN.chart.input.name || '너'), bName: (c.input.name || '그 사람'),
      aGan: VN.chart.dayMaster.name, bGan: c.dayMaster.name,
      score: r.score, grade: r.grade, relName: r.relName || r.grade,
      draw: g.draw || '-', talk: g.talk || '-', chem: g.chem || '-', stable: g.stable || '-',
      heart: heart
    };
  }
  function buildZiwei() {
    try {
      var z = global.Ziwei.build({ year: VN.chart.input.year, month: VN.chart.input.month, day: VN.chart.input.day, calendar: VN.chart.input.calendar, gender: VN.chart.input.gender, hour: VN.chart.input.hour, minute: VN.chart.input.minute || 0, name: VN.chart.input.name });
      if (z && !z.error) VN.ziwei = z;
    } catch (e) { VN.ziwei = null; }
  }
  function ziweiExtras() {
    var z = VN.ziwei;
    if (!z) return {};
    var ming = z.palaces[z.mingIdx];
    var m = (ming.mains && ming.mains[0]) || null;
    var Z = global.Ziwei || {};
    var info = (m && Z.STAR && Z.STAR[m.name]) || {};
    function starOf(key) {
      var p = z.palaceOf(key);
      return p && p.mains && p.mains[0] ? p.mains[0].name : '무주성';
    }
    return {
      mingStar: m ? m.name : '무주성',
      mingBright: m ? ('명궁 ' + m.name + ' · ' + ((Z.BRIGHT_KO && Z.BRIGHT_KO[m.bright]) || m.bright || '평')) : '명궁 무주성',
      mingStrong: info.strength || (z.guardian && z.guardian.desc) || '자기 색이 분명한 것',
      mingWeak: info.weak || '한 번 믿으면 끝까지 가는 것',
      shenRole: z.shen ? z.shen.roleName : '신궁', bureau: z.bureau ? z.bureau.name : '',
      gwanStar: starOf('gwanrok'), jaeStar: starOf('jaebaek')
    };
  }
  function yearExtras() {
    try {
      var r = global.Year2027.report(VN.chart, S);
      function mm(arr) { return (arr || []).slice(0, 3).map(function (m) { return (m && m.m ? m.m : m) + '월'; }).join('·') || '연중'; }
      return {
        moneyMonths: mm(r.moneyMonths), loveMonths: mm(r.loveMonths),
        clashMonths: mm(r.clashMonths), goodMonths: mm(r.goodMonths)
      };
    } catch (e) { return {}; }
  }

  /* ---------------- 입장 → 방 선택 → 생년월일 ---------------- */
  function enterApp() {
    var t = $('#vn-title');
    t.classList.add('gone');
    setTimeout(function () { t.hidden = true; }, 600);
    run([
      { type: 'line', t: '어서 와. 문이 일곱 개나 있는데, 너만 그걸 지나서 왔네.', ex: 'warm' },
      { type: 'line', t: '난 루미. 오늘은 네가 열 문부터 고르는 거야.', ex: 'play' }
    ]);
    setTimeout(function () {
      var want = '';
      try { want = new URLSearchParams(location.search).get('room') || ''; } catch (e) { }
      if (want && C.chapters[want]) pickRoom(want);
      else openChapterSelect();
    }, 3600);
  }

  function openBirth(k) {
    if (k) FLOW.room = k;
    var ch = FLOW.room && C.chapters[FLOW.room];
    var kick = $('#vn-birth .sheet-kicker');
    if (kick) kick.textContent = ch ? (ch.label + ' 방') : '영혼의 좌표';
    var h2 = $('#vn-birth h2');
    if (h2) h2.textContent = ch ? (ch.label + ' 방, 태어난 순간' ) : '태어난 순간을 알려줘';
    showSheet('#vn-birth');
    paintForm('main');
    hourOptions('main');
  }

  function submitBirth() {
    var p = readForm('main');
    if (!validForm(p)) { toast('생년월일을 확인해줘'); return; }
    var c = S.build(p);
    if (c.error) { toast(c.error); return; }
    VN.chart = c;
    VN.f = KIT.facts(c);
    VN.ziwei = null;
    saveProfile(p);
    hideSheet('#vn-birth');
    addTrust(10);
    var k = FLOW.room && C.chapters[FLOW.room] ? FLOW.room : 'total';
    /* 탭 없이 곧바로 그 방의 상황 선택으로 */
    setTimeout(function () { startChapter(k); }, 240);
  }

  /* ---------------- 초기 바인딩 ---------------- */
  function boot() {
    VN.records = store(RECORD_KEY) || [];
    paintHud();
    var rec = $('#vn-record');
    if (rec) rec.addEventListener('click', function (e) { e.stopPropagation(); openRecords(); });
    var menu = $('#vn-menu');
    if (menu) menu.addEventListener('click', function (e) { e.stopPropagation(); openMenu(); });
    var rooms = $('#open-rooms');
    if (rooms) rooms.addEventListener('click', function (e) {
      e.stopPropagation();
      hideSheet('#vn-menu-sheet');
      setTimeout(function () { openChapterSelect(); }, 260);
    });

    var enter = $('#vn-enter');
    if (enter) enter.addEventListener('click', function (e) { e.stopPropagation(); enterApp(); });

    /* 3D 패럴랙스 — 포인터 위치로 배경/캐릭터/입자가 다른 깊이로 움직인다 */
    var stageEl = $('#vn-stage');
    if (stageEl && !(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var rafP = null;
      stageEl.addEventListener('pointermove', function (e) {
        var r = stageEl.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (rafP) return;
        rafP = global.requestAnimationFrame(function () {
          stageEl.style.setProperty('--px', x.toFixed(3));
          stageEl.style.setProperty('--py', y.toFixed(3));
          rafP = null;
        });
      }, { passive: true });
      stageEl.addEventListener('pointerleave', function () {
        stageEl.style.setProperty('--px', '0');
        stageEl.style.setProperty('--py', '0');
      });
      /* 폰에서는 기기 기울기로 같은 깊이감 */
      var tiltFrame = null;
      global.addEventListener('deviceorientation', function (e) {
        if (e.gamma == null) return;
        if (tiltFrame) return;
        tiltFrame = global.requestAnimationFrame(function () {
          var x = Math.max(-1, Math.min(1, e.gamma / 26));
          var y = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30));
          stageEl.style.setProperty('--px', x.toFixed(3));
          stageEl.style.setProperty('--py', y.toFixed(3));
          tiltFrame = null;
        });
      }, { passive: true });
    }

    var root = $('#vn');
    if (root) root.addEventListener('click', function (e) {
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.vn-sheet') ||
        e.target.closest('.vn-select') || e.target.closest('.vn-seal') || e.target.closest('.vn-end')) return;
      tapAdvance();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { if (!doc.querySelector('.vn-sheet.on')) { e.preventDefault(); tapAdvance(); } }
    });

    var bform = $('#vn-birth-form');
    if (bform) bform.addEventListener('submit', function (e) { e.preventDefault(); submitBirth(); });
    var unk = $('#main-unknown');
    if (unk) unk.addEventListener('change', function () { lockHour('main', unk.checked); });

    var pform = $('#vn-partner-form');
    if (pform) pform.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = readForm('pt');
      if (!validForm(p)) { toast('상대 생년월일을 확인해줘'); return; }
      if (!buildPartner(p)) return;
      hideSheet('#vn-partner');
      startChapter('compat');
    });
    var punk = $('#pt-unknown');
    if (punk) punk.addEventListener('change', function () { lockHour('pt', punk.checked); });

    doc.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); hideSheet(b.dataset.close); });
    });

    /* 자미두수 보드에서 명궁 강조 등은 CSS */
    if ('serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('sw.js'); } catch (e) { }
    }
  }

  function openRecords() {
    showSheet('#vn-records');
    var box = $('#vn-records-list');
    if (!box) return;
    if (!VN.records.length) { box.innerHTML = '<p class="rec-empty">아직 기록이 없어. 첫 방을 열어봐.</p>'; return; }
    box.innerHTML = VN.records.map(function (r) {
      return '<div class="rec-row"><span class="rec-d">' + nice(r.at) + '</span><b>' + esc(r.label) + '</b><i>' + esc(r.sit) + '</i><em>' + r.trust + '%</em></div>';
    }).join('');
  }

  function openMenu() {
    showSheet('#vn-menu-sheet');
  }

  /* ---------------- 외부 공개 ---------------- */
  VN.start = function () { openChapterSelect(); };
  VN.facts = KIT.facts;
  VN.pick = function (k) { startChapter(k); };
  VN.compatExtras = compatExtras;
  VN.ziweiExtras = ziweiExtras;
  VN.yearExtras = yearExtras;
  VN.VN = VN;

  /* compat / ziwei / newyear 확장값을 사실에 합쳐 둔다 */
  var _startChapter = startChapter;
  startChapter = function (key) {
    if (key === 'ziwei' && !VN.ziwei) buildZiwei();
    if (key === 'compat' && VN.compat) VN.f = Object.assign({}, KIT.facts(VN.chart), compatExtras());
    else if (key === 'ziwei' && VN.ziwei) VN.f = Object.assign({}, KIT.facts(VN.chart), ziweiExtras());
    else if (key === 'newyear') VN.f = Object.assign({}, KIT.facts(VN.chart), yearExtras());
    else VN.f = KIT.facts(VN.chart);
    _startChapter(key);
  };
  VN.pick = startChapter;

  global.VN = VN;
  if (doc) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   이세계 사주 · 금단의 속마음 해독 — 페이지 컨트롤러 (secret-page.js)
   쿠폰 검증 · 입력 · 저장(localStorage) · [ SYSTEM ] 리포트 렌더
   ============================================================ */
(function () {
  'use strict';

  var SM = window.SecretMind;
  if (!SM) return;

  var LS_USED = 'isekai_secret_used_v1';
  var LS_SAVED = 'isekai_secret_saved_v1';
  var LS_PROF = 'isekai_secret_prof_v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function track(n, p) { try { if (typeof window.gtag === 'function') window.gtag('event', n, p || {}); } catch (e) { } }
  function text(s) { return String(s == null ? '' : s).trim(); }

  /* ---------------- 셀렉트 채우기 ---------------- */
  var Y0 = 1930, Y1 = Math.min(2026, new Date().getFullYear());
  function opt(v, label) { return '<option value="' + v + '">' + (label == null ? v : label) + '</option>'; }
  function fill(el, from, to, unit, pad) {
    var h = '';
    for (var i = from; i <= to; i++) h += opt(i, pad && i < 10 ? '0' + i : i + (unit || ''));
    el.innerHTML = h;
  }
  function daysIn(y, m) { return new Date(y, m, 0).getDate(); }
  function syncDays() {
    var y = +$('#sm-year').value, m = +$('#sm-month').value, d = +$('#sm-day').value;
    var n = daysIn(y, m);
    if ($('#sm-day').options.length !== n) {
      var h = '';
      for (var i = 1; i <= n; i++) h += opt(i, i);
      $('#sm-day').innerHTML = h;
    }
    if (d > n) $('#sm-day').value = n;
  }

  function initSelects() {
    fill($('#sm-year'), Y0, Y1, '년');
    fill($('#sm-month'), 1, 12, '월');
    fill($('#sm-day'), 1, 31, '일');
    fill($('#sm-hour'), 0, 23, '시');
    fill($('#sm-minute'), 0, 59, '분', true);
    $('#sm-year').value = '2000';
    $('#sm-month').value = '1';
    $('#sm-day').value = '1';
    $('#sm-hour').value = '12';
    $('#sm-minute').value = '0';
    $('#sm-year').addEventListener('change', syncDays);
    $('#sm-month').addEventListener('change', syncDays);
    $('#sm-time-unknown').addEventListener('change', function () {
      var off = this.checked;
      $('#sm-hour').disabled = off;
      $('#sm-minute').disabled = off;
      $('#sm-time-wrap').classList.toggle('off', off);
    });
  }

  /* ---------------- 상태 저장/복원 ---------------- */
  function readForm() {
    var unknown = $('#sm-time-unknown').checked;
    var stateEl = $('input[name="sm-state"]:checked');
    var lastEl = $('input[name="sm-last"]:checked');
    return {
      name: text($('#sm-name').value),
      year: +$('#sm-year').value,
      month: +$('#sm-month').value,
      day: +$('#sm-day').value,
      hour: unknown ? null : +$('#sm-hour').value,
      minute: unknown ? 0 : +$('#sm-minute').value,
      calendar: ($('input[name="sm-cal"]:checked') || {}).value || 'solar',
      gender: ($('input[name="sm-gender"]:checked') || {}).value || 'm',
      state: stateEl ? stateEl.value : '',
      last: lastEl ? lastEl.value : 'week'
    };
  }
  function fillForm(p) {
    if (!p) return;
    if (p.name) $('#sm-name').value = p.name;
    if (p.year) $('#sm-year').value = p.year;
    if (p.month) $('#sm-month').value = p.month;
    syncDays();
    if (p.day) $('#sm-day').value = p.day;
    if (p.hour === null || p.hour === undefined) {
      $('#sm-time-unknown').checked = true;
      $('#sm-time-unknown').dispatchEvent(new Event('change'));
    } else {
      $('#sm-hour').value = p.hour;
      $('#sm-minute').value = p.minute || 0;
    }
    if (p.calendar) {
      var c = $('input[name="sm-cal"][value="' + p.calendar + '"]'); if (c) c.checked = true;
    }
    if (p.gender) {
      var g = $('input[name="sm-gender"][value="' + p.gender + '"]'); if (g) g.checked = true;
    }
    if (p.state) {
      var s = $('input[name="sm-state"][value="' + p.state + '"]'); if (s) s.checked = true;
    }
    if (p.last) {
      var l = $('input[name="sm-last"][value="' + p.last + '"]'); if (l) l.checked = true;
    }
  }

  /* ---------------- 검증/안내 ---------------- */
  function msg(kind, text) {
    var el = $('#sm-msg');
    el.className = 'sm-msg ' + kind;
    el.innerHTML = text;
    el.hidden = false;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function clearMsg() { $('#sm-msg').hidden = true; }

  /* ---------------- 리포트 열기 ---------------- */
  function showReport(rec) {
    var c;
    try {
      c = window.Saju.build({
        year: rec.year, month: rec.month, day: rec.day,
        hour: rec.hour, minute: rec.minute, calendar: rec.calendar,
        gender: rec.gender, name: rec.name
      });
    } catch (e) { msg('bad', '계산 중 문제가 생겼어. 생년월일을 다시 확인해 줘.'); return; }
    if (!c || c.error) { msg('bad', esc(c && c.error ? c.error : '생년월일을 확인해 줘.')); return; }

    var f = window.VNKit.facts(c);
    var html = SM.buildReport(f, rec.state, rec.last, rec.code);
    var host = $('#sm-report');
    host.innerHTML = '<div class="sr-bar"><a class="sr-back" href="index.html" aria-label="이세계 사주로">←</a>' +
      '<span class="sr-bar-k">[ SEAL RELEASED ]</span>' +
      '<button type="button" class="sr-close" data-sm-close>닫기</button></div>' + html;
    host.hidden = false;
    document.body.classList.add('reporting');
    requestAnimationFrame(function () {
      host.classList.add('on');
      host.scrollTop = 0;
      var len = 0;
      try { len = (host.querySelector('.sr-wrap') || host).innerText.replace(/\s+/g, ' ').length; } catch (e) { }
      rec.len = len;
      save(LS_SAVED, rec);
      paintSaved();
      track('secret_report_complete', { chars: len, state: rec.state, last: rec.last });
    });
  }
  function closeReport() {
    var host = $('#sm-report');
    host.classList.remove('on');
    document.body.classList.remove('reporting');
    setTimeout(function () { host.hidden = true; }, 260);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ---------------- 해제 ---------------- */
  function unlock() {
    clearMsg();
    var p = readForm();
    var code = SM.normalizeCode($('#sm-code').value);

    if (!p.state) { msg('warn', '지금 관계 상태를 하나 골라 줘. 그거에 따라 해독 내용이 달라져.'); return; }
    var c;
    try {
      c = window.Saju.build({ year: p.year, month: p.month, day: p.day, hour: p.hour, minute: p.minute, calendar: p.calendar, gender: p.gender, name: p.name });
    } catch (e) { c = null; }
    if (!c || c.error) {
      msg('bad', esc((c && c.error) || '생년월일을 확인해 줘. 1900~2035년 사이만 계산할 수 있어.'));
      return;
    }
    if (!code) {
      track('secret_coupon_attempt', { ok: false, reason: 'empty' });
      msg('warn', '쿠폰 코드를 넣어야 봉인이 풀려. 인스타 <b>@isekai.saju</b>를 팔로우하고 댓글에 <b>쿠폰</b>을 남기면 코드를 보내 줄게.');
      return;
    }
    if (!SM.isValid(code)) {
      track('secret_coupon_attempt', { ok: false, reason: 'invalid' });
      msg('bad', '이 코드는 목록에 없어. <b>' + esc(code) + '</b> — 철자와 숫자를 다시 확인해 줘. <b>LUMI-</b> 뒤 숫자 네 자리야.');
      return;
    }
    var used = load(LS_USED) || [];
    if (used.indexOf(code) >= 0 && !SM.isReusable(code)) {
      track('secret_coupon_attempt', { ok: false, reason: 'used' });
      msg('warn', '이 쿠폰은 이 기기에서 이미 썼어. 한 코드는 한 번만 쓸 수 있어. 지난 리포트는 위의 기록에서 다시 볼 수 있어.');
      return;
    }
    if (!SM.isReusable(code)) { used.push(code); save(LS_USED, used); }

    var rec = {
      code: code, name: p.name, year: p.year, month: p.month, day: p.day,
      hour: p.hour, minute: p.minute, calendar: p.calendar, gender: p.gender,
      state: p.state, last: p.last, ts: Date.now()
    };
    save(LS_PROF, rec);
    track('secret_coupon_attempt', { ok: true });
    track('secret_coupon_unlock', { state: p.state, last: p.last, has_hour: p.hour !== null, master: SM.isReusable(code) });
    showReport(rec);
  }

  /* ---------------- 부가 동작 ---------------- */
  function copyCouponWord() {
    var word = '쿠폰';
    var done = function () {
      var b = $('#sm-copy');
      b.classList.add('done');
      b.textContent = '복사됐어! 이제 인스타 댓글에 붙여넣어';
      setTimeout(function () { b.classList.remove('done'); b.textContent = "'쿠폰' 복사하기"; }, 2600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(word).then(done, function () { fallbackCopy(word, done); });
    } else fallbackCopy(word, done);
  }
  function fallbackCopy(t, done) {
    var a = document.createElement('textarea');
    a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); done(); } catch (e) { }
    a.remove();
  }
  function mask(c) {
    c = String(c || '');
    return c.length > 5 ? c.slice(0, 4) + '-••' + c.slice(-2) : c;
  }
  function paintSaved() {
    var saved = load(LS_SAVED);
    var bar = $('#sm-saved');
    if (!saved || !saved.year) { bar.hidden = true; return; }
    var st = (SM.STATE[saved.state] || {}).label || '';
    var d = new Date(saved.ts || Date.now());
    bar.hidden = false;
    $('#sm-saved-txt').innerHTML = '<b>' + esc(st) + ' 해독 기록이 있어</b><span>' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 해제 · 쿠폰 ' + esc(mask(saved.code)) + '</span>';
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    initSelects();
    var prof = load(LS_PROF);
    fillForm(prof);
    paintSaved();
    if (prof && prof.state) {
      var s = $('input[name="sm-state"][value="' + prof.state + '"]');
      if (s) s.checked = true;
    }

    /* DM 링크: ?code=LUMI-2041 자동 입력 */
    var m = /[?&]code=([^&]+)/.exec(location.search);
    if (m) {
      var code = SM.normalizeCode(decodeURIComponent(m[1]));
      $('#sm-code').value = code;
      $('#sm-code-hint').hidden = false;
    }

    $('#sm-code').addEventListener('input', function () {
      this.value = this.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
    });
    $('#sm-form').addEventListener('submit', function (e) { e.preventDefault(); unlock(); });
    $('#sm-copy').addEventListener('click', copyCouponWord);

    $('#sm-saved').addEventListener('click', function () {
      var saved = load(LS_SAVED);
      if (saved) { fillForm(saved); showReport(saved); }
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-sm-close]')) { closeReport(); return; }
      if (e.target.closest('[data-sm-again]')) {
        closeReport();
        $('#sm-code').value = '';
        $('#sm-code-hint').hidden = true;
        setTimeout(function () { $('#sm-state-row').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300);
        return;
      }
    });

    track('secret_mind_view', {
      ref: document.referrer ? document.referrer.replace(/^https?:\/\//, '').split('/')[0] : 'direct',
      has_code: !!m
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

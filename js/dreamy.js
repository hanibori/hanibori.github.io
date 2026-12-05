/* ============================================================
   운세도사 · 몽환 3D 레이어 (dreamy.js)
   - 달·오로라·안개 앰비언트를 문서에 깔아 깊이를 준다
   - 카드에 단일 포인터 리스너로 3D 틸트(--px/--py)를 준다
   - 스크롤 등장(.dr-reveal) · 프리뷰 잠금 카드(.dr-lock)
   ============================================================ */
(function (global) {
  'use strict';
  if (!global || !global.document) return;

  var doc = global.document;
  var reduced = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TILT_SEL = '.hp-card, .pcard, .theme-banner, .dr-lock, .zw-cell, .ilju-grid .cell, .digest, .pillars';

  /* ---------- 앰비언트 ---------- */
  function atmos() {
    if (doc.querySelector('.dr-atmos')) return;
    var el = doc.createElement('div');
    el.className = 'dr-atmos';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<span class="dr-aurora"></span>' +
      '<span class="dr-moon"></span>' +
      '<span class="dr-mist m2"></span>' +
      '<span class="dr-mist m1"></span>';
    doc.body.appendChild(el);
  }

  /* ---------- 브랜드 심볼 : 運 → 달·별 ---------- */
  var MOON_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="drMoonG" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#dbe6ff"/><stop offset="1" stop-color="#9fb4e6"/>' +
      '</linearGradient></defs>' +
      '<path d="M15.4 3.2a9 9 0 1 0 5.4 12.6A7.3 7.3 0 0 1 15.4 3.2z" fill="url(#drMoonG)"/>' +
      '<circle cx="19.4" cy="5.2" r="1.15" fill="#ffffff" opacity="0.9"/>' +
    '</svg>';

  function brand() {
    var marks = doc.querySelectorAll('.brand-mark');
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      if (m.__dr) continue;
      m.__dr = 1;
      m.innerHTML = MOON_SVG;
      m.setAttribute('data-dr-moon', '');
    }
  }

  /* ---------- 3D 틸트 (단일 리스너) ---------- */
  var cur = null;
  function setTilt(el, x, y) {
    el.style.setProperty('--px', x.toFixed(3));
    el.style.setProperty('--py', y.toFixed(3));
  }
  function reset(el) { if (el) setTilt(el, 0, 0); }

  function onMove(e) {
    if (reduced) return;
    var el = e.target && e.target.closest ? e.target.closest(TILT_SEL) : null;
    if (cur && cur !== el) { reset(cur); cur = null; }
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cur = el;
    setTilt(el, (e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
  }
  function onLeave(e) {
    if (cur && e.target && e.target.closest && e.target.closest(TILT_SEL)) { reset(cur); cur = null; }
  }

  /* ---------- 스크롤 등장 ---------- */
  var io = null;
  function reveal(root) {
    var nodes = (root || doc).querySelectorAll('.hp-card, .row-sec, .theme-banner, .dr-lock, .digest, .zw-board, .report-head, .card');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.__drRev) continue;
      n.__drRev = 1;
      if (reduced) continue;
      n.classList.add('dr-reveal');
      if (io) io.observe(n);
      else n.classList.add('dr-in');
    }
  }

  /* ---------- 프리뷰 잠금 카드 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function lockHTML(o) {
    o = o || {};
    var lines = (o.lines || []).map(function (t, i) {
      return '<li><i>' + String(i + 1).padStart(2, '0') + '</i><span>' + (o.raw ? t : esc(t)) + '</span></li>';
    }).join('');
    var secret = (o.secretItems || []).map(function (t) {
      return '<li>' + (o.raw ? t : esc(t)) + '</li>';
    }).join('');
    return '<section class="dr-lock locked" data-dr-lock' + (o.voiceKey ? ' data-voice="' + esc(o.voiceKey) + '"' : '') + '>' +
      '<span class="dr-lock-kicker">' + esc(o.kicker || 'SECRET TIMING') + '</span>' +
      '<h3>' + esc(o.title || '') + '</h3>' +
      (o.lead ? '<p class="dr-lock-lead">' + esc(o.lead) + '</p>' : '') +
      (lines ? '<ol class="dr-lock-lines">' + lines + '</ol>' : '') +
      '<div class="dr-lock-secret">' +
        (o.secretTitle ? '<h4>' + esc(o.secretTitle) + '</h4>' : '') +
        (secret ? '<ul>' + secret + '</ul>' : '') +
      '</div>' +
      '<span class="dr-lock-hint">☾ 여기서부터가 진짜야</span>' +
      '<button type="button" class="dr-lock-btn" data-dr-unlock>무료로 시크릿 잠금 해제 <i aria-hidden="true">✦</i></button>' +
      '<p class="dr-lock-foot">회원가입 · 결제 없이 바로 열려요</p>' +
      '</section>';
  }

  function bindLocks(root) {
    var nodes = (root || doc).querySelectorAll('.dr-lock');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.__drLock) continue;
      el.__drLock = 1;
      (function (card) {
        var btn = card.querySelector('[data-dr-unlock]');
        if (!btn) return;
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!card.classList.contains('locked')) return;
          card.classList.add('unlocking');
          card.classList.remove('locked');
          card.classList.add('unlocked');
          btn.innerHTML = '전체 열람 중 · 잠금 해제됨';
          btn.setAttribute('aria-disabled', 'true');
          /* 잠금이 풀리면 살짝 스크롤을 맞춰 카드 전체가 보이게 */
          setTimeout(function () {
            try {
              var r = card.getBoundingClientRect();
              if (r.top < 60 || r.bottom > global.innerHeight + 40) {
                global.scrollTo({ top: r.top + global.pageYOffset - 70, behavior: 'smooth' });
              }
            } catch (err) {}
          }, 120);
          var key = card.getAttribute('data-voice');
          if (key && global.Voice) global.Voice.play(key);
        });
      })(el);
    }
  }

  /* ---------- 부트 ---------- */
  function enhance() {
    atmos();
    brand();
    reveal(doc);
    bindLocks(doc);
  }

  function boot() {
    enhance();
    if (global.IntersectionObserver && !io) {
      io = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('dr-in');
            io.unobserve(entries[i].target);
          }
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
      reveal(doc);
    }
    doc.addEventListener('pointermove', onMove, { passive: true });
    doc.addEventListener('pointerleave', onLeave, true);
    doc.addEventListener('pointercancel', onLeave, true);

    /* 동적으로 그려지는 피드·결과·명반도 같은 결로 */
    if (global.MutationObserver) {
      var pending = 0;
      var mo = new global.MutationObserver(function () {
        if (pending) return;
        pending = global.setTimeout(function () { pending = 0; enhance(); }, 320);
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.Dreamy = {
    atmos: atmos,
    brand: brand,
    lockHTML: lockHTML,
    bindLocks: bindLocks,
    reveal: reveal
  };
})(window);

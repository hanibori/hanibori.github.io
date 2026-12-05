/* ============================================================
   운세도사 · 목소리 (voice.js)
   - 중저음 아나운서톤 정적 MP3(assets/voice)를 재생한다
   - 재생 중에는 Web Audio 분석 값으로 --voice(0~1)를 흘려
     달빛 아우라·파형이 말하는 리듬에 맞춰 맥동하게 한다
   - 첫 사용자 제스처에서만 재생한다 (브라우저 자동재생 정책)
   ============================================================ */
(function (global) {
  'use strict';
  if (!global || !global.document) return;

  var doc = global.document;
  var reduced = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var audio = null;          /* 단일 <audio> */
  var actx = null;
  var analyser = null;
  var srcNode = null;
  var data = null;
  var raf = 0;
  var currentSrc = '';
  var muted = false;
  var fakeTimer = 0;
  var listeners = [];

  function ensureAudio() {
    if (audio) return audio;
    audio = new global.Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    audio.addEventListener('ended', function () { setPlaying(false); level(0); });
    audio.addEventListener('pause', function () { setPlaying(false); level(0); });
    audio.addEventListener('play', function () { setPlaying(true); pump(); });
    audio.addEventListener('error', function () { setPlaying(false); markError(); });
    return audio;
  }

  function ensureGraph() {
    if (actx || !global.AudioContext && !global.webkitAudioContext) return;
    try {
      var C = global.AudioContext || global.webkitAudioContext;
      actx = new C();
      analyser = actx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.72;
      data = new Uint8Array(analyser.frequencyBinCount);
      srcNode = actx.createMediaElementSource(ensureAudio());
      srcNode.connect(analyser);
      analyser.connect(actx.destination);
    } catch (e) { actx = null; analyser = null; }
  }

  function pump() {
    if (!analyser || raf) return;
    var tick = function () {
      raf = 0;
      if (!audio || audio.paused) { level(0); return; }
      analyser.getByteTimeDomainData(data);
      var sum = 0;
      for (var i = 0; i < data.length; i++) {
        var v = (data[i] - 128) / 128;
        sum += v * v;
      }
      var rms = Math.sqrt(sum / data.length);
      level(Math.min(1, rms * 3.6));
      raf = global.requestAnimationFrame(tick);
    };
    raf = global.requestAnimationFrame(tick);
  }

  function fakePump() {
    if (fakeTimer) return;
    var t = 0;
    fakeTimer = global.setInterval(function () {
      if (!audio || audio.paused) { level(0); global.clearInterval(fakeTimer); fakeTimer = 0; return; }
      t += 0.09;
      var v = 0.42 + Math.sin(t * 3.1) * 0.22 + Math.sin(t * 5.7) * 0.12;
      level(Math.max(0.08, Math.min(0.9, v)));
    }, 90);
  }

  function level(v) {
    doc.documentElement.style.setProperty('--voice', v.toFixed(3));
  }

  function setPlaying(on) {
    var bars = doc.querySelectorAll('.dr-voice');
    for (var i = 0; i < bars.length; i++) bars[i].classList.toggle('is-playing', !!on && bars[i].__src === currentSrc);
    if (on && !analyser) fakePump();
  }

  function markError() {
    var bars = doc.querySelectorAll('.dr-voice');
    for (var i = 0; i < bars.length; i++) {
      if (bars[i].__src === currentSrc) bars[i].classList.add('has-error');
    }
  }

  function pathFor(key) {
    if (!key) return '';
    if (/^assets\//.test(key) || /^https?:/.test(key)) return key;
    return 'assets/voice/' + key.replace(/[^a-z0-9-]/gi, '') + '.mp3?v=2';
  }

  /* ---------- 재생 제어 ---------- */
  function play(key) {
    var src = pathFor(key);
    if (!src) return;
    ensureAudio();
    ensureGraph();
    if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    if (currentSrc === src && !audio.paused) { audio.pause(); return; }
    if (currentSrc !== src) { audio.src = src; currentSrc = src; }
    audio.muted = muted;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { setPlaying(false); });
    notify(src);
  }

  function stop() { if (audio) { audio.pause(); try { audio.currentTime = 0; } catch (e) {} } level(0); }

  function toggleMute() {
    muted = !muted;
    if (audio) audio.muted = muted;
    var bars = doc.querySelectorAll('.dr-voice-mute');
    for (var i = 0; i < bars.length; i++) bars[i].setAttribute('aria-pressed', muted ? 'true' : 'false');
    return muted;
  }

  function notify(src) {
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](src); } catch (e) {} }
  }

  /* ---------- 글래스 보이스 바 ---------- */
  function mountBar(host, opts) {
    if (!host || host.__voiceBar) return null;
    var o = opts || {};
    var src = pathFor(o.key || o.src);
    if (!src) return null;
    var bars = '';
    for (var i = 0; i < 26; i++) {
      var h = 30 + Math.round(Math.abs(Math.sin(i * 1.7)) * 60);
      bars += '<i style="--i:' + i + ';height:' + h + '%"></i>';
    }
    host.innerHTML =
      '<div class="dr-voice" role="group" aria-label="도사 목소리">' +
        '<button type="button" class="dr-voice-play" aria-label="도사 목소리 듣기">' +
          '<svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>' +
          '<svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>' +
        '</button>' +
        '<div class="dr-voice-mid">' +
          '<span class="dr-voice-label"><b>도사의 목소리</b> · 중저음 아나운서</span>' +
          '<div class="dr-voice-wave" aria-hidden="true">' + bars + '</div>' +
        '</div>' +
        '<button type="button" class="dr-voice-mute" aria-label="음소거" aria-pressed="' + (muted ? 'true' : 'false') + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h4l5-4v13l-5-4H4z"/><path d="M16.5 9.2a4.2 4.2 0 0 1 0 5.6M19 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>' +
        '</button>' +
      '</div>';
    var bar = host.firstChild;
    bar.__src = src;
    var btn = bar.querySelector('.dr-voice-play');
    btn.addEventListener('click', function (e) { e.stopPropagation(); play(src); });
    bar.querySelector('.dr-voice-mute').addEventListener('click', function (e) {
      e.stopPropagation(); toggleMute();
    });
    if (o.autoplay !== false) autoOnGesture(src, host);
    host.__voiceBar = bar;
    return bar;
  }

  /* 무대를 처음 누르는 순간(사용자 제스처) 한 번만 재생 */
  function autoOnGesture(src, host) {
    var cut = host.closest ? (host.closest('.wt') || host.closest('#wt-cut') || host.closest('.wt-dlg')) : null;
    if (!cut) return;
    var fired = false;
    function once() {
      if (fired || muted) return;
      fired = true;
      play(src);
      cut.removeEventListener('pointerup', once, true);
    }
    cut.addEventListener('pointerup', once, true);
  }

  global.Voice = {
    play: play,
    stop: stop,
    mute: toggleMute,
    pathFor: pathFor,
    mountBar: mountBar,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    isMuted: function () { return muted; }
  };
})(window);

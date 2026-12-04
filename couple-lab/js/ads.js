/* ============================================================
   우리 사이, 몇 %? · 애드센스 수동 광고 슬롯 제어
   ------------------------------------------------------------
   승인 전에는 enabled:false 로 두면 아무것도 그리지 않습니다.
   (빈 박스도, adsbygoogle.push 오류도 나지 않음)

   승인 후 할 일
   1) 아래 enabled 를 true 로 바꾼다.
   2) 애드센스 > 광고 > 디스플레이 광고에서 만든 반응형 광고 단위의
      슬롯 ID(10자리 숫자)를 slots 안에 채운다.
   3) test.html 에서 광고 스크립트 주석(<!-- 애드센스 승인 후 ... -->)을 풀어 준다.
   4) 결과 화면을 새로고침하면 결과 카드와 상세 분석 사이에 광고가 붙는다.
   ============================================================ */
(function (global) {
  'use strict';

  var CFG = {
    enabled: false,
    client: 'ca-pub-3523393668102318',
    slots: {
      single: '',  // test.html — 1인 결과 카드 아래
      pair: ''     // test.html — 2인 궁합 결과 카드 아래
    }
  };

  function hasScript() {
    return !!document.querySelector('script[src*="adsbygoogle.js"]');
  }

  /* 슬롯 자신은 display:none 이므로, 조상 중에 숨겨진 화면이 있는지만 본다 */
  function isHidden(el) {
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.hasAttribute('hidden')) return true;
      if (getComputedStyle(p).display === 'none') return true;
    }
    return false;
  }

  function mount(root) {
    if (!CFG.enabled) return;
    if (!hasScript()) return; // 광고 스크립트가 주석 처리된 상태면 아무것도 그리지 않음
    var scope = root && root.querySelectorAll ? root : document;
    var boxes = scope.querySelectorAll('.ad-slot[data-ad-key]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      if (box.getAttribute('data-ad-done') === '1') continue;
      if (isHidden(box)) continue; // 숨겨진 결과 화면은 보일 때 다시 시도
      var key = box.getAttribute('data-ad-key');
      var slot = CFG.slots[key] || '';
      if (!slot) continue; // 슬롯 ID가 비어 있으면 빈 자리도 만들지 않음
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', CFG.client);
      ins.setAttribute('data-ad-slot', slot);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      box.appendChild(ins);
      box.setAttribute('data-ad-done', '1');
      box.setAttribute('data-ad-on', '1');
      try { (global.adsbygoogle = global.adsbygoogle || []).push({}); } catch (e) {}
    }
  }

  global.Ads = { cfg: CFG, mount: mount };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mount(); });
  } else {
    mount();
  }
})(window);

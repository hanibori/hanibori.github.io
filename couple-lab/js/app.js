/* 앱 — 허브 + 플레이 흐름 */
(function () {
  "use strict";

  var D = window.COUPLE_TESTS;
  var CL = window.CL;
  var STORE_KEY = "couplelab.me.v1";

  function $(id) { return document.getElementById(id); }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }

  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { name: "", tests: {} }; }
    catch (e) { return { name: "", tests: {} }; }
  }
  function writeStore(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ─────────── 허브 ─────────── */
  function initHub() {
    var tabs = qsa("#tabs .tab");
    var cards = qsa("#grid .tcard");
    var empty = $("grid-empty");

    function apply(cat) {
      tabs.forEach(function (t) { t.classList.toggle("is-on", t.dataset.cat === cat); });
      var shown = 0, first = true;
      cards.forEach(function (c) {
        var cats = (c.dataset.cats || "").split(" ");
        var ok = cat === "all" || cats.indexOf(cat) !== -1;
        c.hidden = !ok;
        if (ok) {
          shown++;
          // 필터 결과의 첫 카드는 큰 카드로
          c.classList.toggle("tcard--wide", first && cat !== "all");
          if (first && cat !== "all") {
            var h3 = c.querySelector("h3");
            if (h3) { h3.classList.add("tcard-title-lead"); }
          }
          first = false;
        }
      });
      if (empty) empty.hidden = shown > 0;
    }

    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        apply(t.dataset.cat);
        history.replaceState(null, "", t.dataset.cat === "all" ? location.pathname : "?cat=" + t.dataset.cat);
      });
    });

    var cat = new URLSearchParams(location.search).get("cat");
    if (cat) apply(cat);
  }

  /* ─────────── 추천 카드 ─────────── */
  function renderRec(container, currentId) {
    if (!container) return;
    container.innerHTML = "";
    var others = D.list.filter(function (t) { return t.id !== currentId; }).slice(0, 3);
    var head = el("h2", null, "다른 인기 테스트 바로 해보기");
    var list = el("div", "rec-list");
    others.forEach(function (t) {
      var a = el("a", "rec-card");
      a.href = "test.html?id=" + t.id;
      var em = el("span", "rc-emoji", t.emoji);
      var box = el("div", "rc-txt");
      box.appendChild(el("h3", null, t.title));
      box.appendChild(el("p", null, t.short + " · " + t.qcount + "문항"));
      a.appendChild(em);
      a.appendChild(box);
      a.appendChild(el("span", "rc-go", "해보기 →"));
      list.appendChild(a);
    });
    container.appendChild(head);
    container.appendChild(list);
  }

  /* ─────────── 플레이 ─────────── */
  var S = {
    test: null,
    mode: "solo",
    qIndex: 0,
    answers: [],
    invite: null,
    myName: "",
    result: null
  };

  function viewOnly(id) {
    ["view-intro", "view-invite", "view-quiz", "view-single", "view-pair"].forEach(function (v) {
      var n = $(v);
      if (n) n.hidden = v !== id;
    });
    /* 결과 화면이 열린 뒤 애드센스 자리 채우기 (js/ads.js enabled=true 일 때만) */
    if (window.Ads) window.Ads.mount();
  }

  function initPlay() {
    var params = new URLSearchParams(location.search);
    var id = params.get("id") || "couple";
    var test = D.byId[id];
    if (!test) { location.replace("index.html"); return; }
    S.test = test;

    document.title = test.title + " — " + test.subtitle + " | 우리 사이, 몇 %?";
    var topSub = $("top-sub");
    if (topSub) topSub.textContent = test.short;

    var p = params.get("p");
    if (p && test.pair) {
      var prof = CL.decodeProfile(p, test.qcount);
      if (prof) {
        S.invite = prof;
        renderInvite(prof);
        return;
      }
      toast("링크가 조금 깨진 것 같아요. 새로 시작할게요.");
    }
    renderIntro();
  }

  function renderIntro() {
    var t = S.test;
    var store = readStore();
    $("intro-emoji").textContent = t.emoji;
    $("intro-eyebrow").textContent = t.badge || "FREE";
    $("intro-title").textContent = t.title;
    $("intro-sub").textContent = t.subtitle;
    $("intro-desc").textContent = t.desc;

    var meta = $("intro-meta");
    meta.innerHTML = "";
    [
      t.qcount + "문항",
      "약 " + t.minutes + "분",
      t.pair ? "2인 궁합 링크" : "결과 카드 저장"
    ].forEach(function (x) { meta.appendChild(el("li", null, x)); });

    var field = $("name-field");
    var input = $("name-input");
    field.hidden = t.id !== "couple";
    if (t.id === "couple" && input) input.value = store.name || "";

    var fine = $("intro-fine");
    if (fine) {
      fine.textContent = t.pair
        ? "이름과 답변은 서버로 전송되지 않아요. 궁합 링크를 만들 때만 이 기기에서 글자로 바뀌어 담겨요."
        : "이름과 답변은 서버로 전송되지 않아요. 모든 계산은 이 기기에서만 이뤄져요.";
    }

    viewOnly("view-intro");
    renderRec($("intro-rec"), t.id);
    window.scrollTo(0, 0);
  }

  function renderInvite(prof) {
    var who = prof.name || "누군가";
    $("invite-title").textContent = who + "님이 궁합을 신청했어요";
    $("invite-sub").textContent = "12문항만 풀면 두 사람의 궁합이 바로 열려요. 3분이면 충분해요.";

    var invInput = $("invite-name");
    if (invInput) {
      var store = readStore();
      invInput.value = store.name || "";
    }

    var saved = readStore().tests && readStore().tests.couple;
    var savedBtn = $("invite-saved");
    if (saved && saved.length === S.test.qcount) {
      savedBtn.hidden = false;
      savedBtn.textContent = "내가 전에 푼 답으로 바로 보기";
    } else {
      savedBtn.hidden = true;
    }

    viewOnly("view-invite");
    window.scrollTo(0, 0);
  }

  function startQuiz(mode) {
    S.mode = mode || "solo";
    S.qIndex = 0;
    S.answers = [];
    S.result = null;
    if (S.test.id === "couple") {
      var src = S.mode === "partner" ? $("invite-name") : $("name-input");
      S.myName = CL.sanitizeName(src && src.value) || "나";
    } else {
      S.myName = "";
    }
    renderQuestion();
    viewOnly("view-quiz");
    window.scrollTo(0, 0);
  }

  function renderQuestion() {
    var t = S.test;
    var i = S.qIndex;
    var q = t.questions[i];
    $("q-step").textContent = (i + 1) + " / " + t.qcount;
    $("q-fill").style.width = (i / t.qcount * 100) + "%";
    $("q-text").textContent = q.q;

    var box = $("opts");
    box.innerHTML = "";
    box.classList.remove("is-locked");
    var keys = ["A", "B", "C", "D"];

    q.opts.forEach(function (o, idx) {
      var b = el("button", "opt");
      b.type = "button";
      b.appendChild(el("span", "opt-key", keys[idx]));
      b.appendChild(el("span", "opt-txt", o.t));
      b.addEventListener("click", function () { pick(idx, b, box); });
      box.appendChild(b);
    });

    $("prev-btn").style.visibility = i === 0 ? "hidden" : "visible";
    $("q-hint").textContent = i === 0 ? "눌러서 넘어가요" : "← 로 돌아갈 수 있어요";
    var body = qs(".q-body");
    body.style.animation = "none";
    void body.offsetWidth;
    body.style.animation = "";
  }

  var advancing = false;
  function pick(idx, btn, box) {
    if (advancing) return;
    advancing = true;
    S.answers[S.qIndex] = idx;
    btn.classList.add("is-pick");
    box.classList.add("is-locked");
    $("q-fill").style.width = ((S.qIndex + 1) / S.test.qcount * 100) + "%";

    setTimeout(function () {
      advancing = false;
      if (S.qIndex + 1 < S.test.qcount) {
        S.qIndex++;
        renderQuestion();
      } else {
        finish();
      }
    }, 240);
  }

  function finish() {
    var t = S.test;
    var store = readStore();
    store.name = S.myName || store.name || "";
    store.tests = store.tests || {};
    store.tests[t.id] = S.answers.slice();
    writeStore(store);

    if (S.mode === "partner" && t.pair && S.invite) {
      var pair = t.pair(S.invite, { name: S.myName || "나", answers: S.answers });
      S.result = pair;
      renderPair(pair);
    } else {
      var res = t.compute(S.answers);
      S.result = res;
      renderSingle(res);
    }
  }

  /* ─────────── 결과 렌더 ─────────── */
  function renderBlocks(container, blocks) {
    container.innerHTML = "";
    blocks.forEach(function (b) {
      var card = el("div", "block");
      if (b.type === "callout" && b.tone === "warn") card.className = "block block--warn";
      if (b.type === "callout" && b.tone === "good") card.className = "block block--good";

      if (b.title) card.appendChild(el("h3", null, b.title));

      if (b.type === "text" || b.type === "callout") {
        card.appendChild(el("p", null, b.body));
      } else if (b.type === "list") {
        var ul = el("ul");
        b.items.forEach(function (it) { ul.appendChild(el("li", null, it)); });
        card.appendChild(ul);
      } else if (b.type === "bars") {
        var wrap = el("div", "bars");
        b.items.forEach(function (it) {
          var row = el("div", "bar-row");
          var top = el("div", "bar-top");
          top.appendChild(el("span", "bar-label", (it.emoji ? it.emoji + " " : "") + it.label));
          top.appendChild(el("span", "bar-pct", it.pct + "%"));
          row.appendChild(top);
          var track = el("div", "bar-track");
          var fill = el("i", "bar-fill");
          track.appendChild(fill);
          row.appendChild(track);
          if (it.desc) row.appendChild(el("p", "bar-desc", it.desc));
          wrap.appendChild(row);
          setTimeout(function () { fill.style.width = Math.max(2, it.pct) + "%"; }, 60);
        });
        card.appendChild(wrap);
      } else if (b.type === "meter") {
        var m = el("div", "meter");
        var head = el("div", "meter-head");
        head.appendChild(el("span", null, b.left));
        head.appendChild(el("span", null, b.right));
        m.appendChild(head);
        var track2 = el("div", "meter-track");
        var pin = el("i", "meter-pin");
        track2.appendChild(pin);
        m.appendChild(track2);
        m.appendChild(el("p", "meter-label", b.label));
        card.appendChild(m);
        setTimeout(function () { pin.style.left = "calc(" + b.pct + "% - 2px)"; }, 60);
      } else if (b.type === "missions") {
        var ms = el("div", "missions");
        b.items.forEach(function (it, i) {
          var one = el("div", "mission");
          one.appendChild(el("i", null, String(i + 1)));
          one.appendChild(el("p", null, it));
          ms.appendChild(one);
        });
        card.appendChild(ms);
      }
      container.appendChild(card);
    });
  }

  function renderHero(res) {
    $("rhero-label").textContent = res.hero.label || "";
    $("rhero-emoji").textContent = res.hero.emoji || "💗";
    var v = $("rhero-value");
    if (res.hero.value) {
      v.hidden = false;
      v.querySelector("b").textContent = res.hero.value;
      v.querySelector("span").textContent = res.hero.valueSuffix || "";
    } else {
      v.hidden = true;
    }
    $("rhero-title").textContent = res.hero.title;
    $("rhero-sub").textContent = res.hero.subtitle || "";
    var chips = $("rhero-chips");
    chips.innerHTML = "";
    (res.chips || []).forEach(function (c) { chips.appendChild(el("span", "chip", c)); });
  }

  function renderSingle(res) {
    renderHero(res);
    renderBlocks($("single-blocks"), res.blocks);

    var inviteBox = $("invite-box");
    if (S.test.pair) {
      inviteBox.hidden = false;
      buildInvite(inviteBox, { name: S.myName || "나", answers: S.answers });
    } else {
      inviteBox.hidden = true;
    }

    renderRec($("rec"), S.test.id);
    viewOnly("view-single");
    window.scrollTo(0, 0);
  }

  function renderPair(res) {
    $("pair-tier").textContent = res.hero.title;
    $("pair-names").textContent = res.hero.subtitle;
    var chips = $("pair-chips");
    chips.innerHTML = "";
    (res.chips || []).forEach(function (c) { chips.appendChild(el("span", "chip", c)); });

    var scoreEl = $("pair-score");
    scoreEl.textContent = "0";
    var ring = $("ring-fg");
    ring.style.strokeDashoffset = "326.7";
    setTimeout(function () {
      scoreEl.textContent = res.hero.value;
      ring.style.strokeDashoffset = String(326.7 * (1 - Number(res.hero.value) / 100));
    }, 120);

    renderBlocks($("pair-blocks"), res.blocks);

    var slot = $("pair-invite-slot");
    if (slot) {
      slot.innerHTML = "";
      buildInvite(slot, { name: S.myName || "나", answers: S.answers }, true);
    }

    renderRec($("pair-rec"), S.test.id);
    viewOnly("view-pair");
    window.scrollTo(0, 0);
  }

  /* ─────────── 초대 링크 ─────────── */
  function inviteUrl(profile) {
    var payload = CL.encodeProfile(profile.name, profile.answers);
    var dir = location.pathname.replace(/[^/]*$/, "");
    return location.origin + dir + "test.html?id=couple&p=" + payload;
  }

  function buildInvite(container, profile, isPair) {
    container.innerHTML = "";
    var h = el("h2", null, isPair ? "💌 내 링크도 만들어 보내기" : "💌 연인에게 보내서 궁합 맞춰보기");
    var p = el("p", null, "아래 링크를 보내면, 상대가 12문항을 푼 뒤에 둘의 1:1 궁합이 바로 열려요. 서버 없이 링크 안에서 계산돼요.");
    var linkBox = el("div", "invite-link");
    var url = inviteUrl(profile);
    linkBox.appendChild(el("span", null, url));
    var actions = el("div", "invite-actions");
    var copy = el("button", "btn btn-primary", "링크 복사");
    copy.type = "button";
    var share = el("button", "btn btn-ghost", "카톡으로 보내기");
    share.type = "button";
    actions.appendChild(copy);
    actions.appendChild(share);
    var fine = el("p", "fine", "링크에는 내 닉네임과 답변이 담겨 있어요. 보낼 사람을 한 번만 확인해 주세요.");

    copy.addEventListener("click", function () { copyText(url); });
    share.addEventListener("click", function () { shareLink(url); });

    container.appendChild(h);
    container.appendChild(p);
    container.appendChild(linkBox);
    container.appendChild(actions);
    container.appendChild(fine);
    container.classList.remove("is-empty");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("링크를 복사했어요. 연인에게 붙여넣기!");
      }).catch(function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast("링크를 복사했어요. 연인에게 붙여넣기!");
    } catch (e) {
      toast("복사가 안 되면 링크를 길게 눌러 복사해 주세요.");
    }
    document.body.removeChild(ta);
  }

  function shareLink(url) {
    var text = "우리 사이, 몇 %? 💗 링크 열고 12문항 풀면 우리 궁합 나와!";
    if (navigator.share) {
      navigator.share({ title: "우리 사이, 몇 %?", text: text, url: url }).catch(function () {});
    } else {
      copyText(url);
    }
  }

  /* ─────────── 카드 저장 ─────────── */
  var modal = null;
  function ensureModal() {
    if (modal) return modal;
    modal = el("div", "modal");
    modal.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-label="결과 카드">' +
      '<div class="modal-head"><b>결과 카드</b><button class="modal-x" type="button" aria-label="닫기">✕</button></div>' +
      '<img id="modal-img" alt="결과 카드 미리보기">' +
      '<div class="modal-note">이미지를 길게 눌러 저장해도 돼요.</div>' +
      '<div class="modal-actions">' +
      '<button class="btn btn-primary" id="modal-download" type="button">이미지 저장</button>' +
      '<button class="btn btn-ghost" id="modal-share" type="button">공유하기</button>' +
      "</div></div>";
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.classList.contains("modal-x")) closeModal();
    });
    return modal;
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-on");
    document.body.style.overflow = "";
  }

  function saveCard(kind, data, filename) {
    var canvas = $("card");
    var go = function () {
      if (kind === "couple") window.CARD.drawCouple(canvas, data);
      else window.CARD.drawSingle(canvas, data);
      var m = ensureModal();
      var img = m.querySelector("#modal-img");
      img.src = canvas.toDataURL("image/png");
      m.dataset.filename = filename;

      m.querySelector("#modal-download").onclick = function () { downloadCanvas(canvas, filename); };
      m.querySelector("#modal-share").onclick = function () { shareCanvas(canvas, filename, data); };

      m.classList.add("is-on");
      document.body.style.overflow = "hidden";
    };
    if (window.CARD && window.CARD.ready) window.CARD.ready().then(go).catch(go);
    else go();
  }

  function downloadCanvas(canvas, filename) {
    canvas.toBlob(function (blob) {
      if (!blob) { toast("이미지 생성에 실패했어요."); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast("저장했어요! 스토리에 올려보세요 📸");
    }, "image/png");
  }

  function shareCanvas(canvas, filename, data) {
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var file = null;
      try { file = new File([blob], filename, { type: "image/png" }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: "우리 사이, 몇 %?",
          text: "우리 결과 💗 너도 해봐"
        }).catch(function () {});
      } else {
        downloadCanvas(canvas, filename);
      }
    }, "image/png");
  }

  function filenameFor(res) {
    if (res.card.kind === "couple") {
      return "couple-" + res.card.value + "-" + (res.card.names || []).join("x") + ".png";
    }
    var t = (res.card.title || "result").replace(/[\\/:*?"<>| ]/g, "");
    return "couplelab-" + t + ".png";
  }

  /* ─────────── 이벤트 연결 ─────────── */
  function bindPlay() {
    var start = $("start-btn");
    if (start) start.addEventListener("click", function () {
      if (S.test.id === "couple") {
        var nm = CL.sanitizeName($("name-input").value);
        if (!nm) { $("name-input").focus(); toast("닉네임을 먼저 적어주세요 (2글자면 충분해요)"); return; }
      }
      startQuiz("solo");
    });

    var inviteGo = $("invite-go");
    if (inviteGo) inviteGo.addEventListener("click", function () {
      var nm = CL.sanitizeName($("invite-name") && $("invite-name").value);
      if (!nm) { $("invite-name").focus(); toast("네 닉네임을 적어주세요"); return; }
      startQuiz("partner");
    });

    var savedBtn = $("invite-saved");
    if (savedBtn) savedBtn.addEventListener("click", function () {
      var store = readStore();
      var ans = store.tests && store.tests.couple;
      if (!ans) return;
      S.mode = "partner";
      S.myName = store.name || "나";
      S.answers = ans.slice();
      var pair = S.test.pair(S.invite, { name: S.myName, answers: S.answers });
      S.result = pair;
      renderPair(pair);
    });

    var prev = $("prev-btn");
    if (prev) prev.addEventListener("click", function () {
      if (S.qIndex > 0) { S.qIndex--; renderQuestion(); }
    });

    var retry = $("retry");
    if (retry) retry.addEventListener("click", function () {
      S.mode = "solo"; S.answers = []; S.qIndex = 0;
      renderIntro();
    });

    var retry2 = $("pair-retry");
    if (retry2) retry2.addEventListener("click", function () {
      S.mode = "solo"; S.answers = []; S.qIndex = 0; S.invite = null;
      renderIntro();
    });

    var save = $("save-card");
    if (save) save.addEventListener("click", function () {
      if (!S.result) return;
      saveCard("single", S.result.card, filenameFor(S.result));
    });

    var savePair = $("pair-save");
    if (savePair) savePair.addEventListener("click", function () {
      if (!S.result) return;
      saveCard("couple", S.result.card, filenameFor(S.result));
    });

    var share = $("share-result");
    if (share) share.addEventListener("click", function () {
      var txt = "나의 " + S.test.title + " 결과: " + S.result.hero.title + ". 너도 해봐!";
      if (navigator.share) navigator.share({ title: "우리 사이, 몇 %?", text: txt, url: location.href }).catch(function () {});
      else copyText(location.href);
    });

    var sharePair = $("pair-share");
    if (sharePair) sharePair.addEventListener("click", function () {
      var txt = "우리 궁합 " + S.result.hero.value + "% · " + S.result.hero.title;
      if (navigator.share) navigator.share({ title: "우리 사이, 몇 %?", text: txt, url: location.href }).catch(function () {});
      else copyText(location.href);
    });

    document.addEventListener("keydown", function (e) {
      if ($("view-quiz").hidden) return;
      var k = e.key;
      if (k === "ArrowLeft") { if (S.qIndex > 0) { S.qIndex--; renderQuestion(); } return; }
      var idx = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 }[k.toLowerCase()];
      if (idx != null) {
        var btns = qsa("#opts .opt");
        if (btns[idx]) btns[idx].click();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.dataset.page;
    if (page === "hub") initHub();
    if (page === "play") { initPlay(); bindPlay(); }
  });
})();

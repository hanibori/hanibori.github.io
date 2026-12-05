/* ============================================================
   이세계 사주 · 원국 사실 정리 (vn-facts.js)
   - 계산 엔진(Saju / Fortune / Compat / Year2027 / Ziwei) 결과는 그대로 쓴다.
   - 대사는 이 사실에서만 근거를 꺼낸다. (같은 사주 → 같은 원국, 다른 상황 → 다른 말)
   ============================================================ */
(function (global) {
  'use strict';

  var ELEM_S = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  var GAN_READ = {
    갑: '곧게 뻗는 큰 나무', 을: '바람에 휘지만 안 부러지는 덩굴',
    병: '한낮의 태양', 정: '촛불처럼 정밀한 불',
    무: '움직이지 않는 산', 기: '만물을 품는 논밭의 흙',
    경: '제련되지 않은 원석 같은 쇠', 신: '보석처럼 벼려진 쇠',
    임: '막힘없이 흐르는 큰 물', 계: '이슬과 비, 스며드는 물'
  };
  var SIPSIN_READ = {
    비견: '내 편이자 또 다른 나', 겁재: '경쟁과 추진력', 식신: '편안한 재능과 입', 상관: '재능과 반항심',
    편재: '굴리는 돈과 활동반경', 정재: '모으는 돈과 성실', 편관: '압박과 승부', 정관: '질서와 책임',
    편인: '엉뚱한 직관과 몰입', 정인: '배움과 보호'
  };

  function ganName(c) { return c.dayMaster.name; }

  function facts(c) {
    if (!c || c.error) return null;
    var dm = c.dayMaster, g = c.gicho || {}, d = c.daeun || { list: [] };
    var yr = 2026, now = null, ahead = null;
    (d.list || []).forEach(function (x) {
      if (yr >= x.startYear && yr <= x.startYear + 9) now = x;
      if (x.startYear > yr && (!ahead || x.startYear < ahead.startYear)) ahead = x;
    });
    var counts = c.sipsinCount || {};
    var top = Object.keys(counts).filter(function (k) { return counts[k] > 0; })
      .sort(function (a, b) { return counts[b] - counts[a]; });
    var rel = g.strongest || null;
    var s2027 = (c.years && c.years[1]) || null;
    var missing = Object.keys(c.percents).filter(function (k) { return c.percents[k] === 0; });
    var unsungDay = (g.unsung && g.unsung.day) || '';
    var gong = (g.gongmang && g.gongmang.jis) || [];
    var hitGong = (g.gongmang && g.gongmang.posKo) || [];
    return {
      chart: c,
      name: (c.input.name || '').trim(),
      y: c.input.year, m: c.input.month, d: c.input.day,
      gender: c.input.gender === 'f' ? 'f' : 'm',
      hourKnown: c.pillars.hour != null,
      ilju: dm.ilju, iljuHanja: dm.iljuHanja, gan: dm.name, ganHanja: dm.hanja,
      ganRead: GAN_READ[dm.name] || '',
      elem: dm.elem, elemKo: ELEM_S[dm.elem] || dm.elem,
      yang: dm.yang, animal: dm.animal,
      dayJi: c.pillars.day.hangul, monthJi: c.pillars.month.hangul, yearJi: c.pillars.year.hangul,
      dayJiHanja: c.pillars.day.hanja, monthJiHanja: c.pillars.month.hanja,
      daySipsin: c.pillars.day.jiSipsin,
      yearGanzi: c.pillars.year.hangul, monthGanzi: c.pillars.month.hangul,
      strength: c.strength, strengthByCount: c.strengthByCount,
      support: c.supportRatio,
      yong: c.yongsin && c.yongsin.elem ? c.yongsin.elem : '',
      yongKo: c.yongsin && c.yongsin.elem ? (ELEM_S[c.yongsin.elem] || c.yongsin.elem) : '',
      maxElem: c.maxElem, minElem: c.minElem, maxKo: ELEM_S[c.maxElem], minKo: ELEM_S[c.minElem],
      percents: c.percents, missing: missing,
      top: top.slice(0, 2), topRead: top.slice(0, 2).map(function (k) { return SIPSIN_READ[k]; }),
      counts: counts,
      hap: (g.counts && g.counts.hap) || 0,
      chung: (g.counts && g.counts.chung) || 0,
      hyung: (g.counts && g.counts.hyung) || 0,
      pa: (g.counts && g.counts.pa) || 0,
      hae: (g.counts && g.counts.hae) || 0,
      wonjin: (g.counts && g.counts.wonjin) || 0,
      rel: rel,
      relText: rel ? rel.text : '',
      relKind: rel ? rel.kind : '',
      sal: (g.sals || []).map(function (s) { return s.name; }).filter(function (v, i, a) { return a.indexOf(v) === i; }),
      dohwa: !!(g.has && g.has.dohwa),
      hongyeom: !!(g.has && g.has.hongyeom),
      yeokma: !!(g.has && g.has.yeokma),
      hwagae: !!(g.has && g.has.hwagae),
      cheoneul: !!(g.has && g.has.cheoneul),
      yangin: !!(g.has && g.has.yangin),
      goegang: !!(g.has && g.has.goegang),
      unsungDay: unsungDay,
      gong: gong, hitGong: hitGong,
      daySeat: g.daySeat || '',
      daeun: now ? (now.ganzi + ' 대운') : '지금 대운', daeunObj: now, daeunNext: ahead,
      daeunText: now ? (now.ganzi + ' 대운') : '',
      daeunSp: now ? (now.ganSipsin + '·' + now.jiSipsin) : '',
      daeunYear: now ? (now.startYear + '~' + (now.startYear + 9)) : '',
      daeunAge: now ? now.startAge : '',
      s2027: s2027 ? (s2027.ganzi + '년') : '2027년',
      s2027obj: s2027,
      s2027Text: s2027 ? (s2027.ganzi + '년') : '2027년',
      s2027Sp: s2027 ? (s2027.ganSipsin + '·' + s2027.jiSipsin) : '',
      s2027sp: s2027 ? (s2027.ganSipsin + '·' + s2027.jiSipsin) : ''
    };
  }

  /* 원국 요약 문장 — 대사 첫머리에 근거로 깔린다 */
  function brief(f) {
    return f.ilju + ' 일주(' + f.ganRead + ')' + (f.hourKnown ? '' : ' · 시간 모름');
  }

  /* 대사 1~3문장으로 자르기 */
  function clip(text, n) {
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    var parts = t.match(/[^.!?。]+[.!?。]?/g) || [t];
    var out = '';
    var c = 0;
    for (var i = 0; i < parts.length && c < (n || 2); i++) {
      var s = parts[i].trim();
      if (!s) continue;
      out += (out ? ' ' : '') + s;
      c++;
    }
    return out;
  }

  /* 심층 리포트 문단 → 대사 줄 (상황에 따라 다른 섹션을 고른다) */
  function deepLines(c, keys, max) {
    var F = global.Fortune;
    if (!F || typeof F.deep !== 'function') return [];
    var d;
    try { d = F.deep(c); } catch (e) { return []; }
    var out = [];
    (keys || []).forEach(function (k) {
      var sec = d.byKey && d.byKey[k];
      if (!sec) return;
      (sec.paras || []).slice(0, 2).forEach(function (p) {
        var line = clip(p.t, 2);
        if (line) out.push({ h: p.h || sec.title, t: line });
      });
    });
    return out.slice(0, max || 4);
  }

  global.VNFacts = facts;
  global.VNKit = { facts: facts, clip: clip, deepLines: deepLines, brief: brief, ELEM_S: ELEM_S, SIPSIN_READ: SIPSIN_READ };
})(typeof window !== 'undefined' ? window : globalThis);

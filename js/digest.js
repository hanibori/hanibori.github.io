/* ============================================================
   운세도사 · 종합정리본 & 테마 전용 심층 (digest.js)
   - 원국 배치(어느 자리에 어떤 글자가 앉았는지)를 문장의 근거로 쓴다
   - 한 줄 결론 / 이번 테마 요약 / 강점·주의 TOP2 / 타이밍 가이드
   - 테마마다 전용 심층 섹션(테마 렌즈)을 만들어 리포트에 끼워 넣는다
   ============================================================ */
(function (global) {
  'use strict';

  var F = global.Fortune, S = global.Saju;
  if (!F || !S) return;

  /* ---------- 조사 ---------- */
  function hasJong(word) {
    var t = String(word || ''), c = 0;
    for (var i = t.length - 1; i >= 0; i--) {
      c = t.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    }
    return false;
  }
  function josa(w, a, b) { return String(w || '') + (hasJong(w) ? a : b); }
  function iga(w) { return josa(w, '이', '가'); }
  function eul(w) { return josa(w, '을', '를'); }
  function eun(w) { return josa(w, '은', '는'); }
  function wa(w) { return josa(w, '과', '와'); }
  function euro(w) { return josa(w, '으로', '로'); }

  var POS_KO = { year: '년주', month: '월주', day: '일주', hour: '시주' };
  var POS_GAN = { year: '년간', month: '월간', day: '일간', hour: '시간' };
  var POS_JI = { year: '년지', month: '월지', day: '일지', hour: '시지' };
  var POS_LIFE = {
    year: '집안·초년(0~15세)', month: '부모·직장·사회(16~30세)',
    day: '나·배우자(31~45세)', hour: '자식·말년(46세~)'
  };
  var POS_SHORT = { year: '집안·초년', month: '직장·사회', day: '나·배우자', hour: '말년' };
  var ELEM_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var GROUP_KO = { '비겁': '내 힘·경쟁', '식상': '표현·생산', '재성': '돈·현실', '관성': '명예·책임', '인성': '배움·지원' };
  var GROUP_HANJA = { '비겁': '比劫', '식상': '食傷', '재성': '財星', '관성': '官星', '인성': '印星' };

  function elemLabel(e) { return e + '(' + (ELEM_HANJA[e] || '') + ')'; }

  /* ---------- 자리 × 십신 결 ----------
     같은 십신도 년·월·일·시 어디에 앉았느냐로 현실에 나타나는 장면이 다르다.
     이 표가 ‘다른 사주인데 같은 말’을 막는 1차 장치다. */
  var NUANCE = {
    '비견': ['집안에서 내 몫을 먼저 챙기는 자리', '직장에서 내 실력으로 서는 자리', '배우자와 어깨를 나란히 하는 자리', '자식·후배에게 내 방식을 넘기는 자리'],
    '겁재': ['집안 돈이 밖으로 새는 자리', '직장에서 성과를 나눠야 하는 자리', '배우자와 돈·주도권을 다투는 자리', '후배·자식 때문에 돈이 나가는 자리'],
    '식신': ['어릴 때부터 먹을 복이 붙은 자리', '직장에서 꾸준히 결과물을 내는 자리', '배우자에게 밥과 살림으로 정을 주는 자리', '만들어 둔 것이 말년에 남는 자리'],
    '상관': ['집안에서 말로 분란을 만드는 자리', '직장에서 재능이 드러나되 말이 튀는 자리', '배우자에게 잔소리로 들리는 자리', '자식·후배가 내 말을 못 견디는 자리'],
    '편재': ['집안에 들어온 돈이 크게 도는 자리', '직장 밖 수입이 열리는 자리', '배우자가 돈을 다루는 자리', '말년에 큰 기회가 다시 오는 자리'],
    '정재': ['집안 살림이 단단해지는 자리', '월급이 차곡차곡 쌓이는 자리', '배우자가 살림을 맡는 자리', '모아 둔 것이 말년에 남는 자리'],
    '편관': ['집안에 규율과 압박이 센 자리', '직장에서 책임이 몰리는 자리', '배우자가 나를 조이는 자리', '자식·후배가 나를 시험하는 자리'],
    '정관': ['집안의 이름과 체면이 걸린 자리', '직장에서 직함이 붙는 자리', '배우자와 예의로 지키는 자리', '말년에 자리가 따라오는 자리'],
    '편인': ['집안에 남다른 재주가 도는 자리', '직장에서 전문 기술을 쓰는 자리', '배우자와 각자의 시간이 필요한 자리', '혼자 파고든 것이 말년에 남는 자리'],
    '정인': ['집안 어른의 도움을 받는 자리', '직장에서 배움과 자격이 붙는 자리', '배우자가 나를 받쳐주는 자리', '문서와 후원이 말년에 남는 자리']
  };
  var POS_IDX = { year: 0, month: 1, day: 2, hour: 3 };

  /* 종합정리본은 반말로 읽힌다 — 리포트의 격식체 문장을 그대로 쓰지 않으려고 짧은 반말판을 따로 둔다 */
  var YEAR_TALK = {
    '비견': '내 힘으로 밀고 나가는 해. 내 이름 건 일이 힘을 받아',
    '겁재': '경쟁과 변동이 큰 해. 큰 지출은 한 박자 늦춰',
    '식신': '만들어 온 게 결과로 나오는 해. 다듬을수록 커져',
    '상관': '재능이 드러나는 해. 대신 말과 서류에서 실수해',
    '편재': '기회가 크게 열리는 해. 크게 한 번보다 작게 여러 번',
    '정재': '차곡차곡 쌓이는 해. 월급과 계약이 단단해져',
    '정관': '이름과 자리가 올라. 준비한 걸 내놓을 때야',
    '편관': '압박과 도전이 와. 버티면 실력이 인정받아',
    '정인': '배움과 문서의 해. 공부·자격·계약이 풀려',
    '편인': '전문성과 직관이 빛나. 결정만 미루지 마'
  };
  var ELEM_TALK = {
    '목': '새로운 걸 배우고 시작하는 활동이 기운을 채워',
    '화': '사람들과 어울리고 표현하는 자리가 기운을 살려',
    '토': '규칙적인 식사와 생활 리듬이 제일 좋은 보약이야',
    '금': '미루던 걸 정리하고 버리는 일이 운을 틔워',
    '수': '충분한 물과 잠, 혼자 생각할 시간이 기운을 채워'
  };

  /* ---------- 대본 상자 ---------- */
  function makeCtx(chart, themeKey) {
    var dayElem = chart.dayMaster.elem;
    var gch = chart.gicho || { list: [], sals: [], counts: {}, unsung: {}, gongmang: { jis: [], pos: [], posKo: [] }, strongest: null, daySeat: 'same' };
    var c = {
      ch: chart, themeKey: themeKey || 'jeontong-total',
      g: F.GAN[chart.dayMaster.gan], j: F.JI[chart.pillars.day.ji],
      dg: F.DEEP_GAN[chart.dayMaster.gan], dj: F.DEEP_JI[chart.pillars.day.ji],
      y: chart.yongsin, d: chart.daeun, cur: chart.daeun.current, nxt: chart.daeun.next,
      y26: chart.years[0], y27: chart.years[1],
      gch: gch, C: chart.sipsinCount, gw: chart.groupWeights,
      name: chart.input.name, gender: chart.input.gender,
      ilju: chart.dayMaster.ilju, iljuH: chart.dayMaster.iljuHanja,
      P: chart.pillars, chars: []
    };
    c.you = c.name ? c.name : '너';
    c.youga = c.name ? c.name + '가' : '네가';
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      if (k !== 'day') {
        c.chars.push({
          key: k, side: 'gan', pos: POS_GAN[k], posKo: POS_KO[k], life: POS_LIFE[k],
          char: p.ganName, hanja: S.CHEON_HANJA[p.gan], elem: p.ganElem,
          sipsin: p.ganSipsin, group: S.elemGroup(dayElem, p.ganElem)
        });
      }
      c.chars.push({
        key: k, side: 'ji', pos: POS_JI[k], posKo: POS_KO[k], life: POS_LIFE[k],
        char: p.jiName, hanja: S.JI_HANJA[p.ji], elem: p.jiElem,
        sipsin: p.jiSipsin, group: S.elemGroup(dayElem, p.jiElem),
        unsung: (gch.unsung || {})[k], month: k === 'month'
      });
    });
    c.by = function (group) { return c.chars.filter(function (x) { return x.group === group; }); };
    c.of = function () {
      var names = Array.prototype.slice.call(arguments), flat = [];
      names.forEach(function (n) {
        c.chars.forEach(function (x) { if (x.sipsin === n) flat.push(x); });
      });
      return flat;
    };
    c.grp = function (name) { return c.by(name); };
    c.place = function (list) {
      return list.map(function (x) { return x.pos + ' ' + x.char + '(' + x.hanja + ')'; }).join('·');
    };
    c.placeShort = function (list) {
      return list.map(function (x) { return x.posKo + ' ' + x.char; }).join('·');
    };
    c.salPlace = function (list) {
      return (list || []).map(function (s) { return s.where + ' ' + s.char + '(' + (s.charHanja || '') + ')'; }).join('·');
    };
    c.cnt = function (group) { return c.by(group).length; };
    c.dayElem = dayElem;
    c.sal = function (kind) {
      return (gch.sals || []).filter(function (s) { return s.kind === kind; });
    };
    c.rel = function (kinds) {
      return (gch.list || []).filter(function (r) { return kinds.indexOf(r.kind) >= 0; });
    };
    c.strongest = gch.strongest;
    c.ung = gch.unsung || {};
    c.gong = gch.gongmang || { jis: [], pos: [], posKo: [] };
    return c;
  }

  /* ---------- 사실 문장들 ---------- */

  /* 1) 원국 배치: 천간(겉) / 지지(생활) / 계절(무게) */
  function ganLine(c) {
    var gans = c.chars.filter(function (x) { return x.side === 'gan'; });
    if (!gans.length) return '천간에 드러난 글자가 없어.';
    return '겉으로 드러나는 판단은 ' + gans.map(function (x) {
      return x.pos + ' ' + x.char + '(' + x.hanja + ') ' + x.sipsin + ' — ' + NUANCE[x.sipsin][POS_IDX[x.key]];
    }).join(', ') + ' 쪽이야. 이 자리는 남이 먼저 보는 너고, 결정을 말로 꺼낼 때 쓰는 얼굴이야.';
  }
  function jiLine(c) {
    var jis = c.chars.filter(function (x) { return x.side === 'ji'; });
    return '실제 생활에서 먼저 터지는 건 ' + jis.map(function (x) {
      return x.pos + ' ' + x.char + '(' + x.hanja + ') ' + x.sipsin + (x.unsung ? '(' + x.unsung + ')' : '') + ' — ' + NUANCE[x.sipsin][POS_IDX[x.key]];
    }).join(', ') + ' 쪽이야. 천간이 생각이라면 지지는 몸이 부딪히는 자리라, 여기서 생긴 일이 기억에 오래 남아.';
  }
  function seasonLine(c) {
    var mj = c.P.month, m = c.j;
    var mChars = c.chars.filter(function (x) { return x.key === 'month'; });
    var mJi = mChars.filter(function (x) { return x.side === 'ji'; })[0];
    var season = (function (ji) {
      if (ji === 2 || ji === 3) return '봄';
      if (ji === 5 || ji === 6) return '여름';
      if (ji === 8 || ji === 9) return '가을';
      if (ji === 11 || ji === 0) return '겨울';
      return '환절기';
    })(mj.ji);
    var out = '계절을 쥔 자리는 월지 ' + mj.jiName + '(' + S.JI_HANJA[mj.ji] + ') ' + season + ' — 여기에 ' +
      iga(mJi.sipsin) + ' 앉아 있어' + (mJi.unsung ? ' (12운성 ' + mJi.unsung + ')' : '') + '. ';
    out += '월지는 여덟 글자에서 가장 무거운 자리라, 이 ' + mJi.sipsin + '이 ' + GROUP_KO[mJi.group] + ' 쪽으로 네 하루를 끌고 가. ';
    var mrel = (c.gch.list || []).filter(function (r) { return r.a === 'month' || r.b === 'month'; });
    out += mrel.length
      ? '월지가 ' + mrel.map(function (r) { return (r.a === 'month' ? r.bPos : r.aPos) + ' ' + (r.a === 'month' ? r.bChar : r.aChar) + '와 ' + r.kind; }).join(', ') + '으로 엮여 있어, 직장·사회 자리에서 생기는 일이 집이나 배우자 자리까지 번져.'
      : '월지가 다른 자리와 부딪히지 않아, 직장·사회 자리에서 생긴 문제가 집으로 번지는 일은 적어.';
    return out;
  }

  /* 2) 돈 */
  function moneyFacts(c) {
    var jaeList = c.of('편재', '정재');
    var jae = jaeList.length;
    var y = c.y;
    var jiJae = jaeList.filter(function (x) { return x.side === 'ji'; });
    var ganJae = jaeList.filter(function (x) { return x.side === 'gan'; });
    var out = [];
    if (!jae) {
      out.push('재성(정재·편재)이 여덟 글자에 하나도 없어. 이건 돈이 없다는 뜻이 아니라, 돈이 ‘내 힘으로 버는 것’보다 ‘정해진 자리에서 나오는 것’이라는 뜻이야.');
      if (c.C['정관'] + c.C['편관'] >= 1) out.push('대신 관성(직함·자격)이 ' + (c.C['정관'] + c.C['편관']) + '개 있어서, 이름이 붙는 자리(직장·자격증·계약)가 곧 돈의 통로가 돼.');
      if (c.C['편인'] + c.C['정인'] >= 1) out.push('인성도 있어서 배운 것·문서로 값을 매기는 쪽이 잘 붙어.');
    } else {
      out.push('재성은 ' + jae + '개. ' + c.place(jaeList) + '에 앉아 있어.');
      if (jiJae.length) out.push('그중 땅(지지)에 앉은 ' + iga(c.place(jiJae)) + ' 실제로 돈이 붙는 자리야. 지지는 몸이 부딪히는 자리라, 여기서 돈이 오가면 통장에 흔적이 남아.');
      if (ganJae.length) out.push('천간에만 뜬 ' + eun(c.place(ganJae)) + ' 돈이 보이는데 손에 잘 안 남는 자리야. 말로 오가는 돈, 보여주는 돈이 여기서 나가.');
      var jaeJiDay = jiJae.filter(function (x) { return x.key === 'day'; })[0];
      var jaeJiMonth = jiJae.filter(function (x) { return x.key === 'month'; })[0];
      var jaeJiHour = jiJae.filter(function (x) { return x.key === 'hour'; })[0];
      if (jaeJiMonth) out.push('월지에 돈이 앉았으니 직장·사업 자리에서 돈이 나오는 구조야. 일을 바꾸면 수입의 형태도 같이 바뀌어.');
      if (jaeJiDay) out.push('일지에 돈이 앉았으니 내 자리·배우자 자리에 돈이 붙어 있어. 배우자와 돈 이야기를 피하면 그 돈이 새.');
      if (jaeJiHour) out.push('시지에 돈이 앉았으니 말년·결과물에서 돈이 남아. 지금 벌이는 일이 늦게 값을 내는 구조야.');
      var chungWithDay = jiJae.filter(function (x) {
        var rels = S.jiRel(x.key === 'day' ? x.ji : 0, c.P.day.ji);
        return false;
      });
      if (chungWithDay) { /* reserved */ }
      var hit = [];
      jiJae.forEach(function (x) {
        if (x.key === 'day') return;
        var rels = S.jiRel(c.P[x.key].ji, c.P.day.ji) || [];
        rels.forEach(function (r) {
          if (['충', '형', '파', '해'].indexOf(r.kind) >= 0) hit.push(x.pos + ' ' + x.char + '와 일지의 ' + r.kind);
        });
      });
      out.push(hit.length
        ? '다만 ' + hit[0] + '이라, 돈이 들어오는 자리와 내 자리가 서로 당겨. 돈이 들어올 때 관계가 상하거나, 관계가 상할 때 돈이 나가.'
        : '돈 자리와 내 자리(일지)가 부딪히지 않아. 돈 때문에 사람을 잃는 일은 적은 배치야.');
    }
    out.push(c.C['편재'] > c.C['정재']
      ? '편재가 더 많아. 큰돈이 한 번에 도는 형태라, 들어올 때와 나갈 때의 폭이 커. 그래서 ‘들어오면 절반 먼저 떼어두기’가 이 사주의 핵심 규칙이야.'
      : c.C['정재'] > c.C['편재']
        ? '정재가 더 많아. 정해진 수입이 쌓이는 형태라, 급하게 크게 버는 승부는 이 사주와 안 맞아. 대신 한 번 자리를 잡으면 오래 가.'
        : '정재와 편재가 비슷해. 고정 수입 하나에 변동 수입 하나를 붙이는 형태가 가장 잘 맞아.');
    out.push('돈의 균형추는 ' + elemLabel(y.elem) + '. ' + ELEM_TALK[y.elem] + '. 이 방향으로 쓴 돈은 남고, ' + y.gisin + ' 기운(충동·체면·과한 대접)으로 쓴 돈은 새.');
    return out;
  }

  /* 3) 일 */
  function careerFacts(c) {
    var gwan = c.of('정관', '편관');
    var sik = c.of('식신', '상관');
    var inG = c.of('정인', '편인');
    var out = [];
    out.push('직업에서 먼저 보는 건 관성(직함·책임)과 식상(만들고 표현하는 힘)이야. 이 사주는 관성 ' + gwan.length + '개, 식상 ' + sik.length + '개' +
      (gwan.length ? ' — ' + c.placeShort(gwan) + '에 앉아 있어.' : ' — 관성이 아예 없어.') +
      (sik.length ? ' 식상은 ' + c.placeShort(sik) + '.' : ' 식상도 없어.'));
    if (!gwan.length) out.push('관성이 없으면 남 밑에서 지시만 받는 자리가 답답해. 대신 규칙을 내가 만드는 쪽(1인 사업·프리랜서·전문직)에서 힘이 나.');
    else if (gwan.length >= 3) out.push('관성이 ' + gwan.length + '개로 많아 압박을 먹고 크는 사주야. 책임이 붙는 자리에서 실력이 드러나지만, 몸이 먼저 신호를 보내는 걸 놓치면 오래 못 가.');
    else out.push('관성이 적당히 있어 조직과 독립 사이에서 고를 수 있어. 20~30대엔 조직에서 자격을 쌓고, 그 뒤 내 이름으로 나가는 순서가 안전해.');
    if (!sik.length) out.push('식상이 없으니 만들어서 파는 쪽보다, 관리·중개·자격·분석으로 값을 받는 쪽이 맞아. 팔 물건을 새로 만드는 일은 오래 못 버텨.');
    else if (sik.length >= 3) out.push('식상이 ' + sik.length + '개로 많아 내 결과물을 밖에 내놓는 일에서 성과가 나. 다만 말과 서류에서 실수가 나니 계약서를 두 번 읽어.');
    var uns = c.ung.month;
    if (uns) out.push('월지 12운성이 ' + uns + ' — ' + (F.DEEP_GAN[c.ch.dayMaster.gan] ? '' : '') +
      ({
        '장생': '새 프로젝트를 먼저 잡는 쪽이 이득이야.', '관대': '사람 앞에 서는 자리에서 힘이 붙어.',
        '건록': '실력으로 값을 매기는 자리가 맞아.', '제왕': '빨리 올라가는 대신 빨리 지쳐. 속도 조절이 실력이야.',
        '쇠': '한 번 꺾인 경험이 곧 이력서야.', '병': '혼자 집중하는 일이 맞아. 회의보다 산출물로 말해.',
        '사': '사람 많은 조직보다 조용한 자리에서 결과가 나와.', '묘': '겉으로 안 드러나는 일이 오래 남아.',
        '절': '정리하고 새로 시작할 때 판이 열려.', '태': '느리게 시작해도 크게 자라.', '양': '누군가를 가르치는 자리에서 완성돼.',
        '목욕': '감정이 앞서는 자리라, 계약보다 관계로 움직이면 탈이 나.'
      }[uns] || '그 단계의 리듬대로 움직이면 돼.'));
    out.push('적성의 뿌리는 ' + c.dg.jobs.slice(0, 3).join('·') + '. 그리고 ' + elemLabel(c.y.elem) + ' 기운이 용신이라 ' + F.DEEP_ELEM[c.y.elem].jobField + ' 쪽에서 같은 노력이 두 배로 붙어.');
    out.push('피해야 할 자리는 ' + c.y.gisin + ' 기운이 강한 곳 — ' + F.DEEP_ELEM[c.y.gisin].avoidPattern + '. 연봉보다 이 조건을 먼저 보면 3년 뒤가 달라져.');
    return out;
  }

  /* 4) 연애·배우자 */
  function loveFacts(c) {
    var spouseStar = c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    var sp = c.of(spouseStar[0], spouseStar[1]);
    var dohwa = c.sal('dohwa'), hong = c.sal('hongyeom');
    var out = [];
    out.push('배우자 자리는 일지 ' + c.P.day.jiName + '(' + S.JI_HANJA[c.P.day.ji] + ') ' + c.P.day.jiSipsin +
      (c.ung.day ? ' · 12운성 ' + c.ung.day : '') + '. ' + c.dj.talk);
    var seat = c.gch.daySeat;
    out.push(seat === 'saengIn' ? '일지가 일간을 생해 주는 자리라, 곁에 있는 사람이 나를 살려. 결혼하면 생활이 안정되는 쪽이야.'
      : seat === 'geukIn' ? '일지가 일간을 누르는 자리라, 곁에 있는 사람이 나를 조이는 쪽이야. 상대의 기준이 세면 내가 먼저 지쳐.'
        : seat === 'same' ? '일지가 일간과 같은 기운이라 배우자는 나를 닮은 사람. 편한 만큼 부대끼는 일도 잦아.'
          : seat === 'saengOut' ? '일지가 내 기운을 빼가는 자리라, 내가 챙겨주는 쪽으로 힘이 쏠려. 받는 것에 익숙해지면 관계가 기울어.'
            : '일지가 일간을 극하는 자리라, 나를 다루는 쪽과 내가 눌리는 쪽이 갈려. 힘의 균형을 말로 정해둬야 해.');
    out.push(sp.length
      ? '배우자성(' + spouseStar.join('·') + ')은 ' + sp.length + '개, ' + c.place(sp) + '에 있어. ' + (c.gender === 'm' ? '남자 사주에서 재성이 배우자성' : '여자 사주에서 관성이 배우자성') + '이라 이 자리가 움직이는 대운·세운에 인연이 들어와.'
      : '배우자성(' + spouseStar.join('·') + ')이 원국에 드러나지 않았어. 인연이 늦게 오는 대신, 한 번 만나면 오래 가는 구조야. 대운에서 이 별이 들어오는 해를 기다리면 돼.');
    out.push((dohwa.length ? '도화살이 ' + c.placeShort(dohwa) + '에 앉아 있어 이성이 먼저 다가오는 자리가 있어. ' : '도화살은 없어. 대신 ') +
      (hong.length ? '홍염살이 ' + c.placeShort(hong) + '에 있어 아는 사람만 알아보는 매력으로 작동해.' : '홍염살도 없어서, 첫인상보다 세 번째 만남에서 매력이 드러나는 쪽이야.'));
    var dayRel = (c.gch.list || []).filter(function (r) { return r.a === 'day' || r.b === 'day'; });
    out.push(dayRel.length
      ? '일지가 ' + dayRel.map(function (r) { return (r.a === 'day' ? r.bPos + ' ' + r.bChar : r.aPos + ' ' + r.aChar) + '와 ' + r.kind; }).join(', ') + '으로 엮여 있어. 배우자 자리가 흔들리는 해에는 말보다 문서(약속·계획)로 남겨.'
      : '일지가 다른 자리와 부딪히지 않아. 배우자 자리가 조용한 대신, 관계를 굴러가게 하는 힘은 네가 먼저 내는 쪽이야.');
    return out;
  }

  /* 5) 약점·새는 구멍 */
  function weakFacts(c) {
    var gisinChars = c.chars.filter(function (x) { return x.elem === c.y.gisin; });
    var gusinChars = c.chars.filter(function (x) { return x.elem === c.y.gusin; });
    var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0];
    var out = [];
    out.push('가장 자주 발목을 잡는 건 ' + F.DEEP_SIPSIN[top].weak + ' — ' + top + '이 ' + (c.C[top]) + '개로 가장 세게 앉아 있어.');
    out.push(gisinChars.length
      ? '기신 ' + eun(elemLabel(c.y.gisin)) + ' ' + c.place(gisinChars) + '에 있어. 이 자리에서 일이 꼬이면 다른 자리도 같이 흔들려' + (gusinChars.length ? ', ' + c.place(gusinChars) + '도 같은 편이야.' : '.')
      : '기신 ' + eun(elemLabel(c.y.gisin)) + ' 원국에 없어. 대신 대운·세운에서 이 기운이 들어오는 해에 일이 꼬여. ' + '2026 병오년이 딱 그런 해야.');
    var hard = c.rel(['충', '천간충', '형', '자형', '파', '해']);
    if (hard.length) {
      out.push('부딪히는 자리는 ' + hard.slice(0, 3).map(function (r) {
        return (r.aPos ? r.aPos + ' ' + r.aChar : '') + '·' + (r.bPos ? r.bPos + ' ' + r.bChar : '') + ' ' + r.kind;
      }).join(', ') + '. ' + (r0(hard[0])) );
    } else {
      out.push('충·형 없이 반듯한 원국이야. 큰 사고는 적은데, 그만큼 인생이 정체되기 쉬워. 정체가 3년 넘으면 그건 네가 판을 안 흔든 탓이야.');
    }
    if (c.gong.posKo.length) out.push('공망은 ' + c.gong.jis.join('·') + ' — ' + c.gong.posKo.join('·') + '에 앉아. 이 자리는 애써도 손에 안 남는 느낌이 나. 여기서는 남의 기준을 따르지 말고 내 방식으로 다시 세워야 해.');
    else out.push('공망이 원국 자리에 앉지 않았어. 노력이 그대로 남는 배치라, 한 자리에 오래 앉는 쪽이 유리해.');
    out.push('이 약점은 성격이라 고칠 수 없어. 대신 그 장면이 나오는 조건을 피하는 장치를 만들어. ' + c.dg.fix);
    return out;
  }
  function r0(rel) {
    var m = {
      '충': '충은 자리를 옮기는 신호야. 이사·이직·관계 정리가 주기적으로 와.',
      '천간충': '천간충은 생각이 어긋나는 자리야. 말로 정리되지 않으니 결정을 문서로 남겨.',
      '형': '형은 가까운 사이일수록 서로를 조이는 자리야. 앙금이 오래 남아.',
      '자형': '자형은 밖으로 못 푼 것이 안에서 곪는 자리야. 혼자 결론 내리면 몸이 먼저 신호를 보내.',
      '파': '파는 중간에 약속이 깨지는 자리야. 구두 약속은 반드시 글로 남겨.',
      '해': '해는 겉은 멀쩡한데 뒤에서 새는 자리야. 확인하지 않은 이야기를 믿으면 다쳐.'
    };
    return m[rel.kind] || '그 자리가 흔들릴 때 다른 자리가 같이 흔들려.';
  }

  /* 6) 강점 */
  function strongFacts(c) {
    var out = [];
    var guiText = '';
    var gui = (c.gch.sals || []).filter(function (s) { return s.kind === 'cheoneul' || s.kind === 'munchang'; });
    if (gui.length) {
      guiText = gui[0].name + '이 ' + gui[0].where + ' ' + gui[0].char + '(' + gui[0].charHanja + ')에 앉아 있어. 막힐 때 사람이 먼저 오는 자리야. ' + (gui[0].kind === 'cheoneul' ? '위기에서 도와주는 사람이 나타나 크게 다치지 않고 넘어가.' : '말과 글로 사람을 설득하는 힘이라 시험·계약·콘텐츠에서 값을 내.');
      out.push(guiText);
    }
    var yongChars = c.chars.filter(function (x) { return x.elem === c.y.elem; });
    var yongText = yongChars.length
      ? '용신 ' + iga(elemLabel(c.y.elem)) + ' ' + c.place(yongChars) + '에 이미 있어. 약을 밖에서 구할 필요 없이, 그 자리를 쓰는 법만 알면 돼.'
      : '용신 ' + elemLabel(c.y.elem) + '이 원국에 없어. 그래서 밖에서 채워야 해 — ' + F.ELEM[c.y.elem].activity + ' 같은 걸 일부러 시간표에 넣어.';
    out.push(yongText);
    var weaponText = '타고난 무기는 ' + c.dg.weapon + ' 이건 노력으로 만든 게 아니라 원래 손에 있던 도구야. ' + c.g.strength + '이라 위기에서 본능적으로 꺼내 쓰게 돼.';
    out.push(weaponText);
    var strongUns = ['건록', '제왕', '관대', '장생'].filter(function (u) { return c.ung.day === u || c.ung.month === u; });
    var rhythmText;
    if (strongUns.length) {
      rhythmText = '12운성으로 ' + strongUns.map(function (u) { return (c.ung.day === u ? '일지' : '월지') + ' ' + u; }).join(', ') + ' — 기운이 밖으로 도는 자리라, 미루면 오히려 지쳐. 생각이 3일을 넘기면 그냥 움직여.';
    } else {
      rhythmText = '12운성이 안으로 도는 자리야 — 일지 ' + josa(c.ung.day, '이라', '라') + ' 사람 만나는 날과 혼자 있는 날을 나눠야 오래 가.';
    }
    out.push(rhythmText);
    var hap = c.rel(['육합', '삼합', '방합', '천간합']);
    var hapText = '';
    if (hap.length) {
      hapText = '합이 ' + hap.map(function (r) { return r.aPos + '·' + r.bPos; }).join(', ') + '에 걸려 있어. 여기서 만난 사람과는 정이 빨리 붙고, 한 번 붙으면 오래가. 인연을 만들 때 이 자리를 써.';
      out.push(hapText);
    }
    return { gui: guiText, yong: yongText, weapon: weaponText, rhythm: rhythmText, hap: hapText, paras: out, salName: gui.length ? gui[0].name : '' };
  }

  /* 7) 시간 — 현재 대운 · 2026년 12월 · 2027 */
  function monthPillar(year, branch) {
    var yg = ((year - 4) % 10 + 10) % 10;
    var order = ((branch - 2) % 12 + 12) % 12;
    var gan = (yg * 2 + 2 + order) % 10;
    return { gan: gan, ji: ((branch % 12) + 12) % 12, name: S.CHEON[gan] + S.JI[((branch % 12) + 12) % 12] };
  }
  function monthLabel(branch) {
    var m = { 2: '2월', 3: '3월', 4: '4월', 5: '5월', 6: '6월', 7: '7월', 8: '8월', 9: '9월', 10: '10월', 11: '11월', 0: '12월', 1: '1월' };
    return m[branch];
  }
  function yearMonths(year) {
    var out = [], order = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];
    order.forEach(function (br) {
      var mp = monthPillar(year, br);
      out.push({ ji: br, gan: mp.gan, name: mp.name, label: monthLabel(br), elem: S.JI_ELEM[br] });
    });
    return out;
  }
  function transitHits(c, ji, excludeDay) {
    var hits = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (!c.P[k]) return;
      var rels = S.jiRel(ji, c.P[k].ji) || [];
      rels.forEach(function (r) {
        if (['충', '형', '파', '해', '원진'].indexOf(r.kind) >= 0) {
          hits.push({ pos: POS_JI[k], char: c.P[k].jiName, kind: r.kind });
        }
      });
    });
    return hits;
  }
  function transitHap(c, ji) {
    var hits = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (!c.P[k]) return;
      var rels = S.jiRel(ji, c.P[k].ji) || [];
      rels.forEach(function (r) {
        if (['육합', '삼합', '방합'].indexOf(r.kind) >= 0) hits.push({ pos: POS_JI[k], char: c.P[k].jiName, kind: r.kind });
      });
    });
    return hits;
  }
  function timeFacts(c) {
    var out = [];
    var d = c.d, cur = c.cur;
    if (cur) {
      var th = transitHits(c, cur.ji), hap = transitHap(c, cur.ji);
      out.push('지금은 ' + cur.ganzi + '(' + cur.hanja + ') 대운의 ' + d.yearsIntoDaeun + '년째(' + cur.startAge + '~' + cur.endAge + '세). 천간 ' + S.CHEON[cur.gan] + '은 ' + cur.ganSipsin + ', 지지 ' + eun(S.JI[cur.ji]) + ' ' + cur.jiSipsin + ' — ' + (F.DAEUN_TALK ? F.DAEUN_TALK[cur.ganSipsin] : ''));
      out.push(th.length
        ? '이 대운 지지가 ' + th.slice(0, 2).map(function (h) { return h.pos + ' ' + h.char + '와 ' + h.kind; }).join(', ') + '으로 부딪혀. 그 자리가 이 10년 동안 먼저 흔들려' + (th[0].kind === '충' ? ' — 이사·이직처럼 판을 옮기는 일이 반복돼.' : th[0].kind === '형' ? ' — 가까운 사이의 앙금이 오래 남아.' : '.')
        : '이 대운 지지가 원국과 크게 부딪히지 않아. 10년 동안 판이 요동치기보다 완만하게 움직여.');
      if (hap.length) out.push('대운 지지가 ' + hap.map(function (h) { return h.pos + ' ' + h.char; }).join(', ') + '와 합(合)을 이뤄. 이 10년에 만난 사람이 인생의 통로가 돼.');
    } else {
      out.push('아직 대운이 시작되기 전(만 ' + d.startAge + '세부터)이라 월주 ' + c.P.month.hangul + '의 기운이 바탕이야. ' + d.startAge + '세에 ' + (d.next ? d.next.ganzi : '') + ' 대운이 들어오면 판이 한 번 바뀌어.');
    }
    if (c.nxt) {
      var nth = transitHits(c, c.nxt.ji);
      out.push('다음 ' + c.nxt.ganzi + ' 대운(' + c.nxt.startAge + '세부터)은 ' + c.nxt.ganSipsin + ' 흐름.' + (c.nxt.startAge - d.age > 0 ? ' 그 전 ' + (c.nxt.startAge - d.age) + '년은 다음 판을 준비하는 시간이야.' : '') + (nth.length ? ' ' + nth[0].pos + ' ' + nth[0].char + '와 ' + josa(nth[0].kind, '이라', '라') + ' 그 자리를 미리 정돈해 둬.' : ''));
    }
    /* 2026년 12월 */
    var dec = monthPillar(2026, 0);
    var decHits = transitHits(c, dec.ji);
    var decSipsin = S.sipsin(c.ch.dayMaster.gan, dec.gan);
    var POSKEY = { '년지': 'year', '월지': 'month', '일지': 'day', '시지': 'hour' };
    out.push('2026년 12월은 ' + dec.name + '월 — 천간 ' + S.CHEON[dec.gan] + '이 ' + decSipsin + '으로 들어오고, ' +
      (decHits.length ? '지지 ' + iga(S.JI[dec.ji]) + ' ' + decHits[0].pos + ' ' + decHits[0].char + '와 ' + decHits[0].kind + '으로 부딪혀.' : '지지 ' + iga(S.JI[dec.ji]) + ' 원국과 크게 부딪히지 않아.') + ' ' +
      (decHits.length ? POS_SHORT[POSKEY[decHits[0].pos]] + ' 쪽 일정과 돈을 미리 정리해 두면 덜 다쳐.' : '연말 정산과 내년 계획을 문서로 남기기 좋은 달이야.'));
    /* 2027 정미년 */
    var y27 = c.y27;
    var y27Hits = transitHits(c, y27.ji);
    var y27Hap = transitHap(c, y27.ji);
    out.push('2027 정미(丁未)년은 천간 정(丁)이 ' + y27.ganSipsin + ', 지지 미(未)가 ' + y27.jiSipsin + ' — ' + YEAR_TALK[y27.ganSipsin] + '.');
    out.push(y27Hits.length
      ? '미(未)가 ' + y27Hits.slice(0, 2).map(function (h) { return h.pos + ' ' + h.char + '와 ' + h.kind; }).join(', ') + '으로 걸려. ' + POS_SHORT[y27Hits[0].pos === '년지' ? 'year' : y27Hits[0].pos === '월지' ? 'month' : y27Hits[0].pos === '일지' ? 'day' : 'hour'] + ' 자리에서 먼저 탈이 나니, 그 자리의 계약·건강·관계를 연초에 점검해.'
      : (y27Hap.length ? '미(未)가 ' + y27Hap.map(function (h) { return h.pos + ' ' + h.char; }).join(', ') + '와 합을 이뤄. 사람이 붙는 해니까 소개와 모임을 일부러 만들어.' : '미(未)가 원국과 세게 부딪히지 않아. 2027년은 흔들림보다 쌓이는 쪽으로 가.'));
    return out;
  }

  /* 2027 안에서 센 달·좋은 달 고르기 */
  function monthPicks(c) {
    var ms = yearMonths(2027);
    var hard = [], good = [];
    ms.forEach(function (m) {
      var hits = transitHits(c, m.ji);
      var good_ = S.jiRel(m.ji, c.P.day.ji) ? false : true;
      var rel = F.elemRelation ? F.elemRelation(c.ch, m.elem) : null;
      if (hits.length) hard.push({ m: m, hit: hits[0] });
      if (m.elem === c.y.elem || m.elem === c.y.huisin) good.push(m);
    });
    var hardTxt = hard.slice(0, 2).map(function (h) { return h.m.label + '(' + h.m.name + '·' + h.hit.kind + ' ' + h.hit.pos + ')'; }).join(', ');
    var goodTxt = good.slice(0, 3).map(function (m) { return m.label + '(' + m.name + ')'; }).join(', ');
    return {
      hard: hard, good: good,
      hardTxt: hardTxt || '딱히 부딪히는 달은 없음',
      goodTxt: goodTxt || '뚜렷하게 도와주는 달은 없음'
    };
  }

  /* ---------- 강점 TOP2 / 주의 TOP2 ---------- */
  function pickTop(c, want) {
    var cand = [];
    var gui = (c.gch.sals || []).filter(function (s) { return s.kind === 'cheoneul' || s.kind === 'munchang'; });
    if (gui.length && want === 'strong') cand.push({ w: 6, title: gui[0].name + ' ' + gui[0].where, text: (gui[0].kind === 'cheoneul' ? '막힐 때 사람이 먼저 오는 자리야. 일이 막히면 혼자 풀지 말고 이 자리의 사람에게 먼저 말해.' : '말과 글로 사람을 설득하는 힘이야. 시험·계약·콘텐츠에서 값을 내.') + ' 근거: ' + gui[0].name + '(' + gui[0].hanja + ') ' + gui[0].where + ' ' + gui[0].char });
    var yongChars = c.chars.filter(function (x) { return x.elem === c.y.elem; });
    if (want === 'strong') cand.push({ w: yongChars.length ? 5 : 3, title: '용신 ' + elemLabel(c.y.elem) + '의 자리', text: (yongChars.length ? c.place(yongChars) + '에 약이 이미 앉아 있어. 여기서 일이 풀리면 다른 자리도 따라 풀려.' : '원국에 약이 없어 밖에서 채워야 해. ' + F.ELEM[c.y.elem].activity + '를 일정에 넣는 게 곧 실력이야.') + ' 근거: 용신 ' + elemLabel(c.y.elem) });
    if (want === 'strong') cand.push({ w: 4, title: '타고난 무기 · ' + c.g.strength, text: c.dg.weapon + ' 이건 만드는 게 아니라 이미 손에 있는 도구야. 근거: 일간 ' + c.g.name + ' · ' + c.ilju + ' 일주' });
    var strongUns = ['건록', '제왕', '관대'].filter(function (u) { return c.ung.day === u || c.ung.month === u; });
    if (want === 'strong' && strongUns.length) cand.push({ w: 4, title: '12운성 ' + strongUns[0], text: (c.ung.month === strongUns[0] ? '월지가 ' : '일지가 ') + josa(strongUns[0], '이라', '라') + ' 미루면 오히려 지쳐. 생각이 3일을 넘기면 바로 움직이는 게 이 사주의 속도야. 근거: 12운성 ' + (c.ung.month === strongUns[0] ? '월지 ' : '일지 ') + strongUns[0] });
    var hap = c.rel(['육합', '삼합', '천간합', '방합']);
    if (want === 'strong' && hap.length) cand.push({ w: 3, title: '사람이 붙는 합(合)', text: hap[0].aPos + '·' + hap[0].bPos + '에 ' + hap[0].kind + '이 걸려 있어. 여기서 만난 사람과는 정이 빨리 붙고 오래가. 근거: ' + hap[0].text + ' ' + hap[0].kind });

    var gisinChars = c.chars.filter(function (x) { return x.elem === c.y.gisin; });
    var gusinChars = c.chars.filter(function (x) { return x.elem === c.y.gusin; });
    if (want === 'careful') cand.push({ w: gisinChars.length ? 6 : 4, title: '기신 ' + c.y.gisin + '의 자리', text: (gisinChars.length ? iga(c.place(gisinChars)) + ' 새는 구멍이야. 여기서 일이 꼬이면 사람과 돈이 같이 상해.' : '원국엔 없지만 대운·세운으로 들어오는 해에 터져. 2026 병오년이 그런 해야.') + ' 근거: 기신 ' + elemLabel(c.y.gisin) });
    var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0];
    if (want === 'careful') cand.push({ w: 5, title: top + ' 과다 · ' + F.DEEP_SIPSIN[top].weak, text: top + '이 ' + c.C[top] + '개로 가장 세. ' + F.DEEP_SIPSIN[top].weak + ' 쪽으로 기울면 그게 사고가 돼. 근거: ' + top + ' ' + c.C[top] + '개 · ' + c.place(c.of(top).slice(0, 2)) });
    var hard = c.rel(['충', '천간충', '형', '자형', '파', '해']);
    if (want === 'careful' && hard.length) cand.push({ w: 5, title: hard[0].kind + ' — ' + (hard[0].aPos || '') + '·' + (hard[0].bPos || ''), text: r0(hard[0]) + ' 근거: ' + hard[0].text });
    if (want === 'careful' && c.gong.posKo.length) cand.push({ w: 3, title: '공망 ' + c.gong.posKo.join('·'), text: '이 자리는 애써도 손에 안 남는 느낌이 나. 남의 기준을 따르지 말고 내 방식으로 다시 세워야 해. 근거: 공망 ' + c.gong.jis.join('·') });
    var badSal = (c.gch.sals || []).filter(function (s) { return s.kind === 'yangin' || s.kind === 'goegang'; });
    if (want === 'careful' && badSal.length) cand.push({ w: 3, title: badSal[0].name + ' ' + badSal[0].where, text: '방향이 맞으면 무기가 되고, 틀리면 사람과 돈을 한 번에 잃어. 결심 전에 “이걸로 누가 다치나”를 한 번 물어. 근거: ' + badSal[0].name + ' ' + badSal[0].where });

    cand.sort(function (a, b) { return b.w - a.w; });
    return cand.slice(0, 2);
  }

  /* ---------- 실행 지침 ---------- */
  function doList(c) {
    var out = [];
    out.push(F.DEEP_ELEM[c.y.elem].habit + ' — 매일 같은 시간에. ' + c.y.elem + ' 기운은 한 번에 안 차, 3주는 해봐.');
    var jae = c.C['편재'] + c.C['정재'];
    out.push(jae === 0 ? '통장을 생활비·비상금·투자로 나누고 월급일 다음 날 자동이체 — 이 사주는 버는 힘보다 막는 힘이 돈을 만들어.'
      : '수입이 들어오면 절반은 ' + c.y.elem + ' 기운(자기계발·기반)으로 먼저 떼고 나머지로 써.');
    if (c.cur) {
      var t = {
        '비견': '내 이름 건 일을 하나 정해 이번 10년의 간판으로 만들어.',
        '겁재': '큰 지출은 하루 묵혀. 사람 문제로 나가는 돈이 제일 커.',
        '식신': '지금 하는 일을 하나 골라 3년치로 다듬어. 새로 벌이지 말고.',
        '상관': '만든 결과물을 밖에 내놓는 자리를 분기마다 하나씩 잡아.',
        '편재': '기회는 작게 여러 번. 한 번에 크게 거는 건 이 10년에 안 맞아.',
        '정재': '정해진 수입을 하나 더 만들어. 저축이 곧 실력이 되는 시기야.',
        '정관': '자격·직함·계약처럼 이름이 남는 일을 먼저 처리해.',
        '편관': '체력 관리를 업무 일정처럼 캘린더에 넣어. 압박은 실력으로만 이겨.',
        '정인': '공부·자격을 시작해. 이 10년에 딴 자격이 다음 판의 값이 돼.',
        '편인': '혼자 파는 시간을 정해두고, 마감을 스스로 걸어.'
      }[c.cur.ganSipsin] || '지금 대운의 십신에 맞춰 하나만 깊게 파.';
      out.push(t + ' (근거: ' + c.cur.ganzi + ' 대운 ' + c.cur.ganSipsin + ')');
    } else {
      out.push('대운이 열리기 전이니 실력을 쌓는 데 쓰는 게 이득이야 — 자격 하나, 사람 셋.');
    }
    return out;
  }
  function dontList(c) {
    var out = [];
    out.push(F.DEEP_ELEM[c.y.gisin].avoidPattern + ' — ' + c.y.gisin + ' 기운이 커지면 같은 노력도 두 배로 힘들어져.');
    var hard = c.rel(['충', '파', '해']);
    out.push(hard.length ? hard[0].aPos + '·' + hard[0].bPos + '가 흔들리는 시기엔 큰 계약·큰 지출을 잡지 마. ' + (hard[0].kind === '파' ? '특히 구두 약속.' : '특히 이사·이직처럼 되돌리기 어려운 결정.')
      : '결정을 3일 넘기지 마. 이 사주는 미루면 더 지쳐.');
    var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0];
    out.push(top + '을 더 키우는 선택 — ' + F.DEEP_SIPSIN[top].weak + ' 쪽으로 가는 일은 피해. 이게 이 사주가 반복하는 실수야.');
    return out;
  }

  /* ---------- 한 줄 결론 ---------- */
  function oneLine(c) {
    var y = c.y;
    var gw = c.gw;
    var dominant = ['비겁', '식상', '재성', '관성', '인성'].slice().sort(function (a, b) { return gw[b] - gw[a]; })[0];
    return c.ilju + '(' + c.iljuH + ') ' + c.g.short + ' — ' + c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '%, ' +
      dominant + '이 가장 세고, 균형추는 ' + elemLabel(y.elem) + '.' + ' ' +
      '그래서 ' + GROUP_KO[y.group] + ' 쪽으로 힘을 쓰면 풀리고, ' + y.gisin + ' 기운으로 기울면 같은 일도 두 배로 힘들어져.';
  }

  /* ---------- 테마별 렌즈 ----------
     evidence: 요약 카드의 근거 2~3개 / concl: 3~4줄 결론
     paras: 리포트에 들어갈 전용 섹션 문단 / act: [할 것, 피할 것] */
  var THEME = {};

  function reg(keys, def) { keys.forEach(function (k) { THEME[k] = def; }); }

  /* --- 총운·리셋 --- */
  THEME['jeontong-total'] = {
    title: '인생 총정리 — 이 사주의 설계도',
    tagline: '일주·원국 배치·용신·대운을 한 줄기로',
    lead: function (c) { return c.ilju + ' 일주 · ' + c.ch.strength + ' · 용신 ' + c.y.elem + ' · ' + (c.cur ? '지금 ' + c.cur.ganzi + ' 대운' : '대운 전'); },
    evi: function (c) {
      var m = moneyFacts(c), t = timeFacts(c);
      return [['원국 배치', c.chars.filter(function (x) { return x.side === 'ji'; }).map(function (x) { return x.posKo + ' ' + x.char + ' ' + x.sipsin; }).join(' · ')],
        ['돈의 문', m[0]], ['지금', t[0]]];
    },
    concl: function (c) {
      return '이 사주의 뼈대는 ' + c.ilju + ' 일주, ' + c.g.short + '에 ' + eul(elemLabel(c.y.elem)) + ' 약으로 쓰는 구조야. ' +
        '기운은 ' + c.ch.strength + '(' + Math.round(c.ch.supportRatio * 100) + '%)라 ' + (c.ch.strength === '신강' ? '밀고 나가는 힘은 넘치는데 그 힘으로 사람을 밀어내는 게 문제야.' : c.ch.strength === '신약' ? '혼자 밀기보다 누구를 곁에 두느냐가 결과를 갈라.' : '어디서든 적응하지만 기준을 안 세우면 남의 판에 끌려다녀.') +
        ' 원국에서 제일 센 자리는 ' + (c.strongest ? c.strongest.aPos + ' ' + c.strongest.aChar + '·' + c.strongest.bPos + ' ' + c.strongest.bChar + '의 ' + c.strongest.kind : '없음(반듯한 원국)') + '이고, 인생의 반복은 여기서 시작돼. ' +
        (c.cur ? '지금 ' + c.cur.ganzi + ' 대운 ' + c.d.yearsIntoDaeun + '년째, 그 위에 2027 ' + c.y27.ganzi + '년 ' + c.y27.ganSipsin + ' 운이 얹혀.' : '아직 대운 전, ' + c.d.startAge + '세부터 판이 열려.');
    },
    paras: function (c) {
      return [
        { h: '왜 이 사주는 이렇게 사는가 — 배치부터', t: ganLine(c) + ' ' + jiLine(c) },
        { h: '계절이 정한 밥줄', t: seasonLine(c) },
        { h: '돈·일·사람을 한 줄로', t: moneyFacts(c)[0] + ' ' + careerFacts(c)[0] + ' ' + loveFacts(c)[0] },
        { h: '이 사주의 숙제', t: weakFacts(c)[0] + ' ' + weakFacts(c)[1] }
      ];
    },
    dosa: function (c) { return [c.ilju + ' 일주, ' + c.g.short + ' 기운에 ' + c.ch.strength + ' — 뼈대는 이거야.', '약은 ' + c.y.elem + ' 기운. 넘치는 ' + eul(c.ch.maxElem) + ' 덜고 ' + eul(c.y.gisin) + ' 줄이면 같은 노력이 두 배로 붙어.']; },
    say: function (c) { return ['여덟 글자 배치까지 보면 네 인생 패턴이 어디서 반복되는지 보여.', '핵심은 ' + c.y.elem + ' 기운을 어디에 쓰느냐야.']; },
    chips: function (c) { return [c.ilju + ' 일주', c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '%', '용신 ' + c.y.elem, '기신 ' + c.y.gisin]; }
  };

  THEME['jeontong-ilju'] = {
    title: '일주 해부 — 겉과 속, 관계 습관',
    tagline: '일간·일지 두 글자로 보는 인간 됨됨이',
    lead: function (c) { return c.ilju + '(' + c.iljuH + ') · 일지 ' + c.P.day.jiName + ' ' + c.P.day.jiSipsin; },
    evi: function (c) {
      return [['일간', c.g.name + ' — ' + c.g.strength], ['일지', c.P.day.jiName + ' ' + c.P.day.jiSipsin + ' · 12운성 ' + c.ung.day], ['일지 관계', (function () {
        var r = (c.gch.list || []).filter(function (x) { return x.a === 'day' || x.b === 'day'; });
        return r.length ? r.map(function (x) { return (x.a === 'day' ? x.bPos + ' ' + x.bChar : x.aPos + ' ' + x.aChar) + ' ' + x.kind; }).join(' · ') : '부딪힘 없음';
      })()]];
    },
    concl: function (c) {
      return c.ilju + ' 일주는 ' + c.g.short + '의 겉과 ' + c.j.keyword + '의 속이 겹쳐 있는 사람이야. ' +
        '사람들은 겉만 보고 ' + c.g.keywords[0] + ' 쪽으로 기억하는데, 속에서는 ' + c.dj.talk + ' ' +
        '그래서 가까워지기까지 시간이 걸리고, 가까워지면 오래가. ' +
        '다만 일지가 ' + josa(c.P.day.jiName, '이라', '라') + ' ' + c.dj.conflict + ' 이 한 줄만 알아도 관계의 절반은 덜 다쳐.';
    },
    paras: function (c) {
      return [
        { h: '겉으로 보이는 너', t: ganLine(c) },
        { h: '실제 생활에서 나오는 너', t: jiLine(c) + ' ' + c.dj.talk },
        { h: '관계에서 반복되는 장면', t: c.dj.conflict + ' ' + loveFacts(c)[2] + ' ' + (c.dj.spouseDetail || '') },
        { h: '그래서 이 사람은', t: c.dg.outer + ' ' + c.dg.inner }
      ];
    },
    dosa: function (c) { return [c.ilju + ' 일주 — 겉은 ' + c.g.short + ', 속은 ' + c.j.keyword + '이야.', '일지 ' + josa(c.P.day.jiName, '이라', '라') + ' ' + c.dj.talk]; },
    say: function (c) { return ['네 일주는 ' + c.ilju + '. 이 두 글자가 평생 안 바뀌어.', '사람 고르는 눈은 여기서부터 시작해.']; },
    chips: function (c) { return [c.ilju, c.P.day.jiName + ' 일지', c.ung.day, c.j.keyword]; }
  };

  THEME['jeontong-strength'] = {
    title: '세력 계산 — 왜 신강·신약인가',
    tagline: '글자 무게·계절·용신까지 계산 과정 그대로',
    lead: function (c) { return c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '% · ' + '비겁 ' + c.cnt('비겁') + ' 인성 ' + c.cnt('인성') + ' vs 식상 ' + c.cnt('식상') + ' 재성 ' + c.cnt('재성') + ' 관성 ' + c.cnt('관성'); },
    evi: function (c) {
      return [['세력', c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '% (비겁+인성)'], ['계절', '월지 ' + c.P.month.jiName + ' — ' + elemLabel(S.JI_ELEM[c.P.month.ji]) + ' 기운이 가장 무거움'], ['약', '용신 ' + elemLabel(c.y.elem) + ' / 기신 ' + c.y.gisin]];
    },
    concl: function (c) {
      return '이 사주는 ' + c.ch.strength + '이고, 그 판정은 글자 개수가 아니라 자리 무게(월지 1.9, 일지 1.2…)로 계산한 거야. ' +
        (c.ch.strength === '신강' ? '내 힘이 세니 결론을 빨리 내고 밀고 나가. 문제는 그 속도가 사람을 지치게 한다는 것.' : c.ch.strength === '신약' ? '내 힘은 여리지만 밖에서 들어오는 기운을 잘 받아. 그래서 누구를 곁에 두는지가 운의 절반이야.' : '힘을 주는 쪽과 빼는 쪽이 비슷해 어디든 적응해. 대신 기준을 안 세우면 남의 판에 끌려다녀.') +
        ' 약은 ' + josa(elemLabel(c.y.elem), '이고', '고') + ', 해는 ' + c.y.gisin + ' 기운이야.';
    },
    paras: function (c) {
      return [
        { h: '계산 결과', t: '비겁 ' + c.cnt('비겁') + ' · 인성 ' + c.cnt('인성') + '(나를 돕는 힘) 대 식상 ' + c.cnt('식상') + ' · 재성 ' + c.cnt('재성') + ' · 관성 ' + c.cnt('관성') + '(빼는 힘). 여기에 월지 계절 무게를 얹어 ' + c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '%가 나왔어. 월지 ' + iga(c.P.month.jiName) + ' ' + josa(elemLabel(S.JI_ELEM[c.P.month.ji]), '이라', '라') + ' 이 사주의 바탕 온도는 ' + (c.y.johuWhy === 'winter' ? '차갑고' : c.y.johuWhy === 'summer' ? '뜨겁고' : '무난하고') + ' 그게 용신 선택에 그대로 반영됐어.' },
        { h: '그래서 무엇을 덜어내나', t: '기신 ' + eul(elemLabel(c.y.gisin)) + ' 줄이는 게 먼저야. ' + F.DEEP_ELEM[c.y.gisin].avoidPattern + ' 이 사주에서 ' + c.y.gisin + '은 글자 위치로 보면 ' + (c.chars.filter(function (x) { return x.elem === c.y.gisin; }).length ? c.place(c.chars.filter(function (x) { return x.elem === c.y.gisin; })) : '원국에 없음(대운·세운에서 들어옴)') + ' 여기서 일이 꼬여.' },
        { h: '세력을 쓰는 법', t: (c.ch.strength === '신강' ? '센 힘은 사람을 모으는 데 써야 해. 혼자 밀면 벽에 부딪히고, 여럿을 태우면 판이 커져.' : c.ch.strength === '신약' ? '여린 힘은 시스템으로 보완해. 자동이체·체크리스트·파트너 — 내 몸이 아니라 구조가 나를 대신 밀어주게 만들어.' : '고른 힘은 기준을 세우는 데 써. 무엇을 안 할지 먼저 정하면 나머지는 저절로 정리돼.') + ' ' + weakFacts(c)[4] }
      ];
    },
    dosa: function (c) { return [c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '% — 이건 계산으로 나온 값이야.', '센 사람은 사람을 태우고, 여린 사람은 사람에게 기대. 둘 다 사람이 답이야.']; },
    say: function (c) { return [c.ch.strength + ' 판정은 월지 계절 무게까지 넣은 값이야.', '약은 ' + c.y.elem + ', 해는 ' + c.y.gisin + '. 이것만 알아도 반은 쓴 거야.']; },
    chips: function (c) { return [c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '%', '용신 ' + c.y.elem, '기신 ' + c.y.gisin, '월지 ' + c.P.month.jiName]; }
  };

  THEME['jeontong-remedy'] = {
    title: '개운 처방 — 이 사주에만 맞는 루틴',
    tagline: '용신·기신을 색·방향·음식·시간으로 옮기기',
    lead: function (c) { return '약 ' + elemLabel(c.y.elem) + ' · 해 ' + c.y.gisin + ' · 오늘부터 하나'; },
    evi: function (c) {
      return [['약', elemLabel(c.y.elem) + ' — ' + F.ELEM[c.y.elem].color + ' / ' + F.ELEM[c.y.elem].place + ' / ' + F.ELEM[c.y.elem].time], ['해', c.y.gisin + ' — ' + F.DEEP_ELEM[c.y.gisin].avoidPattern], ['부족', '가장 적은 기운 ' + c.ch.minElem + ' ' + c.ch.elements[c.ch.minElem] + '개']];
    },
    concl: function (c) {
      return '이 사주의 약은 ' + josa(elemLabel(c.y.elem), '이고', '고') + ', 해는 ' + c.y.gisin + '이야. ' +
        '개운은 결심이 아니라 루틴이라서, ' + F.DEEP_ELEM[c.y.elem].habit + ' 하나만 3주 해보면 판단의 속도가 달라져. ' +
        '반대로 ' + F.DEEP_ELEM[c.y.gisin].avoidPattern + ' 이건 아무리 좋은 사람·좋은 일이어도 이 사주엔 피로로 남아.';
    },
    paras: function (c) {
      return [
        { h: '왜 ' + c.y.elem + '인가', t: '여덟 글자에서 ' + (c.chars.filter(function (x) { return x.elem === c.y.elem; }).length ? eun(c.y.elem) + ' ' + c.place(c.chars.filter(function (x) { return x.elem === c.y.elem; })) + '에 있어 — 있어도 제 몫을 못 하는 자리야.' : eun(c.y.elem) + ' 원국에 아예 없어 — 그래서 밖에서 채워야 해.') + ' ' + c.ch.strength + ' 판정과 월지 계절을 같이 보면 ' + c.y.elem + '이 균형추가 돼. ' + ELEM_TALK[c.y.elem] },
        { h: '오늘부터 셋', t: '첫째, ' + F.DEEP_ELEM[c.y.elem].habit + '. 둘째, ' + F.ELEM[c.y.elem].food + ' 쪽으로 한 끼 바꾸기(몸이 먼저 반응해). 셋째, ' + F.DEEP_ELEM[c.y.elem].people + '과 일주일에 한 번은 얼굴 보고 이야기하기. 셋 다 돈이 안 드는데, 3주면 차이가 보여.' },
        { h: '피할 것', t: F.DEEP_ELEM[c.y.gisin].avoidPattern + ' 여기에 ' + (c.strongest ? c.strongest.kind + '이 걸린 ' + c.strongest.aPos + '·' + c.strongest.bPos + ' 자리' : '충·형이 없는 반듯한 원국') + '까지 겹치면 그 달은 조용히 넘기는 게 이득이야.' }
      ];
    },
    dosa: function (c) { return ['약은 ' + c.y.elem + '. 색은 ' + F.ELEM[c.y.elem].color + ', 방향은 ' + F.ELEM[c.y.elem].place + '.', '거창하게 말고 매일 하나만. 그게 개운이야.']; },
    say: function (c) { return ['네 약은 ' + c.y.elem + ' 기운이야.', '먹는 것·입는 것·만나는 사람 셋만 바꿔도 3주면 달라져.']; },
    chips: function (c) { return ['용신 ' + c.y.elem, F.ELEM[c.y.elem].color, F.ELEM[c.y.elem].place, F.ELEM[c.y.elem].food]; }
  };

  /* --- 연애 --- */
  THEME['love-main'] = {
    title: '매력의 정체 — 도화·홍염·일지',
    tagline: '끄는 힘이 어느 글자에서 나오는지',
    lead: function (c) { return '일지 ' + c.P.day.jiName + ' ' + c.P.day.jiSipsin + ' · ' + ((c.gch.sals || []).length ? (c.gch.sals || []).map(function (s) { return s.name; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('·') : '신살 없음'); },
    evi: function (c) { var l = loveFacts(c); return [['배우자 자리', l[0]], ['자리 방향', l[1]], ['매력의 자리', l[2]]]; },
    concl: function (c) {
      return '이 사주 매력의 뿌리는 일지 ' + c.P.day.jiName + ' ' + c.j.keyword + '이야. ' +
        (c.sal('dohwa').length ? '거기에 도화살이 ' + c.salPlace(c.sal('dohwa')) + '에 붙어 있어서 이성이 먼저 다가오는 자리가 실제로 있어. ' : '도화살은 없지만 ') +
        '그래서 연애는 ‘찾는’ 게 아니라 ‘자리를 까는’ 쪽이야. ' +
        '주의할 건 ' + c.dj.conflict + ' 이 한 줄이 반복되면 좋은 인연도 네가 먼저 놓쳐.';
    },
    paras: function (c) {
      return [
        { h: '배우자 자리 해부', t: loveFacts(c)[0] + ' ' + loveFacts(c)[1] },
        { h: '매력이 작동하는 자리', t: loveFacts(c)[3] },
        { h: '인연이 들어오는 때', t: loveFacts(c)[2] + ' ' + timeFacts(c)[0] },
        { h: '반복되는 연애 패턴', t: c.dg.loveStyle + ' ' + c.dg.loveConflict + ' ' + c.dj.conflict }
      ];
    },
    dosa: function (c) { return [c.dj.talk, '매력은 이미 있는데 어디에 쓸지를 몰라. ' + (c.sal('dohwa').length ? '도화가 ' + c.sal('dohwa')[0].where + '에 있으니 그 자리에서 먼저 반응이 와.' : '그래서 네가 먼저 자리를 만들어야 해.')]; },
    say: function (c) { return ['배우자 자리는 일지 ' + c.P.day.jiName + '. ' + c.j.keyword + ' 결이야.', '인연은 찾는 게 아니라 자리를 까는 거야.']; },
    chips: function (c) { return [c.P.day.jiName + ' 일지', c.ung.day, c.sal('dohwa').length ? '도화 ' + c.salPlace(c.sal('dohwa')) : '도화 없음', c.j.keyword]; }
  };

  THEME['love-spouse'] = {
    title: '배우자상 — 누가 오는가',
    tagline: '일지 기질 · 배우자성 위치 · 만남의 시기',
    lead: function (c) { return '일지 ' + c.P.day.jiName + ' · 12운성 ' + c.ung.day + ' · 배우자성 ' + (c.gender === 'm' ? '재성' : '관성'); },
    evi: function (c) { var l = loveFacts(c); return [['배우자 자리', l[0]], ['배우자성', l[2]], ['일지 관계', l[4]]]; },
    concl: function (c) {
      return '배우자는 일지 ' + c.P.day.jiName + '의 결 — ' + c.j.keyword + ' 쪽 사람이야. 구체적으로는 ' + c.dg.spouseWant + '. ' +
        '만남의 문은 ' + (c.gender === 'm' ? '재성' : '관성') + '이 대운·세운으로 들어오는 해에 열려. ' +
        (c.cur && (c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관']).indexOf(c.cur.ganSipsin) >= 0 ? '지금 ' + c.cur.ganzi + ' 대운이 바로 그 문이야 — 올해 안에 자리를 만들어.' : c.y27 && (c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관']).indexOf(c.y27.ganSipsin) >= 0 ? '2027 ' + c.y27.ganzi + '년이 그 문에 가까워 — 내년에 모임을 일부러 만들어.' : '지금 흐름엔 그 별이 크게 안 보여 — 생활 반경을 넓히는 쪽이 효율적이야.');
    },
    paras: function (c) {
      return [
        { h: '배우자 자리의 결', t: loveFacts(c)[0] + ' ' + loveFacts(c)[1] },
        { h: '배우자성은 어디에 있나', t: loveFacts(c)[2] },
        { h: '잘 맞는 상대', t: '이 사주에 필요한 ' + c.y.elem + ' 기운을 가진 사람이 편해. 띠로는 ' + F.ELEM_ANIMALS[c.y.elem].map(function (a) { return a + '띠'; }).join('·') + '가 무난하고, 일지 ' + c.P.day.jiName + '와 육합·삼합을 이루는 띠가 특히 잘 맞아. 겉모습보다 대화 속도가 비슷한 사람이 오래가.' },
        { h: '결혼 후 달라지는 것', t: c.dj.spouseDetail + ' ' + (c.gch.daySeat === 'geukIn' ? '일지가 일간을 누르는 자리라, 상대 기준이 세면 네가 먼저 지쳐. 생활 규칙을 결혼 전에 말로 정해둬.' : '생활 규칙을 문서처럼 정해두면 오래가.') }
      ];
    },
    dosa: function (c) { return [c.dj.talk, '잘 맞는 상대는 ' + F.ELEM_ANIMALS[c.y.elem].join('·') + ' 쪽. 겉보다 대화 속도가 맞는 사람이야.']; },
    say: function (c) { return ['배우자 자리 ' + c.P.day.jiName + ' — ' + c.j.keyword + ' 결을 가진 사람.', '결혼은 사주가 정하는 게 아니라 같이 사는 규칙이 정해.']; },
    chips: function (c) { return [c.P.day.jiName + ' 일지', c.dg.spouseWant.slice(0, 14), c.y.elem + ' 기운', c.gender === 'm' ? '배우자성 재성' : '배우자성 관성']; }
  };

  THEME['love-som'] = {
    title: '썸의 텐션 — 다가갈 타이밍',
    tagline: '내 표현 방식 · 상대 읽는 법 · 밀당의 선',
    lead: function (c) { return '식상 ' + (c.C['식신'] + c.C['상관']) + '개 · 일지 ' + c.P.day.jiName + ' · ' + c.ch.strength; },
    evi: function (c) { return [['표현', '식상 ' + (c.C['식신'] + c.C['상관']) + '개 · ' + (c.C['상관'] >= 2 ? '말이 앞서는 타입' : '담백하게 표현하는 타입')], ['상대 읽기', '일지 ' + c.P.day.jiName + ' ' + c.j.keyword], ['밀당', c.dg.loveConflict]]; },
    concl: function (c) {
      return '이 사주는 ' + (c.C['상관'] >= 2 ? '말이 먼저 나가는 쪽이라 썸에서 이미 답을 다 줘버려. 그래서 상대가 편한 대신 긴장이 없어.' : c.C['식신'] >= 2 ? '표현이 담백해서 호감이 전달되는 데 시간이 걸려. 대신 한 번 전달되면 오래가.' : '표현이 적은 쪽이라 상대가 네 마음을 못 읽어. 말로 한 번 더 해주는 게 이 사주의 숙제야.') +
        ' 타이밍은 ' + (c.cur ? c.cur.ganSipsin + ' 대운의 흐름' : '대운 전') + '을 따라가고, 2027 ' + c.y27.ganSipsin + ' 운에 사람이 붙어.';
    },
    paras: function (c) {
      return [
        { h: '내 표현의 결', t: '식상이 ' + (c.C['식신'] + c.C['상관']) + '개' + (c.of('식신', '상관').length ? ' — ' + c.placeShort(c.of('식신', '상관')) + '에 앉아 있어.' : ' — 원국에 없어.') + ' ' + (c.C['상관'] >= 2 ? '상관이 세서 재치가 있는 대신 말이 칼처럼 나갈 수 있어. 농담이 상대에겐 평가로 들리는 순간을 조심해.' : '표현이 과하지 않아서 신뢰가 쌓이는 타입이야. 대신 마음이 있다는 신호를 한 번 더 보내.') },
        { h: '상대를 읽는 방식', t: '일지 ' + c.P.day.jiName + '이 ' + c.j.keyword + ' 쪽이라 상대의 말보다 표정과 분위기를 먼저 읽어. ' + c.dj.conflict + ' 이건 상대가 나쁜 사람이 아니라, 네가 결론을 먼저 내려서 생기는 일이야.' },
        { h: '다가가는 순서', t: '첫 만남에서 호감을 다 보여주지 마. 이 사주는 ' + (c.ch.strength === '신강' ? '밀어붙이는 힘이 세서 상대가 숨을 곳을 잃어.' : '상대 속도에 맞추다가 내 마음을 잃어.') + ' 두 번째 만남에서 취향 하나를 맞추고, 세 번째에 약속을 잡아. 그 순서가 이 사주에 맞아.' }
      ];
    },
    dosa: function (c) { return ['썸은 속도야. 이 사주는 ' + (c.C['상관'] >= 2 ? '말이 빨라서 이미 다 보여줬어.' : '표현이 느려서 상대가 못 읽어.') , '한 번 더 말해. 그게 이 사주의 밀당이야.']; },
    say: function (c) { return ['네 표현은 식상 ' + (c.C['식신'] + c.C['상관']) + '개.', '마음은 말해야 전달돼. 이 사주는 특히 그게 중요해.']; },
    chips: function (c) { return ['식상 ' + (c.C['식신'] + c.C['상관']) + '개', c.P.day.jiName + ' 일지', c.j.keyword]; }
  };

  THEME['love-reunion'] = {
    title: '재회 — 남은 인연인가, 새 사람인가',
    tagline: '이별의 원인을 원국에서 찾고 시기를 계산',
    lead: function (c) { return '일지 ' + c.P.day.jiName + ' · ' + (c.strongest ? c.strongest.kind + ' ' + c.strongest.aPos + '·' + c.strongest.bPos : '부딪힘 없음'); },
    evi: function (c) {
      var hard = c.rel(['파', '해', '원진', '충', '형']);
      return [['이별의 원인', hard.length ? hard[0].text + ' ' + hard[0].kind : '원국에 파·해가 없음 — 헤어진 이유는 사주 밖'], ['남은 인연', '일지 ' + c.P.day.jiName + ' ' + c.P.day.jiSipsin], ['새 사람', '배우자성 ' + (c.gender === 'm' ? '재성' : '관성') + ' ' + ((c.gender === 'm' ? c.C['정재'] + c.C['편재'] : c.C['정관'] + c.C['편관'])) + '개']];
    },
    concl: function (c) {
      var hard = c.rel(['파', '해', '원진']);
      return (hard.length ? '이 사주에서 헤어짐은 ' + hard[0].aPos + '·' + hard[0].bPos + '의 ' + hard[0].kind + '에서 와. ' + '그래서 같은 자리에서 또 끊기는 일이 생겨.' : '원국에 파·해가 없어서 헤어짐은 사주가 아니라 타이밍에서 와.') +
        ' 재회는 상대가 아니라 네가 결정하는 거야 — 지금 ' + (c.cur ? c.cur.ganzi + ' 대운 ' + c.cur.ganSipsin + ' 흐름' : '대운 전') + '은 ' + (c.cur && ['비견', '겁재'].indexOf(c.cur.ganSipsin) >= 0 ? '나를 세우는 시기라, 그 사람보다 내 자리를 먼저 볼 때야.' : '관계를 다시 정리하기 좋은 시기야.') +
        ' 2027 ' + c.y27.ganzi + '년 ' + c.y27.ganSipsin + ' 운에 사람이 붙으니, 그때 새 인연이 먼저 올 수도 있어.';
    },
    paras: function (c) {
      return [
        { h: '이별은 어느 자리에서 왔나', t: '일지가 ' + c.P.day.jiName + ' — ' + c.dj.conflict + ' 여기에 ' + ((c.gch.list || []).filter(function (r) { return ['파', '해', '원진', '충', '형'].indexOf(r.kind) >= 0 && (r.a === 'day' || r.b === 'day'); }).length ? '일지에 ' + (function () { var r = (c.gch.list || []).filter(function (x) { return ['파', '해', '원진', '충', '형'].indexOf(x.kind) >= 0 && (x.a === 'day' || x.b === 'day'); })[0]; return r.kind + '이 걸려 있어서 끊김이 관계에서 먼저 와.'; })() : '일지에 끊기는 관계가 없어서, 이별은 상대의 사정이나 타이밍에서 왔어.') },
        { h: '남은 인연인지 보는 법', t: '배우자성(' + (c.gender === 'm' ? '재성' : '관성') + ')이 ' + ((c.gender === 'm' ? c.C['정재'] + c.C['편재'] : c.C['정관'] + c.C['편관'])) + '개' + (c.of(c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관']).length ? ' — ' + c.placeShort(c.of(c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'])) + '에 앉아 있어.' : ' — 원국에 없어.') + ' 이 별이 대운·세운으로 다시 들어오는 해에 그 사람이 다시 얽혀. 지금 ' + (c.cur ? c.cur.ganzi + ' 대운은 ' + c.cur.ganSipsin : '대운 전') + ', 2027은 ' + c.y27.ganSipsin + '이야.' },
        { h: '새 사람이 오는 때', t: timeFacts(c).slice(0, 2).join(' ') },
        { h: '결론', t: '재회를 원한다면 먼저 물어. 상대의 사주가 아니라 네 사주가 준비됐는지. 이 사주는 ' + (c.ch.strength === '신약' ? '상대에게 기대는 쪽으로 흐르기 쉬워서, 준비 없이 만나면 같은 자리로 돌아가.' : '밀어붙이는 쪽이라 준비 없이 만나면 상대를 또 지치게 해.') + ' 3개월은 내 생활을 먼저 정리하고 연락해.' }
      ];
    },
    dosa: function (c) { return ['재회는 상대가 아니라 네가 결정하는 거야.', '지금 ' + (c.cur ? c.cur.ganzi + ' 대운' : '대운 전') + '은 ' + (c.cur && ['비견', '겁재'].indexOf(c.cur.ganSipsin) >= 0 ? '나를 세우는 때' : '관계를 정리하는 때') + '야.']; },
    say: function (c) { return ['끊긴 자리는 ' + (c.strongest ? c.strongest.aPos + '·' + c.strongest.bPos : '원국 밖') + '이야.', '재회는 상대가 아니라 네가 결정하는 거야.']; },
    chips: function (c) { return ['일지 ' + c.P.day.jiName, (c.strongest ? c.strongest.kind : '충 없음'), '2027 ' + c.y27.ganSipsin]; }
  };

  /* --- 재물 --- */
  THEME['money-main'] = {
    title: '돈의 구조 — 문·구멍·시기',
    tagline: '재성이 앉은 자리부터 새는 구멍까지',
    lead: function (c) { return '재성 ' + (c.C['편재'] + c.C['정재']) + '개 · ' + (c.of('편재', '정재').length ? c.place(c.of('편재', '정재')) : '원국에 없음'); },
    evi: function (c) { var m = moneyFacts(c); return [['돈의 문', m[0]], ['그릇', m[m.length - 2]], ['균형추', m[m.length - 1]]]; },
    concl: function (c) {
      var m = moneyFacts(c), jae = c.C['편재'] + c.C['정재'];
      return m[0] + ' ' +
        (jae === 0 ? '그래서 이 사주는 버는 재주보다 막는 재주로 돈을 모아.' : jae >= 3 ? '문이 여러 개라 관리가 안 되면 다 새. 하나만 남기고 나머지는 닫는 게 이 사주의 전략이야.' : '문이 하나라 그 하나가 끊기면 바로 무너져. 두 번째 문을 만드는 게 숙제야.') +
        ' 새는 구멍은 ' + c.y.gisin + ' 기운이고, 유리한 때는 2027 ' + c.y27.ganzi + '년 ' + c.y27.ganSipsin + ' 운이야.';
    },
    paras: function (c) {
      var m = moneyFacts(c);
      return [
        { h: '돈이 들어오는 문', t: m[0] + ' ' + m[1] },
        { h: '자리마다 다른 의미', t: m.slice(2, m.length - 2).join(' ') },
        { h: '그릇의 모양', t: m[m.length - 2] + ' ' + (c.C['비견'] + c.C['겁재'] >= 2 ? '비겁이 ' + (c.C['비견'] + c.C['겁재']) + '개라 사람 문제로 나가는 돈이 제일 커. 보증·동업·지인 대출은 이 사주에서 특히 위험해.' : '사람 문제보다 기분·취향으로 새는 돈이 커. 상한을 정해.') },
        { h: '유리한 타이밍', t: m[m.length - 1] + ' ' + timeFacts(c)[0] }
      ];
    },
    dosa: function (c) { return ['돈은 버는 힘보다 안 새는 힘에서 모여.', '이 사주는 ' + (c.C['편재'] + c.C['정재'] === 0 ? '관리 시스템' : '한 우물 깊게 파기') + '가 답이야.']; },
    say: function (c) { return ['재성 ' + (c.C['편재'] + c.C['정재']) + '개 — ' + (c.of('편재', '정재').length ? c.place(c.of('편재', '정재')) + '에 앉아 있어.' : '원국에 없어.') , '새는 구멍은 ' + c.y.gisin + ' 기운 쪽이야.']; },
    chips: function (c) { return ['재성 ' + (c.C['편재'] + c.C['정재']) + '개', '새는 곳 ' + c.y.gisin, '용신 ' + c.y.elem]; }
  };

  THEME['money-job'] = {
    title: '돈 되는 일 — 적성과 환경',
    tagline: '관성·식상 배치로 보는 직무와 조직형',
    lead: function (c) { return c.dg.jobs.slice(0, 3).join(' · '); },
    evi: function (c) { var k = careerFacts(c); return [['관성·식상', k[0]], ['조직형/독립형', k[1]], ['피할 환경', k[k.length - 1]]]; },    concl: function (c) {
      var gwan = c.C['정관'] + c.C['편관'];
      return '이 사주 적성의 뿌리는 ' + c.dg.jobs.slice(0, 3).join('·') + '. ' +
        (gwan >= 2 ? '관성이 ' + gwan + '개라 조직에서 역할이 분명할 때 능력이 드러나. 직함이 붙는 자리를 먼저 잡아.' : gwan === 0 ? '관성이 없어서 남 밑에 오래 있으면 답답해. 내 이름이 걸린 일로 나가야 힘이 나.' : '조직에서 자격을 쌓고 독립하는 순서가 안전해.') +
        ' 성공하는 환경은 ' + elemLabel(c.y.elem) + ' 기운이 도는 곳이고, ' + c.y.gisin + ' 기운이 강한 조직에서는 능력보다 피로가 먼저 쌓여.';
    },
    paras: function (c) {
      var k = careerFacts(c);
      return [
        { h: '잘 맞는 직무', t: k[0] + ' ' + k[k.length - 2] },
        { h: '역할과 환경', t: k[1] + ' ' + k[k.length - 3] },
        { h: '피해야 할 자리', t: k[k.length - 1] + ' 이직을 고민한다면 연봉보다 이 조건을 먼저 보세요.' },
        { h: '커리어 타이밍', t: timeFacts(c).slice(0, 2).join(' ') }
      ];
    },
    dosa: function (c) { return ['일은 ' + c.dg.jobs[0] + ', ' + c.dg.jobs[1] + ' 쪽. ' + c.g.strength + '이 거기서 제일 세게 터져.', '환경을 골라. ' + c.y.elem + ' 기운 도는 자리면 같은 노력이 두 배로 붙어.']; },
    say: function (c) { return ['적성은 ' + c.dg.jobs.slice(0, 2).join('·') + '.', '직함보다 하루를 뭘로 쓰는지가 먼저야.']; },
    chips: function (c) { return c.dg.jobs.slice(0, 3).concat(['관성 ' + (c.C['정관'] + c.C['편관']) + '개']); }
  };

  THEME['money-move'] = {
    title: '언제 뛰는가 — 대운·세운 계산',
    tagline: '지금 대운과 2027년, 월별로 짚는 타이밍',
    lead: function (c) { return (c.cur ? c.cur.ganzi + ' 대운 ' + c.d.yearsIntoDaeun + '년째' : '대운 전') + ' · 2027 ' + c.y27.ganzi + ' ' + c.y27.ganSipsin; },
    evi: function (c) { var t = timeFacts(c); var p = monthPicks(c); return [['지금', t[0]], ['2027', t[t.length - 2]], ['센 달', p.hardTxt]]; },
    concl: function (c) {
      var p = monthPicks(c);
      return (c.cur ? '지금 ' + c.cur.ganzi + ' 대운은 ' + c.cur.ganSipsin + ' 흐름이고, ' : '대운이 열리기 전이고, ') +
        '2027 정미년은 ' + c.y27.ganSipsin + ' 운이야. ' +
        '뛰어야 하는 달은 ' + p.goodTxt + ', 조심할 달은 ' + p.hardTxt + '. ' +
        '결론은 ' + (p.good.length ? '좋은 달에 지원·계약·이사를 몰아넣고, 센 달에는 정산만 해.' : '2027년은 크게 뛰기보다 다지는 해로 쓰고, 다음 대운에 실탄을 모아.');
    },
    paras: function (c) {
      var t = timeFacts(c), p = monthPicks(c);
      return [
        { h: '지금 대운', t: t[0] + ' ' + t[1] },
        { h: '2027 정미년', t: t[t.length - 2] + ' ' + t[t.length - 1] },
        { h: '2027 월별 — 뛸 달', t: '좋은 달은 ' + p.goodTxt + '. 이 달엔 지원·계약·발표를 몰아넣어. 반대로 ' + p.hardTxt + '은 원국과 부딪히는 달이라 큰 계약과 큰 지출을 잡지 마.' },
        { h: '다음 판', t: t[2] }
      ];
    },
    dosa: function (c) { return ['때를 아는 사람은 안 서둘러도 앞서 가.', '2027은 ' + c.y27.ganSipsin + ' 운. ' + (['정관', '편관'].indexOf(c.y27.ganSipsin) >= 0 ? '이름 걸린 자리에 지원해.' : ['정재', '편재'].indexOf(c.y27.ganSipsin) >= 0 ? '돈 물길이 트이니 둑부터 쌓아.' : '벌이기보다 다지는 해야.')]; },
    say: function (c) { return ['지금 ' + (c.cur ? c.cur.ganzi + ' 대운 ' + c.cur.ganSipsin : '대운 전') + ' 흐름.', '2027 ' + c.y27.ganzi + '년이 판이 바뀌는 지점이야.']; },
    chips: function (c) { return [(c.cur ? c.cur.ganzi : '대운 전'), '2027 ' + c.y27.ganSipsin, monthPicks(c).hard[0] ? monthPicks(c).hard[0].m.label + ' 주의' : '센 달 없음']; }
  };

  THEME['money-side'] = {
    title: '부수입·사업 — 혼자 벌 수 있나',
    tagline: '관성 유무로 보는 독립 성향과 동업 위험',
    lead: function (c) { return '관성 ' + (c.C['정관'] + c.C['편관']) + '개 · 비겁 ' + (c.C['비견'] + c.C['겁재']) + '개 · 재성 ' + (c.C['편재'] + c.C['정재']) + '개'; },
    evi: function (c) { return [['독립 성향', (c.C['정관'] + c.C['편관']) === 0 ? '관성 0 — 남 밑에 오래 있기 답답한 팔자' : '관성 ' + (c.C['정관'] + c.C['편관']) + '개 — 조직에서 쌓고 나가는 순서'], ['동업 위험', '비겁 ' + (c.C['비견'] + c.C['겁재']) + '개 ' + ((c.C['비견'] + c.C['겁재']) >= 2 ? '— 돈이 사람에게 새기 쉬움' : '— 동업 자체는 무난')], ['자금', moneyFacts(c)[0]]]; },
    concl: function (c) {
      var bigo = c.C['비견'] + c.C['겁재'], gwan = c.C['정관'] + c.C['편관'];
      return (gwan === 0 ? '관성이 없으니 혼자 벌어도 되는 팔자야. 다만 그게 ‘혼자 다 짊어진다’는 뜻은 아니야.' : '관성이 ' + gwan + '개라 조직에서 실력을 쌓은 뒤 나가는 순서가 안전해. 지금 나가면 이름값 없이 시작하는 셈이야.') +
        (bigo >= 2 ? ' 비겁이 ' + bigo + '개라 동업·보증에서 돈이 새. 같이 할 거면 지분과 정산을 첫날 문서로 정해.' : ' 비겁이 적어 동업 자체는 무난하지만, 정산 규칙은 먼저 정해.') +
        ' 부수입은 ' + c.y.elem + ' 기운 쪽(‘' + F.ELEM[c.y.elem].activity + '’)에서 작게 시작해. 2027 ' + c.y27.ganSipsin + ' 운이 그걸 키울 해야.';
    },
    paras: function (c) {
      return [
        { h: '조직형인가 독립형인가', t: careerFacts(c)[1] + ' ' + (c.C['비견'] + c.C['겁재'] >= 2 ? '비겁이 ' + (c.C['비견'] + c.C['겁재']) + '개라 내 이름으로 서는 힘은 있지만, 사람에게 새는 돈도 그만큼 커.' : '비겁이 적어서 혼자 버는 구조가 오히려 깔끔해.') },
        { h: '부수입의 문', t: moneyFacts(c)[0] + ' 작게 시작해 반복 수입이 되는 형태(콘텐츠·교육·구독·중개)가 이 사주에 맞아. 한 번에 크게 거는 건 2027년에 안 맞아.' },
        { h: '동업·보증과 부딪힘', t: (c.C['비견'] + c.C['겁재'] >= 2 ? '비겁이 ' + (c.C['비견'] + c.C['겁재']) + '개 — 보증은 절대, 동업은 지분 문서부터.' : '비겁이 적어 동업은 무난한 편. 다만 정산 주기를 첫날 정해.') + ' ' + weakFacts(c)[2] },
        { h: '돈 관리', t: moneyFacts(c)[moneyFacts(c).length - 2] }
      ];
    },
    dosa: function (c) { return ['혼자 벌 생각이지. ' + ((c.C['정관'] + c.C['편관']) === 0 ? '관성이 없으니 그게 맞아.' : '관성이 있으니 순서를 지켜. 먼저 실력, 그다음 간판.'), '동업은 문서부터. 그게 이 사주의 규칙이야.']; },
    say: function (c) { return ['관성 ' + (c.C['정관'] + c.C['편관']) + '개 — ' + ((c.C['정관'] + c.C['편관']) === 0 ? '혼자 벌어도 돼.' : '조직에서 쌓고 나가.') , '비겁 ' + (c.C['비견'] + c.C['겁재']) + '개라 동업은 정산부터 정해.']; },
    chips: function (c) { return ['관성 ' + (c.C['정관'] + c.C['편관']) + '개', '비겁 ' + (c.C['비견'] + c.C['겁재']) + '개', '재성 ' + (c.C['편재'] + c.C['정재']) + '개']; }
  };

  /* --- 팩폭 --- */
  THEME['packpok-main'] = {
    title: '팩폭 — 네가 반복하는 장면',
    tagline: '급소·스트레스·약점을 근거와 함께',
    lead: function (c) { var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]; return top + ' ' + c.C[top] + '개 · ' + F.DEEP_SIPSIN[top].weak; },
    evi: function (c) { var w = weakFacts(c); return [['급소', w[0]], ['기신 자리', w[1]], ['부딪힘', w[2]]]; },
    concl: function (c) {
      var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0];
      return '급소는 ' + F.DEEP_SIPSIN[top].weak + '. 이건 성격이 아니라 습관에서 나와. ' +
        '사람들이 보는 너는 ' + c.g.keywords[0] + ' 쪽인데, 속에서는 ' + F.DEEP_SIPSIN[Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]].weak + ' 이게 터지는 순간이 반복돼. ' +
        '성격을 고치라는 게 아니야. 그 장면이 나오는 조건을 피하라는 거야 — ' + c.dg.fix;
    },
    paras: function (c) {
      var w = weakFacts(c);
      return [
        { h: '급소', t: w[0] },
        { h: '기신이 앉은 자리', t: w[1] },
        { h: '반복되는 사고', t: w[2] },
        { h: '고치는 법이 아니라 피하는 법', t: w[4] + ' ' + c.dg.stress }
      ];
    },
    dosa: function (c) { return ['성격 고치라는 게 아니야. 그 장면을 피하라는 거야.', F.DEEP_SIPSIN[Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]].weak + ' — 이게 네 급소야.']; },
    say: function (c) { var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]; return ['급소는 ' + F.DEEP_SIPSIN[top].weak + '.', '그 장면이 나오는 조건을 피하면 반은 해결돼.']; },
    chips: function (c) { var top = Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]; return [top + ' ' + c.C[top] + '개', F.DEEP_SIPSIN[top].weak, '기신 ' + c.y.gisin]; }
  };

  THEME['packpok-weapon'] = {
    title: '반전 매력 — 숨은 무기',
    tagline: '무기와 급소를 같이 놓고 보기',
    lead: function (c) { return c.dg.words.join(' · ') + ' · ' + c.g.strength; },
    evi: function (c) { var s = strongFacts(c); return [['무기', s.gui || s.weapon], ['약', s.yong], ['리듬', s.rhythm]]; },
    concl: function (c) {
      return '네 무기는 ' + c.g.strength + ' — ' + c.dg.weapon + ' ' +
        '이건 억지로 만드는 게 아니라 이미 손에 있는 도구라, 위기에서 본능적으로 꺼내 쓰게 돼. ' +
        '다만 급소(' + F.DEEP_SIPSIN[Object.keys(c.C).sort(function (a, b) { return c.C[b] - c.C[a]; })[0]].weak + ')와 같이 움직여서, 무기를 쓸 때 그 급소가 같이 튀어나와.';
    },
    paras: function (c) {
      var s = strongFacts(c);
      return [
        { h: '무기', t: s.weapon + ' ' + (s.gui || '') },
        { h: '약이 앉은 자리', t: s.yong },
        { h: '기운의 리듬', t: s.rhythm },
        { h: '무기를 쓰는 순서', t: '위기에서 먼저 이걸 꺼내는 연습이 필요해. ' + (c.y.johuWhy === 'winter' ? '겨울 사주라 밤보다 낮에, 혼자보다 사람 앞에서 이 무기가 세게 나와.' : c.y.johuWhy === 'summer' ? '여름 사주라 흥분한 상태에서 쓰면 과해져. 하루 묵혔다 쓰면 정확해.' : '기복이 적은 사주라, 결정을 3일 안에 내리는 규칙만 있으면 무기가 그대로 값이 돼.') }
      ];
    },
    dosa: function (c) { return ['무기는 만드는 게 아니라 이미 손에 있어.', '쓰는 타이밍만 배우면 돼. 급할 때 꺼내.']; },
    say: function (c) { return ['무기는 ' + c.g.strength + ' — ' + c.dg.weapon, '급소는 따로 있어. 그건 다음 컷에서.'].map(function (s) { return s; }); },
    chips: function (c) { return c.dg.words.concat([c.g.strength]); }
  };

  THEME['packpok-relation'] = {
    title: '집착·소유욕 — 가까운 사이에서 나오는 너',
    tagline: '일지 기질과 갈등 포인트',
    lead: function (c) { return '일지 ' + c.P.day.jiName + ' ' + c.j.keyword + ' · ' + c.ung.day; },
    evi: function (c) { return [['일지', c.dj.talk], ['갈등', c.dj.conflict], ['귀인', (c.gch.sals || []).filter(function (s) { return s.kind === 'cheoneul'; }).length ? '천을귀인 ' + c.sal('cheoneul')[0].where : '귀인은 만들어야 하는 사주']]; },
    concl: function (c) {
      return '집착은 애정이 깊다는 뜻이야. 문제는 방식이야. ' +
        '일지 ' + c.P.day.jiName + '이 ' + c.j.keyword + ' 쪽이라 ' + c.dj.conflict + ' ' +
        '가까운 사이에서 그게 터지면 상대는 이유를 모르고, 너는 이미 결론을 내려. ' +
        '말의 온도만 낮추면 같은 마음이 훨씬 잘 전달돼.';
    },
    paras: function (c) {
      return [
        { h: '일지가 말하는 너', t: jiLine(c) + ' ' + c.dj.talk },
        { h: '집착이 나오는 구조', t: c.dj.conflict + ' ' + (c.ch.strength === '신강' ? '기운이 세서 상대가 숨을 곳을 없애. 말고 물러서는 시간을 의도적으로 만들어.' : '기운이 여려서 상대의 반응을 확인하려 해. 확인 대신 말로 물어.') },
        { h: '갈등이 번지는 자리', t: (c.gch.list || []).filter(function (r) { return r.a === 'day' || r.b === 'day'; }).length ? '일지에 ' + (c.gch.list || []).filter(function (r) { return r.a === 'day' || r.b === 'day'; })[0].kind + '이 걸려 있어, 갈등이 관계에서 몸으로 번져. 잠과 식사가 먼저 흔들려.' : '일지에 부딪힘이 없어 갈등이 밖으로 안 터지고 안으로 곪아. 말로 꺼내는 연습이 약이야.' },
        { h: '귀인', t: (c.sal('cheoneul').length ? '천을귀인 ' + c.salPlace(c.sal('cheoneul')) + ' — 막힐 때 이 자리의 사람에게 먼저 말해.' : '천을귀인이 없어 귀인은 만들어야 해. 내가 먼저 도와준 사람이 결국 내 편이 돼.') }
      ];
    },
    dosa: function (c) { return ['집착은 애정이 깊다는 뜻이야. 방식만 바꾸면 돼.', c.dj.talk]; },
    say: function (c) { return ['일지 ' + c.P.day.jiName + ' — ' + c.j.keyword + ' 결이야.', '가까운 사이일수록 말의 온도부터 봐.']; },
    chips: function (c) { return [c.P.day.jiName + ' 일지', c.ung.day, c.j.keyword]; }
  };

  /* --- 2027 --- */
  THEME['newyear-main'] = {
    title: '2027 정미년 — 월별로 짚는 판',
    tagline: '세운 십신·원국과의 관계·센 달',
    lead: function (c) { return '2027 ' + c.y27.ganzi + ' · ' + c.y27.ganSipsin + '/' + c.y27.jiSipsin; },
    evi: function (c) { var p = monthPicks(c); return [['세운', '2027 ' + c.y27.ganzi + ' — 천간 ' + c.y27.ganSipsin + ', 지지 ' + c.y27.jiSipsin], ['원국 관계', (function () { var h = transitHits(c, c.y27.ji); return h.length ? h[0].pos + ' ' + h[0].char + '와 ' + h[0].kind : '부딪힘 없음'; })()], ['센 달', p.hardTxt]]; },
    concl: function (c) {
      var p = monthPicks(c);
      return '2027년은 ' + c.y27.ganzi + '년, 정미(丁未). 천간 정(丁)은 ' + c.y27.ganSipsin + ' — ' + YEAR_TALK[c.y27.ganSipsin] + ' ' +
        '지지 미(未)는 ' + c.y27.jiSipsin + '으로 ' + (transitHits(c, c.y27.ji).length ? transitHits(c, c.y27.ji)[0].pos + '와 부딪혀 그 자리부터 흔들려.' : '원국과 크게 안 부딪혀.') + ' ' +
        '뛸 달은 ' + p.goodTxt + ', 조심할 달은 ' + p.hardTxt + '.';
    },
    paras: function (c) {
      var p = monthPicks(c), t = timeFacts(c);
      return [
        { h: '세운의 뼈대', t: t[t.length - 2] },
        { h: '원국과 부딪히는 자리', t: t[t.length - 1] },
        { h: '2027 월별 지도', t: '좋은 달 — ' + p.goodTxt + ' / 조심할 달 — ' + p.hardTxt + '. 좋은 달엔 지원·계약·발표를 몰아넣고, 센 달엔 정산과 건강검진으로 쓰면 2027년이 훨씬 덜 다쳐.' },
        { h: '상·하반기', t: '상반기엔 천간 ' + c.y27.ganSipsin + ' 기운이 먼저 돌아. 1~3월은 정리, 4~6월은 제출. 하반기는 지지 ' + c.y27.jiSipsin + ' 기운이라 7~9월 점검, 10~12월 결산이 맞아. ' + (['정관', '편관'].indexOf(c.y27.ganSipsin) >= 0 ? '이름 걸린 자리에 지원서를 내기 좋은 해야.' : ['정재', '편재'].indexOf(c.y27.ganSipsin) >= 0 ? '돈이 오가는 자리가 많아지니 장부를 남겨.' : '벌이기보다 다지는 해로 쓰면 다음 대운이 편해져.') }
      ];
    },
    dosa: function (c) { return ['2027은 정미년. ' + c.y27.ganSipsin + ' 운이 들어와.', '뛸 달과 버틸 달을 나누면 한 해가 두 배로 남아.']; },
    say: function (c) { return ['2027 ' + c.y27.ganzi + '년 — ' + c.y27.ganSipsin + ' 운.', '센 달은 ' + monthPicks(c).hardTxt + '.']; },
    chips: function (c) { return ['2027 ' + c.y27.ganzi, c.y27.ganSipsin, c.y27.jiSipsin, monthPicks(c).hard[0] ? monthPicks(c).hard[0].m.label + ' 주의' : '센 달 없음']; }
  };

  THEME['newyear-daeun'] = {
    title: '10년 대운 — 다음 판 준비',
    tagline: '지금 대운의 정확한 자리와 다음 대운',
    lead: function (c) { return (c.cur ? c.cur.ganzi + '(' + c.cur.startAge + '~' + c.cur.endAge + '세) ' + c.d.yearsIntoDaeun + '년째' : '대운 전') + (c.nxt ? ' → ' + c.nxt.ganzi + ' ' + c.nxt.startAge + '세' : ''); },
    evi: function (c) { var t = timeFacts(c); return [['지금', t[0]], ['부딪힘', t[1]], ['다음', t[2]]]; },
    concl: function (c) {
      var t = timeFacts(c);
      return '대운은 ' + c.d.dirText + '으로 만 ' + c.d.startAge + '세에 열렸고, 10년마다 간지가 바뀌어. ' +
        (c.cur ? '지금은 ' + c.cur.ganzi + ' 대운 ' + c.d.yearsIntoDaeun + '년째 — ' + c.cur.ganSipsin + ' 흐름이야. ' : '') +
        (c.nxt ? '다음은 ' + c.nxt.startAge + '세에 ' + c.nxt.ganzi + ' ' + c.nxt.ganSipsin + ' 대운. ' + Math.max(0, c.nxt.startAge - c.d.age) + '년 남았으니 그동안 자격·인맥·자금을 미리 만들어둬.' : '') +
        ' 지금 안 풀린다고 조급해할 것 없어. 판은 10년마다 갈아엎어.';
    },
    paras: function (c) {
      var t = timeFacts(c);
      return [
        { h: '대운 잡는 법', t: '태어난 순간에서 다음 절입까지 날수를 3일=1년으로 환산해 시작 나이를 정해. 이 사주는 ' + c.d.dirText + ', ' + c.d.termName + '까지 ' + c.d.gapDays + '일이라 만 ' + c.d.startAge + '세로 잡혔어. 월주 ' + c.P.month.hangul + '에서 ' + (c.d.forward ? '앞으로' : '뒤로') + ' 가며 10년마다 간지가 바뀌어.' },
        { h: '지금 대운', t: t[0] + ' ' + t[1] },
        { h: '다음 대운', t: t[2] },
        { h: '준비', t: '대운이 바뀌는 해에 올라타려면 그 전에 실탄이 있어야 해. 이 사주는 ' + c.y.elem + ' 기운이 약이라 ' + F.DEEP_ELEM[c.y.elem].jobField + ' 쪽 경력·자격을 그 전에 쌓아두면 다음 판에서 값이 두 배가 돼.' }
      ];
    },
    dosa: function (c) { return ['10년마다 판 갈아엎어. 지금 안 풀린다고 조급해 마.', c.cur ? '지금 ' + c.cur.ganzi + ' 대운 ' + c.cur.ganSipsin + ' 흐름이야.' : '아직 대운 전이야.']; },
    say: function (c) { return ['지금 ' + (c.cur ? c.cur.ganzi + ' 대운' : '대운 전') + '.', '다음 판은 ' + (c.nxt ? c.nxt.startAge + '세에 열려.' : '아직 멀어.')]; },
    chips: function (c) { return [(c.cur ? c.cur.ganzi : '대운 전'), (c.nxt ? '다음 ' + c.nxt.ganzi : '다음 판'), c.d.dirText + ' ' + c.d.startAge + '세']; }
  };

  /* 테마가 없을 때 */
  THEME['_default'] = THEME['jeontong-total'];

  /* ---------- 요약 카드 ---------- */
  F.digest = function (chart, themeKey) {
    var c = makeCtx(chart, themeKey);
    var theme = global.Themes && global.Themes.map ? global.Themes.map[themeKey] : null;
    var lens = THEME[themeKey] || THEME['_default'];
    var p = monthPicks(c);
    var evi = lens.evi(c).filter(function (e) { return e && e[1]; });
    return {
      key: themeKey || 'jeontong-total',
      themeName: theme ? theme.name : '내 사주 총정리',
      catLabel: theme ? theme.catLabel : '총운',
      oneLine: oneLine(c),
      oneBasis: [c.ilju + ' 일주', c.ch.strength + ' ' + Math.round(c.ch.supportRatio * 100) + '%', '용신 ' + c.y.elem, '기신 ' + c.y.gisin],
      theme: { evidence: evi.slice(0, 3), conclusion: lens.concl(c) },
      strong: pickTop(c, 'strong'),
      careful: pickTop(c, 'careful'),
      timing: {
        now: (c.cur ? c.cur.ganzi + '(' + c.cur.hanja + ') 대운 ' + c.d.yearsIntoDaeun + '년째 · ' + c.cur.ganSipsin : '대운 전 (' + c.d.startAge + '세 시작)'),
        nowText: (c.cur ? (F.DAEUN_TALK ? F.DAEUN_TALK[c.cur.ganSipsin] : '') + ' ' + (transitHits(c, c.cur.ji).length ? '대운 지지가 ' + transitHits(c, c.cur.ji)[0].pos + '와 ' + transitHits(c, c.cur.ji)[0].kind + '으로 부딪혀 그 자리가 먼저 흔들려.' : '대운 지지가 원국과 크게 안 부딪혀 완만하게 가.') : '월주 기운이 바탕. 실력을 쌓는 시기야.'),
        dec: '2026년 12월 ' + monthPillar(2026, 0).name + '월 — ' + (transitHits(c, 0).length ? transitHits(c, 0)[0].pos + ' ' + transitHits(c, 0)[0].char + '와 ' + transitHits(c, 0)[0].kind + '. 연말 정산과 내년 계획을 문서로.' : '원국과 부딪힘이 적어. 연말 정산과 내년 계획을 문서로 남기기 좋아.'),
        y2027: '2027 ' + c.y27.ganzi + '년 — ' + c.y27.ganSipsin + '/' + c.y27.jiSipsin + '. ' + YEAR_TALK[c.y27.ganSipsin].split('.')[0] + '.',
        months: '뛸 달 ' + p.goodTxt + ' / 조심할 달 ' + p.hardTxt,
        do: doList(c),
        dont: dontList(c)
      },
      pillars: ['year', 'month', 'day', 'hour'].filter(function (k) { return chart.pillars[k]; }).map(function (k) {
        var pl = chart.pillars[k];
        return { role: POS_KO[k], gan: pl.ganName, ji: pl.jiName, hanja: pl.hanja, ganElem: pl.ganElem, jiElem: pl.jiElem, sipsin: (k === 'day' ? '나' : pl.ganSipsin) + ' · ' + pl.jiSipsin };
      })
    };
  };

  /* ---------- 테마 전용 심층 섹션 ---------- */
  F.themeSection = function (chart, themeKey) {
    if (!themeKey) return null;
    var lens = THEME[themeKey];
    if (!lens) return null;
    var c = makeCtx(chart, themeKey);
    var paras = lens.paras(c).filter(function (p) { return p && p.t; });
    return {
      key: 'theme', themeOnly: true,
      title: lens.title, tagline: lens.tagline,
      lead: lens.lead(c),
      paras: paras,
      dosa: lens.dosa(c),
      say: lens.say(c),
      chips: lens.chips(c).filter(Boolean)
    };
  };

  F.digestCtx = makeCtx;
  F.monthPicks = monthPicks;

})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   운세도사 · 웹툰 한 컷 스테이지 (story.js)
   - 세로형 컷 안에서 캐릭터가 주연, 대사는 하단 유리 대사창
   - 컷 내용(길운·경고·팩폭)에 따라 캐릭터 표정이 실제로 바뀐다
   - 얇은 진행 바 + 1/12, 선택지 또는 다음 컷 하나만 노출
   ============================================================ */
(function (global) {
  'use strict';

  var doc = document;

  /* 표정 3종: base(도발·카리스마) · warm(따뜻한 미소) · sharp(진지·날카로움) */
  var CASTS = {
    doryeong: {
      name: '도령', role: '총운 · 인생 정리',
      face: 'assets/char-doryeong-face.webp?v=3', body: 'assets/char-doryeong.webp?v=3',
      poses: {
        base: 'assets/story-doryeong-base.webp?v=1',
        warm: 'assets/story-doryeong-warm.webp?v=1',
        sharp: 'assets/story-doryeong-sharp.webp?v=1'
      },
      alt: '부채를 든 꽃미남 도령', fx: 'ember'
    },
    seonnyeo: {
      name: '선녀', role: '연애 · 케미',
      face: 'assets/char-seonnyeo-face.webp?v=3', body: 'assets/char-seonnyeo.webp?v=3',
      poses: {
        base: 'assets/story-seonnyeo-base.webp?v=1',
        warm: 'assets/story-seonnyeo-warm.webp?v=1',
        sharp: 'assets/story-seonnyeo-sharp.webp?v=1'
      },
      alt: '인연의 실을 든 선녀', fx: 'petal'
    },
    chic: {
      name: '역술가', role: '팩폭 · 재물 · 2027',
      face: 'assets/char-chic-face.webp?v=3', body: 'assets/char-chic.webp?v=3',
      poses: {
        base: 'assets/story-chic-base.webp?v=1',
        warm: 'assets/story-chic-warm.webp?v=1',
        sharp: 'assets/story-chic-sharp.webp?v=1'
      },
      alt: '은빛 카드를 든 시크한 역술가', fx: 'star'
    }
  };

  /* 컷 내용 → 표정. 사주 풀이의 결이 그대로 얼굴에 묻어나게 한다.
     warm  = 좋은 기운·인연·호재·조언·격려
     sharp = 경고·약점·주의·갈등
     base  = 총평·정보·팩폭 반전(도발적인 기본 얼굴) */
  var EXPR_BY_ID = {
    /* 따뜻한 미소 */
    summary: 'warm', love: 'warm', remedy: 'warm', closing: 'warm',
    'l-wed': 'warm', 'l-match': 'warm', 'l-timing': 'warm', 'l-advice': 'warm',
    'l-reunion': 'warm', 'l-newface': 'warm', 'l-som': 'warm', 'l-end': 'warm',
    'm-advice': 'warm', 'm-jend': 'warm', 'm-end': 'warm',
    'n-love': 'warm', 'n-advice': 'warm', 'n-end': 'warm',
    'p-fix': 'warm', 'p-relation': 'warm',
    spark: 'warm', heart: 'warm', balance: 'warm', life: 'warm', keep: 'warm',
    /* 진지·날카로움 */
    personality: 'sharp', elem: 'sharp', job: 'sharp',
    'l-pattern': 'sharp', 'm-leak': 'sharp', 'm-invest': 'sharp', 'm-org': 'sharp',
    'p-inner': 'sharp', 'p-caution': 'sharp', 'p-drain': 'sharp', 'p-mental': 'sharp',
    clash: 'sharp', health: 'sharp'
  };
  var EXPR_BY_MOOD = { crimson: 'sharp', rose: 'warm', jade: 'warm', gold: 'warm', dawn: 'warm' };

  function exprFor(beat) {
    if (!beat) return 'base';
    if (beat.expr === 'warm' || beat.expr === 'sharp' || beat.expr === 'base') return beat.expr;
    if (EXPR_BY_ID[beat.id]) return EXPR_BY_ID[beat.id];
    if (beat.impact) return 'base';               /* 반전·팩폭은 도발적인 얼굴 */
    if (EXPR_BY_MOOD[beat.mood]) return EXPR_BY_MOOD[beat.mood];
    return 'base';
  }

  /* ---------- 작은 도우미 ---------- */
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function clean(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }
  /* 마지막 한글 글자의 받침 여부 (한자가 섞여 있으면 한글 음까지 거슬러 올라간다) */
  function hasJong(word) {
    var t = String(word || ''), c = 0;
    for (var i = t.length - 1; i >= 0; i--) {
      c = t.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    }
    return false;
  }
  function iga(word) { return String(word || '') + (hasJong(word) ? '이' : '가'); }
  function eul(word) { return String(word || '') + (hasJong(word) ? '을' : '를'); }
  function wa(word) { return String(word || '') + (hasJong(word) ? '과' : '와'); }
  function neun(word) { return String(word || '') + (hasJong(word) ? '은' : '는'); }

  /* **강조** 표시를 말풍선 마크업으로 */
  function bubbleHTML(line) {
    var out = esc(line);
    out = out.replace(/\*\*(.+?)\*\*/g, '<em>$1</em>');
    /* '목·화·토' 같은 낱말이 줄바꿈에서 쪼개지지 않게 묶는다 */
    out = out.replace(/([가-힣A-Za-z0-9]+(?:·[가-힣A-Za-z0-9]+)+)/g, '<span class="nb">$1</span>');
    return out;
  }
  /* 한 문장 안의 낱말을 강조한다 (없으면 그대로) */
  function mark(line, words) {
    var out = String(line || '');
    (words || []).forEach(function (w) {
      if (!w) return;
      if (out.indexOf('**' + w + '**') >= 0) return;
      var i = out.indexOf(w);
      if (i < 0) return;
      out = out.slice(0, i) + '**' + w + '**' + out.slice(i + w.length);
    });
    return out;
  }
  /* 문장들을 말풍선 두 개에 나눠 담는다. 넘치는 문장은 과감히 버린다(전문은 리포트에 있다) */
  function packBubbles(lines, maxLen) {
    var max = maxLen || 52, out = [], cur = '';
    for (var i = 0; i < (lines || []).length && out.length < 2; i++) {
      var t = clean(lines[i]);
      if (!t) continue;
      var cand = cur ? cur + ' ' + t : t;
      if (cand.length <= max) { cur = cand; continue; }
      if (cur) out.push(cur);
      cur = '';
      if (out.length >= 2) break;
      if (t.length <= max) cur = t;
      else out.push(t);
    }
    if (cur && out.length < 2) out.push(cur);
    return out;
  }
  /* 한 문장이 말풍선보다 길면 문장 → 쉼표 → 띄어쓰기 순서로 끊는다 */
  function chunk(text, max) {
    var out = [];
    sentences(text).forEach(function (s) {
      var t = s;
      while (t.length > max) {
        var cut = -1, lo = Math.floor(max * 0.55), i;
        for (i = max; i >= lo; i--) {
          var c = t.charAt(i);
          if (c === ',' || c === '·' || c === '.' || c === '!' || c === '?') { cut = i + 1; break; }
        }
        if (cut < 0) for (i = max; i >= lo; i--) {
          if (t.charAt(i) === ' ') { cut = i; break; }
        }
        if (cut < 0) cut = max;
        out.push(t.slice(0, cut).trim());
        t = t.slice(cut).trim();
      }
      if (t) out.push(t);
    });
    return out;
  }
  /* 여러 문장을 말풍선 두 개에 담는다. 넘치는 꼬리는 버린다(전문은 리포트에 있다) */
  function pack(parts, max) {
    var src = [], out = [], cur = '';
    (parts || []).forEach(function (p) {
      chunk(p, max).forEach(function (c) { if (c) src.push(c); });
    });
    for (var i = 0; i < src.length && out.length < 2; i++) {
      var t = src[i];
      var cand = cur ? cur + ' ' + t : t;
      if (cand.length <= max) { cur = cand; continue; }
      if (cur) { out.push(cur); cur = ''; }
      if (out.length >= 2) break;
      cur = t;
    }
    if (cur && out.length < 2) out.push(cur);
    return out.length ? out : [''];
  }
  /* 두 마디 말풍선 + 골드 강조 */
  function bub(parts, marks) {
    return pack(parts, 46).map(function (t) { return mark(t, marks); });
  }
  /* 마침표 기준으로 문장 나누기 (구형 사파리에서도 도는 단순 구현) */
  function sentences(text) {
    var t = clean(text), out = [], cur = '';
    for (var i = 0; i < t.length; i++) {
      cur += t.charAt(i);
      var c = t.charAt(i);
      if ((c === '.' || c === '!' || c === '?') && (i === t.length - 1 || t.charAt(i + 1) === ' ')) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out.length ? out : [t];
  }

  /* ---------- 대화 대본 만들기 : 메인 사주 ---------- */
  /* 테마별 무대 캐릭터 — 정통·총운은 도령, 연애·궁합은 선녀, 재물·팩폭·신년은 역술가 */
  var CAST_OF_CAT = { jeontong: 'doryeong', love: 'seonnyeo', money: 'chic', packpok: 'chic', newyear: 'chic' };
  /* 테마 색(tone) → 컷 분위기 */
  var MOOD_OF_TONE = { gold: 'gold', rose: 'rose', jade: 'jade', violet: 'violet', ember: 'crimson', sky: 'blue' };

  var ASK_LABEL = {
    summary: '전체 운세부터 볼래',
    personality: '내 성격 더 파줘',
    elem: '오행은 어떻게 돼?',
    money: '돈 얘기부터 해줘',
    job: '돈 되는 일은 뭐야?',
    love: '연애운도 궁금해',
    daeun: '대운 흐름 보여줘',
    year2027: '2027년은 어때?',
    remedy: '개운법 알려줘'
  };

  /* 테마별 무대 캐릭터 — 총운은 도령, 연애·궁합은 선녀, 재물·팩폭·2027은 역술가 */
  var CAST_OF_CAT = { jeontong: 'doryeong', love: 'seonnyeo', money: 'chic', packpok: 'chic', newyear: 'chic' };
  /* 테마 색(tone) → 컷 분위기 */
  var MOOD_OF_TONE = { gold: 'gold', rose: 'rose', jade: 'jade', violet: 'violet', ember: 'crimson', sky: 'blue' };

  function indexBeatsJeontong(chart, themeKey) {
    var F = global.Fortune, T = global.Themes;
    var deep = F.deep(chart);
    var g = F.GAN[chart.dayMaster.gan];
    var theme = themeKey && T && T.map[themeKey] ? T.map[themeKey] : null;
    /* 테마로 들어왔으면 그 테마의 첫마디부터 들려준다 */
    var themeIntro = theme && T.intro ? T.intro(theme, chart) : '';
    var y27 = chart.years[1];
    var P = chart.pillars;
    var who = chart.input.name ? chart.input.name + '님' : '너';
    var ilju = chart.dayMaster.ilju + (chart.dayMaster.iljuHanja ? '(' + chart.dayMaster.iljuHanja + ')' : '');
    function sec(k) { return deep.byKey[k] || { say: [], dosa: [], chips: [] }; }
    function say(k) {
      var s = sec(k);
      return (s.say && s.say.length ? s.say : (s.dosa || [])).slice();
    }

    /* 오행 균형 한 줄 */
    var el5 = ['목', '화', '토', '금', '수'];
    var maxV = chart.elements[chart.maxElem], minV = chart.elements[chart.minElem];
    var maxNames = el5.filter(function (e) { return chart.elements[e] === maxV; });
    var minNames = el5.filter(function (e) { return chart.elements[e] === minV; });
    var elemLine = maxV === minV
      ? '오행 다섯 개가 고르게 섞였어. 어디 하나 안 치우친, 은근 드문 사주야.'
      : '오행은 ' + maxNames.join('·') + '가 제일 많고 ' + minNames.join('·') + '가 제일 적어. ' +
        (maxV - minV >= 2 ? '넘치는 건 나눠 쓰고, 모자란 건 채우면 돼.' : '크게 기울진 않았으니까 균형만 지키면 돼.');

    /* 2027 세운 한 줄 */
    var y27line1 = '2027년은 **정미(丁未)**년. **' + y27.ganSipsin + '** 운이 들어오는 해야.';
    var y27line2 = (y27.ganSipsin === '정관' || y27.ganSipsin === '편관' ? '이름이랑 자리가 오르니까 준비한 걸 내놔.'
      : y27.ganSipsin === '정재' || y27.ganSipsin === '편재' ? '돈 물길이 트이니까 둑부터 쌓아.'
        : '벌이기보다 다지기에 좋은 해야.') + ' 지지 **' + y27.jiSipsin + '** 기운도 같이 와.';

    var themeLine = theme ? '오늘은 ‘' + theme.name + '’부터 갈게.' : '궁금한 데부터 물어봐.';

    var beats = [
      {
        id: 'hello', shot: 'mid', face: 'l', mood: 'night',
        /* 기운이 약한 사주면 따뜻하게 맞이하고, 강한 사주면 여유 있게 */
        expr: chart.strength === '신약' ? 'warm' : 'base',
        chips: [chart.dayMaster.ilju + ' 일주', chart.dayMaster.animal + '띠', chart.strength],
        lines: [
          mark(theme ? who + ' 여덟 글자 세어보니까 **' + ilju + '** 일주네.'
            : '어서 와, ' + who + '. 여덟 글자 세어보니까 **' + ilju + '** 일주야.', []),
          '**' + g.short + '** 기운 타고났고. ' + themeLine
        ]
      },
      {
        id: 'pillars', shot: 'sky', face: 'r', mood: 'indigo',
        chips: [P.year.hangul, P.month.hangul, P.day.hangul].concat(P.hour ? [P.hour.hangul] : []),
        lines: [
          '년주 **' + P.year.hangul + '**, 월주 **' + P.month.hangul + '**, 일주 **' + P.day.hangul + '**' +
            (P.hour ? ', 시주 **' + P.hour.hangul + '**' : '') + ' — 이렇게 섰어.',
          '중심은 ' + g.name + '. 띠는 **' + chart.dayMaster.animal + '띠**야.' +
            (P.hour ? '' : ' 시간 몰라서 시주는 빼고 여섯 글자로 볼게.')
        ]
      },
      {
        id: 'summary', shot: 'mid', face: 'l', mood: 'dawn',
        chips: sec('summary').chips.slice(0, 4),
        lines: bub(say('summary'), [g.short, '재료'])
      },
      {
        id: 'personality', shot: 'close', face: 'r', mood: 'violet',
        chips: sec('personality').chips.slice(0, 4),
        lines: bub(say('personality'), [g.strength, '급소'])
      },
      {
        id: 'elem', shot: 'sky', face: 'l', mood: 'jade',
        /* 오행이 크게 기울었으면 짚어주는 눈빛, 고르면 흐듯한 눈빛 */
        expr: (maxV - minV >= 2) ? 'sharp' : 'warm',
        chips: ['목 ' + chart.elements['목'], '화 ' + chart.elements['화'], '토 ' + chart.elements['토'],
          '금 ' + chart.elements['금'], '수 ' + chart.elements['수']],
        lines: [
          mark(firstSentence(elemLine), [maxNames.join('·'), minNames.join('·')]),
          '모자란 ' + chart.minElem + ' 기운은 매일 하나씩 채우면 돼. 채우는 법은 개운법에서 알려줄게.'
        ]
      },
      {
        id: 'money', shot: 'mid', face: 'r', mood: 'gold',
        chips: sec('money').chips.slice(0, 4),
        lines: bub(say('money'), ['막는 힘', '구멍'])
      },
      {
        id: 'job', shot: 'close', face: 'l', mood: 'crimson',
        chips: sec('job').chips.slice(0, 4),
        lines: bub(say('job'), [sec('job').chips[0], '독립'])
      },
      {
        id: 'love', shot: 'mid', face: 'r', mood: 'rose',
        chips: sec('love').chips.slice(0, 4),
        lines: bub(say('love'), ['배우자 자리', '인연'])
      },
      {
        id: 'daeun', shot: 'sky', face: 'l', mood: 'blue',
        chips: sec('daeun').chips.slice(0, 4),
        lines: bub(say('daeun'), ['대운', '2027'])
      },
      {
        id: 'year2027', shot: 'close', face: 'r', mood: 'night',
        chips: ['2027 ' + y27.ganzi, y27.ganSipsin + ' 운', y27.jiSipsin + ' 운', '용신 ' + chart.yongsin.elem],
        lines: [y27line1, y27line2]
      },
      {
        id: 'remedy', shot: 'mid', face: 'l', mood: 'sand',
        chips: sec('remedy').chips.slice(0, 4),
        lines: bub(say('remedy'), [chart.yongsin.elem + ' 기운', '매일 하나'])
      },
      {
        id: 'closing', shot: 'sky', face: 'r', mood: 'dawn', impact: 1,
        chips: ['심층 리포트 ' + deep.totalChars.toLocaleString('ko-KR') + '자',
          '읽는 시간 약 ' + Math.max(1, Math.round(deep.totalChars / 480)) + '분'],
        lines: [
          mark('사주는 정해진 운명이 아니라 재료야. 어떻게 쓰느냐는 ' + who + ' 몫이고.', ['재료']),
          '더 깊은 풀이는 아래 **전체 리포트**에 다 담아뒀어. 결과 카드로 저장하거나 친구한테 던져봐.'
        ],
        actions: [
          { label: '결과 카드로 저장', run: 'card' },
          { label: '친구한테 공유', run: 'share' },
          { label: '다른 테마 보기', run: 'theme' }
        ]
      }
    ];

    /* 테마 첫 컷 — 고른 테마의 첫마디로 시작한다 */
    if (theme && themeIntro) {
      beats.unshift({
        id: 'theme-open', shot: 'mid', face: 'l', mood: MOOD_OF_TONE[theme.tone] || 'night',
        chips: [theme.name, chart.dayMaster.ilju + ' 일주', '용신 ' + chart.yongsin.elem],
        lines: packBubbles(sentences(themeIntro), 46)
      });
    }

    /* 테마별 초점 순서에 맞춰 중간 이야기 순서를 바꾼다 */
    var fixedHead = theme && themeIntro ? ['theme-open', 'hello', 'pillars'] : ['hello', 'pillars'];
    var middle = ['summary', 'personality', 'elem', 'money', 'job', 'love', 'daeun', 'year2027', 'remedy'];
    if (theme && theme.focus && theme.focus.length) {
      var first = [], rest = [];
      theme.focus.forEach(function (k) {
        if (middle.indexOf(k) >= 0 && first.indexOf(k) < 0) first.push(k);
      });
      middle.forEach(function (k) { if (first.indexOf(k) < 0) rest.push(k); });
      middle = first.concat(rest);
    }
    var orderIds = fixedHead.concat(middle).concat(['closing']);
    var byId = {};
    beats.forEach(function (b) { byId[b.id] = b; });
    var ordered = orderIds.map(function (id) { return byId[id]; });

    /* 선택지에 쓸 사용자 말투 */
    ordered.forEach(function (b) {
      if (ASK_LABEL[b.id]) b.ask = ASK_LABEL[b.id];
    });

    return {
      cast: theme ? (CAST_OF_CAT[theme.cat] || 'doryeong') : 'doryeong',
      role: theme ? theme.catLabel : null,
      beats: ordered
    };
  }

  /* ============================================================
     테마별 맞춤 컷 흐름
     - 정통·총운은 기존 종합 풀코스(indexBeatsJeontong) 그대로
     - 연애·재물·팩폭·신년은 그 테마에만 있는 컷을 따로 세운다
       (배우자 자리 → 원하는 상 → 갈등 → 인연 시기 …처럼 순서와 내용이 통째로 달라진다)
     ============================================================ */
  function firstSentence(t) { var s = sentences(t); return s[0] || clean(t); }

  function themeCtx(chart, theme) {
    var F = global.Fortune, T = global.Themes;
    var deep = F.deep(chart);
    var prof = F.profile(chart);
    var d = chart.daeun;
    return {
      chart: chart, theme: theme, deep: deep, prof: prof, F: F, T: T,
      g: F.GAN[chart.dayMaster.gan], m: F.mascotLines(chart),
      P: chart.pillars, ji: F.JI[chart.pillars.day.ji], y: chart.yongsin,
      y27: chart.years[1], cur: d.current, nxt: d.next,
      who: chart.input.name ? chart.input.name + '님' : '너',
      ilju: chart.dayMaster.ilju,
      intro: T.intro ? T.intro(theme, chart) : ''
    };
  }

  /* 테마 첫 컷 — 고른 테마의 첫마디 */
  function openCut(c) {
    var intro = c.intro || '어서 와. 여덟 글자부터 볼게.';
    return {
      id: 'theme-open', shot: 'mid', face: 'l', mood: MOOD_OF_TONE[c.theme.tone] || 'night',
      chips: [c.theme.name, c.ilju + ' 일주', '용신 ' + c.y.elem],
      lines: packBubbles(sentences(intro), 46)
    };
  }

  /* 테마 마지막 컷 — 리포트·공유로 이어지는 자리 */
  function closeCut(c, chips) {
    var deep = c.deep;
    return {
      id: 'closing', shot: 'sky', face: 'r', mood: 'dawn', impact: 1,
      chips: chips || ['심층 리포트 ' + deep.totalChars.toLocaleString('ko-KR') + '자',
        '읽는 시간 약 ' + Math.max(1, Math.round(deep.totalChars / 480)) + '분'],
      lines: [
        mark('여기까지가 큰 그림이야. 세부는 네 사주마다 다르니까.', ['큰 그림']),
        '더 깊은 풀이는 아래 **전체 리포트**에 있어. 결과 카드로 저장하거나 공유해봐.'
      ],
      actions: [
        { label: '결과 카드로 저장', run: 'card' },
        { label: '친구한테 공유', run: 'share' },
        { label: '다른 테마 보기', run: 'theme' }
      ]
    };
  }

  /* 테마별 컷 묶음 — 첫 컷 + 고른 순서 + 마지막 컷 */
  function assemble(c, map, order, ASK, OVR) {
    var out = [openCut(c)];
    (order || []).forEach(function (id) {
      var b = map[id];
      if (!b) return;
      b.chips = (b.chips || []).filter(function (x) { return !!x; }).slice(0, 4);
      if (OVR && OVR[b.id]) b.ask = OVR[b.id];
      else if (ASK && ASK[b.id]) b.ask = ASK[b.id];
      out.push(b);
    });
    out.push(closeCut(c));
    return out;
  }

  function money27Line(y27) {
    var s = y27.ganSipsin;
    if (s === '정재' || s === '편재') return '돈 물길이 트이니까 둑부터 쌓아.';
    if (s === '정관' || s === '편관') return '이름과 자리가 오르니까 준비한 걸 내놔.';
    if (s === '겁재') return '경쟁이랑 변동이 크니까 큰 지출은 한 박자 늦춰.';
    return '벌이기보다 다지기에 좋은 해야.';
  }
  function loveHit27(chart, y27) {
    var star = chart.input.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    return star.indexOf(y27.ganSipsin) >= 0 || star.indexOf(y27.jiSipsin) >= 0;
  }

  /* ---------- 연애·도파민 : 배우자 자리 → 원하는 상 → 갈등 → 인연 시기 → 조언 ---------- */
  var LOVE_ASK = {
    'l-seat': '배우자 자리부터 볼래',
    'l-want': '내 이상형은?',
    'l-style': '내 연애 스타일은?',
    'l-pattern': '왜 자꾸 어긋날까?',
    'l-match': '잘 맞는 띠는?',
    'l-timing': '인연은 언제 와?',
    'l-advice': '연애 조언 해줘',
    'l-wed': '결혼 생활은 어떨까',
    'l-som': '다가갈 타이밍은?',
    'l-reunion': '재회할 수 있을까',
    'l-newface': '새 인연은 올까',
    'l-end': '한 줄로 정리해줘'
  };

  function loveBeats(chart, theme) {
    var c = themeCtx(chart, theme);
    var prof = c.prof, DG = prof.deepGan, TS = prof.sipsin, y = c.y, J = c.ji;
    var y27 = c.y27, nxt = c.nxt;
    var elemBands = prof.elemAnimals.join('·');
    var partnerBands = prof.partnerAnimals.join('·');
    var nowHit = loveHit27(chart, y27);
    var star = chart.input.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    var nxtHit = !!(nxt && (star.indexOf(nxt.ganSipsin) >= 0 || star.indexOf(nxt.jiSipsin) >= 0));
    var nowStar = star.indexOf(y27.ganSipsin) >= 0 ? y27.ganSipsin
      : (star.indexOf(y27.jiSipsin) >= 0 ? y27.jiSipsin : '');
    var timingLines = nowHit
      ? ['2027 정미년이 인연의 문 열리는 해야.', nowStar + ' 운이 들어오니까 나가는 자리를 만들어.']
      : nxtHit
        ? ['다음 ' + nxt.ganzi + ' 대운(' + nxt.startAge + '세부터)에 인연의 문이 열려.', '그 전까지 네 생활 정돈해두면 만남의 질이 달라져.']
        : ['인연의 별이 크게 드러나는 때는 아직 아니야.', '찾기보다 생활 반경을 넓히는 쪽이 효율적이야.'];

    var map = {
      'l-seat': {
        id: 'l-seat', shot: 'mid', face: 'r', mood: 'rose',
        chips: [J.name + ' 일지', J.keyword, '배우자 자리'],
        lines: bub(['배우자 자리는 일지 ' + J.name + '. ' + J.keyword + ' 결이야.',
          '여기 앉는 사람은 네 하루를 같이 보내는 사람. 얼굴보다 리듬이 중요해.'], [J.name, J.keyword])
      },
      'l-want': {
        id: 'l-want', shot: 'close', face: 'l', mood: 'dawn',
        chips: ['이상형', '용신 ' + y.elem, c.g.short],
        lines: bub(['곁에 두고 싶은 사람은 ' + DG.spouseWant + '.',
          '그 사람이 오면 ' + y.elem + ' 기운이 차올라. 그게 너한테 편한 조합이야.'], [DG.spouseWant])
      },
      'l-style': {
        id: 'l-style', shot: 'mid', face: 'l', mood: 'violet',
        chips: [c.g.short, '연애 스타일', J.keyword],
        lines: bub(['연애할 때 너는 ' + c.g.short + ' 기운으로 움직여.',
          '좋아하면 티는 나는데, 정작 말은 늦게 꺼내서 손해 봐.'], [c.g.short])
      },
      'l-pattern': {
        id: 'l-pattern', shot: 'close', face: 'r', mood: 'crimson',
        chips: ['반복 갈등', TS.weak, '고칠 지점'],
        lines: bub(['연애에서 반복되는 건 ' + TS.weak + ' 때문이야.',
          '그 장면 나오면 한 박자 멈춰. 이기려는 순간 관계가 깨져.'], [TS.weak])
      },
      'l-match': {
        id: 'l-match', shot: 'sky', face: 'l', mood: 'jade',
        chips: prof.elemAnimals.slice(0, 2).concat(prof.partnerAnimals.slice(0, 2)),
        lines: bub(['잘 맞는 상대는 ' + elemBands + ' 쪽이야. ' +
          (partnerBands ? partnerBands + '도 귀인이고.' : '대화 속도가 비슷한 사람이 답이야.'),
          '띠보다 중요한 건 말의 온도야.'], [elemBands])
      },
      'l-timing': {
        id: 'l-timing', shot: 'sky', face: 'r', mood: 'blue',
        chips: ['2027 ' + y27.ganSipsin + ' 운', nxt ? '다음 대운 ' + nxt.ganzi : '대운 전',
          chart.input.gender === 'm' ? '배우자성: 재성' : '배우자성: 관성'],
        lines: bub(timingLines, ['2027 정미년'])
      },
      'l-advice': {
        id: 'l-advice', shot: 'mid', face: 'l', mood: 'sand',
        chips: ['연애 처방', y.elem + ' 기운', '매일 하나'],
        lines: bub(['싸울 때 ' + (prof.siksang >= 2 ? '말이 먼저 나가는 것' : '서운함을 쌓아두는 것') + '만 조심해.',
          '같이 할 규칙 하나만 정해. ' + prof.deepElem.habit + '.'], ['작은 규칙'])
      },
      'l-wed': {
        id: 'l-wed', shot: 'mid', face: 'r', mood: 'gold',
        chips: ['결혼 생활', J.keyword, prof.gwan >= 1 ? '역할 분담' : '둘의 규칙'],
        lines: bub(['일지 ' + J.name + ' 결은 살림에서도 그대로 나와.',
          '규칙 먼저 정하는 쪽이 오래가. 밥 시간, 돈 통장부터.'], [J.keyword])
      },
      'l-som': {
        id: 'l-som', shot: 'close', face: 'r', mood: 'rose',
        chips: ['다가갈 타이밍', c.g.short, '상대 온도'],
        lines: bub(['마음은 소리가 없어도 글자엔 남아.',
          '재촉하지 말고 ' + (prof.siksang >= 2 ? '말보다 행동으로 보여줘.' : '한 번에 하나씩 다가가.')], ['타이밍'])
      },
      'l-reunion': {
        id: 'l-reunion', shot: 'close', face: 'l', mood: 'indigo',
        chips: ['재회', '이별의 원인', TS.weak],
        lines: bub(['이별 원인은 대개 ' + TS.weak + '에서 왔어.',
          prof.jae + prof.gwan > 0 ? '남은 인연 자리가 아직 안 비었어.' : '인연 자리가 비어서 새 사람이 먼저 올 수 있어.'], [TS.weak])
      },
      'l-newface': {
        id: 'l-newface', shot: 'mid', face: 'r', mood: 'dawn',
        chips: ['새 인연', y.elem + ' 기운', prof.elemAnimals[0]],
        lines: bub(['새 인연은 ' + elemBands + ' 쪽에서 와.',
          '옛 사람 붙잡고 있는 동안엔 그 문이 안 열려.'], [elemBands])
      },
      'l-end': {
        id: 'l-end', shot: 'sky', face: 'l', mood: 'rose', impact: 1,
        chips: ['한 줄 정리', J.name + ' 일지', y.elem + ' 기운'],
        lines: bub(['정리하면 ' + J.keyword + ' 결 가진 사람, ' +
          (nowHit ? '2027년이 인연의 문이야.' : nxtHit ? nxt.ganzi + ' 대운이 인연의 문이야.' : '지금은 네 자리 다지는 때야.'),
          '찾지 말고 자리를 만들어.'], ['인연의 문'])
      }
    };

    var order = ({
      'love-main': ['l-seat', 'l-style', 'l-want', 'l-pattern', 'l-match', 'l-timing', 'l-advice', 'l-end'],
      'love-spouse': ['l-seat', 'l-want', 'l-wed', 'l-match', 'l-pattern', 'l-timing', 'l-advice', 'l-end'],
      'love-som': ['l-style', 'l-som', 'l-want', 'l-pattern', 'l-match', 'l-timing', 'l-advice', 'l-end'],
      'love-reunion': ['l-reunion', 'l-pattern', 'l-newface', 'l-match', 'l-timing', 'l-advice', 'l-end']
    })[theme.key] || ['l-seat', 'l-want', 'l-pattern', 'l-match', 'l-timing', 'l-advice', 'l-end'];

    var ask = theme.key === 'love-spouse' ? { 'l-timing': '결혼 시기는?' }
      : theme.key === 'love-som' ? { 'l-timing': '그 사람과 될까?' } : null;
    return assemble(c, map, order, LOVE_ASK, ask);
  }

  /* ---------- 재물·역전 : 새는 구멍 → 재물 그릇 → 맞는 일 → 직장 vs 사업 → 시기 ---------- */
  var MONEY_ASK = {
    'm-habit': '돈 새는 구멍은?',
    'm-leak': '어디서 새는 거야?',
    'm-bowl': '내 재물 그릇은?',
    'm-work': '돈 되는 일은?',
    'm-org': '직장과 사업, 뭐가 맞아?',
    'm-invest': '투자는 해도 될까?',
    'm-timing': '돈은 언제 풀려?',
    'm-advice': '돈 관리 조언 해줘',
    'm-career': '피할 자리는 어디야?',
    'm-jend': '한 줄로 정리해줘',
    'm-end': '한 줄로 정리해줘'
  };

  function moneyBeats(chart, theme) {
    var c = themeCtx(chart, theme);
    var prof = c.prof, DG = prof.deepGan, TS = prof.sipsin, y = c.y;
    var C = prof.count, y27 = c.y27, cur = c.cur;
    var jobs = DG.jobs || [];
    var bowl = C['편재'] > C['정재'] ? '편재가 더 많아서 돈이 크게 돌아 들어오는 그릇이야.'
      : C['정재'] > C['편재'] ? '정재가 더 많아서 차곡차곡 쌓이는 그릇이야.'
        : '정재랑 편재가 반반이라 안정이랑 변동을 같이 가져가.';
    if (prof.jae === 0) bowl = '재성이 원국에 안 드러나서, 관리하는 시스템에서 돈이 모이는 그릇이야.';

    var map = {
      'm-habit': {
        id: 'm-habit', shot: 'mid', face: 'l', mood: 'gold',
        chips: ['돈 모으는 습관', '재성 ' + prof.jae + '개', '새는 곳 ' + y.gisin],
        lines: bub(['돈은 버는 힘보다 막는 힘에서 모여.',
          '네 습관은 ' + prof.deepElem.habit + '. 이거부터 고정해.'], ['막는 힘'])
      },
      'm-leak': {
        id: 'm-leak', shot: 'close', face: 'r', mood: 'crimson',
        chips: ['새는 구멍', '기신 ' + y.gisin, '비겁 ' + prof.bigo + '개'],
        lines: bub(['새는 구멍은 ' + y.gisin + ' 기운 쪽.',
          prof.bigo >= 2 ? '사람 문제로 나가는 돈이 많으니까 보증은 특히 조심해.' : '기분 따라 트는 지출이 구멍이야.'], ['구멍'])
      },
      'm-bowl': {
        id: 'm-bowl', shot: 'sky', face: 'l', mood: 'jade',
        chips: ['재성 ' + prof.jae + '개', '편재 ' + C['편재'], '정재 ' + C['정재']],
        lines: bub([bowl, '재성 ' + prof.jae + '개, 식상 ' + prof.siksang + '개로 보는 그릇이야.'], [y.elem + ' 기운'])
      },
      'm-work': {
        id: 'm-work', shot: 'mid', face: 'r', mood: 'sand',
        chips: jobs.slice(0, 3).concat(['용신 ' + y.elem]),
        lines: bub([jobs.slice(0, 2).join('·') + ' 쪽이 네 자리야.',
          '용신 ' + y.elem + ' 기운 도는 ' + prof.deepElem.jobField + '도 좋아.'], [jobs[0]])
      },
      'm-org': {
        id: 'm-org', shot: 'close', face: 'l', mood: 'violet',
        chips: ['직장 vs 사업', '관성 ' + prof.gwan + '개', chart.strength],
        lines: bub([prof.gwan >= 2 ? '관성이 ' + prof.gwan + '개라 조직에서 자리 잡는 쪽이 편해.'
          : prof.gwan === 0 ? '관성이 없으니까 남 밑에 오래 있기는 답답한 팔자야.'
            : '관성이 적당해서 조직이든 독립이든 골라도 돼.',
        chart.strength === '신강' ? '밀 힘은 있으니까 사람 쓰는 법이랑 돈 관리부터 배워.' : '혼자 다 떠안지 말고 동료랑 시스템부터 만들어.'], ['독립'])
      },
      'm-invest': {
        id: 'm-invest', shot: 'mid', face: 'r', mood: 'blue',
        chips: ['투자 성향', '기신 ' + y.gisin, y.group === '재성' ? '내 수입원' : '분산'],
        lines: bub([y.group === '재성' ? '용신이 재성이라 네가 만든 수입원이 답이야.' : '모르는 자산은 비중을 확 줄여.',
          '투자는 ' + c.g.short + ' 기운대로. ' + (prof.siksang >= 2 ? '기세 타는 승부가 제일 위험해.' : '오래 볼 수 있는 것만 담아.')], ['투자'])
      },
      'm-timing': {
        id: 'm-timing', shot: 'sky', face: 'l', mood: 'night',
        chips: ['2027 ' + y27.ganzi, y27.ganSipsin + ' 운', cur ? '대운 ' + cur.ganzi : '대운 전'],
        lines: bub([cur ? (prof.daeunTalk[cur.ganSipsin] || '지금 ' + cur.ganzi + ' 대운 흐름이야.') : '아직 대운 전. 지금은 기반 다지는 때야.',
          '2027년은 ' + y27.ganSipsin + ' 운. ' + money27Line(y27)], ['2027년'])
      },
      'm-move': {
        id: 'm-move', shot: 'mid', face: 'r', mood: 'blue',
        chips: ['움직일 때', '버틸 때', '2027 ' + y27.ganzi],
        lines: bub(['움직이는 때는 ' + (cur ? cur.ganSipsin + ' 대운 끝나기 전' : '대운 바뀌는 해') + '이야.',
          '2027년은 ' + (y27.ganSipsin === '정관' || y27.ganSipsin === '편관' ? '자리가 오르니까 옮길 명분이 생겨.' : '준비 마치고 판 저울질하기 좋은 해야.')], ['움직이는 때'])
      },
      'm-career': {
        id: 'm-career', shot: 'close', face: 'r', mood: 'sand',
        chips: ['피할 자리', '성공 환경', y.elem + ' 기운'],
        lines: bub(['연봉보다 환경부터 봐.',
          '네가 지치는 자리는 ' + prof.gisinDeep.avoidPattern + ' 쪽이야.'], ['환경'])
      },
      'm-jend': {
        id: 'm-jend', shot: 'sky', face: 'l', mood: 'jade', impact: 1,
        chips: ['한 줄 정리', jobs[0], chart.strength],
        lines: bub(['정리하면 ' + jobs[0] + ' 쪽에서 ' + c.g.strength + '이 터지는 사주야.',
          prof.gwan >= 1 ? '조직에서 자리 밟은 뒤에 움직여.' : '내 이름 건 일로 바로 나가.'], [jobs[0]])
      },
      'm-advice': {
        id: 'm-advice', shot: 'mid', face: 'r', mood: 'jade',
        chips: ['통장 셋', '자동이체', y.gisin + ' 지출 상한'],
        lines: bub(['생활비·비상금·투자, 통장 셋으로 나눠.',
          y.gisin + ' 기운 키우는 지출엔 상한 걸어.'], ['통장 셋'])
      },
      'm-end': {
        id: 'm-end', shot: 'sky', face: 'l', mood: 'gold', impact: 1,
        chips: ['한 줄 정리', '재물 그릇', '재성 ' + prof.jae + '개'],
        lines: bub(['정리하면 ' + (prof.jae === 0 ? '막는 힘' : '한 우물') + '에서 돈이 모이는 사주야.',
          prof.gwan >= 1 ? '조직에서 자리 밟으며 모아.' : '내 이름 건 일에서 단가를 올려.'], ['한 우물'])
      }
    };

    var order = ({
      'money-main': ['m-habit', 'm-leak', 'm-bowl', 'm-invest', 'm-timing', 'm-advice', 'm-end'],
      'money-job': ['m-work', 'm-org', 'm-career', 'm-bowl', 'm-timing', 'm-jend'],
      'money-move': ['m-timing', 'm-move', 'm-org', 'm-work', 'm-career', 'm-jend'],
      'money-side': ['m-habit', 'm-leak', 'm-bowl', 'm-org', 'm-timing', 'm-advice', 'm-end']
    })[theme.key] || ['m-habit', 'm-leak', 'm-bowl', 'm-invest', 'm-timing', 'm-advice', 'm-end'];

    var ask = theme.key === 'money-move' ? { 'm-timing': '지금 움직여도 될까?', 'm-move': '언제가 좋을까?' }
      : theme.key === 'money-job' ? { 'm-timing': '언제 옮기는 게 좋아?' }
        : theme.key === 'money-side' ? { 'm-org': '혼자 벌어도 될까?' } : null;
    return assemble(c, map, order, MONEY_ASK, ask);
  }

  /* ---------- 팩폭·마라맛 : 내면 → 급소 → 새는 습관 → 멘탈 → 반전 무기 ---------- */
  var PACKPOK_ASK = {
    'p-inner': '내 속마음은?',
    'p-caution': '내 급소가 뭐야?',
    'p-drain': '뭐가 발목 잡아?',
    'p-mental': '멘탈 관리법은?',
    'p-weapon': '내 반전 무기는?',
    'p-fix': '한 줄 처방 해줘',
    'p-relation': '인간관계 패턴은?',
    'p-end': '한 줄로 정리해줘'
  };

  function packpokBeats(chart, theme) {
    var c = themeCtx(chart, theme);
    var prof = c.prof, DG = prof.deepGan, TS = prof.sipsin, y = c.y;
    var EI = prof.elementInfo;

    var map = {
      'p-inner': {
        id: 'p-inner', shot: 'close', face: 'l', mood: 'violet',
        chips: ['내면', DG.words[0], DG.words[1]],
        lines: bub(['사람들이 보는 너랑 네 속은 달라. ' + DG.talk,
          DG.words[0] + ' 쪽이 진짜 너야.'], ['속'])
      },
      'p-caution': {
        id: 'p-caution', shot: 'mid', face: 'r', mood: 'crimson', impact: 1,
        chips: ['급소', TS.weak, DG.words[2]],
        lines: bub(['제일 조심할 흠은 ' + TS.weak + '.',
          '이게 나오는 순간 판이 뒤집혀. 사람도 돈도.'], [TS.weak])
      },
      'p-drain': {
        id: 'p-drain', shot: 'close', face: 'l', mood: 'gold',
        chips: ['새는 습관', TS.weak, '기신 ' + y.gisin],
        lines: bub(['무기 깎아먹는 습관은 ' + prof.gisinDeep.avoidPattern + '.',
          '그게 ' + TS.weak + '을 키워.'], [TS.weak])
      },
      'p-mental': {
        id: 'p-mental', shot: 'sky', face: 'r', mood: 'jade',
        chips: ['멘탈 관리', '용신 ' + y.elem, EI.color],
        lines: bub(['멘탈은 ' + EI.activity + ' 같은 걸로 몸부터 움직이는 게 답이야.',
          '색은 ' + EI.color + ', 방향은 ' + EI.place + '.'], [EI.color])
      },
      'p-weapon': {
        id: 'p-weapon', shot: 'mid', face: 'l', mood: 'dawn', impact: 1,
        chips: ['반전 무기', c.g.short, DG.words[0]],
        lines: bub(['반전 무기는 ' + c.g.strength + '.',
          '이건 만드는 게 아니라 이미 손에 있는 도구야.'], [c.g.strength])
      },
      'p-fix': {
        id: 'p-fix', shot: 'mid', face: 'r', mood: 'sand',
        chips: ['한 줄 처방', y.elem + ' 기운', '매일 하나'],
        lines: bub(['한 줄 처방은 이거야. ' + prof.deepElem.habit + '.',
          '이거 하나만 지켜도 절반은 개운돼.'], ['개운'])
      },
      'p-relation': {
        id: 'p-relation', shot: 'mid', face: 'l', mood: 'rose',
        chips: ['인간관계', c.ji.keyword, '갈등 포인트'],
        lines: bub(['가까운 사람한테 특히 세게 나와.',
          '말의 온도부터 낮춰. ' + c.ji.keyword + ' 결이라 선 넘으면 바로 티 나.'], ['관계'])
      },
      'p-end': {
        id: 'p-end', shot: 'sky', face: 'r', mood: 'violet', impact: 1,
        chips: ['한 줄 정리', TS.weak, DG.words[0]],
        lines: bub(['정리하면 ' + TS.weak + '만 피하면 ' + DG.words[0] + '이 살아나.',
          '성격 고치지 말고 상황을 피해.'], [TS.weak])
      }
    };

    var order = ({
      'packpok-main': ['p-inner', 'p-caution', 'p-drain', 'p-mental', 'p-weapon', 'p-fix', 'p-end'],
      'packpok-weapon': ['p-weapon', 'p-inner', 'p-caution', 'p-drain', 'p-mental', 'p-fix', 'p-end'],
      'packpok-relation': ['p-relation', 'p-inner', 'p-caution', 'p-drain', 'p-mental', 'p-fix', 'p-end']
    })[theme.key] || ['p-inner', 'p-caution', 'p-drain', 'p-mental', 'p-weapon', 'p-fix', 'p-end'];

    return assemble(c, map, order, PACKPOK_ASK);
  }

  /* ---------- 2027·케미 : 2027 세운 → 대운 → 상·하반기 → 돈·인연 ---------- */
  var NEWYEAR_CUT_ASK = {
    'n-seun': '2027 총운부터',
    'n-daeun': '대운은 어떻게 흘러?',
    'n-half': '상·하반기 흐름은?',
    'n-money': '2027 돈은?',
    'n-love': '2027 인연은?',
    'n-advice': '2027 개운 팁은?',
    'n-end': '한 줄로 정리해줘'
  };

  function newyearCuts(chart, theme) {
    var c = themeCtx(chart, theme);
    var prof = c.prof, y = c.y, y27 = c.y27, cur = c.cur, nxt = c.nxt, EI = prof.elementInfo;
    var loveHit = loveHit27(chart, y27);

    var map = {
      'n-seun': {
        id: 'n-seun', shot: 'close', face: 'r', mood: 'gold',
        chips: ['2027 정미', y27.ganSipsin + ' 운', y27.jiSipsin + ' 운'],
        lines: bub(['2027년은 정미(丁未)년, ' + y27.ganSipsin + ' 운이 들어오는 해야.',
          '작은 불이 흙을 데우는 해라서, 크게 터지기보다 익히는 쪽이 맞아.'], ['2027년'])
      },
      'n-daeun': {
        id: 'n-daeun', shot: 'sky', face: 'l', mood: 'indigo',
        chips: [cur ? '대운 ' + cur.ganzi : '대운 전', nxt ? '다음 ' + nxt.ganzi : '다음 판', chart.daeun.dirText + ' 대운'],
        lines: bub([cur ? '지금은 ' + cur.ganzi + ' 대운, ' + cur.ganSipsin + ' 흐름이야.' : '아직 대운 전이야.',
          nxt ? '다음 판은 ' + nxt.startAge + '세 ' + nxt.ganzi + ' 대운에 열려.' : '10년마다 판 바뀌니까 조급해하지 마.'], [nxt ? nxt.ganzi : ''])
      },
      'n-half': {
        id: 'n-half', shot: 'mid', face: 'l', mood: 'jade',
        chips: ['상반기 실행', '하반기 정리', '2027 흐름'],
        lines: bub(['상반기 1~3월은 준비, 4~6월은 실행이야.',
          '하반기 7~9월은 결과, 10~12월은 정리. 입춘(2/4) 지나며 판이 바뀌어.'], ['입춘'])
      },
      'n-money': {
        id: 'n-money', shot: 'close', face: 'r', mood: 'sand',
        chips: ['2027 재물', y27.ganSipsin, y27.jiSipsin],
        lines: bub(['2027년은 ' + y27.ganSipsin + ' 운. ' + money27Line(y27),
          '지지 ' + y27.jiSipsin + ' 기운도 같이 와.'], ['2027년'])
      },
      'n-love': {
        id: 'n-love', shot: 'mid', face: 'l', mood: 'rose',
        chips: ['2027 인연', y27.ganSipsin, '배우자성 ' + (chart.input.gender === 'm' ? '재성' : '관성')],
        lines: loveHit
          ? bub(['2027년은 인연의 문이 열리는 해야.', '나가는 자리 만들면 사람이 따라와.'], ['인연의 문'])
          : bub(['2027년은 인연의 문이 크게 안 열려.', '내 자리 다지면 만남의 질이 달라져.'], ['인연'])
      },
      'n-advice': {
        id: 'n-advice', shot: 'mid', face: 'r', mood: 'jade',
        chips: ['개운', y.elem + ' 기운', EI.color],
        lines: bub(['개운은 거창할 거 없어. 색은 ' + EI.color + ', 방향은 ' + EI.place + '.',
          '하루에 하나면 충분해.'], [EI.color])
      },
      'n-end': {
        id: 'n-end', shot: 'sky', face: 'l', mood: 'dawn', impact: 1,
        chips: ['한 줄 정리', y27.ganzi + '년', y.elem + ' 기운'],
        lines: bub(['정리하면 ' + y.elem + ' 기운 키우는 해야.',
          '상반기에 벌이고 하반기에 매듭지어.'], [y.elem + ' 기운'])
      }
    };

    var order = ({
      'newyear-main': ['n-seun', 'n-half', 'n-money', 'n-love', 'n-advice', 'n-end'],
      'newyear-daeun': ['n-daeun', 'n-seun', 'n-half', 'n-money', 'n-advice', 'n-end']
    })[theme.key] || ['n-seun', 'n-half', 'n-money', 'n-love', 'n-advice', 'n-end'];

    var ask = theme.key === 'newyear-daeun' ? { 'n-seun': '2027년은 어때?' } : null;
    return assemble(c, map, order, NEWYEAR_CUT_ASK, ask);
  }

  var FLOW_OF_CAT = { love: loveBeats, money: moneyBeats, packpok: packpokBeats, newyear: newyearCuts };

  /* 테마 카테고리별 전용 대본으로 갈라보내고, 정통·총운은 기존 코스로 */
  function indexBeats(chart, themeKey) {
    var T = global.Themes;
    var theme = themeKey && T && T.map[themeKey] ? T.map[themeKey] : null;
    var flow = theme && FLOW_OF_CAT[theme.cat];
    if (flow) {
      try {
        var beats = flow(chart, theme);
        if (beats && beats.length) {
          return { cast: CAST_OF_CAT[theme.cat] || 'doryeong', role: theme.catLabel, beats: beats };
        }
      } catch (err) {
        if (global.console && global.console.error) global.console.error('[story:theme]', err);
      }
    }
    return indexBeatsJeontong(chart, themeKey);
  }

  /* ---------- 대화 대본 만들기 : 궁합 ---------- */
  var SAENG = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };
  var GEUK = { '목': '토', '화': '금', '토': '수', '금': '목', '수': '화' };
  function iya(word) { return String(word || '') + (hasJong(word) ? '이야' : '야'); }

  function ganRel(a, b) {
    var ea = a.dayMaster.elem, eb = b.dayMaster.elem;
    if (Math.abs(a.dayMaster.gan - b.dayMaster.gan) === 5) return 'hap';
    if (ea === eb) return 'same';
    if (SAENG[ea] === eb) return 'saeng_ab';
    if (SAENG[eb] === ea) return 'saeng_ba';
    if (GEUK[ea] === eb) return 'geuk_ab';
    return 'geuk_ba';
  }

  var COMPAT_ASK = {
    score: '궁합 점수가 궁금해',
    spark: '어디서 끌렸는지',
    heart: '속마음이 궁금해',
    balance: '채워주는 기운은?',
    life: '같이 살면 어떨까',
    clash: '갈등 피하는 법은?',
    keep: '오래 가는 비결은?',
    year2027: '2027 둘의 흐름은?'
  };

  function compatBeats(a, b, r) {
    var F = global.Fortune;
    if (!F || !r || !a || !b) return null;
    var ga = F.GAN[a.dayMaster.gan], gb = F.GAN[b.dayMaster.gan];
    var Ji = F.JI;
    var ja = a.pillars.day.ji, jb = b.pillars.day.ji;
    var nmA = a.input.name || '첫 번째 분';
    var nmB = b.input.name || '두 번째 분';
    var ilA = a.dayMaster.ilju, ilB = b.dayMaster.ilju;
    var yA = a.years[1], yB = b.years[1];
    var secs = r.byKey || {};
    function say(k, i) {
      var s = secs[k] || {};
      var arr = s.say && s.say.length ? s.say : (s.dosa || []);
      return arr[i] || arr[0] || '';
    }
    function chips(k) { return ((secs[k] && secs[k].chips) || []).slice(0, 4); }
    var gs = r.gauges || [];
    var rel = ganRel(a, b);
    var reads = Math.max(1, Math.round((r.totalChars || 0) / 480));
    var relLine = {
      hap: '설명하기 어려운 끌림이 먼저 와. 처음인데도 오래 안 사람처럼 말이 이어져.',
      same: '거울 보는 셈이야. 편한 만큼 같은 데서 같이 넘어져.',
      saeng_ab: nmA + ' 기운이 ' + eul(nmB) + ' 살리는 자리야. 먼저 다가가는 쪽이 정해져 있어.',
      saeng_ba: nmB + ' 기운이 ' + eul(nmA) + ' 살리는 자리야. ' + nmB + ' 쪽이 먼저 마음을 열어.',
      geuk_ab: nmA + ' 기운이 ' + eul(nmB) + ' 누르는 자리야. 그 다름이 끌림이 되려면 시간이 걸려.',
      geuk_ba: nmB + ' 기운이 ' + eul(nmA) + ' 누르는 자리야. 처음엔 답답하게 느껴질 수 있어.'
    }[rel];

    var beats = [
      {
        id: 'hello', shot: 'mid', face: 'l', mood: 'rose',
        ask: null,
        chips: [ilA + ' · ' + ilB, a.dayMaster.animal + '띠 · ' + b.dayMaster.animal + '띠', '두 사람의 케미'],
        lines: bub([
          '어서 와, ' + nmA + ' ' + nmB + '. 두 사람 글자 나란히 놓아봤어.',
          '오늘은 인연 자리부터 갈게. 궁금한 데부터 물어봐.'
        ], [nmA, nmB, '인연 자리'])
      },
      {
        id: 'score', shot: 'close', face: 'r', mood: 'gold', impact: 1,
        ask: COMPAT_ASK.score,
        chips: [r.score + '점', r.grade, '끌림 ' + (gs[0] ? gs[0].value : '-'), '안정 ' + (gs[3] ? gs[3].value : '-')],
        lines: bub([
          r.score + '점, ' + r.grade + '. 두 사람 자리는 ' + iya(r.relName) + '.',
          '끌림 ' + (gs[0] ? gs[0].value : 0) + ', 대화 ' + (gs[1] ? gs[1].value : 0) +
            ', 안정 ' + (gs[3] ? gs[3].value : 0) + '. 숫자보다 어디서 어긋나는지가 중요해.'
        ], [r.score + '점', r.grade, r.relName])
      },
      {
        id: 'spark', shot: 'mid', face: 'l', mood: 'dawn',
        ask: COMPAT_ASK.spark,
        chips: [ga.short + ' × ' + gb.short, '음양 ' + (a.dayMaster.yang === b.dayMaster.yang ? '같음' : '다름')].concat(chips('spark').slice(1, 3)),
        lines: bub([
          ga.short === gb.short
            ? '첫인상은 같은 ' + ga.short + ' 기운끼리라 닮은 점이 먼저 보여.'
            : '첫인상은 ' + ga.short + ' 기운과 ' + gb.short + ' 기운의 만남에서 갈려.',
          relLine
        ], [ga.short, gb.short, '끌림'])
      },
      {
        id: 'heart', shot: 'close', face: 'r', mood: 'violet',
        ask: COMPAT_ASK.heart,
        chips: chips('heart'),
        lines: bub([
          '겉과 속마음 사이는 ' + Ji[ja].name + ' × ' + Ji[jb].name + ' 자리에서 갈려.',
          ja === jb
            ? '둘 다 같은 자리라 서운함도 같은 데서 생겨. 그때 바로 말해.'
            : '표현 온도가 달라서, 서운함 쌓이기 전에 말로 확인하는 게 약이야.'
        ], ['속마음', Ji[ja].name, Ji[jb].name])
      },
      {
        id: 'balance', shot: 'sky', face: 'l', mood: 'jade',
        ask: COMPAT_ASK.balance,
        chips: chips('balance'),
        lines: bub([
          '두 사람 다 ' + (a.minElem === b.minElem ? a.minElem : a.minElem + '·' + b.minElem) + ' 기운이 제일 얇아.',
          say('balance', 1)
        ], [(a.minElem === b.minElem ? a.minElem : a.minElem + '·' + b.minElem) + ' 기운'])
      },
      {
        id: 'life', shot: 'mid', face: 'r', mood: 'sand',
        ask: COMPAT_ASK.life,
        chips: chips('life'),
        lines: bub([
          '연애의 온도랑 살림은 달라.',
          say('life', 1)
        ], ['살림'])
      },
      {
        id: 'clash', shot: 'close', face: 'l', mood: 'crimson', impact: 1,
        ask: COMPAT_ASK.clash,
        chips: chips('clash'),
        lines: bub([
          '싸우는 건 사건이 아니라 말의 순서야.',
          say('clash', 1)
        ], ['말의 순서'])
      },
      {
        id: 'keep', shot: 'mid', face: 'r', mood: 'blue',
        ask: COMPAT_ASK.keep,
        chips: chips('remedy'),
        lines: bub([
          '오래 가는 비결은 큰 사랑보다 작은 규칙이야.',
          say('remedy', 1)
        ], ['작은 규칙'])
      },
      {
        id: 'year2027', shot: 'sky', face: 'l', mood: 'night',
        ask: COMPAT_ASK.year2027,
        chips: ['2027 ' + yA.ganzi, nmA + ' ' + yA.ganSipsin, nmB + ' ' + yB.ganSipsin],
        lines: bub([
          '2027년 정미(丁未). ' + neun(nmA) + ' ' + yA.ganSipsin + ', ' + neun(nmB) + ' ' + yB.ganSipsin + ' 운이야.',
          say('year', 1)
        ], ['정미(丁未)', yA.ganSipsin, yB.ganSipsin])
      },
      {
        id: 'closing', shot: 'mid', face: 'r', mood: 'rose', impact: 1,
        chips: ['심층 리포트 ' + (r.totalChars || 0).toLocaleString('ko-KR') + '자', '읽는 시간 약 ' + reads + '분', '네 가지 지표'],
        lines: bub([
          '여기까지가 두 사람 큰 그림이야.',
          '더 깊은 건 아래 전체 리포트에 담아뒀어. 점수보다 둘이 그리는 날이 더 중요해.'
        ], ['전체 리포트']),
        actions: [
          { label: '전체 리포트 펼치기', run: 'report' },
          { label: '궁합 공유', run: 'share' },
          { label: '처음부터 다시', run: 'again' }
        ]
      }
    ];

    return { cast: 'seonnyeo', beats: beats };
  }

  /* ---------- 대화 대본 만들기 : 2027 신년운세 ---------- */
  var NEWYEAR_ASK = {
    seun: '2027 총운부터 볼래',
    first: '상반기 흐름은?',
    second: '하반기 흐름은?',
    money: '2027 돈은?',
    love: '2027 인연은?',
    health: '건강은 조심할 때?',
    calendar: '가장 조심할 달은?',
    remedy: '2027 개운 팁은?'
  };

  function monthsLine(list, suffix) {
    if (!list || !list.length) return '';
    var nums = list.map(function (m) { return m.m !== undefined ? m.m : m; });
    return nums.join('·') + (suffix || '월');
  }

  function newyearBeats(chart, r) {
    var F = global.Fortune;
    if (!F || !r || !chart) return null;
    var y27 = chart.years[1];
    var secs = r.byKey || {};
    function say(k, i) {
      var s = secs[k] || {};
      var arr = s.say && s.say.length ? s.say : (s.dosa || []);
      return arr[i] || arr[0] || '';
    }
    function chips(k) { return ((secs[k] && secs[k].chips) || []).slice(0, 4); }
    var good = r.goodMonths || [], money = r.moneyMonths || [], spend = r.spendMonths || [];
    var love = r.loveMonths || [], clash = r.clashMonths || [];
    var goodFirst = good.filter(function (m) { return m.m >= 2 && m.m <= 6; });
    var clashSecond = clash.filter(function (m) { return m.m >= 7; });
    var reads = Math.max(1, Math.round((r.totalChars || 0) / 480));

    var beats = [
      {
        id: 'hello', shot: 'mid', face: 'l', mood: 'night',
        ask: null,
        chips: ['2027 정미', y27.ganSipsin + ' 운', y27.jiSipsin + ' 운', '흐름 ' + r.index + '점'],
        lines: bub([
          (chart.input.name ? '어서 와, ' + chart.input.name + '.' : '어서 와.'),
          '여덟 글자에 2027 정미(丁未)년 얹어봤어. ' + chart.dayMaster.ilju + ' 일주, ' + chart.strength + ' 사주고.'
        ], [chart.input.name || '', '2027 정미(丁未)', chart.dayMaster.ilju, chart.strength])
      },
      {
        id: 'seun', shot: 'close', face: 'r', mood: 'gold',
        ask: NEWYEAR_ASK.seun,
        chips: chips('seun'),
        lines: bub([say('seun', 0), say('seun', 1)], ['정미년', y27.ganSipsin, '흐름'])
      },
      {
        id: 'first', shot: 'mid', face: 'l', mood: 'jade',
        ask: NEWYEAR_ASK.first,
        chips: ['1~3월 준비', '4~6월 실행'].concat(goodFirst.length ? [monthsLine(goodFirst) + ' 힘'] : []),
        lines: bub([
          '상반기는 1~3월 준비, 4~6월 실행. 입춘(2월 4일) 지나며 판이 바뀌어.',
          goodFirst.length ? monthsLine(goodFirst) + '에 힘이 실리니까 미뤄둔 일을 그때 꺼내.'
            : '힘 실리는 달이 적으니까, 하던 일 놓지 않는 게 이기는 길이야.'
        ], ['입춘(2월 4일)'].concat(goodFirst.length ? [monthsLine(goodFirst)] : []))
      },
      {
        id: 'second', shot: 'mid', face: 'r', mood: 'indigo',
        ask: NEWYEAR_ASK.second,
        chips: ['7~9월 결과', '10~12월 정리'].concat(clashSecond.length ? [monthsLine(clashSecond) + ' 주의'] : []),
        lines: bub([
          '하반기는 상반기에 벌인 일의 결과가 드러나는 때야.',
          clashSecond.length ? monthsLine(clashSecond) + '은 충이 걸리니까 큰 결정 피하고, 입동(11월 7일)부터 정리해.'
            : '입추(8월 7일)에 결과 확인하고, 입동(11월 7일)부터 정리랑 결산이야.'
        ], ['입추(8월 7일)', '입동(11월 7일)'].concat(clashSecond.length ? [monthsLine(clashSecond)] : []))
      },
      {
        id: 'money', shot: 'close', face: 'l', mood: 'sand',
        ask: NEWYEAR_ASK.money,
        chips: chips('money'),
        lines: bub([
          (money.length ? '돈은 ' + monthsLine(money) + '에 물길이 트여. ' : '올해는 돈이 크게 트이는 달이 적어. ') +
            (spend.length ? monthsLine(spend) + '은 지갑 조심해.' : '새는 곳 막는 게 먼저야.'),
          say('money', 1)
        ], [money.length ? monthsLine(money) : '물길', spend.length ? monthsLine(spend) : '지갑'])
      },
      {
        id: 'love', shot: 'mid', face: 'r', mood: 'rose',
        ask: NEWYEAR_ASK.love,
        chips: chips('love'),
        lines: bub([
          love.length ? monthsLine(love) + '에 인연의 문이 열려.' : '인연의 문은 크게 안 열리는 해야.',
          say('love', 1)
        ], love.length ? [monthsLine(love)] : ['인연'])
      },
      {
        id: 'health', shot: 'close', face: 'l', mood: 'crimson',
        ask: NEWYEAR_ASK.health,
        chips: chips('health'),
        lines: bub([
          '2027년은 건강이 운의 바탕이 되는 해야.',
          say('health', 1)
        ], ['건강'])
      },
      {
        id: 'calendar', shot: 'sky', face: 'r', mood: 'blue',
        ask: NEWYEAR_ASK.calendar,
        chips: [(good.length ? '힘 실리는 달 ' + monthsLine(good, '') : '힘 실리는 달 적음'),
          (clash.length ? '주의 ' + monthsLine(clash, '') : '주의 달 적음'),
          (money.length ? '돈 ' + monthsLine(money, '') : '돈 달 적음')],
        lines: bub([
          (good.length ? monthsLine(good) + '에 힘이 실리고, ' : '') + (clash.length ? monthsLine(clash) + '은 큰 결정 피할 달이야.' : '큰 충돌 없이 지나가는 해야.'),
          say('calendar', 1)
        ], good.length ? [monthsLine(good)] : [])
      },
      {
        id: 'remedy', shot: 'mid', face: 'l', mood: 'jade',
        ask: NEWYEAR_ASK.remedy,
        chips: ['용신 ' + chart.yongsin.elem, '개운 ' + chart.yongsin.elem + ' 기운', '잠 7시간'],
        lines: bub([
          '개운은 거창할 거 없어. 색이랑 방향 하나면 돼.',
          say('health', 1)
        ], [chart.yongsin.elem + ' 기운'])
      },
      {
        id: 'closing', shot: 'mid', face: 'r', mood: 'dawn', impact: 1,
        chips: ['심층 리포트 ' + (r.totalChars || 0).toLocaleString('ko-KR') + '자', '읽는 시간 약 ' + reads + '분', '12개월 캘린더'],
        lines: bub([
          '여기까지가 2027년 큰 흐름이야.',
          '달마다 할 일이랑 개운법은 아래 전체 리포트에 자세히 담아뒀어.'
        ], ['전체 리포트']),
        actions: [
          { label: '전체 리포트 펼치기', run: 'report' },
          { label: '2027 운세 공유', run: 'share' },
          { label: '처음부터 다시', run: 'again' }
        ]
      }
    ];

    return { cast: 'chic', beats: beats };
  }

  /* ---------- 웹툰 컷 렌더 · 진행 ---------- */
  function mount(opts) {
    var host = opts.host;
    if (!host) return null;
    var beats = (opts.beats || []).filter(function (b) { return b; });
    if (!beats.length) return null;
    var cast = CASTS[opts.cast] || CASTS.doryeong;
    var byId = {};
    beats.forEach(function (b) { byId[b.id] = b; });
    var order = beats.map(function (b) { return b.id; });
    var reduced = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var idx = 0, visited = {}, timer = null, pending = null, impactTimer = null;

    host.innerHTML =
      '<div class="wt">' +
        '<div class="wt-cut" id="wt-cut" data-shot="mid" data-mood="night" role="group" ' +
          'aria-label="웹툰 컷 — 화면을 누르면 다음 컷">' +
          '<div class="wt-art" aria-hidden="true">' +
            '<span class="wt-sky"></span>' +
            '<span class="wt-glow"></span>' +
            '<span class="wt-ridge r1"></span><span class="wt-ridge r2"></span>' +
            '<span class="wt-beams"></span>' +
            '<span class="wt-speck s1"></span><span class="wt-speck s2"></span><span class="wt-speck s3"></span>' +
          '</div>' +
          '<canvas class="wt-fx" id="wt-fx" aria-hidden="true"></canvas>' +
          '<div class="wt-figure">' +
            '<img class="wt-char" data-layer="a" id="wt-char" style="opacity:1" src="' + cast.poses.base + '" alt="' + esc(cast.alt) + '" ' +
              'width="660" height="880" decoding="async" fetchpriority="high">' +
            '<img class="wt-char" data-layer="b" src="' + cast.poses.base + '" alt="" aria-hidden="true" ' +
              'width="660" height="880" decoding="async">' +
          '</div>' +
          '<canvas class="wt-fx-front" id="wt-fx-front" aria-hidden="true"></canvas>' +
          '<span class="wt-grade" aria-hidden="true"></span>' +
          '<span class="wt-fade" aria-hidden="true"></span>' +
          '<span class="wt-bar"><i id="wt-fill"></i></span>' +
          '<button type="button" class="wt-back" id="wt-back" aria-label="이전 컷 다시 보기">‹</button>' +
          '<span class="wt-step"><b id="wt-cur">1</b><i>/</i><span id="wt-total">' + beats.length + '</span></span>' +
          '<span class="wt-cue" id="wt-cue" aria-hidden="true">▸</span>' +
          '<div class="wt-dlg" id="wt-dlg">' +
            '<div class="wt-dlg-who"><b>' + esc(cast.name) + '</b><span>' + esc(opts.role || cast.role) + '</span></div>' +
            '<div class="wt-lines" id="wt-lines" aria-live="polite"></div>' +
          '</div>' +
        '</div>' +
        '<div class="wt-said" id="wt-said" aria-hidden="true"></div>' +
        '<div class="wt-acts">' +
          '<button type="button" class="wt-next" id="wt-next">다음 컷 <span aria-hidden="true">→</span></button>' +
          '<div class="wt-jumps" id="wt-jumps"></div>' +
        '</div>' +
      '</div>';

    var $ = function (s) { return host.querySelector(s); };
    var cutEl = $('#wt-cut'), linesEl = $('#wt-lines'), dlgEl = $('#wt-dlg');
    var saidEl = $('#wt-said'), cueEl = $('#wt-cue'), nextEl = $('#wt-next'), jumpsEl = $('#wt-jumps');

    /* 사용자 말 — 자리를 늘 잡아두고 투명도만 바꿔서 컷 높이가 흔들리지 않게 */
    function setSaid(text) {
      if (!saidEl) return;
      if (text) {
        saidEl.textContent = '“' + text + '”';
        saidEl.classList.add('is-on');
        saidEl.setAttribute('aria-hidden', 'false');
      } else {
        saidEl.classList.remove('is-on');
        saidEl.setAttribute('aria-hidden', 'true');
      }
    }

    /* 표정 3종은 미리 받아둔다. 캐릭터는 <img> 두 겹을 겹쳐 두고 opacity 로만 크로스페이드한다.
       같은 표정이면 노드를 아예 건드리지 않고, 바뀔 때만 새 겹을 디코드한 뒤 280ms 로 겹쳐 넘긴다.
       넘기는 동안 앞 겹은 opacity 1 로 비켜서 있으므로 중간에 화면이 어두워지지 않는다. */
    var layers = [$('#wt-char'), host.querySelector('.wt-char[data-layer="b"]')];
    var activeLayer = 0;
    var curExpr = 'base';
    var firstPaint = true;
    var fadeTimer = null;
    Object.keys(cast.poses || {}).forEach(function (k) {
      var im = new global.Image();
      im.src = cast.poses[k];
    });
    function setExpr(expr, animate) {
      var key = cast.poses && cast.poses[expr] ? expr : 'base';
      if (key === curExpr) return;
      curExpr = key;
      var src = cast.poses[key];
      var cur = layers[activeLayer];
      if (!animate || reduced) {
        clearTimeout(fadeTimer);
        cur.setAttribute('src', src);
        cur.setAttribute('alt', cast.alt || '');
        cur.style.opacity = '1';
        cur.style.zIndex = '2';
        var other = layers[activeLayer ? 0 : 1];
        other.style.opacity = '0';
        return;
      }
      var nextIdx = activeLayer ? 0 : 1;
      var next = layers[nextIdx];
      next.setAttribute('src', src);
      next.setAttribute('alt', cast.alt || '');
      next.removeAttribute('aria-hidden');
      var reveal = function () {
        clearTimeout(fadeTimer);
        /* 새 겹을 먼저 0 으로 내려 둔 뒤(트랜지션 없이) 다음 프레임에 1 로 올린다 */
        next.style.transition = 'none';
        next.style.opacity = '0';
        void next.offsetWidth;
        next.style.transition = '';
        cur.style.zIndex = '1';
        next.style.zIndex = '2';
        cur.style.opacity = '1';
        activeLayer = nextIdx;
        global.requestAnimationFrame(function () { next.style.opacity = '1'; });
        /* 앞 겹이 다 덮인 뒤에야 뒤 겹을 숨간다 (중간 밝기 빠짐 없이) */
        fadeTimer = setTimeout(function () {
          if (layers[activeLayer] !== next) return;
          cur.style.opacity = '0';
          cur.setAttribute('aria-hidden', 'true');
        }, 300);
      };
      if (next.decode) next.decode().then(reveal, reveal);
      else reveal();
    }

    /* 2.5D — 마우스·자이로·스크롤·대기 미세 움직임으로 컷에 깊이를 준다 */
    if (global.FX && global.FX.tilt) global.FX.tilt(cutEl);

    /* 대사창 — 세 줄이면 얼굴을 가리지 않게 글자를 줄인다 */
    function fitLines() {
      if (!dlgEl || !linesEl) return;
      var fs = cutEl.clientWidth >= 400 ? 14.6 : 13.8, guard = 0;
      dlgEl.style.height = 'auto';
      var chrome = dlgEl.offsetHeight - linesEl.offsetHeight;   /* 이름줄·여백 */
      var limit = cutEl.clientHeight * 0.36 - chrome;
      linesEl.style.setProperty('--dlg-fs', fs + 'px');
      while (linesEl.offsetHeight > limit && fs > 11.4 && guard++ < 18) {
        fs -= 0.3;
        linesEl.style.setProperty('--dlg-fs', fs + 'px');
      }
    }

    /* 대사가 바뀌면 높이는 240ms 로만 늘이고 줄인다 — 창 위쪽이 뚝 튀지 않게 */
    var dlgTimer = null;
    function renderLines(lines, animate) {
      if (!lines || !lines.length) lines = ['자세한 풀이는 아래 리포트에 담아뒀어.'];
      clearTimeout(dlgTimer);
      var prevH = dlgEl ? dlgEl.offsetHeight : 0;
      linesEl.innerHTML = (lines || []).map(function (line, i) {
        return '<p class="wt-line' + (animate && !reduced ? ' pop' : '') + '" style="--d:' + (i * 0.05) + 's">' +
          bubbleHTML(line) + '</p>';
      }).join('');
      fitLines();
      if (!dlgEl) return;
      var nextH = dlgEl.offsetHeight;
      if (animate && !reduced && prevH > 8 && Math.abs(nextH - prevH) > 2) {
        var grow = nextH - prevH;
        dlgEl.style.height = prevH + 'px';
        /* 창이 커지는 만큼 글자도 아래에서 함께 올라온다 — 경계에서 줄이 잘려 보이지 않게 */
        linesEl.style.transition = 'none';
        linesEl.style.translate = grow > 0 ? '0 ' + grow + 'px' : '0 0';
        void dlgEl.offsetHeight;
        linesEl.style.transition = '';
        dlgEl.style.height = nextH + 'px';
        global.requestAnimationFrame(function () { linesEl.style.translate = '0 0'; });
        dlgTimer = setTimeout(function () {
          dlgEl.style.height = '';
          linesEl.style.translate = '';
        }, 300);
      } else {
        dlgEl.style.height = '';
        linesEl.style.translate = '';
      }
    }

    /* 컷이 넘어갈 때 — 인물은 크로스페이드, 배경만 아주 옅게 한 번 숨을 고른다 (흰 플래시 없음) */
    var turnTimer = null;
    function turnStage() {
      if (reduced) return;
      cutEl.classList.remove('is-turn');
      void cutEl.offsetWidth;
      cutEl.classList.add('is-turn');
      clearTimeout(turnTimer);
      turnTimer = setTimeout(function () { cutEl.classList.remove('is-turn'); }, 760);
    }

    /* 팩폭·결론 컷에서 화면이 한 번 조여들며 오라가 터진다 */
    function pulseImpact(beat) {
      cutEl.classList.remove('is-impact');
      if (!beat.impact || reduced) return;
      void cutEl.offsetWidth;
      cutEl.classList.add('is-impact');
      clearTimeout(impactTimer);
      impactTimer = setTimeout(function () { cutEl.classList.remove('is-impact'); }, 1500);
    }

    /* 선택지가 있는 컷은 선택지만, 없는 컷은 ‘다음 컷’ 하나만 — 같은 동작을 두 번 쌓지 않는다 */
    function showChoices(beat) {
      var i = order.indexOf(beat.id);
      var nextId = order[i + 1];
      var hasActions = beat.actions && beat.actions.length;
      var jumps = [];
      if (!hasActions) {
        jumps = order.filter(function (id) {
          return id !== beat.id && id !== nextId && !visited[id] && byId[id].ask;
        }).slice(0, 2);
      }
      nextEl.hidden = !nextId || hasActions;
      nextEl.innerHTML = '다음 컷 <span aria-hidden="true">→</span>';

      var html = '';
      if (hasActions) {
        html = beat.actions.map(function (a) {
          return '<button type="button" class="wt-jump" data-run="' + esc(a.run) + '">' + esc(a.label) + '</button>';
        }).join('');
      } else {
        html = jumps.map(function (id) {
          return '<button type="button" class="wt-jump" data-go="' + esc(id) + '" data-say="' + esc(byId[id].ask) + '">' +
            esc(byId[id].ask) + '</button>';
        }).join('');
      }
      jumpsEl.innerHTML = html;
      jumpsEl.classList.toggle('is-empty', !html);
    }

    function render(id, userSay) {
      clearTimeout(pending);
      pending = null;
      var i = order.indexOf(id);
      if (i < 0) return;
      idx = i;
      var beat = byId[id];
      visited[id] = true;
      cutEl.setAttribute('data-shot', beat.shot || 'mid');
      cutEl.setAttribute('data-mood', beat.mood || 'night');
      setExpr(exprFor(beat), !firstPaint);   /* 첫 컷은 애니메이션 없이 바로 세운다 */
      firstPaint = false;
      $('#wt-cur').textContent = String(i + 1);
      $('#wt-total').textContent = String(order.length);
      $('#wt-fill').style.width = Math.round((i + 1) / order.length * 100) + '%';
      $('#wt-back').disabled = i === 0;
      setSaid(userSay);
      cueEl.hidden = false;
      turnStage();
      renderLines(beat.lines, true);
      pulseImpact(beat);
      showChoices(beat);
    }

    /* 선택지를 누르면 사용자 말이 먼저 뜨고, 잠깐 뒤 캐릭터가 대답한다 */
    function respond(id, userSay) {
      if (!byId[id]) return;
      if (!userSay) { render(id); return; }
      clearTimeout(timer);
      jumpsEl.classList.remove('is-empty');
      jumpsEl.innerHTML = '';
      nextEl.hidden = true;
      setSaid(userSay);
      cueEl.hidden = true;
      linesEl.innerHTML = '<p class="wt-line typing"><span class="wt-dots"><i></i><i></i><i></i></span></p>';
      clearTimeout(pending);
      pending = setTimeout(function () { render(id, userSay); }, reduced ? 40 : 340);
    }

    function advance() {
      if (pending) return;   /* 선택지에 대답하는 중이면 그 대답을 먼저 들려준다 */
      var nextId = order[idx + 1];
      if (nextId) render(nextId);
    }
    function back() {
      if (idx === 0) return;
      clearTimeout(pending);
      pending = null;
      render(order[idx - 1]);
    }

    jumpsEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.getAttribute('data-run')) {
        var run = b.getAttribute('data-run');
        setSaid(b.textContent.trim());
        if (opts.onAction) opts.onAction(run);
        return;
      }
      var go = b.getAttribute('data-go');
      if (!go) return;
      respond(go, b.getAttribute('data-say'));
    });

    nextEl.addEventListener('click', advance);
    cutEl.addEventListener('click', function (e) {
      if (swipedAt && Date.now() - swipedAt < 500) return;   /* 스와이프 뒤 따라오는 클릭은 한 번으로 친다 */
      if (e.target.closest && e.target.closest('#wt-back')) return;
      advance();
    });
    $('#wt-back').addEventListener('click', function (e) { e.stopPropagation(); back(); });

    /* 좌우 스와이프로도 넘긴다 */
    var sx = 0, sy = 0, swipedAt = 0;
    cutEl.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY;
    }, { passive: true });
    cutEl.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 44 || Math.abs(dy) > Math.abs(dx)) return;
      swipedAt = Date.now();
      if (dx < 0) advance(); else back();
    }, { passive: true });

    var resizeTimer = null;
    global.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(fitLines, 180);
    });
    /* 결과 화면이 처음엔 숨어 있어 컷 높이가 0일 수 있다 — 보이게 되면 다시 맞춘다 */
    if (global.ResizeObserver) {
      new global.ResizeObserver(function () { fitLines(); }).observe(cutEl);
    }

    render(order[0]);

    /* 빛 입자 — 뒤(배경)와 앞(캐릭터 앞) 두 겹으로 깔아 깊이를 만든다 */
    var fxEl = $('#wt-fx'), fxFront = $('#wt-fx-front');
    if (fxEl && global.FX && global.FX.mount) global.FX.mount(fxEl, cast.fx || 'ember');
    if (fxFront && global.FX && global.FX.mount) global.FX.mount(fxFront, cast.fx || 'ember', { front: true });

    return { go: function (id) { respond(id); }, back: back, advance: advance };
  }

  global.Story = {
    cast: CASTS,
    mount: mount,
    indexBeats: indexBeats,
    compatBeats: compatBeats,
    newyearBeats: newyearBeats,
    exprFor: exprFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Story;
})(typeof window !== 'undefined' ? window : globalThis);

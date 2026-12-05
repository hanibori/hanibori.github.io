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
    },
    /* 자미두수 명궁 주성별 수호 캐릭터 4종.
       warm·sharp 파일은 지금 base 그림과 같은 파일이 들어 있다.
       표정 그림이 준비되면 같은 이름의 webp 만 갈아 끼우면 코드는 그대로 돈다. */
    ziwei: {
      name: '자미', role: '북극의 황제 · 명궁 수호',
      face: 'assets/char-ziwei-face.webp?v=1', body: 'assets/story-ziwei-base.webp?v=1',
      poses: {
        base: 'assets/story-ziwei-base.webp?v=1',
        warm: 'assets/story-ziwei-warm.webp?v=1',
        sharp: 'assets/story-ziwei-sharp.webp?v=1'
      },
      alt: '보랏빛 별을 손에 든 북극의 황제', fx: 'star'
    },
    taiyin: {
      name: '태음', role: '달빛 성좌 · 명궁 수호',
      face: 'assets/char-taiyin-face.webp?v=1', body: 'assets/story-taiyin-base.webp?v=1',
      poses: {
        base: 'assets/story-taiyin-base.webp?v=1',
        warm: 'assets/story-taiyin-warm.webp?v=1',
        sharp: 'assets/story-taiyin-sharp.webp?v=1'
      },
      alt: '초승달과 혼천의를 든 달빛 성좌', fx: 'star'
    },
    qisha: {
      name: '칠살', role: '유성 무사 · 명궁 수호',
      face: 'assets/char-qisha-face.webp?v=1', body: 'assets/story-qisha-base.webp?v=1',
      poses: {
        base: 'assets/story-qisha-base.webp?v=1',
        warm: 'assets/story-qisha-warm.webp?v=1',
        sharp: 'assets/story-qisha-sharp.webp?v=1'
      },
      alt: '유성의 검광을 손에 쥔 무사', fx: 'ember'
    },
    taiyang: {
      name: '태양', role: '태양 성좌 · 명궁 수호',
      face: 'assets/char-taiyang-face.webp?v=1', body: 'assets/story-taiyang-base.webp?v=1',
      poses: {
        base: 'assets/story-taiyang-base.webp?v=1',
        warm: 'assets/story-taiyang-warm.webp?v=1',
        sharp: 'assets/story-taiyang-sharp.webp?v=1'
      },
      alt: '금빛 광휘를 두른 태양 성좌', fx: 'ember'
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
  function josa(word, withJong, withoutJong) { return String(word || '') + (hasJong(word) ? withJong : withoutJong); }
  function iga(word) { return String(word || '') + (hasJong(word) ? '이' : '가'); }
  function eul(word) { return String(word || '') + (hasJong(word) ? '을' : '를'); }
  function wa(word) { return String(word || '') + (hasJong(word) ? '과' : '와'); }
  function euro(word) { return String(word || '') + (hasJong(word) ? '으로' : '로'); }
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
      var one = /^[가-힣]$/.test(w);   /* 한 글자는 낱말 안에 박히지 않게 경계만 잡는다 */
      var i = -1;
      if (!one) i = out.indexOf(w);
      else {
        for (var k = 0; k < out.length; k++) {
          if (out.charAt(k) !== w) continue;
          var prev = out.charAt(k - 1), next = out.charAt(k + 1);
          var pOk = !/[가-힣A-Za-z0-9]/.test(prev), nOk = !/[가-힣A-Za-z0-9]/.test(next);
          if (pOk && nOk) { i = k; break; }
        }
      }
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

  /* ============================================================
     테마별 전용 대본 (2026-12 개편)
     - 컷마다 그 테마에만 있는 훅·근거·팩폭·처방을 쓴다
     - 근거는 chart.gicho(합·충·형·파·해·원진, 신살, 12운성, 공망)에서 꺼낸다
     - 다른 테마와 같은 문장이 나오지 않게, 테마마다 문장을 따로 쓴다
     ============================================================ */

  /* 글자 하나하나를 문장에 넣을 때 쓰는 이름표 */
  function jiHanja(ji) {
    var S = global.Saju;
    return S && S.JI_HANJA ? S.JI_HANJA[ji] : '';
  }
  function ganHanja(gan) {
    var S = global.Saju;
    return S && S.CHEON_HANJA ? S.CHEON_HANJA[gan] : '';
  }
  /* 일간·일지의 결을 반말로 짧게 — 리포트의 격식체 문장을 컷에 그대로 쓰지 않는다 */
  var GAN_CONFLICT = [
    '상대를 가르치려 드는 순간 관계가 상해',
    '하고 싶은 말을 삼켜서 상대가 영문을 몰라',
    '말이 앞서서 상대가 숨을 곳이 없어',
    '서운함을 쌓아두다 한 번에 쏟아',
    '무뚝뚝한 한마디가 정을 끊어',
    '챙기는 게 간섭으로 읽혀',
    '칼 같은 말로 이겨도 사람을 잃어',
    '기준을 들이대서 상대가 지쳐',
    '쿨한 척하다 속을 안 보여줘',
    '상처를 오래 기억해서 같은 말을 반복해'
  ];
  var GAN_TALK = [
    { look: '곧게 뻗은 나무 같은 인상. 말에 기준이 묻어나', inside: '속은 생각보다 겁이 많아. 큰 그림 그리고 밤새 되묻지', weapon: '여러 말을 하나로 묶고 몇 년이고 끌고 가는 힘', stress: '통제권을 뺏겼다고 느끼면 혼자 일을 더 떠안아', fix: '맞는 말도 상대 체면을 세워서 꺼내기' },
    { look: '부드럽고 눈치 빠른 인상. 누구랑도 무난하게 붙어', inside: '속은 계산이 아주 빨라. 손해 볼 자리는 조용히 피해', weapon: '사람 사이를 잇고 분위기를 살리는 감각', stress: '싫은 말을 삼키다가 어느 날 조용히 사라져', fix: '싫다는 말을 그날 한 번은 하기' },
    { look: '밝고 열정적인 인상. 어디서든 분위기 중심이야', inside: '기복이 있어. 흥분해서 정한 게 나중에 후회로 와', weapon: '사람 마음을 움직이는 말과 에너지', stress: '화가 나면 그 자리에서 다 쏟아버려', fix: '큰 결정은 하루 묵혔다가 하기' },
    { look: '조용한데 필요한 순간에 빛나는 인상', inside: '생각이 많아 혼자 앓고, 정작 할 말을 놓쳐', weapon: '디테일을 잡는 관찰력과 한 우물 집중', stress: '서운함을 쌓아두다 한 번에 터져', fix: '서운한 건 그날 말로 꺼내기' },
    { look: '묵직하고 쉽게 안 흔들리는 인상. 사람이 기대', inside: '변화가 무겁고, 마음에 없는 말을 잘 못 해', weapon: '어려울 때 중심을 잡아주는 안정감', stress: '혼자 다 짊어지다 몸이 먼저 굳어', fix: '계획 없이 움직이는 날을 일부러 만들기' },
    { look: '묵묵히 챙기는 인상. 눈에 안 띄어도 없으면 안 굴러가', inside: '걱정이 앞서서 준비만 하다 시작을 미뤄', weapon: '살림과 관리, 끝까지 챙기는 책임감', stress: '걱정을 키우며 밤을 새워', fix: '완벽한 준비를 기다리지 말고 일단 심기' },
    { look: '단단하고 결단이 빠른 인상. 옳고 그름이 분명해', inside: '속은 의리로 끝까지 가는데 말이 퉁명스러워', weapon: '결정적인 순간에 판을 정리하는 실행력', stress: '못 참고 앞장섰다가 관계를 태워', fix: '맞는 말도 한 번 다듬어서 하기' },
    { look: '세련되고 기준이 높은 인상. 어설픈 걸 못 견뎌', inside: '자존심이 세고 예민해서 사소한 말에 오래 상처받아', weapon: '디테일을 잡아내는 감각과 품질 고집', stress: '혼자 상처받고 혼자 결론 내려', fix: '완벽하지 않아도 값은 안 떨어진다고 말해주기' },
    { look: '넓게 담고 멀리 보는 인상. 스케일이 커', inside: '생각이 많아 결론이 늦고 일이 여러 개로 벌어져', weapon: '큰 흐름을 읽고 사람을 품는 통찰', stress: '생각만 쌓다가 결정을 미뤄', fix: '하나를 정해 깊이 파는 연습' },
    { look: '스며드는 인상. 남이 지나치는 걸 먼저 알아채', inside: '생각이 많아 스스로를 소모하고 결정을 미뤄', weapon: '섬세한 기획과 공감 능력', stress: '기분이 가라앉으면 몸부터 멈춰', fix: '기분이 안 좋으면 몸을 먼저 움직이기' }
  ];
  var JI_TALK = [
    { look: '밤에 머리가 맑아지는 쪽. 정보를 모으고 움직이며 기회를 잡아', caution: '잔머리로 넘기려다 신뢰를 잃어' },
    { look: '느리지만 멈추지 않는 쪽. 끝까지 가서 제일 큰 걸 남겨', caution: '속으로 삭히다가 단단히 굳어버려' },
    { look: '새 판을 여는 쪽. 첫발이 빠르고 위험을 감수해', caution: '벌여놓고 마무리를 남에게 넘겨' },
    { look: '분위기를 읽고 사람을 편하게 해. 취향이 곧 돈이 돼', caution: '갈등을 피하려다 문제를 미뤄' },
    { look: '큰 흐름을 읽고 판을 바꾸는 쪽. 이상과 현실을 같이 봐', caution: '마음이 넓은 만큼 사람에게 휘둘려' },
    { look: '재주가 많고 끝까지 끌고 가. 계산도 빨라', caution: '확인 안 한 걸 혼자 상상하고 서운해해' },
    { look: '몸이 먼저 움직이는 쪽. 사람 속에서 에너지가 나와', caution: '감정이 앞서 벌인 일이 오래 남아' },
    { look: '부드럽고 정이 많아 사람이 모여. 감수성이 좋아', caution: '결정을 미루다 기회를 놓쳐' },
    { look: '머리가 빠르고 손재주가 좋아. 효율을 따져', caution: '재빠른 만큼 깊이가 얕아 보여' },
    { look: '깔끔하고 기준이 분명해. 마무리가 정확해', caution: '잔소리가 늘면 좋은 사람도 멀어져' },
    { look: '한번 정한 사람은 끝까지 책임져. 정의감이 세', caution: '책임을 혼자 지려다 몸이 상해' },
    { look: '마음이 넓고 낭만이 있어. 사람을 편견 없이 받아', caution: '편안함이 늘어짐이 되면 리듬이 무너져' }
  ];
  /* 딱딱한 문장을 반말 어미로 (리포트 문장을 컷에 인용할 때만) */
  /* 낱말 중간에서 잘리지 않게 자르기 (칩·짧은 문장용) */
  function clip(t, n) {
    var s = String(t || '');
    if (s.length <= n) return s;
    var cut = s.slice(0, n);
    var m = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf('·'), cut.lastIndexOf(','));
    if (m > n * 0.5) cut = cut.slice(0, m);
    return cut.replace(/[\s·,]+$/, '');
  }
  function habitWord(s) {
    var t = String(s || '');
    t = t.replace(/하는 습관$/, '하기').replace(/는 습관$/, '기').replace(/는 것$/, '기').replace(/것$/, '기');
    return t;
  }

  /* 2027 세운 십신별 한 줄 (반말) — 리포트의 격식체를 컷에 그대로 쓰지 않는다 */
  var Y27_TALK = {
    '비견': '내 힘으로 밀고 나가는 해야. 내 이름 건 일이 힘을 받아',
    '겁재': '경쟁과 변동이 큰 해야. 큰 지출은 한 박자 늦춰',
    '식신': '만들어 온 게 결과로 나오는 해야. 다듬을수록 커져',
    '상관': '재능이 드러나는 해야. 대신 말과 서류에서 실수해',
    '편재': '기회가 크게 열리는 해야. 크게 한 번보다 작게 여러 번',
    '정재': '차곡차곡 쌓이는 해야. 월급과 계약이 단단해져',
    '정관': '이름과 자리가 올라. 준비한 걸 내놓을 때야',
    '편관': '압박과 도전이 와. 버티면 실력이 인정받아',
    '정인': '배움과 문서의 해야. 공부·자격·계약이 풀려',
    '편인': '전문성과 직관이 빛나. 결정만 미루지 마'
  };
  var GROUP_KO = { '비겁': '내 힘', '식상': '표현과 생산', '재성': '재물', '관성': '명예와 책임', '인성': '배움과 지원' };

  var REL_NAME = {
    '천간합': '천간합(合)', '육합': '육합(六合)', '삼합': '삼합(三合)', '방합': '방합(方合)',
    '천간충': '충(沖)', '충': '충(沖)', '형': '형(刑)', '자형': '자형(自刑)',
    '파': '파(破)', '해': '해(害)', '원진': '원진(怨嗔)'
  };
  var DOM = { year: '집안·초년', month: '부모·직장', day: '나·배우자', hour: '자식·말년' };
  var UNS_DESC = {
    '장생': '새로 시작하는 힘. 배우고 다시 트는 자리',
    '목욕': '감정이 먼저 움직이는 자리. 매력은 있는데 흔들림도 커',
    '관대': '자신감이 붙는 자리. 사람 앞에 나설 때 힘이 나',
    '건록': '내 몫을 스스로 버는 자리. 실력이 곧 밥',
    '제왕': '기세가 꼭대기인 자리. 세게 미는 만큼 부러지기도 쉬워',
    '쇠': '한 번 꺾인 뒤의 노련함. 요령이 생기는 자리',
    '병': '몸과 마음이 예민해지는 자리. 챙기지 않으면 먼저 무너져',
    '사': '기운이 안으로 들어가는 자리. 혼자 있어야 충전돼',
    '묘': '감정을 안에 두는 자리. 겉은 조용한데 속은 깊어',
    '절': '끊어야 새로 서는 자리. 미련을 놓아야 트여',
    '태': '아직 배 속에 있는 힘. 시작은 느린데 크게 자라',
    '양': '길러지는 자리. 누군가의 도움이 곧 내 실력'
  };
  var SAL_SHORT = {
    dohwa: '도화살', yeokma: '역마살', hwagae: '화개살', cheoneul: '천을귀인',
    munchang: '문창귀인', hongyeom: '홍염살', yangin: '양인살', goegang: '괴강살'
  };

  function seasonOfJi(ji) {
    if (ji === 2 || ji === 3) return '봄';
    if (ji === 5 || ji === 6) return '여름';
    if (ji === 8 || ji === 9) return '가을';
    if (ji === 11 || ji === 0) return '겨울';
    return '환절기';
  }
  function monthElemOfJi(ji) {
    var S = global.Saju;
    return S.JI_ELEM[ji];
  }

  /* 대본 상자 — 사주·심층 리포트·원국 관계를 한 번에 들고 다닌다 */
  function set(chart) {
    var F = global.Fortune, S = global.Saju;
    var gch = chart.gicho || { list: [], sals: [], has: {}, counts: {}, unsung: {}, gongmang: { jis: [], posKo: [] }, daySeat: 'same' };
    var d = chart.daeun;
    var c = {
      ch: chart, F: F, S: S, g: F.GAN[chart.dayMaster.gan], j: F.JI[chart.pillars.day.ji],
      prof: F.profile(chart), gch: gch, P: chart.pillars,
      il: chart.dayMaster.ilju, y: chart.yongsin,
      y27: chart.years[1], cur: d.current, nxt: d.next, d: d,
      gt: GAN_TALK[chart.dayMaster.gan], jt: JI_TALK[chart.pillars.day.ji],
      conflict: GAN_CONFLICT[chart.dayMaster.gan],
      who: chart.input.name ? chart.input.name + '님' : '너',
      gender: chart.input.gender
    };
    c.season = seasonOfJi(c.P.month.ji);
    c.mElems = monthElemOfJi(c.P.month.ji);
    c.cnt = gch.counts || {};
    c.rel = function (kinds) {
      var arr = kinds ? gch.list.filter(function (r) { return kinds.indexOf(r.kind) >= 0; }) : gch.list;
      return arr;
    };
    c.one = function (kinds) { return c.rel(kinds)[0] || null; };
    c.sal = function (kind) {
      var a = (gch.sals || []).filter(function (s) { return s.kind === kind; });
      return a;
    };
    c.sal1 = function (kind) { return c.sal(kind)[0] || null; };
    c.gong = gch.gongmang || { jis: [] };
    return c;
  }

  /* 근거 한 조각 — “월지 묘(卯)·일지 유(酉)의 충(沖)” */
  function relFact(r) {
    if (!r) return '';
    return r.aPos + ' ' + r.aChar + (r.aHanja ? '(' + r.aHanja + ')' : '') + '·' +
      r.bPos + ' ' + r.bChar + (r.bHanja ? '(' + r.bHanja + ')' : '') + '의 ' + (REL_NAME[r.kind] || r.kind);
  }
  function salFact(s) {
    if (!s) return '';
    return s.name + (s.hanja ? '(' + s.hanja + ')' : '') + '이 ' + s.where + ' ' + s.char + '(' + (s.charHanja || '') + ')에';
  }
  /* 두 줄짜리 대사 — 각 줄 46자 이내로 직접 쓴다 (말풍선에서 잘리지 않게) */
  function L(a, b, marks) {
    return [mark(a || '', marks), mark(b || '', marks)];
  }

  function seatLine(c) {
    var s = c.gch.daySeat;
    if (s === 'saengIn') return '일지 ' + iga(c.j.name) + ' 일간을 생해. 배우자 자리가 나를 살리는 자리야.';
    if (s === 'geukIn') return '일지 ' + iga(c.j.name) + ' 일간을 누르는 자리. 곁에 있는 사람이 나를 조이는 쪽이야.';
    if (s === 'same') return '일지가 일간과 같은 기운. 배우자는 나를 닮은 사람, 편한 만큼 부대끼기도 해.';
    if (s === 'saengOut') return '일지가 일간의 기운을 빼가는 자리. 내가 챙겨주는 쪽에 힘이 쏠려.';
    return '일지가 일간의 기운을 극하는 자리. 나를 다루는 쪽, 내가 눌리는 쪽이 갈려.';
  }
  /* 대운·세운 지지가 원국 어느 자리와 부딪히는지 */
  function transitHits(c, ji, label) {
    var out = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (!c.P[k]) return;
      var rels = c.S.jiRel(ji, c.P[k].ji);
      if (!rels) return;
      rels.forEach(function (r) {
        if (['충', '형', '파', '해'].indexOf(r.kind) >= 0) {
          out.push({ k: k, kind: r.kind, where: c.S.POS_JI[k] + ' ' + c.S.JI[c.P[k].ji] + '(' + jiHanja(c.P[k].ji) + ')' });
        }
      });
    });
    return out;
  }
  function transitLine(c, ji, label) {
    var hits = transitHits(c, ji, label);
    if (!hits.length) return label + '이 원국과 부딪히는 자리 없이 지나가. 크게 흔들릴 일은 없어';
    var h = hits[0];
    return label + '이 ' + h.where + '와 ' + h.kind + '으로 부딪혀. 그 자리가 먼저 흔들려';
  }
  function closestJi(ji) {
    var map = { 0: '쥐', 1: '소', 2: '호랑이', 3: '토끼', 4: '용', 5: '뱀', 6: '말', 7: '양', 8: '원숭이', 9: '닭', 10: '개', 11: '돼지' };
    return map[ji];
  }

  /* ---------- 1. 인생 총정리 사주 ---------- */
  function cutsTotal(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, G = c.g, J = c.j, y = c.y, ts = c.prof.sipsin;
    var strong = c.gch.strongest;
    var chung = c.one(['충', '천간충']);
    var hap = c.one(['천간합', '육합', '삼합']);
    var weakGroup = (function () {
      var gw = chart.groupWeights, order = ['비겁', '식상', '재성', '관성', '인성'];
      return order.slice().sort(function (a, b) { return gw[a] - gw[b]; })[0];
    })();
    var jae = c.prof.jae, gwan = c.prof.gwan;

    return [
      {
        id: 'tt-hook', shot: 'close', face: 'r', mood: 'gold', expr: 'base', impact: 1,
        chips: [c.il + ' 일주', chart.strength, '세력 ' + Math.round(chart.supportRatio * 100) + '%'],
        lines: L(
          '여덟 글자 다 세웠어. ' + c.il + ' 일주, 세력은 ' + chart.strength + ' 쪽.',
          strong ? '근데 네 사주엔 ' + iga(relFact(strong)) + ' 걸려 있어. 이 한 줄이 인생 패턴을 만든다.'
            : '부딪히는 자리 없이 반듯한 원국이야. 크게 안 터지는데, 대신 판이 안 바뀌어.',
          [c.il, chart.strength]
        ),
        ask: '내 사주 큰 그림부터'
      },
      {
        id: 'tt-wonguk', shot: 'sky', face: 'l', mood: 'indigo',
        chips: ['년 ' + c.P.year.hangul, '월 ' + c.P.month.hangul, '일 ' + c.P.day.hangul, c.P.hour ? '시 ' + c.P.hour.hangul : '시 모름'],
        lines: L(
          '년 ' + c.P.year.hangul + ' · 월 ' + c.P.month.hangul + ' · 일 ' + c.P.day.hangul + (c.P.hour ? ' · 시 ' + c.P.hour.hangul : '') + '.',
          '월지가 ' + c.P.month.jiName + '(' + jiHanja(c.P.month.ji) + ')월이라 ' + c.season + ' 태생. ' + c.mElems + ' 기운이 밥줄이고, 일간 ' + iga(G.short) + ' 주인공이야.',
          [G.short, c.P.month.jiName + '월']
        ),
        ask: '원국은 어떻게 생겼어?'
      },
      {
        id: 'tt-clash', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: strong ? [REL_NAME[strong.kind], strong.aPos + strong.aChar, strong.bPos + strong.bChar] : ['충 없음', '안정형', chart.strength],
        lines: strong ? L(
          relFact(strong) + '. ' + DOM[strong.a] + ' 자리와 ' + DOM[strong.b] + ' 자리가 서로 당겨.',
          strong.kind === '천간합' || strong.kind === '육합' || strong.kind === '삼합'
            ? '붙어서 정이 깊어지는 자리야. 대신 한 번 엮이면 끊기 어려워.'
            : '그래서 ' + DOM[strong.b] + ' 쪽 일이 터질 때 ' + DOM[strong.a] + ' 쪽도 같이 흔들려. 이게 반복 패턴이야.',
          [strong.aPos + ' ' + strong.aChar, strong.bPos + ' ' + strong.bChar]
        ) : L(
          '여덟 글자가 서로 안 부딪혀. 이건 장점이자 함정이야.',
          '편한 대신 각이 안 서. 인생이 정체될 때는 네가 먼저 판을 흔들어야 해.',
          ['각']
        ),
        ask: '내 사주에서 제일 센 자리는?'
      },
      {
        id: 'tt-weak', shot: 'mid', face: 'l', mood: 'violet', expr: 'sharp',
        chips: ['급소', ts.weak, c.prof.dominant + ' 과다'],
        lines: L(
          '급소는 ' + ts.weak + '. 이건 성격이 아니라 습관에서 나와.',
          '기신 ' + y.gisin + ' 기운이 들어오는 자리에서 그게 터져. 사람도 돈도 그때 어긋나.',
          [ts.weak, y.gisin]
        ),
        ask: '내 약점이 뭐야?'
      },
      {
        id: 'tt-weapon', shot: 'mid', face: 'r', mood: 'dawn', expr: 'warm',
        chips: [clip(G.strength, 12), c.sal1('cheoneul') ? '천을귀인 ' + c.sal1('cheoneul').where : '무기', '용신 ' + y.elem],
        lines: L(
          '무기는 ' + G.strength + '. 이건 노력으로 만든 게 아니라 원래 손에 있던 도구야.',
          c.sal1('cheoneul') ? salFact(c.sal1('cheoneul')) + ' 앉아 있어. 막힐 때 사람이 먼저 오는 사주야.'
            : '막힐 때 이걸 안 꺼내서 손해 봐. 위기에서 먼저 꺼내 쓰는 연습을 해.',
          [G.short]
        ),
        ask: '내 무기는 뭐야?'
      },
      {
        id: 'tt-money', shot: 'mid', face: 'l', mood: 'jade',
        chips: ['재성 ' + jae + '개', '관성 ' + gwan + '개', '보완 ' + c.prof.dominant + ''],
        lines: L(
          (jae === 0 ? '재성이 원국에 안 드러났어. 이 사주 돈은 버는 힘보다 시스템에서 모여.'
            : jae >= 3 ? '재성이 ' + jae + '개. 돈이 오가는 문이 여러 개야. 문제는 어디에 둘지야.'
              : '재성 ' + jae + '개. 한 우물을 깊게 파는 쪽이 맞아.'),
          (gwan === 0 ? '관성도 없어서 남 밑에 오래 있는 건 답답해. 내 이름 건 일에서 돈이 붙어.'
            : '관성 ' + gwan + '개 중 ' + clip(whereSipsin(chart, ['정관', '편관']).slice(0, 2).join('·'), 26) + ' — 여기서 이름이 오르면 돈도 따라와.'),
          ['재성']
        ),
        ask: '돈은 어떻게 들어와?'
      },
      {
        id: 'tt-time', shot: 'sky', face: 'r', mood: 'blue',
        chips: [c.cur ? '대운 ' + c.cur.ganzi : '대운 전', '2027 ' + c.y27.ganSipsin, pickMonthChip(chart) || (c.nxt ? '다음 ' + c.nxt.ganzi : '다음 판')],
        lines: L(
          c.cur ? '지금 ' + c.cur.ganzi + ' 대운 ' + chart.daeun.yearsIntoDaeun + '년째. ' + c.prof.daeunTalk[c.cur.ganSipsin]
            : '아직 대운 전. ' + c.d.startAge + '세에 ' + (c.nxt ? c.nxt.ganzi : '') + ' 대운이 열려.',
          '2027 정미년은 ' + c.y27.ganSipsin + ' 운. ' + (Y27_TALK[c.y27.ganSipsin] + '.'),
          [c.y27.ganSipsin]
        ),
        ask: '언제 판이 바뀌어?'
      },
      {
        id: 'tt-end', shot: 'sky', face: 'l', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', chart.strength, '용신 ' + y.elem],
        lines: L(
          '정리하면 ' + G.short + '의 힘으로 ' + GROUP_KO[c.prof.dominant] + ' 쪽을 키우고, ' + eul(ts.weak) + ' 피하는 사주야.',
          '여덟 글자는 재료야. 어디에 쓰느냐는 네 몫이고.',
          [G.short]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 2. 일주로 보는 내 정체 ---------- */
  function cutsIlju(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, G = c.g, J = c.j, dg = c.prof.deepGan, dj = c.prof.deepJi;
    var uns = c.gch.unsung.day;
    var seatRel = c.gch.daySeat;
    var daySals = (c.gch.sals || []).filter(function (s) { return s.pos === 'day'; });

    return [
      {
        id: 'ij-hook', shot: 'close', face: 'r', mood: 'violet', expr: 'base', impact: 1,
        chips: [c.il, G.short, J.keyword],
        lines: L(
          c.il + ' 일주. 같은 날 태어나도 시 하나로 사람이 갈리는데, ' +
            (c.P.hour ? '넌 ' + c.P.hour.hangul + ' 시야.' : '넌 시를 모르니 여섯 글자로 볼게.'),
          G.short + ' 위에 ' + iga(J.name) + ' 앉았어. 이 두 글자가 네 기본값이야.',
          [c.il, G.short]
        ),
        ask: '내 일주부터 봐줘'
      },
      {
        id: 'ij-outer', shot: 'mid', face: 'l', mood: 'dawn', expr: 'warm',
        chips: [G.short, G.keywords[0], G.keywords[1]],
        lines: L(
          '처음 보는 사람은 너를 ' + G.short + '로 읽어. ' + G.keywords[0] + '·' + G.keywords[1] + ' 쪽으로.',
          GT.look + '. 이 인상이 첫 3초를 결정해.',
          [G.short]
        ),
        ask: '남들이 보는 나는?'
      },
      {
        id: 'ij-inner', shot: 'close', face: 'r', mood: 'indigo', expr: 'sharp',
        chips: ['속마음', dg.words[0], dg.words[2]],
        lines: L(
          '속은 달라. ' + GT.inside + '.',
          '말 안 하고 혼자 계산하는 쪽이야. 그래서 가까워지기까지 시간이 걸려.',
          [dg.words[0]]
        ),
        ask: '내 속은 어때?'
      },
      {
        id: 'ij-seat', shot: 'mid', face: 'l', mood: 'rose',
        chips: ['일지 ' + J.name, '12운성 ' + uns, J.keyword],
        lines: L(
          '일지는 ' + J.name + '. 12운성으로 ' + uns + ' 자리야.',
          seatLine(c),
          [J.name, uns]
        ),
        ask: '일지가 뭘 뜻해?'
      },
      {
        id: 'ij-unsung', shot: 'sky', face: 'r', mood: 'sand',
        chips: ['일지 운성 ' + uns, c.season + ' 태생', '월지 ' + c.P.month.jiName],
        lines: L(
          uns + ' — ' + UNS_DESC[uns] + '.',
          '이 결이 배우자 자리랑 네 몸의 리듬에 그대로 묻어. ' + (c.P.hour ? '시지 ' + neun(c.P.hour.jiName) + ' ' + c.gch.unsung.hour + ' 자리야.' : '시를 몰라서 그 위는 못 봐.'),
          [uns]
        ),
        ask: '12운성은 무슨 뜻이야?'
      },
      {
        id: 'ij-sal', shot: 'close', face: 'l', mood: 'gold',
        chips: daySals.length ? [SAL_SHORT[daySals[0].kind], daySals[0].where + ' ' + daySals[0].char, J.keyword] : ['일지 신살 없음', J.keyword, '합 ' + (c.cnt.hap || 0)],
        lines: daySals.length ? L(
          salFact(daySals[0]) + ' 앉아 있어. 배우자 자리에 그 기운이 붙은 거야.',
          daySals[0].kind === 'dohwa' ? '사람이 먼저 다가오는 자리. 대신 인연이 많아서 고르는 눈이 필요해.'
            : daySals[0].kind === 'yeokma' ? '한 곳에 머무는 관계보다 이동이 있는 만남. 멀리서 오는 인연이 있어.'
              : daySals[0].kind === 'hwagae' ? '혼자만의 세계가 깊은 자리. 취향이 맞아야 오래가.'
                : daySals[0].kind === 'cheoneul' ? '막힐 때 배우자·귀인이 먼저 손을 내미는 자리.'
                  : daySals[0].kind === 'hongyeom' ? '분위기로 끄는 자리. 말보다 눈빛이 먼저 가.'
                    : '이 기운이 배우자 자리에 붙어 있어. 힘으로 밀 때 관계가 상해.',
          [daySals[0].name]
        ) : L(
          '일지에 신살이 붙어 있진 않아. 이건 오히려 관계가 담백하다는 뜻이야.',
          '대신 ' + J.keyword + ' 결이 그대로 나와. 화려함보다 생활의 리듬이 맞는 사람이 답.',
          [J.keyword]
        ),
        ask: '일지에 뭐가 붙어 있어?'
      },
      {
        id: 'ij-shadow', shot: 'mid', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['모순', dg.words[0], dg.words[1]],
        lines: L(
          '이 일주의 모순은 ' + wa(dg.words[0]) + ' ' + iga(dg.words[1]) + ' 동시에 세다는 거야.',
          '둘 다 만족시키려다 한쪽을 늘 미뤄. 그게 네가 반복하는 자기 배신이야.',
          [dg.words[0], dg.words[1]]
        ),
        ask: '내 모순은 뭐야?'
      },
      {
        id: 'ij-end', shot: 'sky', face: 'l', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', G.short, J.keyword],
        lines: L(
          '한 줄로 말하면 ' + G.short + '의 사람인데, ' + J.keyword + ' 쪽으로 삶이 기울어.',
          '이 둘이 안 맞을 때가 네가 제일 피곤한 순간이야.',
          [G.short, J.keyword]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 3. 내 사주 전투력 진단 ---------- */
  function cutsStrength(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, g = c.g, y = c.y, prof = c.prof;
    var ratio = Math.round(chart.supportRatio * 100);
    var grade = ratio >= 60 ? '특급' : ratio >= 50 ? '1급' : ratio >= 42 ? '2급' : ratio >= 34 ? '3급' : '4급';
    var deuk = (function () {
      var grp = global.Saju.elemGroup(chart.dayMaster.elem, c.mElems);
      return grp === '비겁' || grp === '인성';
    })();
    var weakest = ['비겁', '식상', '재성', '관성', '인성'].slice().sort(function (a, b) {
      return chart.groupWeights[a] - chart.groupWeights[b];
    })[0];

    return [
      {
        id: 'st-hook', shot: 'close', face: 'r', mood: 'crimson', expr: 'base', impact: 1,
        chips: ['전투력 ' + grade, '세력 ' + ratio + '%', chart.strength],
        lines: L(
          '네 사주 전투력은 ' + grade + '. 세력 ' + ratio + '%.',
          chart.strength === '신강' ? '센 쪽이야. 밀어붙이는 힘은 최상인데, 그 힘으로 사람까지 밀어내면 손해.'
            : chart.strength === '신약' ? '여린 쪽이야. 대신 밖에서 오는 힘을 잘 빨아들여. 누구를 곁에 두는지가 곧 전투력.'
              : '중간이야. 어디든 붙지만 기준이 없으면 남의 판에 끌려다녀.',
          [grade, chart.strength]
        ),
        ask: '내 전투력은 몇 급이야?'
      },
      {
        id: 'st-why', shot: 'sky', face: 'l', mood: 'indigo',
        chips: ['월지 ' + c.P.month.jiName, deuk ? '득령' : '실령', '인성 ' + prof.inGroup + '개'],
        lines: L(
          '왜 그 급이냐. 월지가 ' + c.P.month.jiName + '(' + c.season + ')라 ' + (deuk ? '계절 힘을 받았어(득령).' : '계절 힘을 못 받았어(실령).'),
          '여기에 인성 ' + prof.inGroup + '개, 비겁 ' + prof.bigo + '개가 붙어 ' + ratio + '%가 나온 거야.',
          [deuk ? '득령' : '실령']
        ),
        ask: '왜 그렇게 나와?'
      },
      {
        id: 'st-grade', shot: 'mid', face: 'l', mood: 'violet',
        chips: [g.short, clip(g.strength, 10), '용신 ' + y.elem],
        lines: L(
          '이 세력의 장점은 ' + g.strength + '.',
          chart.strength === '신강' ? '단독 플레이가 강해. 남이 못 버티는 압박을 네가 버텨.'
            : chart.strength === '신약' ? '눈치와 조율이 강해. 판을 읽고 남의 힘을 쓰는 재주가 있어.'
              : '적응력이 강해. 어디에 넣어도 굴러가.',
          [g.short]
        ),
        ask: '내 강점은 뭐야?'
      },
      {
        id: 'st-hole', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['급소 ' + weakest, '기신 ' + y.gisin, '약점 ' + prof.sipsin.weak],
        lines: L(
          '급소는 ' + weakest + ' 쪽. 여기가 비면 판이 무너져.',
          iga(prof.sipsin.weak) + ' 그 구멍으로 새. 기신 ' + y.gisin + ' 기운이 오는 날에 특히.',
          [weakest, y.gisin]
        ),
        ask: '내 급소가 어디야?'
      },
      {
        id: 'st-yong', shot: 'mid', face: 'l', mood: 'jade',
        chips: ['용신 ' + y.elem, '희신 ' + y.huisin, '기신 ' + y.gisin],
        lines: L(
          '약은 ' + y.elem + ' 기운. 이걸 쓰면 같은 힘으로 두 배가 나.',
          (y.johuWhy === 'winter' ? '겨울 사주라 따뜻한 화가 약이야. 사람과 온도가 곧 운.' : y.johuWhy === 'summer' ? '여름 사주라 서늘한 수가 약이야. 물과 잠이 곧 운.' : '계절이 치우치지 않아서 생활 리듬만 잡으면 돼.'),
          [y.elem]
        ),
        ask: '내 약은 뭐야?'
      },
      {
        id: 'st-fight', shot: 'mid', face: 'r', mood: 'gold',
        chips: [chart.strength, '싸움 방식', c.prof.dominant],
        lines: L(
          chart.strength === '신강' ? '싸움은 정면이 맞아. 대신 이기는 것보다 이긴 뒤를 봐.'
            : chart.strength === '신약' ? '정면은 안 맞아. 사람을 붙이고 편을 만드는 쪽이 네 방식.'
              : '세를 보다가 결정해. 미루는 게 아니라 때를 보는 거야.',
          '단, ' + iga(prof.sipsin.weak) + ' 나오는 순간에는 어떤 방식도 안 통해. 그 자리를 피해.',
          ['싸움']
        ),
        ask: '싸울 때 어떻게 해?'
      },
      {
        id: 'st-end', shot: 'sky', face: 'l', mood: 'dawn', expr: 'warm',
        chips: ['한 줄 정리', grade, '용신 ' + y.elem],
        lines: L(
          '정리하면 ' + grade + ' 전투력. 강점은 ' + GT.weapon + '.',
          '세게 미는 것보다 ' + y.elem + ' 기운을 채워서 약한 자리를 막는 쪽이 이기는 길이야.',
          [y.elem]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 4. 운 빨아들이는 개운 루틴 ---------- */
  function cutsRemedy(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, y = c.y, EI = c.prof.elementInfo, DI = c.prof.deepElem;
    var GE = c.prof.gisinInfo, GD = c.prof.gisinDeep;
    var johu = y.johuWhy;

    return [
      {
        id: 'rm-hook', shot: 'mid', face: 'r', mood: 'sand', expr: 'base',
        chips: ['용신 ' + y.elem, '기신 ' + y.gisin, c.season + ' 태생'],
        lines: L(
          '운은 결심이 아니라 루틴에서 갈려.',
          '네 사주는 ' + eul(y.elem) + ' 채우고 ' + eul(y.gisin) + ' 덜어내는 쪽으로 살면 두 배가 돼.',
          [y.elem, y.gisin]
        ),
        ask: '개운법 알려줘'
      },
      {
        id: 'rm-why', shot: 'sky', face: 'l', mood: 'jade',
        chips: ['왜 ' + y.elem + '?', c.season, '세력 ' + chart.strength],
        lines: L(
          '왜 ' + y.elem + '이냐. 네 사주는 ' + c.season + '생에 ' + chart.strength + '이라 ' + iga(y.elem) + ' 힘을 돌려.',
          johu === 'winter' ? '특히 겨울 사주라 차가운 기운을 데워야 해. 온도가 곧 운이야.'
            : johu === 'summer' ? '여름 사주라 뜨거운 걸 식혀야 해. 물과 잠이 곧 운이야.'
              : '계절이 한쪽으로 안 치우쳐서 색과 리듬만 잡아도 충분해.',
          [y.elem]
        ),
        ask: '왜 그 기운이 약이야?'
      },
      {
        id: 'rm-color', shot: 'mid', face: 'r', mood: 'gold',
        chips: [EI.color, EI.place, EI.time],
        lines: L(
          '색은 ' + EI.color + ', 방향은 ' + EI.place + '. 중요한 자리엔 이 방향을 등져.',
          '시간은 ' + EI.time + '. 결정이 큰 날은 이때로 잡아.',
          [EI.color, EI.place]
        ),
        ask: '색·방향은 어떻게 써?'
      },
      {
        id: 'rm-body', shot: 'mid', face: 'l', mood: 'dawn',
        chips: [EI.food.split('·')[0], EI.activity.split('·')[0], EI.body.split(',')[0]],
        lines: L(
          '먹는 건 ' + EI.food + '. 몸은 ' + EI.body + ' 쪽이 약해지기 쉬워.',
          '움직임은 ' + EI.activity + '. ' + DI.habit + ' 하나만 고정해.',
          [EI.activity]
        ),
        ask: '몸은 어떻게 챙겨?'
      },
      {
        id: 'rm-avoid', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['기신 ' + y.gisin, clip(habitWord(GD.avoidPattern), 12), GE.place],
        lines: L(
          '제일 먼저 끊을 건 ' + habitWord(GD.avoidPattern) + '야.',
          '이게 ' + GE.nature + ' 기운을 키워서 운을 막아. ' + GE.place + ' 자리도 오래 안 앉는 게 좋아.',
          [y.gisin]
        ),
        ask: '뭘 피해야 해?'
      },
      {
        id: 'rm-routine', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['아침 하나', '저녁 하나', '3주'],
        lines: L(
          '루틴은 두 개만. 아침엔 ' + DI.habit + '.',
          '저녁엔 그날 쓴 돈과 한 약속만 10분 적어. 3주만 해봐, 판단이 달라져.',
          ['3주']
        ),
        ask: '매일 뭘 하면 돼?'
      },
      {
        id: 'rm-end', shot: 'sky', face: 'r', mood: 'gold', expr: 'warm',
        chips: ['한 줄 정리', y.elem + ' 기운', y.gisin + ' 줄이기'],
        lines: L(
          '정리하면 ' + eul(y.elem) + ' 더하고 ' + eul(y.gisin) + ' 빼는 것. 이게 전부야.',
          '큰 결심 말고 매일 하나. 그게 10년 대운을 버티는 장치야.',
          [y.elem]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 5. 도화살·치명적 매력 사주 ---------- */
  var DOHWA_FLAVOR = {
    '목': '부드럽게 스며드는 끌림. 처음엔 평범한데 자꾸 생각나는 쪽이야',
    '화': '화려하게 터지는 끌림. 눈에 먼저 들어오고 말이 빨리 붙어',
    '금': '세련되고 서늘한 끌림. 가까이 하면 긴장되는 쪽이야',
    '수': '눈빛과 분위기로 끄는 끌림. 말 없이도 남이 먼저 알아'
  };
  var DOHWA_WHERE = {
    year: '초년부터 눈에 띄었을 거야. 집안이나 학교에서 이미 소문났던 자리',
    month: '직장·모임에서 먼저 눈에 띄는 자리. 사회생활에서 매력이 터져',
    day: '배우자 자리에 앉았어. 가까운 사람이 먼저 흔들리는 자리야',
    hour: '말년까지 가는 매력. 나이 들수록 진해지고, 은근한 쪽으로 작용해'
  };

  function cutsLoveMain(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, J = c.j, G = c.g, y = c.y, prof = c.prof;
    var dh = c.sal1('dohwa'), hy = c.sal1('hongyeom');
    var dhElem = dh ? global.Saju.JI_ELEM[c.P[dh.pos].ji] : null;
    var hap = c.one(['육합', '삼합', '천간합']);
    var chung = c.one(['충', '천간충']);
    var partnerStar = c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    var nowHit = partnerStar.indexOf(c.y27.ganSipsin) >= 0 || partnerStar.indexOf(c.y27.jiSipsin) >= 0;
    var nxtHit = !!(c.nxt && (partnerStar.indexOf(c.nxt.ganSipsin) >= 0 || partnerStar.indexOf(c.nxt.jiSipsin) >= 0));

    return [
      {
        id: 'lm-hook', shot: 'close', face: 'r', mood: 'rose', expr: 'base', impact: 1,
        chips: dh ? ['도화살 ' + dh.where + dh.char, DOHWA_FLAVOR[dhElem].split('.')[0], J.keyword] : (hy ? ['홍염살 ' + hy.where, J.keyword, '매력형'] : ['도화 없음', J.keyword, '담백형']),
        lines: dh ? L(
          '도화는 ' + salFact(dh) + ' 앉아 있어. ' + dh.where + ' 기준이야.',
          DOHWA_FLAVOR[dhElem] + '. 이게 네 매력의 정체야.',
          [dh.name, dh.where]
        ) : (hy ? L(
          '정통 도화살은 없어. 근데 ' + salFact(hy) + ' 박혀 있어.',
          '도화보다 은근한 쪽. 말과 분위기로 끄는 매력이고, 아는 사람만 알아.',
          [hy.name]
        ) : L(
          '정통 도화살은 없어. 이건 매력이 없다는 뜻이 아니야.',
          J.name + ' 일지의 ' + J.keyword + ' 결로 승부하는 사주야. 오래 봐야 매력이 보이는 쪽.',
          [J.keyword]
        )),
        ask: '내 도화살 어디 있어?'
      },
      {
        id: 'lm-body', shot: 'mid', face: 'l', mood: 'violet',
        chips: [G.short, J.keyword, '일간 ' + G.keywords[0]],
        lines: L(
          '겉으로 나오는 매력은 ' + G.short + '. ' + iga(G.keywords[0]) + ' 먼저 보여.',
          '근데 사람이 오래 붙는 이유는 ' + J.keyword + ' 쪽이야. 첫인상과 잔상이 달라.',
          [G.short, J.keyword]
        ),
        ask: '내 매력은 어떤 타입이야?'
      },
      {
        id: 'lm-pull', shot: 'sky', face: 'r', mood: 'gold',
        chips: [hap ? REL_NAME[hap.kind] : '합 없음', '음양 ' + (chart.dayMaster.yang ? '양' : '음'), c.prof.dominant + ' 과다'],
        lines: hap ? L(
          iga(relFact(hap)) + ' 걸려 있어. 한 번 엮이면 정이 깊게 붙는 자리야.',
          '대신 끊기도 어려워. 안 맞는 사람한테도 시간을 오래 쓰게 돼.',
          [hap.aPos + ' ' + hap.aChar]
        ) : L(
          '원국에 합이 없어. 이건 사람이 쉽게 안 붙는다는 뜻이야.',
          '그래서 ' + G.short + ' 기운이 강하게 남아. 취향이 확실한 사람만 오래 남아.',
          [G.short]
        ),
        ask: '왜 사람이 끌리는 거야?'
      },
      {
        id: 'lm-mis', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['오해', prof.sipsin.weak, chung ? '충 ' + chung.aPos : '충 없음'],
        lines: L(
          '매력 때문에 손해 보는 지점이 있어. ' + prof.sipsin.weak + '.',
          chung ? relFact(chung) + '까지 겹쳐서, 가까워질수록 말이 세져. 그게 사람을 떠나게 해.'
            : '가까워질수록 표현이 줄어서, 상대는 식었다고 오해해. 그 오해가 제일 억울해.',
          [prof.sipsin.weak]
        ),
        ask: '매력이 왜 손해가 돼?'
      },
      {
        id: 'lm-real', shot: 'mid', face: 'l', mood: 'dawn', expr: 'warm',
        chips: [clip(G.strength, 12), c.sal1('cheoneul') ? '천을귀인' : '귀인 없음', '용신 ' + y.elem],
        lines: L(
          '진짜 무기는 얼굴이 아니라 ' + G.strength + '.',
          c.sal1('cheoneul') ? '게다가 ' + salFact(c.sal1('cheoneul')) + ' 있어. 막힐 때 사람이 먼저 와.' : '이걸 꺼내면 상대가 못 떠나. 매력보다 이게 오래가.',
          [G.short]
        ),
        ask: '내 진짜 무기는?'
      },
      {
        id: 'lm-when', shot: 'sky', face: 'r', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, c.nxt ? '다음 ' + c.nxt.ganzi : '대운 전', '배우자성 ' + (c.gender === 'm' ? '재성' : '관성')],
        lines: nowHit ? L(
          '2027 정미년에 ' + (partnerStar.indexOf(c.y27.ganSipsin) >= 0 ? c.y27.ganSipsin : c.y27.jiSipsin) + ' 운이 들어와. 인연의 문이 열리는 해야.',
          '문이 열린 해엔 나가는 자리를 만들어. 집에 있으면 문만 열리고 사람은 안 와.',
          ['2027 정미년']
        ) : (nxtHit ? L(
          c.nxt.ganzi + ' 대운(' + c.nxt.startAge + '세부터)에 인연의 문이 열려.',
          '그 전까지 생활을 정돈해둬. 만남의 질은 네 그릇에서 갈려.',
          [c.nxt.ganzi + ' 대운']
        ) : L(
          '지금 흐름엔 인연의 별이 크게 안 보여. 억지로 찾을 때가 아니야.',
          '대신 생활 반경을 넓혀. ' + cloJ(c) + ' 쪽에서 사람이 와.',
          ['생활 반경']
        )),
        ask: '인연은 언제 와?'
      },
      {
        id: 'lm-end', shot: 'sky', face: 'l', mood: 'rose', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', dh ? '도화 ' + dh.where : '담백형', J.keyword],
        lines: L(
          '정리하면 ' + (dh ? '도화 ' + dh.where + '의 ' + DOHWA_FLAVOR[dhElem].split('.')[0] : J.keyword + ' 결의 매력') + '이야.',
          '매력은 이미 있어. 문제는 누구에게 쓸지 고르는 눈이야.',
          [J.keyword]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }
  function cloJ(c) {
    var s = c.sal1('cheoneul') || c.sal1('yeokma') || c.sal1('dohwa');
    return s ? s.where + ' ' + s.char : c.j.name;
  }

  /* ---------- 6. 결혼 상대 미리보기 ---------- */
  function cutsLoveSpouse(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, J = c.j, prof = c.prof, y = c.y;
    var jiSip = c.P.day.jiSipsin;
    var uns = c.gch.unsung.day;
    var dayRel = c.rel().filter(function (r) { return r.side === 'ji' && (r.a === 'day' || r.b === 'day'); });
    var hap = dayRel.filter(function (r) { return ['육합', '삼합', '방합'].indexOf(r.kind) >= 0; })[0];
    var clash = dayRel.filter(function (r) { return ['충', '형', '파', '해', '원진'].indexOf(r.kind) >= 0; })[0];
    var partnerStar = c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    var nowStar = partnerStar.indexOf(c.y27.ganSipsin) >= 0 ? c.y27.ganSipsin : (partnerStar.indexOf(c.y27.jiSipsin) >= 0 ? c.y27.jiSipsin : '');
    var ym = c.sal1('yeokma');

    return [
      {
        id: 'ls-hook', shot: 'close', face: 'r', mood: 'gold', expr: 'base', impact: 1,
        chips: ['일지 ' + J.name, '배우자성 ' + jiSip, '운성 ' + uns],
        lines: L(
          '결혼 상대는 일지에서 봐. ' + J.name + ', 십신으로 ' + jiSip + '.',
          '12운성 ' + uns + '. ' + UNS_DESC[uns].split('.')[0] + ' — 이게 배우자 자리의 온도야.',
          [J.name, jiSip]
        ),
        ask: '배우자 자리부터 볼래'
      },
      {
        id: 'ls-face', shot: 'mid', face: 'l', mood: 'rose',
        chips: ['일지 ' + J.name, clip(JT.look, 12), '외모보다 리듬'],
        lines: L(
          J.keyword + ' 결의 사람. ' + JT.look + '.',
          '네가 원하는 상은 ' + prof.deepGan.spouseWant + '. 얼굴보다 그쪽이 오래가.',
          [J.keyword]
        ),
        ask: '어떤 사람이야?'
      },
      {
        id: 'ls-meet', shot: 'sky', face: 'r', mood: 'jade',
        chips: ym ? ['역마 ' + ym.where, '이동 중 만남', '소개'] : ['소개·직장', J.keyword, '귀인 ' + c.prof.elemAnimals[0]],
        lines: ym ? L(
          salFact(ym) + ' 있어. 인연이 이동 중에 걸리는 사주야.',
          '여행·출장·이사처럼 자리를 옮길 때 만나. 집 앞에서는 안 와.',
          [ym.where]
        ) : L(
          '역마가 없어서 먼 데서 오는 인연은 적어. 소개나 직장처럼 가까운 경로가 답.',
          '귀인은 ' + c.prof.elemAnimals.join('·') + '. 이 띠가 소개한 사람이 잘 풀려.',
          [c.prof.elemAnimals[0]]
        ),
        ask: '어디서 만나?'
      },
      {
        id: 'ls-life', shot: 'mid', face: 'l', mood: 'sand',
        chips: [hap ? REL_NAME[hap.kind] : '합 없음', clash ? REL_NAME[clash.kind] : '무난', '살림 규칙'],
        lines: hap ? L(
          relFact(hap) + ' — 살림에서 힘이 되는 자리야.',
          '대신 붙어 있는 만큼 각자의 시간을 안 주면 답답해져. 문 닫는 시간을 정해둬.',
          [hap.aChar]
        ) : L(
          '일지에 합이 없어. 살림은 둘이 만드는 거야, 원래 정해진 게 아니야.',
          '같이 사는 규칙을 첫 달에 정해. 밥 시간, 돈 통장, 집안일 순서부터.',
          ['규칙']
        ),
        ask: '같이 살면 어떨까?'
      },
      {
        id: 'ls-clash', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: [clash ? REL_NAME[clash.kind] + ' ' + clash.aPos : '충돌 없음', clip(JT.caution, 12), '갈등 포인트'],
        lines: L(
          clash ? relFact(clash) + '. 이 자리가 결혼 뒤에 먼저 부딪혀.' : '일지에 부딪히는 자리가 없어. 갈등은 사주가 아니라 말에서 와.',
          c.conflict + '. 이게 결혼 뒤에 터지는 지점이야.',
          [clash ? clash.aPos : '말']
        ),
        ask: '부딪히는 지점은?'
      },
      {
        id: 'ls-time', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + (nowStar || c.y27.ganSipsin), '배우자성 ' + (c.gender === 'm' ? '재성' : '관성'), c.nxt ? '다음 ' + c.nxt.ganzi : '대운 전'],
        lines: nowStar ? L(
          '2027년에 ' + nowStar + ' 운이 들어와. 배우자성이 움직이는 해야.',
          '이 해에 만난 사람은 결혼까지 가는 힘이 있어. 나가는 자리를 만들어.',
          ['2027년']
        ) : L(
          c.nxt ? c.nxt.ganzi + ' 대운(' + c.nxt.startAge + '세부터)이 결혼 쪽 문에 가까워.' : '아직 인연의 문이 크게 안 열렸어.',
          '그 전에 네 생활을 정돈해둬. 상대는 네 그릇을 보고 와.',
          [c.nxt ? c.nxt.ganzi : '생활']
        ),
        ask: '언제 결혼하게 돼?'
      },
      {
        id: 'ls-end', shot: 'sky', face: 'r', mood: 'gold', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', J.keyword, jiSip],
        lines: L(
          '정리하면 ' + J.keyword + ' 결에 ' + jiSip + ' 성향 사람. 화려함보다 생활이 맞는 쪽이야.',
          '찾지 말고, 네 하루를 같이 보낼 수 있는 사람인지부터 봐.',
          [J.keyword]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 7. 플러팅·연애 텐션 사주 ---------- */
  function cutsLoveSom(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, G = c.g, J = c.j, prof = c.prof, y = c.y;
    var siksang = prof.siksang, bigo = prof.bigo;
    var dh = c.sal1('dohwa'), hy = c.sal1('hongyeom');
    var uns = c.gch.unsung.day;

    return [
      {
        id: 'lso-hook', shot: 'mid', face: 'r', mood: 'rose', expr: 'base',
        chips: ['내 방식', G.short, '식상 ' + siksang + '개'],
        lines: L(
          '그 사람 마음은 사주로 못 읽어. 근데 네가 어떻게 다가가는지는 다 나와 있어.',
          '식상 ' + siksang + '개. ' + (siksang >= 2 ? '표현이 먼저 나가는 쪽이야. 좋아하면 티가 바로 나.' : '표현이 늦는 쪽이야. 속으로 다 계산하고 말은 마지막에 꺼내.'),
          ['식상 ' + siksang + '개']
        ),
        ask: '내 연애 텐션은?'
      },
      {
        id: 'lso-style', shot: 'close', face: 'l', mood: 'dawn',
        chips: [G.keywords[0], '12운성 ' + uns, J.keyword],
        lines: L(
          '다가갈 때 너는 ' + G.short + ' 기운으로 움직여. ' + G.keywords[0] + ' 쪽으로.',
          '일지가 ' + uns + ' 자리라 ' + (uns === '목욕' || uns === '관대' ? '첫 반응이 빠르고 표정이 먼저 움직여.' : uns === '사' || uns === '묘' ? '겉은 조용한데 속에서 오래 끓어.' : '한 번 정하면 오래 가는 쪽이야.'),
          [G.short]
        ),
        ask: '내 플러팅 스타일은?'
      },
      {
        id: 'lso-signal', shot: 'mid', face: 'r', mood: 'violet',
        chips: dh ? ['도화 ' + dh.where, '신호 강함', J.keyword] : (hy ? ['홍염 ' + hy.where, '은근한 신호', J.keyword] : ['도화 없음', '담백한 신호', J.keyword]),
        lines: dh ? L(
          '상대가 읽는 신호는 ' + dh.where + ' ' + dh.char + '의 도화야. 네가 말 안 해도 전달돼.',
          '문제는 그 신호가 너무 세서, 원하지 않는 사람도 붙는다는 거야.',
          [dh.name]
        ) : L(
          '도화가 없어서 신호가 약해. 상대는 네가 관심 없다고 오해하기 쉬워.',
          '그래서 말로 한 번 더 확인해. 두 번 말하는 게 이 사주엔 손해가 아니야.',
          ['신호']
        ),
        ask: '상대는 내 마음을 알아?'
      },
      {
        id: 'lso-mis', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['밀당', bigo + ' 비겁', prof.sipsin.weak],
        lines: L(
          '이 사주는 밀당하면 져. ' + (bigo >= 2 ? '비겁이 ' + bigo + '개라 자존심이 먼저 나와서, 밀면 그냥 끝내.' : '기다리는 동안 혼자 결론 내려서, 상대가 오기 전에 마음을 닫아.'),
          '그리고 ' + prof.sipsin.weak + '. 이게 나오면 좋아하는 마음도 같이 꺼져.',
          ['밀당']
        ),
        ask: '밀당해도 될까?'
      },
      {
        id: 'lso-timing', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, '상반기', '하반기'],
        lines: L(
          '타이밍은 세운에서 봐. 2027년 ' + c.y27.ganSipsin + ' 운은 ' + (c.y27.ganElem === y.elem ? '네가 필요한 기운이라 먼저 움직여도 돼.' : '네 기운을 누르는 쪽이라 서두르면 지쳐.'),
          '실제로는 상반기(4~6월)에 말 꺼내고, 하반기(9월)에 자리 잡는 순서가 맞아.',
          ['타이밍']
        ),
        ask: '언제 고백하는 게 좋아?'
      },
      {
        id: 'lso-how', shot: 'mid', face: 'r', mood: 'sand', expr: 'warm',
        chips: ['3단계', '말로 확인', '한 번에 하나'],
        lines: L(
          '방법은 셋. 첫째, 마음을 말로 한 번 더 확인해. 둘째, 약속은 짧게 잡아.',
          '셋째, ' + prof.deepElem.habit + ' 같은 걸 같이 해. 손이 먼저 움직이면 마음이 따라와.',
          ['한 번 더']
        ),
        ask: '어떻게 다가가?'
      },
      {
        id: 'lso-end', shot: 'sky', face: 'l', mood: 'rose', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', G.short, '식상 ' + siksang],
        lines: L(
          '정리하면 ' + G.short + '의 직진, 대신 말이 늦어. 그 한 박자가 네 손해야.',
          '마음 있으면 두 번 말해. 그게 이 사주의 연애법이야.',
          ['두 번']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 8. 미련·재회 타이밍 ---------- */
  function cutsLoveReunion(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, J = c.j, prof = c.prof, y = c.y;
    var dayRel = c.rel().filter(function (r) { return r.side === 'ji' && (r.a === 'day' || r.b === 'day'); });
    var hap = dayRel.filter(function (r) { return r.kind === '육합' || r.kind === '삼합'; })[0];
    var clash = dayRel.filter(function (r) { return ['충', '형', '파', '해'].indexOf(r.kind) >= 0; })[0];
    var partnerStar = c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관'];
    var nowHit = partnerStar.indexOf(c.y27.ganSipsin) >= 0 || partnerStar.indexOf(c.y27.jiSipsin) >= 0;

    return [
      {
        id: 'lr-hook', shot: 'close', face: 'r', mood: 'indigo', expr: 'base', impact: 1,
        chips: [clash ? REL_NAME[clash.kind] + ' ' + clash.aPos : '부딪힘 없음', prof.sipsin.weak, '일지 ' + J.name],
        lines: L(
          '끝난 인연 다시 보겠다는 거지. 이별 원인부터 짚을게.',
          clash ? relFact(clash) + '. 이 자리가 흔들릴 때 관계가 끊겼어.' : '원국에 끊는 자리가 없어. 이별은 사주가 아니라 말에서 온 거야.',
          [clash ? clash.aPos : '말']
        ),
        ask: '왜 헤어졌는지 볼래'
      },
      {
        id: 'lr-cause', shot: 'mid', face: 'l', mood: 'violet', expr: 'sharp',
        chips: [prof.sipsin.weak, clip(c.conflict, 12), '상관 ' + (prof.count['상관'] || 0)],
        lines: L(
          '이별의 진짜 원인은 ' + prof.sipsin.weak + ' 쪽이야.',
          c.conflict + '. 상대는 그걸 못 견뎠을 거야.',
          [prof.sipsin.weak]
        ),
        ask: '이별 원인이 뭐야?'
      },
      {
        id: 'lr-left', shot: 'sky', face: 'r', mood: 'rose',
        chips: hap ? [REL_NAME[hap.kind], hap.aPos + hap.aChar, '남은 인연'] : ['합 없음', '인연 자리 비었음', J.keyword],
        lines: hap ? L(
          iga(relFact(hap)) + ' 아직 남아 있어. 인연 자리가 안 비었어.',
          '그래서 끊었는데도 기억이 자꾸 돌아와. 이건 미련이 아니라 자리가 남아서야.',
          [hap.aPos + ' ' + hap.aChar]
        ) : L(
          '일지에 합이 없어. 인연 자리가 비어 있는 사주야.',
          '그래서 옛 사람보다 새 사람이 먼저 올 수 있어. 붙잡는 시간이 길면 그 문이 안 열려.',
          ['인연 자리']
        ),
        ask: '남은 인연이 있어?'
      },
      {
        id: 'lr-new', shot: 'mid', face: 'l', mood: 'dawn',
        chips: ['새 인연 ' + c.prof.elemAnimals[0], '2027 ' + c.y27.ganSipsin, prof.elemAnimals.join('·').slice(0, 16)],
        lines: L(
          '새 사람은 ' + c.prof.elemAnimals.join('·') + ' 쪽에서 와.',
          nowHit ? '2027년이 그 해야. ' + c.y27.ganSipsin + ' 운이 배우자성을 건드려.' : '올해는 새 인연의 문이 약해. 대신 네 자리를 먼저 세워.',
          [c.prof.elemAnimals[0]]
        ),
        ask: '새 사람은 언제 와?'
      },
      {
        id: 'lr-fact', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['팩폭', '재회 확률', prof.sipsin.weak],
        lines: L(
          '팩폭할게. 재회는 상대가 아니라 네가 결정해.',
          '같은 자리로 돌아가면 ' + iga(prof.sipsin.weak) + ' 또 나와. 그때 또 끊길 거야. 달라질 게 없으면 가지 마.',
          ['재회']
        ),
        ask: '재회하면 잘 될까?'
      },
      {
        id: 'lr-when', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, c.cur ? '대운 ' + c.cur.ganzi : '대운 전', '인연의 달'],
        lines: L(
          nowHit ? '2027년 상반기에 인연 쪽 움직임이 있어. 연락이 올 수 있는 해야.' : '2027년은 관계보다 내 자리 쪽에 힘이 실리는 해야.',
          '기다리는 동안 네 생활을 바꿔. 그게 재회든 새 인연이든 확률을 올려.',
          ['2027년']
        ),
        ask: '언제 연락이 와?'
      },
      {
        id: 'lr-end', shot: 'sky', face: 'r', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', J.keyword, hap ? '남은 인연' : '새 인연'],
        lines: L(
          '한 줄로 말하면 ' + (hap ? '자리는 남았는데 이유가 남았냐가 문제야.' : '그 사람 자리는 이미 비었어. 네가 안 비웠을 뿐이야.'),
          '붙잡는 게 아니라, 다시 만나도 안 끊길 사람이 되는 쪽으로 가.',
          ['자리']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 9. 재물 폭발 사주 ---------- */
  var JAE_POS_TALK = {
    year: '년주 재성 — 집안이나 어릴 때부터 돈의 감각이 몸에 밴 자리',
    month: '월주 재성 — 직장·사업 자리에서 돈이 나오는 구조',
    day: '일지 재성 — 내 자리, 배우자 자리에 돈이 붙은 구조',
    hour: '시주 재성 — 말년과 결과물에서 돈이 남는 구조'
  };
  function jaePositions(chart) {
    var out = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      if (['정재', '편재'].indexOf(p.ganSipsin) >= 0) out.push({ pos: k, side: '간', sipsin: p.ganSipsin });
      if (['정재', '편재'].indexOf(p.jiSipsin) >= 0) out.push({ pos: k, side: '지', sipsin: p.jiSipsin });
    });
    return out;
  }

  /* 십신이 앉은 자리 조각 — ‘월지 신(申)·시지 사(巳)’ (컷에 실제 배치를 넣기 위해) */
  function whereSipsin(chart, names) {
    var S = global.Saju, out = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      if (names.indexOf(p.ganSipsin) >= 0) out.push(S.POS_GAN[k] + ' ' + p.ganName + '(' + ganHanja(p.gan) + ')');
      if (names.indexOf(p.jiSipsin) >= 0) out.push(S.POS_JI[k] + ' ' + p.jiName + '(' + jiHanja(p.ji) + ')');
    });
    return out;
  }
  /* 2027년에 원국과 부딪히는 달 — 종합정리본(digest.js)의 계산을 그대로 빌려 쓴다 */
  function pickMonths(chart) {
    var F = global.Fortune;
    if (!F || !F.monthPicks || !F.digestCtx) return null;
    return F.monthPicks(F.digestCtx(chart));
  }
  function pickMonthChip(chart) {
    var p = pickMonths(chart);
    if (!p || !p.hard.length) return '';
    return '센 달 ' + p.hard.slice(0, 2).map(function (h) { return h.m.label.replace('월', ''); }).join('·') + '월';
  }

  function cutsMoneyMain(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, prof = c.prof, y = c.y, C = prof.count;
    var jae = prof.jae, siksang = prof.siksang, bigo = prof.bigo;
    var pos = jaePositions(chart);
    var jaeJi = pos.filter(function (p) { return p.side === '지'; })[0];
    var leakGisin = y.gisin;

    return [
      {
        id: 'mm-hook', shot: 'close', face: 'r', mood: 'jade', expr: 'base', impact: 1,
        chips: ['재성 ' + jae + '개', '식상 ' + siksang + '개', '비겁 ' + bigo + '개'],
        lines: L(
          '돈 얘기부터 하자. 재성이 ' + jae + '개야.',
          jae === 0 ? '원국에 안 드러났어. 이 사주 돈은 버는 힘보다 관리에서 모여.'
            : jaeJi ? JAE_POS_TALK[jaeJi.pos] + '. 여기가 돈의 입구야.'
              : '천간에만 떠 있어. 돈이 보이는데 손에 안 남는 자리야.',
          ['재성 ' + jae + '개']
        ),
        ask: '내 돈 그릇부터'
      },
      {
        id: 'mm-path', shot: 'mid', face: 'l', mood: 'gold',
        chips: ['식상→재성 ' + (siksang >= 1 && jae >= 1 ? 'O' : 'X'), '용신 ' + y.elem, prof.dominant + ' 과다'],
        lines: L(
          siksang >= 1 && jae >= 1 ? '네 사주는 식상생재가 돼. 만든 걸 팔아서 돈으로 바꾸는 구조야.'
            : siksang === 0 ? '식상이 없어. 만들어서 파는 구조가 아니라, 관리·중개·자격으로 버는 쪽이 맞아.'
              : '재성이 없어서 식상이 밖으로만 나가. 만드는 건 잘하는데 돈으로 안 바뀌어.',
          '그래서 돈의 통로는 ' + y.elem + ' 기운. ' + c.prof.deepElem.jobField + ' 쪽이 그 길이야.',
          [y.elem]
        ),
        ask: '돈이 어디서 들어와?'
      },
      {
        id: 'mm-leak', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['새는 구멍 ' + leakGisin, '비겁 ' + bigo + '개', '겁재 ' + (C['겁재'] || 0)],
        lines: L(
          '새는 구멍은 ' + leakGisin + ' 기운 쪽.',
          bigo >= 2 ? '비겁이 ' + bigo + '개라 사람 문제로 나가는 돈이 제일 커. 보증·동업·지인 대출은 진짜 조심해.'
            : '기분 따라 트는 지출이 구멍이야. 그건 사주가 아니라 습관이니까 고칠 수 있어.',
          [leakGisin]
        ),
        ask: '돈은 어디서 새?'
      },
      {
        id: 'mm-bowl', shot: 'sky', face: 'l', mood: 'sand',
        chips: [C['편재'] > C['정재'] ? '편재 우세' : C['정재'] > C['편재'] ? '정재 우세' : '반반', chart.strength, '관성 ' + prof.gwan + '개'],
        lines: L(
          C['편재'] > C['정재'] ? '편재가 더 많아. 돈이 크게 돌아 들어오는 그릇이야. 대신 크게 나가기도 해.'
            : C['정재'] > C['편재'] ? '정재가 더 많아. 차곡차곡 쌓이는 그릇이야. 급하게 크게 버는 건 안 맞아.'
              : '정재랑 편재가 반반. 안정 수입 하나, 변동 수입 하나를 같이 가져가면 그릇이 커져.',
          chart.strength === '신강' ? '세력이 세서 감당은 돼. 문제는 그 힘으로 사람을 밀어내는 거야.'
            : chart.strength === '신약' ? '세력이 여려서 큰돈 혼자 감당은 무리야. 파트너와 자동화로 다뤄.'
              : '감당하는 힘은 무난해. 결정만 미루지 마.',
          [chart.strength]
        ),
        ask: '내 재물 그릇은?'
      },
      {
        id: 'mm-mis', shot: 'mid', face: 'r', mood: 'violet', expr: 'sharp',
        chips: ['팩폭', '재성 ' + jae + '개', '용신 ' + y.group],
        lines: L(
          jae === 0 ? '팩폭할게. 재성 없다고 돈 못 버는 거 아니야. 다만 저축이 안 되면 평생 월급만 남아.'
            : jae >= 3 ? '팩폭할게. 재성 많다고 부자 아니야. 문이 여러 개면 관리가 안 돼서 다 새.'
              : '팩폭할게. 재성 하나로 버는 건 좋은데, 그 하나가 끊기면 바로 무너져.',
          y.group === '재성' ? '대신 용신이 재성이라 돈을 직접 만지는 일이 너를 살려.' : '용신이 ' + y.group + ' 쪽이라 남 따라 투자하면 새는 돈만 커져.',
          ['팩폭']
        ),
        ask: '돈에 대한 팩폭 해줘'
      },
      {
        id: 'mm-time', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, c.cur ? '대운 ' + c.cur.ganzi : '대운 전', '돈 달'],
        lines: L(
          c.cur ? '지금 ' + c.cur.ganzi + ' 대운은 ' + c.cur.ganSipsin + ' 흐름. ' + c.prof.daeunTalk[c.cur.ganSipsin] : '아직 대운 전이라 큰돈보다 씨앗을 심는 때야.',
          '2027년은 ' + c.y27.ganSipsin + ' 운. ' + (['정재', '편재'].indexOf(c.y27.ganSipsin) >= 0 ? '돈 물길이 트이는 해니까 둑부터 쌓아.' : '버는 해가 아니라 지키는 해야. 지출 상한을 정해.'),
          [c.y27.ganSipsin]
        ),
        ask: '돈은 언제 풀려?'
      },
      {
        id: 'mm-do', shot: 'mid', face: 'r', mood: 'jade', expr: 'warm',
        chips: ['통장 셋', '자동이체', leakGisin + ' 상한'],
        lines: L(
          '실행은 셋만. 생활비·비상금·투자 통장을 나눠.',
          '월급일 다음 날 자동이체로 순서를 고정하고, ' + leakGisin + ' 기운 키우는 지출엔 상한을 걸어.',
          ['통장 셋']
        ),
        ask: '돈 관리 어떻게 해?'
      },
      {
        id: 'mm-end', shot: 'sky', face: 'l', mood: 'gold', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', jae === 0 ? '막는 힘' : '한 우물', y.elem + ' 기운'],
        lines: L(
          '정리하면 ' + (jae === 0 ? '막는 힘' : '한 우물') + '에서 돈이 모이는 사주야.',
          '버는 법보다 안 새게 하는 법을 먼저 배워. 순서가 그거야.',
          ['막는 힘']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 10. 돈 되는 일 찾기 ---------- */
  function cutsMoneyJob(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, prof = c.prof, y = c.y, G = c.g;
    var jobs = prof.deepGan.jobs || [];
    var gwan = prof.gwan, yangin = c.sal1('yangin'), ch = c.ch;
    var goegang = c.sal1('goegang');

    return [
      {
        id: 'mj-hook', shot: 'close', face: 'r', mood: 'sand', expr: 'base', impact: 1,
        chips: [jobs[0], '용신 ' + y.elem, '식상 ' + prof.siksang + '개'],
        lines: L(
          '돈 되는 일 찾는 거지. 답은 이미 네 글자에 있어.',
          G.short + '의 힘은 ' + jobs[0] + ' 쪽에서 터져. 기본 적성은 ' + jobs.slice(0, 2).join('·') + '야.',
          [jobs[0]]
        ),
        ask: '내가 돈 되는 일은?'
      },
      {
        id: 'mj-apt', shot: 'mid', face: 'l', mood: 'gold',
        chips: jobs.slice(0, 3),
        lines: L(
          jobs.slice(0, 3).join(' · ') + '. 이 세 개가 네 자리야.',
          '여기에 ' + y.elem + ' 기운이 붙어서 ' + prof.deepElem.jobField + ' 쪽에서 성과가 더 잘 나.',
          [y.elem]
        ),
        ask: '구체적으로 무슨 일?'
      },
      {
        id: 'mj-org', shot: 'close', face: 'r', mood: 'violet',
        chips: ['관성 ' + gwan + '개', yangin ? '양인살' : '양인 없음', goegang ? '괴강살' : '조직형 여부'],
        lines: L(
          gwan >= 2 ? '관성이 ' + gwan + '개라 조직에서 자리 잡는 쪽이 편해. 규칙 안에서 힘이 나.'
            : gwan === 0 ? '관성이 없어. 남 밑에 오래 있으면 답답해서 결국 나와. 독립형이야.'
              : '관성이 하나. 조직에서 실력 쌓고 나가는 순서가 안전해.',
          yangin || goegang ? '게다가 양인·괴강 계열이 있어서 한 번 결심하면 밀어붙여. 대신 사람 쓰는 법을 먼저 배워.' : '사람을 쓰기보다 혼자 책임지는 쪽이 편한 사주야.',
          ['관성 ' + gwan + '개']
        ),
        ask: '직장과 사업 중 뭐가 맞아?'
      },
      {
        id: 'mj-talent', shot: 'sky', face: 'l', mood: 'jade',
        chips: ['식상 ' + prof.siksang + '개', '인성 ' + prof.inGroup + '개', '재성 ' + prof.jae + '개'],
        lines: L(
          prof.siksang >= 2 ? '식상이 ' + prof.siksang + '개. 만들고 말하는 게 곧 상품이야.' : '식상이 적어. 만드는 것보다 관리·중개·판단으로 돈을 벌어.',
          prof.inGroup >= 2 ? '인성도 ' + prof.inGroup + '개라 배운 걸 문서로 남기면 그게 값이 돼.' : '배움을 오래 끌지 마. 몸으로 부딪혀 익히는 쪽이 빨라.',
          ['식상 ' + prof.siksang + '개']
        ),
        ask: '내 재능이 돈이 돼?'
      },
      {
        id: 'mj-avoid', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp',
        chips: ['피할 자리', y.gisin, '권한 없는 자리'],
        lines: L(
          '연봉보다 환경부터 봐. 권한 없이 보고만 반복하는 자리에서 먼저 지쳐.',
          y.gisin + ' 기운이 강한 조직은 나쁜 사람이 없어도 너만 소모돼. 이직할 때 이 조건부터 걸러.',
          [y.gisin]
        ),
        ask: '어떤 자리를 피해야 해?'
      },
      {
        id: 'mj-time', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, c.cur ? '대운 ' + c.cur.ganzi : '대운 전', c.nxt ? '다음 ' + c.nxt.ganzi : '다음 판'],
        lines: L(
          ['정관', '편관'].indexOf(c.y27.ganSipsin) >= 0 ? '2027년은 이름과 자리가 오르는 해. 옮길 명분이 생겨.'
            : ['정인', '편인'].indexOf(c.y27.ganSipsin) >= 0 ? '2027년은 자격·공부로 실력을 증명하는 해. 그게 다음 자리를 열어.'
              : '2027년은 새 판보다 지금 자리에서 실적을 굳히는 해야.',
          c.nxt ? c.nxt.ganzi + ' 대운(' + c.nxt.startAge + '세)부터 판이 바뀌어. 그 전에 포트폴리오를 만들어둬.' : '대운이 아직이라 지금은 실력을 쌓는 때야.',
          ['2027']
        ),
        ask: '언제 옮기는 게 좋아?'
      },
      {
        id: 'mj-end', shot: 'sky', face: 'r', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', jobs[0], '관성 ' + gwan + '개'],
        lines: L(
          '정리하면 ' + jobs[0] + ' 쪽에서 ' + iga(GT.weapon) + ' 터지는 사주야.',
          gwan >= 1 ? '조직에서 이름을 먼저 세우고, 그다음에 나가.' : '처음부터 내 이름 걸고 나가. 대신 동업은 피해.',
          [jobs[0]]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 11. 인생역전 타이밍 ---------- */
  function cutsMoneyMove(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, prof = c.prof, y = c.y;
    var cur = c.cur, nxt = c.nxt;
    var hitsCur = cur ? transitHits(c, cur.ji) : [];
    var y27Hits = transitHits(c, c.y27.ji);

    return [
      {
        id: 'mmv-hook', shot: 'close', face: 'r', mood: 'blue', expr: 'base', impact: 1,
        chips: [cur ? '대운 ' + cur.ganzi : '대운 전', chart.daeun.age + '세', '2027 ' + c.y27.ganSipsin],
        lines: L(
          cur ? '지금 ' + cur.ganzi + ' 대운 ' + chart.daeun.yearsIntoDaeun + '년째야. ' + chart.daeun.age + '세.'
            : '아직 대운 전이야. ' + c.d.startAge + '세에 첫 판이 열려.',
          '지금 뛰어도 되는지는 이 대운이 원국에 뭘 하는지로 갈려.',
          [cur ? cur.ganzi : '대운']
        ),
        ask: '지금 뛰어도 돼?'
      },
      {
        id: 'mmv-now', shot: 'mid', face: 'l', mood: 'indigo',
        chips: cur ? [cur.ganSipsin + ' 운', REL_NAME[hitsCur[0] ? hitsCur[0].kind : ''] || '무충돌', cur.startYear + '년 시작'] : ['대운 전', '기반 다지기'],
        lines: cur ? L(
          '이 대운은 ' + cur.ganSipsin + ' 흐름. ' + c.prof.daeunTalk[cur.ganSipsin],
          hitsCur.length ? '게다가 대운 지지 ' + iga(cur.ganzi.slice(1) + '(' + jiHanja(cur.ji) + ')') + ' ' + josa(hitsCur[0].where, '과', '와') + ' ' + josa(hitsCur[0].kind, '으로', '로') + ' 부딪혀. 그 자리가 먼저 흔들려.'
            : '대운이 원국과 부딪히는 자리가 없어. 크게 흔들리진 않으니 준비한 만큼만 나가.',
          [cur.ganSipsin]
        ) : L(
          '아직 대운 전이라 월주 ' + c.P.month.hangul + ' 기운이 바탕이야.',
          '이때는 크게 벌이기보다 실력을 쌓는 게 이득이야. 첫 대운에 그게 다 쓰여.',
          ['기반']
        ),
        ask: '지금 대운은 어때?'
      },
      {
        id: 'mmv-next', shot: 'sky', face: 'r', mood: 'dawn',
        chips: nxt ? [nxt.ganzi + ' 대운', nxt.startAge + '세', nxt.startYear + '년'] : ['다음 판', '10년 뒤', '준비'],
        lines: nxt ? L(
          '다음 판은 ' + nxt.startAge + '세, ' + nxt.startYear + '년에 열려. ' + nxt.ganzi + '(' + nxt.hanja + ') 대운이야.',
          '그때 ' + nxt.ganSipsin + ' 운이 들어와. 남은 ' + Math.max(0, nxt.startAge - chart.daeun.age) + '년이 준비 기간이야.',
          [nxt.ganzi + ' 대운']
        ) : L(
          '이미 대운이 거의 다 왔어. 지금 판에서 마무리해야 해.',
          '10년마다 판이 바뀌니까, 다음 판은 지금 만든 것 위에 서.',
          ['10년']
        ),
        ask: '다음 대운은 언제야?'
      },
      {
        id: 'mmv-2027', shot: 'close', face: 'l', mood: 'gold', expr: 'sharp', impact: 1,
        chips: ['2027 정미', c.y27.ganSipsin, y27Hits.length ? y27Hits[0].kind + ' ' + y27Hits[0].where : '무충돌'],
        lines: L(
          '2027년은 ' + c.y27.ganSipsin + ' 운. ' + Y27_TALK[c.y27.ganSipsin] + '.',
          y27Hits.length ? '미(未)가 ' + josa(y27Hits[0].where, '과', '와') + ' ' + josa(y27Hits[0].kind, '으로', '로') + ' 부딪혀. 그 자리가 먼저 움직여.'
            : '미(未)가 원국과 부딪히는 자리가 없어. 큰 변동 없이 익히는 해야.',
          ['2027 정미']
        ),
        ask: '2027년에 뛰어도 돼?'
      },
      {
        id: 'mmv-risk', shot: 'mid', face: 'r', mood: 'crimson',
        chips: [(c.cnt.chung || 0) ? '충 ' + c.cnt.chung + '개' : '충 없음', '형 ' + (c.cnt.hyung || 0) + '개', prof.sipsin.weak],
        lines: L(
          (c.cnt.chung || 0) ? '원국에 충이 ' + c.cnt.chung + '개 있어. 이 사주는 변동이 곧 기회지만, 준비 없이 뛰면 그대로 깨져.' : '원국에 충이 없어. 큰 변동을 스스로 만들지 않으면 판이 그대로야.',
          '그래서 뛸 때는 ' + eul(prof.sipsin.weak) + ' 먼저 막아. 그게 안 막히면 새 판에서도 같은 자리에서 넘어져.',
          [prof.sipsin.weak]
        ),
        ask: '뛰면 뭐가 위험해?'
      },
      {
        id: 'mmv-prep', shot: 'mid', face: 'l', mood: 'jade', expr: 'warm',
        chips: ['준비물 셋', y.elem + ' 기운', '3개월'],
        lines: L(
          '준비물은 셋. 3개월치 생활비, 네 이름으로 된 결과물 하나, 그리고 ' + y.elem + ' 기운 사람 한 명.',
          '이 셋이 없으면 뛰지 마. 대운은 준비된 사람한테만 판을 열어줘.',
          ['준비물 셋']
        ),
        ask: '뭘 준비해야 해?'
      },
      {
        id: 'mmv-end', shot: 'sky', face: 'r', mood: 'blue', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', cur ? cur.ganzi : '대운 전', nxt ? nxt.startYear + '년' : ''],
        lines: L(
          '정리하면 ' + (nxt ? nxt.startYear + '년 ' + nxt.ganzi + ' 대운이 진짜 문이야.' : '지금 판에서 매듭지어.'),
          '그때까지 버티는 게 아니라 준비하는 거야. 그 차이가 결과를 갈라.',
          [nxt ? nxt.startYear + '년' : '준비']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 12. 부수입·사업운 ---------- */
  function cutsMoneySide(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, prof = c.prof, y = c.y, C = prof.count;
    var gwan = prof.gwan, bigo = prof.bigo, ky = C['겁재'] || 0;
    var hap = c.one(['육합', '천간합']);

    return [
      {
        id: 'ms-hook', shot: 'close', face: 'r', mood: 'violet', expr: 'base', impact: 1,
        chips: ['관성 ' + gwan + '개', '비겁 ' + bigo + '개', '식상 ' + prof.siksang + '개'],
        lines: L(
          '혼자 벌어볼 생각이지. 관성이 ' + gwan + '개야.',
          gwan === 0 ? '관성이 없어서 남 밑에 오래 있기 답답한 팔자야. 혼자 하는 쪽이 맞아.'
            : gwan >= 2 ? '관성이 ' + gwan + '개라 혼자 벌면 책임이 전부 네 몫이 돼. 각오는 돼 있어?'
              : '관성이 하나. 조직에 몸은 두고 부수입으로 시작하는 게 안전해.',
          ['관성 ' + gwan + '개']
        ),
        ask: '혼자 벌어도 될까?'
      },
      {
        id: 'ms-alone', shot: 'mid', face: 'l', mood: 'sand',
        chips: [chart.strength, '비겁 ' + bigo + '개', prof.sipsin.weak],
        lines: L(
          chart.strength === '신강' ? '세력이 세서 혼자 밀고 나가는 힘은 있어. 문제는 마감과 돈 관리야.' : '세력이 여려서 혼자 다 떠안으면 오래 못 가. 시스템을 먼저 만들어.',
          '부수입은 ' + (prof.siksang >= 1 ? '네가 만든 걸 파는 형태가 제일 빨라.' : '남의 물건을 잇거나 중개하는 형태가 맞아.'),
          [prof.dominant]
        ),
        ask: '나 독립형이야?'
      },
      {
        id: 'ms-partner', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['겁재 ' + ky + '개', hap ? REL_NAME[hap.kind] : '합 없음', '동업 주의'],
        lines: L(
          ky >= 1 ? '겁재가 ' + ky + '개 있어. 동업하면 돈은 같이 벌고 결정은 못 해. 지분 문서 없이는 시작하지 마.' : '겁재가 없어서 동업 자체는 나쁘지 않아. 대신 역할을 문서로 나눠.',
          hap ? iga(relFact(hap)) + ' 걸린 사주라 정이 먼저 붙어. 그 정에 돈 계산을 미루면 손해야.' : '합이 없어서 사람 사이 경계는 분명해. 대신 혼자 판단이 빨라.',
          [ky >= 1 ? '겁재 ' + ky + '개' : '동업']
        ),
        ask: '동업해도 돼?'
      },
      {
        id: 'ms-what', shot: 'sky', face: 'l', mood: 'jade',
        chips: ['용신 ' + y.elem, clip(prof.deepElem.jobField, 16), '식상 ' + prof.siksang + '개'],
        lines: L(
          '맞는 부수입은 ' + prof.deepElem.jobField + ' 쪽이야. ' + y.elem + ' 기운이 도는 분야.',
          '처음엔 한 달에 한 번 돈이 들어오는 형태로 시작해. 반복되는 구조가 붙으면 그게 사업이야.',
          [y.elem]
        ),
        ask: '무슨 부수입이 맞아?'
      },
      {
        id: 'ms-manage', shot: 'mid', face: 'r', mood: 'gold',
        chips: ['생활비 통장', '사업 통장 분리', '비상금 3개월'],
        lines: L(
          '돈은 무조건 분리해. 사업 통장을 따로 파고, 생활비는 그 통장에서만 꺼내.',
          '3개월 비상금이 없으면 첫 달 적자에 바로 흔들려. 그게 제일 흔한 실패야.',
          ['분리']
        ),
        ask: '돈은 어떻게 관리해?'
      },
      {
        id: 'ms-time', shot: 'sky', face: 'l', mood: 'blue',
        chips: ['2027 ' + c.y27.ganSipsin, c.cur ? '대운 ' + c.cur.ganzi : '대운 전', '시작 시점'],
        lines: L(
          ['비견', '겁재'].indexOf(c.y27.ganSipsin) >= 0 ? '2027년은 내 힘이 세지는 해. 내 이름으로 시작하기 좋아. 대신 경쟁도 같이 와.'
            : '2027년은 ' + c.y27.ganSipsin + ' 운. 시작보다 다지는 쪽에 힘이 실려.',
          c.cur ? c.cur.ganSipsin + ' 대운이 ' + (c.cur.ganSipsin === '편재' ? '바로 시작해도 되는 흐름이야.' : '준비가 먼저야. 대운 끝물에 시작하면 힘이 빠져.') : '대운 전이면 지금은 씨앗만 심어.',
          [c.y27.ganSipsin]
        ),
        ask: '언제 시작하는 게 좋아?'
      },
      {
        id: 'ms-end', shot: 'sky', face: 'r', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', '관성 ' + gwan + '개', '겁재 ' + ky + '개'],
        lines: L(
          '정리하면 ' + (gwan === 0 ? '혼자 하는 사주' : '조직에 몸 두고 부수입') + '. 대신 동업은 문서부터.',
          '혼자 벌수록 네 이름과 돈 통장이 분리돼 있어야 오래가.',
          ['문서']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 13. 마라맛 팩폭 사주 ---------- */
  function cutsPackpok(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, G = c.g, J = c.j, prof = c.prof, y = c.y;
    var dg = prof.deepGan, ts = prof.sipsin;
    var clash = c.one(['충', '천간충', '형', '원진']);
    var wonjin = c.sal1('dohwa') || c.sal1('hongyeom');
    var gwan = prof.gwan, jae = prof.jae;

    return [
      {
        id: 'pm-hook', shot: 'close', face: 'r', mood: 'violet', expr: 'base', impact: 1,
        chips: ['각오', G.short, ts.weak],
        lines: L(
          '팩폭이라 했으니까 각오해. 맞는 말만 할 거야.',
          '네 사주에서 제일 자주 나오는 실수는 ' + ts.weak + '. 이거 하나로 인생이 두 번 꺾였어.',
          [ts.weak]
        ),
        ask: '각오했어. 시작해'
      },
      {
        id: 'pm-out', shot: 'mid', face: 'l', mood: 'indigo',
        chips: [G.short, G.keywords[0], '첫인상'],
        lines: L(
          '사람들이 보는 너는 ' + G.short + '. ' + GT.look + '.',
          '이 인상이 손해 볼 때가 있어. 너는 그냥 곧은 건데, 남은 차갑다고 느껴.',
          [G.short]
        ),
        ask: '남들이 보는 나는 어때?'
      },
      {
        id: 'pm-in', shot: 'close', face: 'r', mood: 'violet', expr: 'sharp',
        chips: ['속마음', dg.words[0], dg.words[1]],
        lines: L(
          '속은 정반대야. ' + GT.inside + '.',
          '이걸 아는 사람은 한 명도 없을걸. 너도 이걸 말 안 하니까 계속 혼자 앓아.',
          [dg.words[0]]
        ),
        ask: '속은 또 어떻게 돼?'
      },
      {
        id: 'pm-habit', shot: 'mid', face: 'l', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['습관', clip(habitWord(prof.deepElem.avoidPattern), 12), '기신 ' + y.gisin],
        lines: L(
          '실수 하나. ' + GT.stress + '.',
          '그때 너는 일을 더 떠안고, 미루는 쪽으로 도망가. 그 순서가 제일 위험해.',
          [y.gisin]
        ),
        ask: '내가 반복하는 실수는?'
      },
      {
        id: 'pm-people', shot: 'close', face: 'r', mood: 'sand',
        chips: [clash ? REL_NAME[clash.kind] + ' ' + clash.bPos : '부딪힘 없음', clip(JT.caution, 12), '가까운 사람'],
        lines: L(
          clash ? '실수 둘. ' + relFact(clash) + '. 이 자리 사람과 말이 자주 어긋나.' : '실수 둘. 원국이 순해서 갈등이 안 보이는데, 그게 쌓여.',
          JT.caution + '. 그게 가까운 사람에게 특히 세게 나와.',
          [clash ? clash.bPos : '쌓임']
        ),
        ask: '관계에서 뭘 실수해?'
      },
      {
        id: 'pm-money', shot: 'mid', face: 'l', mood: 'jade',
        chips: ['재성 ' + jae + '개', '관성 ' + gwan + '개', '새는 곳 ' + y.gisin],
        lines: L(
          jae === 0 ? '실수 셋. 돈이 안 모이는 게 아니라, 모이는 순간 어디론가 나가.' : '실수 셋. 돈이 들어올 때 네가 먼저 커진 소리를 내.',
          gwan === 0 ? '관성이 없어서 상사 말을 못 참아. 그게 이직을 반복하게 만들어.' : '관성이 ' + gwan + '개라 남의 기대를 먼저 챙기다 네 몫을 놓쳐.',
          [y.gisin]
        ),
        ask: '돈에서 뭘 실수해?'
      },
      {
        id: 'pm-fix', shot: 'mid', face: 'r', mood: 'dawn', expr: 'warm',
        chips: ['처방', ts.weak, '한 문장'],
        lines: L(
          '처방은 하나야. ' + iga(ts.weak) + ' 나올 상황을 아예 안 만드는 것.',
          '성격 고치지 마. 대신 그 장면이 오면 3초 세고, 못 이기겠으면 자리를 떠. 그게 전부야.',
          ['3초']
        ),
        ask: '그럼 어떻게 고쳐?'
      },
      {
        id: 'pm-end', shot: 'sky', face: 'l', mood: 'violet', expr: 'base', impact: 1,
        chips: ['한 줄 정리', ts.weak, dg.words[0]],
        lines: L(
          '정리하면 ' + ts.weak + '만 피하면 ' + iga(dg.words[0]) + ' 살아나.',
          '맞는 말 하니까 기분 나쁘지? 그게 네가 아직 안 바뀐 증거야.',
          [ts.weak]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 14. 겉과 속 다른 반전 매력 ---------- */
  function cutsWeapon(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, G = c.g, J = c.j, prof = c.prof, y = c.y;
    var dg = prof.deepGan;
    var sals = (c.gch.sals || []).filter(function (s) {
      return ['cheoneul', 'yangin', 'goegang', 'munchang', 'hwagae', 'yeokma'].indexOf(s.kind) >= 0;
    });
    var uniq = [];
    sals.forEach(function (s) { if (!uniq.some(function (u) { return u.kind === s.kind; })) uniq.push(s); });

    return [
      {
        id: 'pw-hook', shot: 'close', face: 'r', mood: 'dawn', expr: 'base', impact: 1,
        chips: ['무기 ' + (2 + Math.min(uniq.length, 1)) + '개', G.short, J.keyword],
        lines: L(
          '네 무기 몇 개인지 세봤어. 최소 두 개는 확실해.',
          '본인은 이게 무기인 줄 모르고 있어. 그래서 계속 남의 무기를 부러워해.',
          ['무기']
        ),
        ask: '내 무기 뭐뭐야?'
      },
      {
        id: 'pw-first', shot: 'mid', face: 'l', mood: 'gold',
        chips: [clip(G.strength, 12), dg.words[0], G.keywords[1]],
        lines: L(
          '첫 번째 무기는 ' + G.strength + '.',
          GT.weapon + ' — 이건 배운 게 아니라 원래 손에 있던 거야.',
          [G.short]
        ),
        ask: '첫 번째 무기는?'
      },
      {
        id: 'pw-second', shot: 'close', face: 'r', mood: 'violet',
        chips: uniq.length ? [uniq[0].name, uniq[0].where + ' ' + uniq[0].char, '두 번째 무기'] : ['귀인 없음', '두 번째 무기', J.keyword],
        lines: uniq.length ? L(
          '두 번째는 ' + salFact(uniq[0]) + ' 있어. 이게 두 번째 무기야.',
          uniq[0].kind === 'cheoneul' ? '막힐 때 사람이 먼저 오는 힘. 이건 돈으로 못 사.'
            : uniq[0].kind === 'yangin' ? '한 번 결심하면 뚫는 힘. 대신 방향이 틀리면 더 크게 다쳐.'
              : uniq[0].kind === 'goegang' ? '압박에서 오히려 강해지는 힘. 큰일이 터질 때 진짜 실력이 나와.'
                : uniq[0].kind === 'munchang' ? '말과 글로 사람을 설득하는 힘. 문서 하나로 판을 바꿔.'
                  : uniq[0].kind === 'hwagae' ? '혼자 파고드는 힘. 남이 싫어하는 깊이를 네가 버텨.'
                    : '자리를 옮기면 운이 따라오는 힘. 한 곳에 오래 있으면 죽어.',
          [uniq[0] ? uniq[0].name : '무기']
        ) : L(
          '두 번째는 일지 ' + J.name + '. ' + J.keyword + ' 결이 사람을 붙잡아.',
          '화려한 무기는 없어. 대신 오래 가는 쪽. 이게 결국 이기는 타입이야.',
          [J.keyword]
        ),
        ask: '두 번째 무기는?'
      },
      {
        id: 'pw-off', shot: 'mid', face: 'l', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: ['안 터지는 이유', prof.sipsin.weak, '기신 ' + y.gisin],
        lines: L(
          '근데 왜 안 터지냐. 무기를 꺼내는 타이밍을 놓쳐서야.',
          iga(prof.sipsin.weak) + ' 그 순간을 덮어. 그래서 이기는 자리에서도 한 발 물러나.',
          [prof.sipsin.weak]
        ),
        ask: '왜 무기가 안 터져?'
      },
      {
        id: 'pw-use', shot: 'mid', face: 'r', mood: 'jade', expr: 'warm',
        chips: ['쓰는 법', y.elem + ' 기운', '3번'],
        lines: L(
          '쓰는 법은 간단해. 결정할 때 ' + eul(GT.weapon) + ' 먼저 꺼내.',
          '그리고 ' + y.elem + ' 기운 자리에서 말해. 그 자리에서 네 무기가 두 배로 먹혀.',
          [y.elem]
        ),
        ask: '어떻게 쓰면 돼?'
      },
      {
        id: 'pw-end', shot: 'sky', face: 'l', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', dg.words[0], G.short],
        lines: L(
          '정리하면 ' + wa(dg.words[0]) + ' ' + (uniq[0] ? uniq[0].name : J.keyword) + '. 이 둘이 네 무기야.',
          '남의 무기 부러워하지 마. 너는 다른 판에서 이기는 사주야.',
          [dg.words[0]]
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 15. 집착·소유욕 테스트 ---------- */
  function cutsRelation(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, J = c.j, G = c.g, prof = c.prof, y = c.y;
    var inGroup = prof.inGroup, bigo = prof.bigo;
    var won = c.one(['원진']), hyung = c.one(['형']), hae = c.one(['해']);
    var gui = c.sal1('cheoneul');
    var pct = Math.min(95, 40 + inGroup * 8 + bigo * 4 + (won ? 10 : 0) + (hyung ? 6 : 0));

    return [
      {
        id: 'pr-hook', shot: 'close', face: 'r', mood: 'rose', expr: 'base', impact: 1,
        chips: ['집착 ' + pct + '%', '인성 ' + inGroup + '개', '비겁 ' + bigo + '개'],
        lines: L(
          '집착 지수 ' + pct + '%. 인성 ' + inGroup + '개, 비겁 ' + bigo + '개' + (won ? ', 원진까지' : '') + '에서 나온 숫자야.',
          '이건 사랑이 커서가 아니라, 내 자리를 뺏길까 봐 커지는 쪽이야.',
          ['집착 ' + pct + '%']
        ),
        ask: '내 집착 몇 %야?'
      },
      {
        id: 'pr-root', shot: 'mid', face: 'l', mood: 'violet',
        chips: [J.keyword, '소유욕의 정체', G.short],
        lines: L(
          '소유욕의 정체는 일지 ' + J.name + '. ' + J.keyword + ' 결이야.',
          c.conflict + '. 그래서 확인하고 싶어지고 더 불안해져.',
          [J.keyword]
        ),
        ask: '왜 이렇게 집착해?'
      },
      {
        id: 'pr-trigger', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: [won ? '원진 ' + won.aPos : hyung ? '형 ' + hyung.aPos : '트리거', hae ? '해 ' + hae.bPos : '말투', '확인 지점'],
        lines: L(
          won ? relFact(won) + '. 이 자리 사람한테 이유 없이 서먹한 감정이 올라와.' : hyung ? relFact(hyung) + '. 가까운 사이에서 서로를 갉는 자리야.' : '원국에 독한 자리가 없어서 트리거가 밖에서 와. 연락이 늦으면 바로 그쪽으로 가.',
          '그 순간에 너는 확인부터 해. 그게 상대를 제일 지치게 해.',
          [won ? '원진' : hyung ? '형' : '확인']
        ),
        ask: '언제 집착이 터져?'
      },
      {
        id: 'pr-cost', shot: 'mid', face: 'l', mood: 'sand',
        chips: ['반복', prof.sipsin.weak, '말의 온도'],
        lines: L(
          '이 패턴이 반복되면 결국 네가 먼저 지쳐서 끊어.',
          '그리고 ' + iga(prof.sipsin.weak) + ' 나올 때 끊는 말이 너무 세. 상대는 그 말만 기억해.',
          [prof.sipsin.weak]
        ),
        ask: '이러면 관계가 어떻게 돼?'
      },
      {
        id: 'pr-gui', shot: 'sky', face: 'r', mood: 'jade', expr: 'warm',
        chips: gui ? ['천을귀인 ' + gui.where, '귀인', c.prof.elemAnimals[0]] : ['귀인 ' + c.prof.elemAnimals[0], '편한 사람', J.keyword],
        lines: L(
          gui ? salFact(gui) + ' 있어. 불안할 때 그 자리에서 만난 사람에게 먼저 말해.' : '귀인은 ' + c.prof.elemAnimals.join('·') + '. 이 띠 사람 앞에서 네가 제일 편해져.',
          '집착은 혼자 삭이면 커져. 말할 사람 한 명만 정해두면 절반은 줄어.',
          [c.prof.elemAnimals[0]]
        ),
        ask: '누구한테 기대면 돼?'
      },
      {
        id: 'pr-fix', shot: 'mid', face: 'r', mood: 'dawn',
        chips: ['규칙 하나', '연락 규칙', '3일'],
        lines: L(
          '처방은 규칙 하나. 확인하고 싶을 때 3일을 기다려.',
          '그 3일 동안 ' + eul(prof.deepElem.habit) + ' 해. 손이 먼저 움직이면 머리가 따라와.',
          ['3일']
        ),
        ask: '어떻게 줄여?'
      },
      {
        id: 'pr-end', shot: 'sky', face: 'l', mood: 'rose', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', J.keyword, '집착 ' + pct + '%'],
        lines: L(
          '정리하면 집착 ' + pct + '%. 높은 편인데, 이건 애정이 깊다는 뜻이기도 해.',
          '문제는 확인하는 방식이야. 붙잡는 대신 물어봐. 그게 관계를 살려.',
          ['물어봐']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 16. 2027 신년운세 ---------- */
  function cutsNewyear(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, prof = c.prof, y = c.y, y27 = c.y27;
    var hits = transitHits(c, y27.ji);
    var loveHit = (c.gender === 'm' ? ['정재', '편재'] : ['정관', '편관']);
    var loveNow = loveHit.indexOf(y27.ganSipsin) >= 0 || loveHit.indexOf(y27.jiSipsin) >= 0;
    var ganRelY27 = c.S.ganRel(y27.gan, chart.dayMaster.gan) || [];
    var chungMonths = (function () {
      var out = [];
      ['year', 'month', 'day', 'hour'].forEach(function (k) {
        if (!c.P[k]) return;
        if (c.S.jiRel(y27.ji, c.P[k].ji) && c.S.jiRel(y27.ji, c.P[k].ji).some(function (r) { return r.kind === '충'; })) {
          out.push(c.S.POS_JI[k]);
        }
      });
      return out;
    })();

    return [
      {
        id: 'ny-hook', shot: 'close', face: 'r', mood: 'gold', expr: 'base', impact: 1,
        chips: ['2027 정미', y27.ganSipsin + ' 운', y27.jiSipsin + ' 운'],
        lines: L(
          '2027년은 정미(丁未)년. 네 일간 기준으로 ' + y27.ganSipsin + ' 운이야.',
          '천간 정(丁)은 ' + y27.ganElem + ', 지지 미(未)는 ' + y27.jiElem + '. ' + (y27.ganElem === y.elem || y27.jiElem === y.elem ? '네 용신이 직접 들어오는 해야.' : '네 용신은 안 들어와. 그래서 익히는 해로 봐.'),
          ['2027 정미']
        ),
        ask: '2027년 총운부터'
      },
      {
        id: 'ny-struct', shot: 'sky', face: 'l', mood: 'indigo',
        chips: [ganRelY27.length ? ganRelY27[0].kind : '천간 무관', hits.length ? hits[0].kind + ' ' + hits[0].where : '지지 무충돌', '입춘 2/4'],
        lines: L(
          ganRelY27.length ? '천간 정(丁)이 네 일간 ' + josa(chart.dayMaster.name, '과', '와') + ' ' + ganRelY27[0].kind + '이야. ' + (ganRelY27[0].kind === '천간합' ? '묶이는 해라 일이 붙어.' : '부딪히는 해라 말과 서류가 문제야.') : '천간 정(丁)은 네 일간과 직접 안 엮여. 큰 사건은 지지에서 와.',
          hits.length ? '지지 미(未)가 ' + josa(hits[0].where, '과', '와') + ' ' + josa(hits[0].kind, '으로', '로') + ' 부딪혀. 그 자리가 2027년의 사건 자리야.' : '지지 미(未)가 원국과 부딪히지 않아. 잔잔한 해야.',
          ['미(未)']
        ),
        ask: '2027년 구조는?'
      },
      {
        id: 'ny-half', shot: 'mid', face: 'r', mood: 'jade',
        chips: ['상반기 실행', '하반기 결산', '입춘 2/4'],
        lines: L(
          '상반기 1~3월은 준비, 4~6월은 실행이야. 입춘(2/4) 지나면서 판이 바뀌어.',
          '하반기 7~9월에 결과가 드러나. 입동(11/7)부터 결산이고, 미(未)는 6~8월에 힘이 실려.',
          ['하반기', '입춘']
        ),
        ask: '상·하반기 흐름은?'
      },
      {
        id: 'ny-money', shot: 'close', face: 'l', mood: 'sand',
        chips: ['재물', y27.ganSipsin, y27.jiSipsin],
        lines: L(
          ['정재', '편재'].indexOf(y27.ganSipsin) >= 0 ? '2027년은 돈이 직접 들어오는 해. 둑을 먼저 쌓아.' : '2027년은 돈이 크게 트이는 해가 아니야. 지키는 쪽에 힘을 써.',
          ['식신', '상관'].indexOf(y27.jiSipsin) >= 0 ? '지지에 식상이 와서 만든 게 팔려. 결과물을 밖으로 꺼내.'
            : ['정재', '편재'].indexOf(y27.jiSipsin) >= 0 ? '지지에 재성이 와서 돈이 직접 오가. 장부를 꼭 남겨.'
              : '지지 ' + y27.jiSipsin + ' 기운이라 돈은 사람을 통해 와. 인맥이 곧 매출이야.',
          [y27.ganSipsin]
        ),
        ask: '2027년 돈은?'
      },
      {
        id: 'ny-love', shot: 'mid', face: 'r', mood: 'rose',
        chips: ['인연', loveNow ? '문 열림' : '문 닫힘', '배우자성 ' + (c.gender === 'm' ? '재성' : '관성')],
        lines: loveNow ? L(
          '2027년에 ' + (loveHit.indexOf(y27.ganSipsin) >= 0 ? y27.ganSipsin : y27.jiSipsin) + ' 운이 들어와. 인연의 문이 열리는 해야.',
          '나가는 자리를 만들면 사람이 따라와. 집에 있으면 문만 열리고 끝나.',
          ['인연의 문']
        ) : L(
          '2027년은 인연의 문이 크게 안 열려. 배우자성이 안 들어와.',
          '대신 네 자리를 다지는 해야. 그게 다음 해 만남의 질을 올려.',
          ['인연']
        ),
        ask: '2027년 인연은?'
      },
      {
        id: 'ny-caution', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: chungMonths.length ? ['주의 ' + chungMonths.join('·'), '충', '큰 결정 미루기'] : ['큰 충돌 없음', '건강', '과로'],
        lines: chungMonths.length ? L(
          '주의할 자리는 ' + chungMonths.join('·') + '야. 미(未)와 충이 걸려.',
          '그 자리에 해당하는 달(1월·7월)엔 계약과 큰 결정을 미뤄. 대신 점검과 정리에 써.',
          [chungMonths.join('·')]
        ) : L(
          '원국과 크게 부딪히는 자리는 없어. 대신 ' + y27.jiSipsin + ' 운이 마음을 먼저 지치게 해.',
          '2027년은 잠 7시간을 지키는 게 운 관리야. 몸이 버티면 판이 열려.',
          ['잠']
        ),
        ask: '2027년 조심할 때는?'
      },
      {
        id: 'ny-do', shot: 'mid', face: 'l', mood: 'jade', expr: 'warm',
        chips: ['개운 ' + y.elem, c.prof.elementInfo.color, c.prof.elementInfo.place],
        lines: L(
          '2027년 개운은 ' + y.elem + ' 기운. 색은 ' + c.prof.elementInfo.color + ', 방향은 ' + c.prof.elementInfo.place + '.',
          '그리고 상반기에 한 번, 하반기에 한 번. 큰 결정은 두 번 확인해.',
          [y.elem]
        ),
        ask: '2027년 개운 팁은?'
      },
      {
        id: 'ny-end', shot: 'sky', face: 'r', mood: 'dawn', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', '2027 정미', y27.ganSipsin],
        lines: L(
          '정리하면 2027년은 ' + (y27.ganElem === y.elem || y27.jiElem === y.elem ? '네가 채워지던 기운이 직접 들어오는 해' : '벌이기보다 익히는 해') + '.',
          '상반기에 벌이고 하반기에 매듭지어. 그 순서만 지키면 크게 안 다쳐.',
          ['2027']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 17. 10년 대운 리셋 타이밍 ---------- */
  function cutsDaeun(chart) {
    var c = set(chart), GT = c.gt, JT = c.jt, y = c.y, cur = c.cur, nxt = c.nxt, d = c.d;
    var hitsCur = cur ? transitHits(c, cur.ji) : [];
    var hitsNext = nxt ? transitHits(c, nxt.ji) : [];

    return [
      {
        id: 'nd-hook', shot: 'close', face: 'r', mood: 'blue', expr: 'base', impact: 1,
        chips: [cur ? cur.ganzi + ' 대운' : '대운 전', d.age + '세', d.yearsIntoDaeun ? d.yearsIntoDaeun + '년째' : '시작 전'],
        lines: L(
          cur ? '지금 ' + cur.ganzi + '(' + cur.hanja + ') 대운의 ' + d.yearsIntoDaeun + '년째야. ' + d.age + '세.'
            : '아직 대운이 안 열렸어. ' + d.startAge + '세부터 첫 판이야.',
          '10년마다 판이 갈아엎어. 지금 안 풀린다고 조급해할 일은 아니야.',
          [cur ? cur.ganzi : '대운']
        ),
        ask: '내 대운 지금 어때?'
      },
      {
        id: 'nd-now', shot: 'mid', face: 'l', mood: 'indigo',
        chips: cur ? [cur.ganSipsin, cur.startAge + '~' + cur.endAge + '세', cur.startYear + '년'] : ['대운 전'],
        lines: cur ? L(
          '이 10년은 ' + cur.ganSipsin + ' 흐름. ' + c.prof.daeunTalk[cur.ganSipsin],
          hitsCur.length ? '대운 지지가 ' + josa(hitsCur[0].where, '과', '와') + ' ' + josa(hitsCur[0].kind, '으로', '로') + ' 부딪혀. 이 10년은 그 자리가 계속 흔들려.'
            : '대운이 원국과 부딪히는 자리가 없어. 판은 조용하고, 실력이 쌓이는 10년이야.',
          [cur.ganSipsin]
        ) : L(
          '아직 월주 ' + c.P.month.hangul + ' 기운이 바탕이야. 유년기 경험이 이후 대운을 쓰는 방식에 남아.',
          '첫 대운이 ' + (nxt ? nxt.ganzi + '(' + nxt.ganSipsin + ')' : '') + '이라, 그때부터 판이 열려.',
          ['월주']
        ),
        ask: '지금 대운이 뭘 해?'
      },
      {
        id: 'nd-impact', shot: 'close', face: 'r', mood: 'crimson', expr: 'sharp', impact: 1,
        chips: [hitsCur.length ? hitsCur[0].kind + ' ' + hitsCur[0].where : '충돌 없음', '일지 ' + c.j.name, '월지 ' + c.P.month.jiName],
        lines: hitsCur.length ? L(
          '가장 크게 흔들리는 건 ' + hitsCur[0].where + '. ' + iga(hitsCur[0].kind) + ' 걸려 있어.',
          DOM[(hitsCur[0].k)] + ' 자리니까, ' + (hitsCur[0].k === 'day' ? '배우자·내 몸' : hitsCur[0].k === 'month' ? '직장·부모' : hitsCur[0].k === 'year' ? '집안·초년' : '자식·말년') + ' 쪽에 변화가 와.',
          [hitsCur[0].where]
        ) : L(
          '이 대운은 원국을 크게 안 건드려. 그래서 네가 안 움직이면 10년이 그대로 가.',
          '조용한 대운은 편하지만, 그 안에서 아무것도 안 하면 다음 판에 빈손이야.',
          ['조용한 대운']
        ),
        ask: '대운이 어디를 흔들어?'
      },
      {
        id: 'nd-next', shot: 'sky', face: 'l', mood: 'gold',
        chips: nxt ? [nxt.ganzi + ' 대운', nxt.startAge + '세', nxt.startYear + '년'] : ['마지막 판'],
        lines: nxt ? L(
          '다음 판은 ' + nxt.startYear + '년, ' + nxt.startAge + '세에 열려. ' + nxt.ganzi + '(' + nxt.hanja + ') 대운, ' + nxt.ganSipsin + ' 흐름이야.',
          '여기서 ' + c.prof.daeunTalk[nxt.ganSipsin] + (hitsNext.length ? ' ' + wa(hitsNext[0].where) + ' ' + euro(hitsNext[0].kind) + ' 그 자리가 먼저 움직여.' : ' 원국과 부딪히는 자리가 없어 안정적으로 열려.'),
          [nxt.ganzi + ' 대운']
        ) : L(
          '이게 마지막으로 남은 판이야.',
          '지금 만든 걸 정리해서 다음 세대에 넘기는 쪽으로 써. 그게 이 대운의 역할이야.',
          ['마지막']
        ),
        ask: '다음 대운은?'
      },
      {
        id: 'nd-prep', shot: 'mid', face: 'r', mood: 'jade', expr: 'warm',
        chips: ['남은 ' + Math.max(0, nxt ? nxt.startAge - d.age : 0) + '년', '준비 셋', y.elem + ' 기운'],
        lines: L(
          nxt ? '대운이 바뀌기까지 ' + Math.max(0, nxt.startAge - d.age) + '년 남았어. 이때 세 개를 만들어.' : '지금 판을 매듭지을 세 개를 정해.',
          '자격 하나, 사람 셋, 그리고 돈 3개월치. 대운은 준비된 사람한테만 문을 열어.',
          ['준비']
        ),
        ask: '뭘 준비하면 돼?'
      },
      {
        id: 'nd-2027', shot: 'sky', face: 'l', mood: 'sand',
        chips: ['2027 ' + c.y27.ganSipsin, '대운과 겹침', '입춘'],
        lines: L(
          '2027년 ' + c.y27.ganSipsin + ' 운이 지금 대운 위에 얹혀.',
          (nxt && nxt.startYear <= 2027 ? '대운이 바뀌는 해라 판이 두 번 움직여. 큰 결정은 그 뒤로 미뤄.' : '대운이 안 바뀌니까 2027년은 준비를 마무리하는 해로 써.'),
          ['2027']
        ),
        ask: '2027년이랑 대운이 겹치면?'
      },
      {
        id: 'nd-end', shot: 'sky', face: 'r', mood: 'blue', expr: 'warm', impact: 1,
        chips: ['한 줄 정리', nxt ? nxt.startYear + '년' : '지금', y.elem + ' 기운'],
        lines: L(
          '정리하면 다음 판은 ' + (nxt ? nxt.startYear + '년 ' + nxt.ganzi + ' 대운' : '지금 이 판') + '.',
          '그때까지 버티는 게 아니라 준비하는 거야. 10년은 그 차이로 갈려.',
          [nxt ? nxt.startYear + '년' : '준비']
        ),
        ask: '한 줄로 정리해줘'
      }
    ];
  }

  /* ---------- 테마별 마지막 컷 — 리포트로 넘기는 말도 테마마다 다르게 ---------- */
  var CLOSE_LINE = {
    'jeontong-total': ['여덟 글자는 재료야. 오늘부터 그 재료를 어디에 쓸지가 진짜 사주야.', '원국 표랑 오행 비율까지 아래 리포트에 다 펼쳐놨어.'],
    'jeontong-ilju': ['일주는 평생 안 바뀌어. 그래서 이 두 글자를 알면 사람을 고르는 눈이 생겨.', '일간·일지 해석 전문은 아래 리포트에 있어.'],
    'jeontong-strength': ['세력은 타고나는 거야. 그런데 그 힘을 어디에 쓸지는 계속 바뀌어.', '용신·기신 계산 과정까지 아래 리포트에 담았어.'],
    'jeontong-remedy': ['개운은 하루 하나야. 오늘 하나만 정해서 3주 해봐.', '색·방향·음식·루틴 전체는 아래 리포트에 정리해뒀어.'],
    'love-main': ['매력은 이미 있어. 이제 누구에게 쓸지 고르는 일만 남았어.', '도화·홍염·귀인까지 아래 리포트에 자세히 있어.'],
    'love-spouse': ['결혼은 사주가 정하는 게 아니라, 같이 사는 규칙이 정해.', '배우자 자리와 시기 풀이는 아래 리포트에 더 있어.'],
    'love-som': ['마음은 말해야 전달돼. 이 사주는 특히 그게 중요해.', '연애 패턴과 시기별 조언은 아래 리포트에 있어.'],
    'love-reunion': ['재회는 상대가 아니라 네가 결정하는 거야.', '이별의 원인과 인연의 시기는 아래 리포트에 더 있어.'],
    'money-main': ['돈은 버는 힘보다 안 새게 하는 힘에서 모여.', '재물 그릇과 투자 성향은 아래 리포트에 더 있어.'],
    'money-job': ['직함보다 하루를 뭘로 쓰는지가 먼저야.', '적성·성공 환경·이직 시기는 아래 리포트에 있어.'],
    'money-move': ['때를 아는 사람은 안 서둘러도 앞서 가.', '대운 표와 다음 판은 아래 리포트에 있어.'],
    'money-side': ['혼자 벌수록 문서와 통장이 먼저야.', '동업 주의와 돈 관리법은 아래 리포트에 있어.'],
    'packpok-main': ['성격 고치라는 게 아니야. 그 장면을 피하라는 거야.', '급소와 스트레스 패턴은 아래 리포트에 더 있어.'],
    'packpok-weapon': ['무기는 만드는 게 아니라 이미 손에 있어.', '반전 매력과 쓰는 법은 아래 리포트에 있어.'],
    'packpok-relation': ['집착은 애정이 깊다는 뜻이야. 방식만 바꾸면 돼.', '관계 패턴과 귀인은 아래 리포트에 있어.'],
    'newyear-main': ['2027년은 익히는 해야. 서두르면 체력이 먼저 나가.', '월별 흐름과 개운법은 아래 리포트에 있어.'],
    'newyear-daeun': ['10년은 준비한 사람한테만 판을 열어.', '대운 표와 다음 판 준비는 아래 리포트에 있어.']
  };

  function closeCut(c, theme, key) {
    var lines = CLOSE_LINE[key] || CLOSE_LINE['jeontong-total'];
    return {
      id: 'closing', shot: 'sky', face: 'r', mood: 'dawn', expr: 'warm', impact: 1,
      chips: ['심층 리포트 ' + c.deepChars + '자', '읽는 시간 약 ' + c.readMin + '분',
        theme ? theme.catLabel : '전체'],
      lines: [lines[0], lines[1]],
      actions: [
        { label: '결과 카드로 저장', run: 'card' },
        { label: '친구한테 공유', run: 'share' },
        { label: '다른 테마 보기', run: 'theme' }
      ]
    };
  }

  var CAST_OF_CAT = { jeontong: 'doryeong', love: 'seonnyeo', money: 'chic', packpok: 'chic', newyear: 'chic' };
  var FLOW_OF_THEME = {
    'jeontong-total': cutsTotal,
    'jeontong-ilju': cutsIlju,
    'jeontong-strength': cutsStrength,
    'jeontong-remedy': cutsRemedy,
    'love-main': cutsLoveMain,
    'love-spouse': cutsLoveSpouse,
    'love-som': cutsLoveSom,
    'love-reunion': cutsLoveReunion,
    'money-main': cutsMoneyMain,
    'money-job': cutsMoneyJob,
    'money-move': cutsMoneyMove,
    'money-side': cutsMoneySide,
    'packpok-main': cutsPackpok,
    'packpok-weapon': cutsWeapon,
    'packpok-relation': cutsRelation,
    'newyear-main': cutsNewyear,
    'newyear-daeun': cutsDaeun
  };

  function indexBeats(chart, themeKey) {
    var T = global.Themes;
    var theme = themeKey && T && T.map[themeKey] ? T.map[themeKey] : null;
    var key = theme && FLOW_OF_THEME[theme.key] ? theme.key : 'jeontong-total';
    var c = set(chart), GT = c.gt, JT = c.jt;
    /* 리포트 글자 수는 컷 안내에만 쓴다 (무겁지 않게 한 번만) */
    try {
      var deep = c.F.deep(chart);
      c.deepChars = deep.totalChars.toLocaleString('ko-KR');
      c.readMin = Math.max(1, Math.round(deep.totalChars / 480));
    } catch (e) { c.deepChars = '2천'; c.readMin = 5; }
    var beats = FLOW_OF_THEME[key](chart);
    var open = beats[0];
    if (open) open.mood = MOOD_OF_TONE[(theme || { tone: 'gold' }).tone] || 'night';
    beats.push(closeCut(c, theme, key));
    return {
      cast: theme ? (CAST_OF_CAT[theme.cat] || 'doryeong') : 'doryeong',
      role: theme ? theme.catLabel : null,
      beats: beats
    };
  }
  var MOOD_OF_TONE = { gold: 'gold', rose: 'rose', jade: 'jade', violet: 'violet', ember: 'crimson', sky: 'blue' };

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
          '<span class="wt-voice-aura" aria-hidden="true"></span>' +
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
            '<div class="dr-voice-slot" id="wt-voice"></div>' +
            '<div class="wt-dlg-who"><b>' + esc(cast.name) + '</b><span>' + esc(opts.role || cast.role) + '</span></div>' +
            '<div class="wt-lines" id="wt-lines" aria-live="polite"></div>' +
          '</div>' +
        '</div>' +
        '<div class="wt-said" id="wt-said" aria-hidden="true"></div>' +
        '<div class="wt-acts">' +
          '<div class="wt-nav" id="wt-nav">' +
            '<button type="button" class="wt-prev" id="wt-prev"><span aria-hidden="true">←</span> 이전 컷</button>' +
            '<button type="button" class="wt-next" id="wt-next">다음 컷 <span aria-hidden="true">→</span></button>' +
          '</div>' +
          '<div class="wt-jumps" id="wt-jumps"></div>' +
        '</div>' +
      '</div>';

    var $ = function (s) { return host.querySelector(s); };
    var cutEl = $('#wt-cut'), linesEl = $('#wt-lines'), dlgEl = $('#wt-dlg');
    var saidEl = $('#wt-said'), cueEl = $('#wt-cue'), nextEl = $('#wt-next'), jumpsEl = $('#wt-jumps'), prevEl = $('#wt-prev'), navEl = $('#wt-nav');

    /* 중저음 아나운서 보이스 — 무대마다 하나. 첫 터치에 한 번 재생된다. */
    try {
      if (global.Voice && opts.voice) {
        global.Voice.mountBar($('#wt-voice'), { key: opts.voice, autoplay: opts.autoplayVoice !== false });
      }
    } catch (e) {}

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
      if (cutEl) cutEl.setAttribute('data-expr', key);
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
      /* 첫 컷에서는 돌아갈 곳이 없다 — 이전 버튼은 자리만 지키고 꺼둔다 */
      if (prevEl) prevEl.disabled = i === 0;
      if (navEl) navEl.classList.toggle('is-solo', !nextId || !!hasActions);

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
    if (prevEl) prevEl.addEventListener('click', function (e) { e.stopPropagation(); back(); });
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
    /* 키보드 좌우 화살표로도 앞뒤 컷 이동 */
    doc.addEventListener('keydown', function (e) {
      if (!host.isConnected) return;
      if (e.key === 'ArrowLeft') back();
      else if (e.key === 'ArrowRight') advance();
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

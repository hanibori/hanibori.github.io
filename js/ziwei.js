/* ============================================================
   운세도사 · 자미두수(紫微斗數) 명반 엔진 (ziwei.js)
   - 음력 생년·월·일·시로 12궁·오행국·14주성·보좌성·사화·대한을 세운다
   - 『자미두수전서』 안성결(安星訣)의 구결을 그대로 옮겨 계산한다
   - 외부 라이브러리 없이 단독 동작 (window.Ziwei)
   ============================================================ */
(function (global) {
  'use strict';

  var GAN = '갑을병정무기경신임계'.split('');
  var GAN_H = '甲乙丙丁戊己庚辛壬癸'.split('');
  var JI = '자축인묘진사오미신유술해'.split('');
  var JI_H = '子丑寅卯辰巳午未申酉戌亥'.split('');
  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var GAN_YANG = [true, false, true, false, true, false, true, false, true, false];

  function mod(n, m) { return ((n % m) + m) % m; }
  function at(list, i) { return list[mod(i, list.length)]; }

  /* ---------- 12궁 : 명궁에서 역행 ---------- */
  var PALACES = [
    { key: 'ming', name: '명궁', hanja: '命宮', domain: '나 자신' },
    { key: 'xiong', name: '형제궁', hanja: '兄弟宮', domain: '형제·동료' },
    { key: 'bucheo', name: '부처궁', hanja: '夫妻宮', domain: '배우자·연인' },
    { key: 'janyeo', name: '자녀궁', hanja: '子女宮', domain: '자녀·후배' },
    { key: 'jaebaek', name: '재백궁', hanja: '財帛宮', domain: '돈' },
    { key: 'jilaek', name: '질액궁', hanja: '疾厄宮', domain: '몸·생활' },
    { key: 'cheoni', name: '천이궁', hanja: '遷移宮', domain: '밖에서의 나' },
    { key: 'nobok', name: '노복궁', hanja: '交友宮', domain: '사람·인맥' },
    { key: 'gwanrok', name: '관록궁', hanja: '官祿宮', domain: '일·직업' },
    { key: 'jeontaek', name: '전택궁', hanja: '田宅宮', domain: '집·자산' },
    { key: 'bokdeok', name: '복덕궁', hanja: '福德宮', domain: '마음·취향' },
    { key: 'bumo', name: '부모궁', hanja: '父母宮', domain: '윗사람·문서' }
  ];
  var PALACE_BY_KEY = {};
  PALACES.forEach(function (p, i) { PALACE_BY_KEY[p.key] = p; });

  /* ---------- 14주성 ---------- */
  var MAIN = ['자미', '천기', '태양', '무곡', '천동', '염정', '천부', '태음', '탐랑', '거문', '천상', '천량', '칠살', '파군'];
  var MAIN_H = {
    '자미': '紫微', '천기': '天機', '태양': '太陽', '무곡': '武曲', '천동': '天同', '염정': '廉貞', '천부': '天府',
    '태음': '太陰', '탐랑': '貪狼', '거문': '巨門', '천상': '天相', '천량': '天梁', '칠살': '七殺', '파군': '破軍'
  };

  /* 묘왕리함(廟旺利陷) — 지지 子·丑·寅·卯·辰·巳·午·未·申·酉·戌·亥 순 */
  var BRIGHT = {
    '자미': '平廟旺旺得旺廟廟旺旺得旺',
    '천기': '廟陷得旺利平廟陷得旺利平',
    '태양': '陷不旺廟旺旺旺得得平不陷',
    '무곡': '旺廟得利廟平旺廟得利廟平',
    '천동': '旺不利平平廟陷不旺平平廟',
    '염정': '平利廟平利陷平利廟平利陷',
    '천부': '廟廟廟得廟得旺廟得旺廟得',
    '태음': '廟廟旺陷陷陷不不利旺旺廟',
    '탐랑': '旺廟平利廟陷旺廟平利廟陷',
    '거문': '旺不廟廟陷旺旺不廟廟陷旺',
    '천상': '廟廟廟陷得得廟得廟陷得得',
    '천량': '廟旺廟廟廟陷廟旺陷得廟陷',
    '칠살': '旺廟廟旺廟平旺廟廟旺廟平',
    '파군': '廟旺得陷旺平廟旺得陷旺平'
  };
  var BRIGHT_SCORE = { '廟': 5, '旺': 4.5, '得': 4, '利': 3.5, '平': 3, '不': 2, '陷': 1 };
  var BRIGHT_KO = { '廟': '묘', '旺': '왕', '得': '득', '利': '리', '平': '평', '不': '불', '陷': '함' };
  var BRIGHT_TXT = {
    '廟': '묘(廟) — 제자리에서 힘이 가장 크게 나는 자리',
    '旺': '왕(旺) — 힘이 넉넉하고 안정된 자리',
    '得': '득지(得地) — 환경이 받쳐주는 무난한 자리',
    '利': '이익(利) — 조금만 밀면 쓸 만한 자리',
    '平': '평(平) — 힘이 고만고만해 주변 별에 달린 자리',
    '不': '부득지(不得地) — 힘을 내기 어려운 자리',
    '陷': '함(陷) — 힘이 눌려 장점이 늦게 드러나는 자리'
  };

  /* ---------- 사화(四化) : 년간 갑~계 ---------- */
  var SIHUA = [
    { 록: '염정', 권: '파군', 과: '무곡', 기: '태양' },   /* 갑 */
    { 록: '천기', 권: '천량', 과: '자미', 기: '태음' },   /* 을 */
    { 록: '천동', 권: '천기', 과: '문창', 기: '염정' },   /* 병 */
    { 록: '태음', 권: '천동', 과: '천기', 기: '거문' },   /* 정 */
    { 록: '탐랑', 권: '태음', 과: '우필', 기: '천기' },   /* 무 */
    { 록: '무곡', 권: '탐랑', 과: '천량', 기: '문곡' },   /* 기 */
    { 록: '태양', 권: '무곡', 과: '태음', 기: '천동' },   /* 경 */
    { 록: '거문', 권: '태양', 과: '문곡', 기: '문창' },   /* 신 */
    { 록: '천량', 권: '자미', 과: '좌보', 기: '무곡' },   /* 임 */
    { 록: '파군', 권: '거문', 과: '태음', 기: '탐랑' }    /* 계 */
  ];
  var SIHUA_KO = { 록: '화록(化祿)', 권: '화권(化權)', 과: '화과(化科)', 기: '화기(化忌)' };
  var SIHUA_SHORT = { 록: '록', 권: '권', 과: '과', 기: '기' };

  /* ---------- 보조성 배치표 ---------- */
  var LUK = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];          /* 녹존 : 갑~계 */
  var KUI = [1, 0, 11, 11, 1, 0, 1, 6, 3, 3];          /* 천괴 : 갑~계 */
  var YUE = [7, 8, 9, 9, 7, 8, 7, 2, 5, 5];            /* 천월 : 갑~계 */
  var HUO_START = [1, 2, 3, 9];                          /* 화성 자시 시작 : 인오술·신자진·사유축·해묘미 (축·인·묘·유) */
  var LING_START = [3, 10, 10, 10];                     /* 영성 자시 시작 */
  var CHANGSHENG_START = { '수2': 8, '목3': 11, '금4': 5, '토5': 8, '화6': 2 };
  var CS_NAMES = ['장생', '목욕', '관대', '임관', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var BS_NAMES = ['박사', '역사', '청룡', '소모', '장군', '주서', '비렴', '희신', '병부', '대모', '복병', '관부'];

  function sanhapGroup(ji) {
    /* 0: 인오술 · 1: 신자진 · 2: 사유축 · 3: 해묘미 */
    if ([2, 6, 10].indexOf(ji) >= 0) return 0;
    if ([8, 0, 4].indexOf(ji) >= 0) return 1;
    if ([5, 9, 1].indexOf(ji) >= 0) return 2;
    return 3;
  }
  function samhapOf(ji) {
    if ([8, 0, 4].indexOf(ji) >= 0) return [8, 0, 4];   /* 신자진 */
    if ([11, 3, 7].indexOf(ji) >= 0) return [11, 3, 7]; /* 해묘미 */
    if ([2, 6, 10].indexOf(ji) >= 0) return [2, 6, 10]; /* 인오술 */
    return [5, 9, 1];                                   /* 사유축 */
  }

  /* ---------- 오행국 ---------- */
  var GAN_NUM = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  var JI_NUM = [1, 1, 2, 2, 3, 3, 1, 1, 2, 2, 3, 3];   /* 자오축미1 인신묘유2 진술사해3 */
  var BUREAU = {
    1: { num: 3, name: '목삼국', hanja: '木三局', elem: '목' },
    2: { num: 4, name: '금사국', hanja: '金四局', elem: '금' },
    3: { num: 2, name: '수이국', hanja: '水二局', elem: '수' },
    4: { num: 6, name: '화육국', hanja: '火六局', elem: '화' },
    5: { num: 5, name: '토오국', hanja: '土五局', elem: '토' }
  };
  function bureauOf(gan, ji) {
    var n = GAN_NUM[gan] + JI_NUM[ji];
    if (n > 5) n -= 5;
    return BUREAU[n];
  }

  /* ---------- 자미성 위치 : 局數除日數 ----------
     q = ceil(day/국수), diff = q*국수 - day
     기준 = 인 + (q-1), diff가 짝수면 순행 diff, 홀수면 역행 diff */
  function ziweiIndex(day, bureauNum) {
    var q = Math.ceil(day / bureauNum);
    var diff = q * bureauNum - day;
    var base = 2 + (q - 1);
    return mod(diff % 2 === 0 ? base + diff : base - diff, 12);
  }

  /* ============================================================
     명반 세우기
     ============================================================ */
  function build(opt) {
    var S = global.Saju;
    if (!S) return { error: '만세력 엔진을 불러오지 못했습니다.' };

    var input = {
      year: +opt.year, month: +opt.month, day: +opt.day,
      calendar: opt.calendar === 'lunar' ? 'lunar' : 'solar',
      leap: !!opt.leap,
      gender: opt.gender === 'f' ? 'f' : 'm',
      name: String(opt.name || '').trim(),
      hour: opt.hour === null || opt.hour === undefined || opt.hour === '' ? null : +opt.hour,
      minute: opt.minute ? +opt.minute : 0,
      char: opt.char || 'chic'
    };

    /* 양력·음력 정리 — 자미두수는 음력 생일로 명반을 세운다 */
    var lunar, solar;
    if (input.calendar === 'lunar') {
      lunar = { y: input.year, m: input.month, d: input.day, leap: input.leap };
      solar = S.lunarToSolar(input.year, input.month, input.day, input.leap);
      if (!solar) return { error: '음력 날짜를 확인해 주세요. (1900~2035년, 윤달 포함)' };
    } else {
      solar = { y: input.year, m: input.month, d: input.day };
      lunar = S.solarToLunar(solar.y, solar.m, solar.d);
      if (!lunar) return { error: '1900년 ~ 2035년 사이의 생년월일만 계산할 수 있어요.' };
    }

    var hourKnown = input.hour !== null;
    var h = hourKnown ? input.hour : 12;                 /* 모르면 정오(오시)로 기본 */
    var hourJi = Math.floor(mod(h + 1, 24) / 2);         /* 자시 0 … 해시 11 */
    var lunarDay = lunar.d;

    /* 윤달 보정 — 윤달 16일 이후는 다음 달로 세운다(안성결 통설).
       명궁·신궁과 달로 앉히는 보조성(좌보·우필·천형·천요·음살·천무·해신)이 함께 움직인다. */
    var leapAdjusted = !!(lunar.leap && lunarDay > 15 && lunar.m < 12);
    var monthUsed = leapAdjusted ? lunar.m + 1 : lunar.m;

    /* 년간지 — 음력 생년 기준 */
    var yearGan = mod(lunar.y - 4, 10);
    var yearJi = mod(lunar.y - 4, 12);
    var yangYear = GAN_YANG[yearGan];

    /* 명궁·신궁 */
    var mingIdx = mod(2 + (monthUsed - 1) - hourJi, 12);
    var shenIdx = mod(2 + (monthUsed - 1) + hourJi, 12);

    /* 12궁 천간 — 오호둔(五虎遁) */
    var yinGan = [2, 4, 6, 8, 0][yearGan % 5];
    function ganOfPalace(idx) { return mod(yinGan + mod(idx - 2, 12), 10); }

    /* 오행국 */
    var bureau = bureauOf(ganOfPalace(mingIdx), mingIdx);

    /* 자미성 → 14주성 */
    var zw = ziweiIndex(lunarDay, bureau.num);
    var tf = mod(4 - zw, 12);                             /* 천부는 자미와 인신축 대칭 */
    var pos = {};
    function put(name, idx) { pos[name] = mod(idx, 12); }
    put('자미', zw);
    put('천기', zw - 1);
    put('태양', zw - 3);
    put('무곡', zw - 4);
    put('천동', zw - 5);
    put('염정', zw - 8);
    put('천부', tf);
    put('태음', tf + 1);
    put('탐랑', tf + 2);
    put('거문', tf + 3);
    put('천상', tf + 4);
    put('천량', tf + 5);
    put('칠살', tf + 6);
    put('파군', tf + 10);

    /* 보조성 */
    put('좌보', 4 + (monthUsed - 1));
    put('우필', 10 - (monthUsed - 1));
    put('문창', 10 - hourJi);
    put('문곡', 4 + hourJi);
    put('지겁', 11 + hourJi);
    put('지공', 11 - hourJi);
    put('천괴', KUI[yearGan]);
    put('천월', YUE[yearGan]);
    put('녹존', LUK[yearGan]);
    put('경양', LUK[yearGan] + 1);
    put('타라', LUK[yearGan] - 1);
    var grp = sanhapGroup(yearJi);
    put('화성', HUO_START[grp] + hourJi);
    put('영성', LING_START[grp] + hourJi);
    put('천마', [8, 2, 11, 5][grp]);
    put('홍란', 3 - yearJi);
    put('천희', 3 - yearJi + 6);
    put('천형', 9 + (monthUsed - 1));
    put('천요', 1 + (monthUsed - 1));
    put('태보', 6 + hourJi);
    put('봉고', 2 + hourJi);
    put('삼태', 4 + (monthUsed - 1) + (lunarDay - 1));
    put('팔좌', 10 - (monthUsed - 1) - (lunarDay - 1));
    put('은광', 10 - hourJi + (lunarDay - 2));
    put('천귀', 4 + hourJi + (lunarDay - 2));
    put('용지', 4 + yearJi);
    put('봉각', 10 - yearJi);
    put('천무', [5, 8, 2, 11][(monthUsed - 1) % 4]);
    put('음살', [2, 0, 10, 8, 6, 4][(monthUsed - 1) % 6]);
    /* 해신(解神) — 月解. 정·2월 申, 3·4월 戌, 5·6월 子, 7·8월 寅, 9·10월 辰, 11·12월 午 */
    put('해신', [8, 10, 0, 2, 4, 6][Math.floor((monthUsed - 1) / 2)]);
    /* 고진·과숙 : 인묘진·사오미·신유술·해자축 네 묶음 */
    var q4 = Math.floor(mod(yearJi - 2, 12) / 3);
    put('고진', [[5, 1], [8, 4], [11, 7], [2, 10]][q4][0]);
    put('과숙', [[5, 1], [8, 4], [11, 7], [2, 10]][q4][1]);
    /* 화개·함지 : 삼합 묶음(인오술·신자진·사유축·해묘미) */
    put('화개', [10, 4, 1, 7][grp]);
    put('함지', [3, 9, 6, 0][grp]);
    /* 파쇄 : 자오묘유 → 사, 인신사해 → 유, 진술축미 → 축 */
    put('파쇄', [0, 3, 6, 9].indexOf(yearJi) >= 0 ? 5 : ([2, 8, 5, 11].indexOf(yearJi) >= 0 ? 9 : 1));
    put('천곡', 6 - yearJi);
    put('천허', 6 + yearJi);
    /* 절공(截空) — 陽年支는 截路, 陰年支는 空亡 자리 한 곳에만 앉힌다 */
    put('절공', yearJi % 2 === 0 ? [8, 6, 4, 2, 0][yearGan % 5] : [9, 7, 5, 3, 1][yearGan % 5]);

    /* 순공(旬空) — 년간지가 든 순(旬)의 空亡 두 지지 중, 년지와 음양이 같은 한 자리 */
    var xunKong = mod(yearJi - yearGan + 10, 12);
    if (xunKong % 2 !== yearJi % 2) xunKong = mod(xunKong + 1, 12);
    put('순공', xunKong);

    /* 천상·천사는 궁으로 정해진다 */
    /* 천상(天傷)·천사(天使)는 정해진 자리에 — 天相(천상)과 이름이 같아 키를 나눈다 */
    put('천상살', mod(mingIdx - 7, 12));   /* 노복궁 */
    put('천사', mod(mingIdx - 5, 12));   /* 질액궁 */

    /* 사화 */
    var sh = SIHUA[yearGan];
    var sihua = ['록', '권', '과', '기'].map(function (t) {
      return { type: t, star: sh[t], palace: pos[sh[t]] === undefined ? -1 : pos[sh[t]] };
    });
    var sihuaOfStar = {};
    sihua.forEach(function (s) { if (s.palace >= 0) sihuaOfStar[s.star] = s.type; });

    /* 12궁 만들기 */
    var palaces = [];
    for (var i = 0; i < 12; i++) {
      var roleIdx = mod(mingIdx - i, 12);
      var role = PALACES[roleIdx];
      var g = ganOfPalace(i);
      var mains = [], minors = [];
      MAIN.forEach(function (n) {
        if (pos[n] === i) mains.push({ name: n, hanja: MAIN_H[n], bright: BRIGHT[n].charAt(i), score: BRIGHT_SCORE[BRIGHT[n].charAt(i)] || 3, sihua: sihuaOfStar[n] || null });
      });
      Object.keys(pos).forEach(function (n) {
        if (pos[n] !== i) return;
        if (MAIN.indexOf(n) >= 0) return;
        minors.push({ name: n, sihua: sihuaOfStar[n] || null });
      });
      mains.sort(function (a, b) { return b.score - a.score; });
      palaces.push({
        idx: i, gan: g, ji: i,
        ganName: GAN[g], jiName: JI[i],
        ganji: GAN[g] + JI[i], ganjiHanja: GAN_H[g] + JI_H[i],
        role: role, roleKey: role.key, roleName: role.name,
        isMing: i === mingIdx, isShen: i === shenIdx,
        mains: mains, minors: minors
      });
    }

    /* 무주성 궁은 대궁(맞은편) 주성을 빌려 온다 */
    palaces.forEach(function (p) {
      if (p.mains.length) return;
      var o = palaces[mod(p.idx + 6, 12)];
      p.borrowed = o.mains.map(function (m) {
        var b = BRIGHT[m.name].charAt(p.idx);
        return { name: m.name, hanja: m.hanja, bright: b, score: BRIGHT_SCORE[b] || 3, sihua: m.sihua, borrowed: true, from: o.idx };
      });
    });

    /* 삼방사정 — 명궁·재백·관록·천이 */
    var sanfang = [mingIdx, mod(mingIdx - 4, 12), mod(mingIdx - 8, 12), mod(mingIdx - 6, 12)];

    /* 대한 */
    var forward = (yangYear && input.gender === 'm') || (!yangYear && input.gender === 'f');
    var now = opt.now || {};
    var thisYear = now.y || (new Date()).getFullYear();
    var age = thisYear - lunar.y + 1;                     /* 세는나이 */
    if (age < 1) age = 1;
    var dahan = [];
    for (var k = 0; k < 12; k++) {
      var b = mod(forward ? mingIdx + k : mingIdx - k, 12);
      var pa = palaces[b];
      dahan.push({
        no: k + 1,
        idx: b,
        roleName: pa.roleName,
        ganji: pa.ganji,
        startAge: bureau.num + k * 10,
        endAge: bureau.num + k * 10 + 9,
        startYear: lunar.y + bureau.num - 1 + k * 10,
        mains: pa.mains
      });
    }
    var curDahan = 0;
    if (age >= bureau.num) curDahan = Math.min(11, Math.floor((age - bureau.num) / 10));

    /* 장생·박사 12신 */
    var csKey = { '목삼국': '목3', '금사국': '금4', '수이국': '수2', '화육국': '화6', '토오국': '토5' }[bureau.name];
    var csStart = CHANGSHENG_START[csKey];
    var changsheng = [], boshi = [];
    for (var c = 0; c < 12; c++) {
      changsheng.push({ name: CS_NAMES[c], idx: mod(csStart + (forward ? c : -c), 12) });
      boshi.push({ name: BS_NAMES[c], idx: mod(LUK[yearGan] + (forward ? c : -c), 12) });
    }

    /* 명주·신주 */
    var MINGZHU = { 0: '탐랑', 1: '거문', 11: '거문', 2: '녹존', 10: '녹존', 3: '문곡', 9: '문곡', 5: '무곡', 7: '무곡', 4: '염정', 8: '염정', 6: '파군' };
    var SHENZHU = { 0: '화성', 6: '화성', 1: '천상', 7: '천상', 2: '천량', 8: '천량', 3: '천동', 9: '천동', 5: '천기', 11: '천기', 4: '문창', 10: '문창' };

    var chart = {
      ok: true,
      input: input,
      solar: solar,
      lunar: lunar,
      monthUsed: monthUsed,
      leapAdjusted: leapAdjusted,
      hourKnown: hourKnown,
      hourJi: hourJi,
      hourName: JI[hourJi] + '시',
      yearGan: yearGan, yearJi: yearJi,
      yearGanji: GAN[yearGan] + JI[yearJi],
      yearGanjiHanja: GAN_H[yearGan] + JI_H[yearJi],
      yangYear: yangYear,
      yinYang: yangYear ? '양' : '음',
      animal: ANIMALS[yearJi],
      mingIdx: mingIdx, shenIdx: shenIdx,
      bureau: bureau,
      ziweiIdx: zw, tianfuIdx: tf,
      palaces: palaces,
      pos: pos,
      sihua: sihua,
      sanfang: sanfang,
      dahan: dahan, curDahan: curDahan, age: age, dahanForward: forward,
      changsheng: changsheng, boshi: boshi,
      mingzhu: MINGZHU[mingIdx], shenzhu: SHENZHU[yearJi]
    };

    chart.ming = palaces[mingIdx];
    chart.shen = palaces[shenIdx];
    chart.sanfangPalaces = sanfang.map(function (x) { return palaces[x]; });
    chart.guardian = guardianOf(chart);   /* 명궁 주성 → 수호 캐릭터 4종 중 하나 */

    /* 편의 접근자 */
    chart.palaceOf = function (key) {
      for (var i = 0; i < palaces.length; i++) if (palaces[i].roleKey === key) return palaces[i];
      return null;
    };
    chart.starAt = function (name) { return pos[name] === undefined ? -1 : pos[name]; };
    chart.palaceOfStar = function (name) {
      return pos[name] === undefined ? null : palaces[pos[name]];
    };
    chart.mainsOf = function (p) { return p.mains.length ? p.mains : (p.borrowed || []); };

    /* 같은 삼합 묶음의 두 궁 + 대궁 = 삼방사정 */
    chart.sanfangOf = function (idx) { return sanfangIdxs(idx); };
    chart.yearGanzhi = chart.yearGanji;
    chart.years = [thisYear, thisYear + 1].map(function (y) { return liunian(chart, y); });
    chart.liunianOf = function (y) { return liunian(chart, y); };
    chart.patterns = patterns(chart);
    chart.pattern = chart.patterns.main;

    return chart;
  }

  /* ============================================================
     삼방사정 · 유년(流年) · 격국(格局)
     ============================================================ */
  function sanfangIdxs(idx) {
    /* 본궁 · 삼합 두 궁(±4궁 = 120도) · 대궁(+6궁 = 180도) */
    return [mod(idx, 12), mod(idx - 4, 12), mod(idx - 8, 12), mod(idx + 6, 12)];
  }
  function yearGanzhiOf(year) {
    var g = mod(year - 4, 10), j = mod(year - 4, 12);
    return { year: year, gan: g, ji: j, name: GAN[g] + JI[j], hanja: GAN_H[g] + JI_H[j] };
  }
  var SAL_STARS = ['경양', '타라', '화성', '영성', '지공', '지겁'];
  var LUCKY_STARS = ['좌보', '우필', '문창', '문곡', '천괴', '천월', '천마', '홍란', '천희'];

  function sanfangSet(chart, idx) {
    var out = [];
    sanfangIdxs(idx).forEach(function (i) {
      chart.palaces[i].mains.forEach(function (m) { if (out.indexOf(m.name) < 0) out.push(m.name); });
    });
    return out;
  }
  function starBright(chart, name) {
    var i = chart.pos[name];
    if (i === undefined) return null;
    var list = chart.palaces[i].mains.filter(function (m) { return m.name === name; });
    return list.length ? list[0].bright : null;
  }
  function starOwnScore(chart, name) {
    var b = starBright(chart, name);
    return b ? (BRIGHT_SCORE[b] || 0) : 0;
  }

  /* 유년(流年) — 해마다 명궁이 옮겨 가고 그 해 천간의 사화가 새로 붙는다 */
  function liunian(chart, year) {
    var yg = yearGanzhiOf(year);
    var idx = yg.ji;                       /* 유년 명궁 = 그 해 지지의 궁 */
    var palaces = chart.palaces;
    var sh = SIHUA[yg.gan];
    var cur = chart.dahan[chart.curDahan];
    var inIdx = function (list, i) { return list.indexOf(i) >= 0; };
    var sihua = ['록', '권', '과', '기'].map(function (type) {
      var star = sh[type];
      var at = chart.pos[star];
      var pal = at === undefined ? null : palaces[at];
      return {
        type: type, star: star, idx: at === undefined ? -1 : at,
        roleName: pal ? pal.roleName : null, palaceName: pal ? pal.roleName : '-',
        inYear: at !== undefined && inIdx(sanfangIdxs(idx), at),
        inDahan: at !== undefined && inIdx(sanfangIdxs(cur.idx), at),
        inMing: at !== undefined && inIdx(sanfangIdxs(chart.mingIdx), at)
      };
    });
    var gods = PALACES.map(function (p, k) {
      var pi = mod(idx - k, 12);
      return { roleKey: p.key, name: p.name, idx: pi, stars: palaces[pi].mains.map(function (m) { return m.name; }) };
    });
    return {
      year: year, ganji: yg.name, hanja: yg.hanja, gan: yg.gan, ji: yg.ji,
      idx: idx, palace: palaces[idx],
      stars: palaces[idx].mains.map(function (m) { return m.name + '(' + BRIGHT_KO[m.bright] + ')'; }).join('·') || '무주성',
      roleName: '유년 명궁', gods: gods, sihua: sihua,
      sanfang: sanfangIdxs(idx).map(function (i) { return palaces[i].roleName; }),
      dahan: { roleName: cur.roleName, ganji: cur.ganji, idx: cur.idx, startAge: cur.startAge, endAge: cur.endAge },
      sameAsDahan: idx === cur.idx,
      inDahan: inIdx(sanfangIdxs(cur.idx), idx),
      inMingPalace: inIdx(sanfangIdxs(chart.mingIdx), idx),
      hitDahan: sihua.filter(function (s) { return s.inDahan; }),
      hitMing: sihua.filter(function (s) { return s.inMing; })
    };
  }

  /* 격국(格局) — 명궁과 삼방사정·사화·길살성 배합으로 격을 판정한다 */
  function patterns(chart) {
    var ming = chart.ming;
    var mIdx = chart.mingIdx;
    var set = sanfangSet(chart, mIdx);
    var mingNames = ming.mains.map(function (m) { return m.name; });
    var sfIdxs = sanfangIdxs(mIdx);
    var luckyIn = function (names) {
      return names.filter(function (n) {
        var at = chart.pos[n];
        return at !== undefined && sfIdxs.indexOf(at) >= 0;
      });
    };
    var has = function (n) { return set.indexOf(n) >= 0; };
    var hasAll = function (arr) { return arr.every(function (n) { return set.indexOf(n) >= 0; }); };
    var mingHas = function (n) { return mingNames.indexOf(n) >= 0; };
    var hit = [];
    function add(o) { hit.push(o); }

    if (mingHas('자미') && mingHas('천부')) {
      add({ name: '자부동궁격', hanja: '紫府同宮格', tier: 1, talk: '자미랑 천부가 명궁에서 만났어. 크게 벌이고 크게 지키는 판이야.',
        why: '자미와 천부가 명궁에 나란히 앉았습니다. 자미는 판을 세우는 별, 천부는 모아 지키는 별이라 이 둘이 한 자리에 있으면 크게 벌이고 크게 지키는 그릇이 됩니다.' });
    }
    if (mingHas('자미')) {
      var helpers = luckyIn(['좌보', '우필', '천괴', '천월', '문창', '문곡']);
      if (helpers.indexOf('좌보') >= 0 || helpers.indexOf('우필') >= 0) {
        if (helpers.length >= 2) {
          add({ name: '군신경회격', hanja: '君臣慶會格', tier: 2, talk: '자미 밑에 ' + helpers.join('·') + '이 붙었어. 혼자 하지 말고 사람으로 판을 키우는 타입이야.',
            why: '자미가 명궁에 있고 ' + helpers.join('·') + '이 삼방사정에서 받쳐 줍니다. 임금과 신하가 한자리에서 만나는 격으로, 사람을 얻고 그 사람들로 판을 키우는 구조입니다.' });
        }
      }
    }
    if (hasAll(['천기', '태음', '천동', '천량'])) {
      add({ name: '기월동량격', hanja: '機月同梁格', tier: 3, talk: '천기·태음·천동·천량이 네 판에 다 모였어. 머리로 짜고, 쌓고, 편하게 하고, 지키는 결이 한 몸에 있어.',
        why: '천기·태음·천동·천량 네 별이 명궁 삼방사정에 모두 모였습니다. 머리로 짜고(천기), 쌓고(태음), 편하게 하고(천동), 지키는(천량) 네 결이 한 판에 있습니다.' });
    }
    if (mingNames.some(function (n) { return ['칠살', '파군', '탐랑'].indexOf(n) >= 0; }) && hasAll(['칠살', '파군', '탐랑'])) {
      add({ name: '살파랑격', hanja: '殺破狼格', tier: 4, talk: '칠살·파군·탐랑이 한 판에 모였어. 가만히 있으면 답답해지고, 판이 바뀔 때 기회가 와.',
        why: '칠살·파군·탐랑이 명궁 삼방사정을 이룹니다. 한자리에 머무르지 않고 부수고 새로 여는 결이라, 판이 바뀌는 자리마다 기회가 생깁니다.' });
    }
    if (has('거문') && has('태양') && (mingHas('거문') || mingHas('태양'))) {
      var sunB = starOwnScore(chart, '태양');
      add({ name: '거일동궁격', hanja: '巨日同宮格', tier: 5, talk: '거문이랑 태양이 만났어. 말과 글로 밖에 이름을 내는 판이야.',
        why: '거문(말·탐구)과 태양(드러남·명예)이 명궁과 삼방사정에서 만났습니다. 말과 글, 전문성으로 밖에 이름을 내는 구조입니다' + (sunB >= 3.5 ? '.' : '. 다만 태양이 눌린 자리라 이름이 늦게 알려집니다.') });
    }
    if (has('태양') && has('태음')) {
      var sunOk = starOwnScore(chart, '태양') >= 4;
      var moonOk = starOwnScore(chart, '태음') >= 4;
      if (sunOk && moonOk) {
        add({ name: '일월병명격', hanja: '日月竝明格', tier: 6, talk: '태양과 태음이 둘 다 밝아. 사람 앞에 나설 때랑 혼자 판 짤 때가 둘 다 잘 풀려.',
          why: '태양과 태음이 모두 밝은 자리에서 명궁 삼방사정을 받칩니다. 낮과 밤의 힘을 같이 가진 사람이라, 사람 앞에 나설 때와 혼자 판을 짤 때가 모두 잘 풀립니다.' });
      }
    }
    if (has('천부') && has('천상') && !mingHas('천부') && !mingHas('천상')) {
      add({ name: '부상조원격', hanja: '府相朝垣格', tier: 7, talk: '천부랑 천상이 명궁을 감싸고 있어. 맡은 자리에서 신임 받고 정리하는 힘이야.',
        why: '천부와 천상이 명궁을 감싸듯 삼방사정에 앉았습니다. 창고(천부)와 도장(천상)이 명궁을 받드는 구조라, 맡은 자리에서 신임을 받고 조직을 정리하는 힘이 있습니다.' });
    }
    var ju = chart.pos['거문'];
    if (mingHas('거문') && (ju === 0 || ju === 6)) {
      var gs = chart.sihua.filter(function (s) { return s.star === '거문' && (s.type === '록' || s.type === '권'); });
      if (gs.length) {
        add({ name: '석중은옥격', hanja: '石中隱玉格', tier: 8, talk: '거문이 ' + JI[ju] + '궁 명궁에서 록이나 권을 만났어. 겉은 조용한데 안에 값어치가 깊어.',
          why: '거문이 ' + JI[ju] + '궁 명궁에서 ' + gs.map(function (s) { return SIHUA_KO[s.type]; }).join('·') + '을 만났습니다. 돌 속에 옥이 숨었다는 격으로, 겉은 조용한데 안에 값어치가 깊이 쌓입니다.' });
      }
    }
    var sanQi = ['록', '권', '과'].map(function (t) {
      var s = chart.sihua.filter(function (x) { return x.type === t; })[0];
      return s && sfIdxs.indexOf(s.palace) >= 0;
    });
    if (sanQi.every(Boolean)) {
      add({ name: '삼기가회격', hanja: '三奇嘉會格', tier: 9, talk: '록·권·과가 네 판에 다 걸렸어. 이득·힘·평판이 한꺼번에 오는 드문 배합이야.',
        why: '화록·화권·화과 세 기운이 모두 명궁 삼방사정에 걸렸습니다. 이득(록)·힘(권)·평판(과)이 한 판에서 맞물리는 드문 배합입니다.' });
    }
    var huoTan = chart.pos['탐랑'] !== undefined && chart.pos['화성'] === chart.pos['탐랑'] && sfIdxs.indexOf(chart.pos['탐랑']) >= 0;
    var lingTan = chart.pos['탐랑'] !== undefined && chart.pos['영성'] === chart.pos['탐랑'] && sfIdxs.indexOf(chart.pos['탐랑']) >= 0;
    if (huoTan || lingTan) {
      add({ name: huoTan ? '화탐격' : '영탐격', hanja: huoTan ? '火貪格' : '鈴貪格', tier: 10, talk: '탐랑이 ' + (huoTan ? '화성' : '영성') + '이랑 붙었어. 한 번 크게 뻗는 횡발의 판이야.',
        why: '탐랑과 ' + (huoTan ? '화성' : '영성') + '이 같은 궁에서 명궁 삼방사정에 들었습니다. 욕망과 폭발이 한자리에 있어, 한 번 크게 뻗는 힘이 있습니다(횡발의 격).' });
    }
    if (mod(mIdx + 1, 12) === chart.pos['경양'] && mod(mIdx - 1, 12) === chart.pos['타라']) {
      add({ name: '양타협명격', hanja: '羊陀夾命格', tier: 11, talk: '경양·타라가 명궁 양옆을 끼고 있어. 추진력은 센데 급하면 양쪽에서 베여.',
        why: '경양과 타라가 명궁 양옆을 끼고 있습니다. 칼과 족쇄가 양쪽에 있는 구조라 추진력은 세지만, 급하게 밀면 양쪽에서 상처가 납니다.' });
    }
    if ((mod(mIdx + 1, 12) === chart.pos['좌보'] && mod(mIdx - 1, 12) === chart.pos['우필']) ||
        (mod(mIdx + 1, 12) === chart.pos['우필'] && mod(mIdx - 1, 12) === chart.pos['좌보'])) {
      add({ name: '좌우협명격', hanja: '左右夾命格', tier: 12, talk: '좌보·우필이 명궁 양옆에서 받쳐. 결정적인 순간에 돕는 사람이 와.',
        why: '좌보와 우필이 명궁 양옆에서 받치고 있습니다. 결정적인 순간마다 돕는 사람이 나타나는 구조입니다.' });
    }
    if (!ming.mains.length) {
      add({ name: '명무정요격', hanja: '命無正曜格', tier: 13, talk: '명궁에 주성이 없어. 대궁 별을 빌려 읽는 판이라, 만나는 사람이 나를 만들어.',
        why: '명궁에 주성이 없습니다. 대궁의 별을 빌려 읽는 차성안궁의 자리로, 자기 색이 옅은 대신 만나는 사람과 환경이 나를 만듭니다.' });
    }

    /* 성패 판정 — 살성·화기·밝기 */
    var evils = [], goods = [];
    sfIdxs.forEach(function (i) {
      chart.palaces[i].minors.forEach(function (m) {
        if (SAL_STARS.indexOf(m.name) >= 0) evils.push(m.name);
        if (LUCKY_STARS.indexOf(m.name) >= 0) goods.push(m.name);
      });
    });
    var jiInSF = chart.sihua.some(function (s) { return s.type === '기' && sfIdxs.indexOf(s.palace) >= 0; });
    var mScore = score(ming);
    var grade, gradeWhy;
    if (evils.length >= 3 || (jiInSF && evils.length >= 2) || mScore < 2.6) {
      grade = '파격';
      gradeWhy = '삼방사정에 살성 ' + evils.length + '개' + (jiInSF ? '와 화기' : '') + '가 걸려 있고 명궁 밝기가 ' + brightWord(ming) + ' 자리라, 격이 그대로 살아나기 어렵습니다. 격을 부정하지 말고 살성을 쓰는 방식으로 바꿔야 합니다.';
    } else if (evils.length >= 2 || jiInSF || goods.length <= 1) {
      grade = '반길';
      gradeWhy = '격은 서 있지만 ' + (evils.length ? '살성 ' + evils.length + '개' : '도와주는 길성이 적은 점') + (jiInSF ? '과 화기' : '') + '이 격을 흔듭니다. 힘을 쓰는 자리와 속도를 조절하면 절반은 살아납니다.';
    } else {
      grade = '성격';
      gradeWhy = '명궁 밝기가 ' + brightWord(ming) + ' 자리이고 살성이 적어 격이 제대로 섭니다' + (goods.length ? ', ' + goods.slice(0, 4).join('·') + '이 뒤를 받칩니다.' : '.');
    }
    var gradeKo = { '성격': '成格', '반길': '半吉', '파격': '破格' }[grade];
    var main = hit.length
      ? { name: hit[0].name, hanja: hit[0].hanja, why: hit[0].why, talk: hit[0].talk, tier: hit[0].tier }
      : { name: '정격 없음', hanja: '無格', talk: '뚜렷한 격 하나로 묶이진 않아. 대신 명궁과 삼방사정의 별 결을 그대로 읽으면 돼.', why: '명궁과 삼방사정에 자미두수의 대표 격(자부동궁·기월동량·살파랑 등)이 성립할 만큼 별이 모이지 않았습니다. 격이 없다는 것은 나쁜 명반이 아니라, 한 가지 틀로 설명되지 않는 명반이라는 뜻입니다.', tier: 99 };
    main.grade = grade; main.gradeKo = gradeKo; main.gradeWhy = gradeWhy;
    main.evils = evils; main.goods = goods; main.jiInSF = jiInSF; main.mingScore = mScore;
    return { main: main, list: hit, grade: grade, gradeKo: gradeKo, gradeWhy: gradeWhy,
      evils: evils, goods: goods, jiInSF: jiInSF, mingScore: mScore, sanfang: sfIdxs };
  }

  /* ============================================================
     해석 텍스트 데이터
     ============================================================ */
  var STAR = {
    '자미': {
      hanja: '紫微', kind: 'main', line: '자미계', elem: '토', tint: 'gold',
      key: ['존엄', '중심', '품위', '포용'],
      one: '판을 세우는 사람',
      base: '자미는 북극성 자리에서 열두 궁을 거느리는 별입니다. 이 별이 이 별이 앉으면 사람이 모이고, 모인 사람들 사이에서 자연스럽게 가운데 자리를 맡습니다. 스스로 나서기보다 자리를 지키는데, 그 자리가 비면 결국 이 사람을 다시 부릅니다. 겉으로는 여유로워 보이지만 속에는 "이 일은 내 방식대로 해야 한다"는 기준이 단단히 박혀 있습니다.',
      strength: '사람을 모으고 판을 세우는 그릇',
      weak: '체면과 기준이 먼저라, 도움을 청하는 데 서툽니다. 혼자 다 끌어안고 있다가 타이밍을 놓치는 자리가 여기서 나옵니다.',
      money: '돈보다 이름을 먼저 세우는 쪽입니다. 자리와 평판이 붙으면 돈은 뒤따라오는 구조라, 급하게 돈부터 좇으면 오히려 새는 일이 많습니다.',
      job: '조직의 중심, 대표, 기획의 책임자처럼 방향을 정하는 자리',
      love: '좋아해도 먼저 고백하기보다 상대가 다가오기를 기다리는 편입니다. 한 번 정하면 오래 가지만, 상대가 존중받는다고 느끼게 하는 말이 필요합니다.',
      mind: '혼자 있는 시간에 자존심을 회복합니다. 남에게 기대는 것보다 혼자 해내는 쪽이 편합니다.',
      body: '머리와 어깨 쪽에 긴장이 쌓이기 쉽습니다. 잘 때까지 일을 붙잡고 있는 습관이 몸에 먼저 나타납니다.',
      people: '주변에 나를 따르는 사람이 생기고, 반대로 나를 시험하는 사람도 생깁니다.',
      home: '집은 나의 성(城)입니다. 남에게 보여주는 집보다 내가 편한 구조에 집착합니다.',
      outside: '밖에 나가면 대접받는 자리가 따라옵니다. 다만 그 대접을 당연하게 여기면 사람이 떠납니다.'
    },
    '천기': {
      hanja: '天機', kind: 'main', line: '자미계', elem: '목', tint: 'jade',
      key: ['지혜', '계획', '변화', '기획'],
      one: '머리로 먼저 도는 사람',
      base: '천기는 하늘의 기계라는 뜻입니다. 이 별이 앉으면 머리가 먼저 돌고 몸이 뒤따릅니다. 선택지가 세 개면 세 개를 다 계산해 보고 나서야 움직이는데, 그 계산이 대개 맞습니다. 문제는 계산이 끝났는데도 한 번 더 굴려보느라 남보다 반 박자 늦는다는 점입니다.',
      strength: '남보다 한 수 앞서는 계획과 임기응변',
      weak: '생각이 많아 잠을 줄이고, 결정을 미루다 판을 놓칩니다. 손에서 놓아야 할 것을 붙드는 데서 피로가 옵니다.',
      money: '한 곳에 몰아넣는 투자보다 여러 갈래로 나눠 굴리는 쪽이 맞습니다. 정보가 곧 돈이라, 아는 사람이 재물이 됩니다.',
      job: '기획·분석·전략·연구·교육처럼 머리를 쓰는 자리',
      love: '상대의 말을 곱씹는 편이라 사소한 표현에 오래 흔들립니다. 좋아하면 먼저 다가가되, 확인을 요구하는 말은 줄이는 게 좋습니다.',
      mind: '재미없는 일에는 손이 안 갑니다. 흥미가 곧 엔진이라, 취미를 하나 붙들어두면 일도 따라옵니다.',
      body: '생각이 많아 잠이 얕고 소화가 급합니다. 머리를 식히는 산책이 약입니다.',
      people: '스승과 조언자가 따라붙는 자리입니다. 다만 사람을 재고 사람에게 재이는 일이 반복됩니다.',
      home: '집에 책과 도구가 늘어납니다. 정리보다 배치가 중요합니다.',
      outside: '이동이 많고, 여행이나 출장에서 기회가 열립니다.'
    },
    '태양': {
      hanja: '太陽', kind: 'main', line: '자미계', elem: '화', tint: 'gold',
      key: ['공명', '헌신', '열정', '명예'],
      one: '앞에서 빛을 나눠주는 사람',
      base: '태양은 가리지 않고 비추는 별입니다. 이 별이 앉으면 남의 일에도 내 일처럼 뛰어들고, 그 대가를 계산하지 않습니다. 사람들은 이 사람을 밝다고 말하지만, 정작 본인은 "왜 나만 이렇게 하는가" 하는 서운함을 안고 삽니다.',
      strength: '사람을 움직이고 분위기를 밝히는 힘',
      weak: '퍼주다 지칩니다. 받는 것에 서툴러, 정작 필요할 때 도움을 요청하지 못합니다.',
      money: '벌어도 새는 쪽이 먼저 보입니다. 사람에게 쓰는 돈이 많아, 자동이체로 떼어두는 습관이 재물의 방패가 됩니다.',
      job: '영업·방송·교육·공직·서비스처럼 앞에 서서 사람을 만나는 일',
      love: '표현이 시원해서 좋아하는 티가 납니다. 다만 한여름 햇볕처럼 지나치게 뜨거우면 상대가 그늘을 찾습니다.',
      mind: '인정받을 때 충전됩니다. 아무도 알아주지 않는 일을 오래 하면 병이 납니다.',
      body: '심장과 눈, 혈압 쪽을 조심합니다. 낮에 과하게 쓰고 밤에 회복하지 못하는 패턴이 문제입니다.',
      people: '사람이 많습니다. 그중 누가 진짜 내 편인지 가려내는 것이 숙제입니다.',
      home: '집에 손님이 끊이지 않습니다. 넓은 거실 쪽에 마음이 갑니다.',
      outside: '밖에서 이름이 납니다. 나가면 나갈수록 기회가 생기는 자리입니다.'
    },
    '무곡': {
      hanja: '武曲', kind: 'main', line: '자미계', elem: '금', tint: 'steel',
      key: ['결단', '실행', '재물', '의리'],
      one: '말보다 결과로 증명하는 사람',
      base: '무곡은 금(金)의 별입니다. 이 별이 앉으면 말이 짧고 결론이 빠릅니다. 결정을 오래 붙들지 않고, 한번 정하면 뒤를 돌아보지 않습니다. 사람들은 이 사람을 무뚝뚝하다고 하지만, 약속은 한 번도 어기지 않는다는 걸 알게 되면 태도가 달라집니다.',
      strength: '끝까지 밀어붙여 결과를 만드는 실행력',
      weak: '감정을 건너뛰고 결론부터 말합니다. 옳은 말이 관계를 끊는 자리가 여기입니다.',
      money: '재물과 가장 가까운 별입니다. 다만 버는 힘에 비해 쓰는 곳이 적어, 돈이 있어도 마음이 궁핍한 경우가 생깁니다.',
      job: '금융·제조·기술·군경·사업처럼 실적이 숫자로 남는 일',
      love: '챙기는 방식이 화끈합니다. 다만 서운함을 말로 안 해서, 상대는 늘 자기만 아는 것처럼 느낍니다.',
      mind: '성취로 마음을 채웁니다. 할 일이 없으면 오히려 불안해집니다.',
      body: '폐와 기관지, 치아 쪽이 약점입니다. 건조한 환경과 과로를 조심하세요.',
      people: '의리로 맺어진 사람이 남습니다. 수는 적어도 오래 갑니다.',
      home: '집도 실용으로 봅니다. 값어치가 확실한 물건에 돈을 씁니다.',
      outside: '밖에서는 실력으로 평가받습니다. 말보다 성과가 앞서는 자리입니다.'
    },
    '천동': {
      hanja: '天同', kind: 'main', line: '자미계', elem: '수', tint: 'blue',
      key: ['복', '수용', '느긋함', '친화'],
      one: '편안함으로 사람을 여는 사람',
      base: '천동은 복을 타고난 별입니다. 이 별이 앉으면 급하지 않습니다. 남들이 뛰어갈 때 한 발 물러서서 상황을 보고, 결국 손해 보지 않는 자리로 들어갑니다. 이 느긋함이 게으름처럼 보이지만, 실제로는 사람을 편하게 만드는 힘입니다.',
      strength: '사람을 편안하게 만드는 온기와 회복력',
      weak: '결정을 미루고 편한 쪽으로 흐릅니다. 미루다 보면 기회가 다른 사람 손에 갑니다.',
      money: '크게 벌기보다 새지 않게 지키는 쪽입니다. 먹고 마시고 즐기는 데 쓰는 돈을 먼저 정해두면 재물이 남습니다.',
      job: '서비스·복지·요식·교육·예술처럼 사람을 편하게 하는 일',
      love: '정이 많고 상대에게 맞춰줍니다. 다만 편안함이 당연함이 되면 상대가 표현을 멈춥니다.',
      mind: '쉬는 것을 사랑합니다. 그 쉼이 다음 일의 연료라는 걸 알면 죄책감을 버려도 됩니다.',
      body: '소화기와 부기 쪽이 약점입니다. 늦은 밤 식사와 단 음료를 줄이세요.',
      people: '사람을 가리지 않아 인맥이 넓습니다. 다만 깊은 사이는 몇 명뿐입니다.',
      home: '집에서 쉬는 시간이 길어야 충전됩니다. 집이 곧 충전소입니다.',
      outside: '밖에서는 무던하게 적응합니다. 갑작스러운 이동은 힘들어합니다.'
    },
    '염정': {
      hanja: '廉貞', kind: 'main', line: '자미계', elem: '화', tint: 'rose',
      key: ['절제', '규율', '추진', '냉정'],
      one: '선을 긋고 들어가는 사람',
      base: '염정은 감정과 규율이 뒤섞인 별입니다. 이 별이 앉으면 좋고 싫음이 분명하고, 한번 선을 그으면 쉽게 넘지 않습니다. 겉은 차분한데 속에는 뜨거운 것이 있어, 결정적인 순간에 남보다 과감하게 움직입니다.',
      strength: '선을 긋고 판을 정리하는 결단력',
      weak: '냉정해 보이는 순간이 있습니다. 감정을 정리하는 동안 상대는 이미 상처를 받습니다.',
      money: '돈을 벌 때 계산이 빠릅니다. 다만 감정이 얽힌 돈(가족·연인)에서는 판단이 흐려집니다.',
      job: '법조·감사·의료·영업기획처럼 규칙과 판단이 필요한 일',
      love: '한번 마음을 주면 깊게 갑니다. 다만 의심이 시작되면 혼자 결론을 내고 문을 닫습니다.',
      mind: '스스로를 엄하게 봅니다. 그 엄격함이 남을 향할 때 관계가 상합니다.',
      body: '혈액·피부·여성질환 쪽을 살펴야 합니다. 열이 위로 오르는 패턴을 조심하세요.',
      people: '좋아하는 사람과 아닌 사람이 확실히 갈립니다.',
      home: '집의 질서에 예민합니다. 물건 자리가 바뀌면 마음이 흔들립니다.',
      outside: '밖에서는 단정하게 보입니다. 그 단정함이 때로 벽으로 읽힙니다.'
    },
    '천부': {
      hanja: '天府', kind: 'main', line: '천부계', elem: '토', tint: 'sand',
      key: ['창고', '안정', '포용', '관리'],
      one: '모아서 지키는 사람',
      base: '천부는 창고의 별입니다. 이 별이 앉으면 넣고 지키는 데 능합니다. 사람을 넓게 품고, 벌인 판을 끝까지 정리해 남는 것을 남기는 힘이 있습니다. 화려하게 뜨지 않지만, 흔들리는 시기에 결국 이 사람에게 사람과 돈이 모입니다.',
      strength: '모으고 지키고 정리해서 남기는 힘',
      weak: '변화 앞에서 몸이 무겁습니다. 지키려는 마음이 때로 기회를 놓치게 합니다.',
      money: '재물 그릇이 큰 별입니다. 실물·부동산·장기 자산처럼 시간이 편들어 주는 곳에서 재물이 커집니다.',
      job: '재무·총무·유통·부동산·조직 관리처럼 맡아 지키는 일',
      love: '다정하지만 표현이 무뚝뚝합니다. 챙기는 것으로 마음을 보여주니, 상대가 그걸 알아채게 해야 합니다.',
      mind: '안정이 곧 행복입니다. 예측 가능한 일상에서 힘을 얻습니다.',
      body: '위장과 대사 쪽을 조심합니다. 과식과 늦은 식사를 줄이세요.',
      people: '사람을 넓게 받아 어른 같은 평판을 얻습니다.',
      home: '집과 땅에 마음이 갑니다. 살림의 틀을 잡는 데 재주가 있습니다.',
      outside: '밖에서는 믿음직한 사람으로 통합니다. 큰 판을 맡기는 자리에 부름을 받습니다.'
    },
    '태음': {
      hanja: '太陰', kind: 'main', line: '천부계', elem: '수', tint: 'blue',
      key: ['섬세', '축적', '내면', '배려'],
      one: '조용히 쌓아 올리는 사람',
      base: '태음은 달의 별입니다. 이 별이 앉으면 낮보다 밤에 힘이 나고, 말보다 관찰이 앞섭니다. 남들이 지나치는 표정과 분위기를 붙잡아 기억하고, 그 기억으로 사람을 챙깁니다. 화려하지 않지만 쌓이는 것이 많은 자리입니다.',
      strength: '섬세한 관찰과 오래 쌓는 축적력',
      weak: '서운함을 말하지 않고 쌓아둡니다. 어느 날 갑자기 문을 닫아 상대를 당황하게 합니다.',
      money: '작은 돈을 꾸준히 모으는 쪽입니다. 부동산이나 예적금처럼 조용히 불어나는 자산이 어울립니다.',
      job: '연구·교육·상담·디자인·기획처럼 정교함과 관찰이 필요한 일',
      love: '정이 깊고 배려가 많습니다. 다만 확인을 요구하지 않아, 상대가 못 알아채고 지나갑니다.',
      mind: '혼자만의 공간에서 회복합니다. 그 시간을 빼앗기면 급격히 지칩니다.',
      body: '수분·신장·수면 쪽을 살펴야 합니다. 밤늦은 생각이 몸을 갉아먹습니다.',
      people: '깊은 사람 몇 명과 오래 갑니다. 얕은 인맥은 만들지 않습니다.',
      home: '집 안의 빛과 냄새에 민감합니다. 작은 살림 하나가 마음을 바꿉니다.',
      outside: '밖에서는 조용합니다. 무리에서 빛나기보다 뒤에서 판을 짭니다.'
    },
    '탐랑': {
      hanja: '貪狼', kind: 'main', line: '천부계', elem: '수목', tint: 'rose',
      key: ['욕망', '재능', '사교', '매력'],
      one: '갖고 싶으면 갖는 사람',
      base: '탐랑은 욕망의 별입니다. 이 별이 앉으면 하고 싶은 것이 많고, 재주도 여러 갈래입니다. 사람을 끄는 힘이 있어 처음 만난 자리에서도 눈에 띕니다. 문제는 벌인 일이 많아 마무리가 밀린다는 점입니다.',
      strength: '사람을 끌고 여러 재주를 한 번에 굴리는 힘',
      weak: '벌이는 좋아하는데 마무리가 약합니다. 손에 든 것을 놓지 못해 새 일을 못 시작합니다.',
      money: '사람을 통해 돈이 들어오는 자리입니다. 영업·중개·콘텐츠처럼 인맥이 곧 매출이 되는 곳에서 강합니다.',
      job: '영업·마케팅·엔터·요식·디자인처럼 감각과 사람이 필요한 일',
      love: '매력이 있고 표현도 좋습니다. 다만 선택지가 많아 한 사람에게 정하는 데 시간이 걸립니다.',
      mind: '새로움이 곧 산소입니다. 같은 일상이 반복되면 기운이 꺾입니다.',
      body: '간과 신장, 과음·과식을 조심합니다. 즐기는 것과 망가지는 것의 경계가 가깝습니다.',
      people: '사교의 별이라 사람이 많습니다. 그중 몇 명을 골라 깊게 가야 오래갑니다.',
      home: '집도 감각으로 꾸밉니다. 취향에 맞지 않으면 돈을 들여 바꿉니다.',
      outside: '밖에서 인기가 많습니다. 다만 그 인기가 일로 이어지게 설계해야 남습니다.'
    },
    '거문': {
      hanja: '巨門', kind: 'main', line: '천부계', elem: '수', tint: 'steel',
      key: ['말', '탐구', '의심', '분석'],
      one: '끝까지 캐묻는 사람',
      base: '거문은 큰 문, 곧 말과 탐구의 별입니다. 이 별이 앉으면 말로 사람을 설득하고, 말로 사람을 잃기도 합니다. 남들이 넘어가는 것을 "왜?"라고 묻기 때문에 전문성이 생기고, 같은 질문 때문에 관계가 상합니다.',
      strength: '파고들어 전문성을 만드는 분석력과 말의 힘',
      weak: '의심이 앞섭니다. 확인하지 않은 것을 혼자 결론 내리고, 그 결론을 말로 꺼내 관계를 끊습니다.',
      money: '전문성·기술·강의처럼 아는 것이 돈이 되는 자리에서 강합니다. 입소문이 재물의 통로입니다.',
      job: '연구·법률·교육·의료·미디어처럼 말과 분석이 무기인 일',
      love: '말이 많아 오해도 많습니다. 다만 한 번 신뢰하면 끝까지 확인하고 챙깁니다.',
      mind: '의심이 많아 편히 쉬지 못합니다. "확인했으면 넘긴다"는 규칙이 필요합니다.',
      body: '입과 목, 소화기 쪽이 약점입니다. 말을 많이 하는 날은 목을 쉬게 하세요.',
      people: '말로 사람을 얻고 말로 잃습니다. 비방보다 정보로 승부해야 합니다.',
      home: '집에서도 토론이 많습니다. 말이 오가는 집입니다.',
      outside: '밖에서는 설명을 잘하는 사람으로 통합니다. 강의·상담 자리가 어울립니다.'
    },
    '천상': {
      hanja: '天相', kind: 'main', line: '천부계', elem: '수', tint: 'jade',
      key: ['조력', '균형', '예의', '중재'],
      one: '사이를 잇는 사람',
      base: '천상은 인(印), 곧 도장의 별입니다. 이 별이 앉으면 사람 사이를 잇고 판을 매듭짓는 자리에 섭니다. 편들지 않고 균형을 잡기 때문에 양쪽에서 신뢰를 받습니다. 대신 정작 자기 몫을 챙기는 데는 서툽니다.',
      strength: '사람 사이를 잇고 판을 정리하는 중재력',
      weak: '좋은 사람이 되려다 자기 주장을 접습니다. 그 접힘이 쌓이면 어느 날 폭발합니다.',
      money: '사람을 통해 들어오는 재물이 많습니다. 소개·중개·협업에서 돈이 됩니다.',
      job: '비서·중간관리·상담·행정·서비스처럼 사람 사이에 서는 일',
      love: '배려가 깊고 예의가 바릅니다. 다만 속마음을 늦게 꺼내 상대가 서운해합니다.',
      mind: '남에게 쓸모 있는 사람이고 싶어 합니다. 그 마음이 과해지면 자신을 잃습니다.',
      body: '피부와 순환 쪽을 살펴야 합니다. 스트레스를 안으로 삭이는 습관이 몸에 나타납니다.',
      people: '인맥의 연결점이 됩니다. 소개로 관계가 이어지는 자리입니다.',
      home: '집을 단정하게 꾸밉니다. 손님 맞는 자리를 중요하게 여깁니다.',
      outside: '밖에서는 믿을 만한 사람으로 통합니다. 회의에서 결정을 정리하는 역할을 맡습니다.'
    },
    '천량': {
      hanja: '天梁', kind: 'main', line: '천부계', elem: '토', tint: 'sand',
      key: ['보호', '원칙', '노련함', '해결'],
      one: '막히면 불려가는 사람',
      base: '천량은 그늘을 만드는 나무, 곧 보호의 별입니다. 이 별이 앉으면 남보다 일찍 철이 들고, 어려운 자리에 불려갑니다. 남의 문제를 정리해 주다 보면 정작 자기 문제는 뒤로 밀립니다. 대신 나이 들수록 사람과 평판이 쌓입니다.',
      strength: '어려운 판을 정리하고 사람을 살리는 힘',
      weak: '남의 일을 먼저 챙깁니다. 자기 몫을 미루다 지치고, 그 서운함을 말하지 않습니다.',
      money: '크게 벌기보다 오래 버티는 쪽입니다. 노후 자산과 보장성 자산이 어울립니다.',
      job: '의료·교육·법률·복지·관리처럼 사람을 돌보고 정리하는 일',
      love: '보호자가 되려 합니다. 다만 상대를 아이처럼 다루면 관계가 무거워집니다.',
      mind: '역할이 있을 때 안정됩니다. 아무 역할도 없으면 불안해집니다.',
      body: '위장과 관절 쪽을 조심합니다. 남의 일을 떠안느라 생기는 만성 피로가 문제입니다.',
      people: '연장자·스승과 인연이 깊습니다. 위에서 도와주는 사람이 생깁니다.',
      home: '집이 사람들의 피난처가 됩니다. 넓게 쓰는 살림이 어울립니다.',
      outside: '밖에서 어른 대접을 받습니다. 나이가 들수록 자리가 커집니다.'
    },
    '칠살': {
      hanja: '七殺', kind: 'main', line: '천부계', elem: '화금', tint: 'crimson',
      key: ['결단', '돌파', '고독', '승부'],
      one: '한 번에 끝내는 사람',
      base: '칠살은 장군의 별입니다. 이 별이 앉으면 우유부단을 못 견딥니다. 결정해야 할 순간에 남보다 먼저 움직이고, 그 과감함이 사람을 끌기도 하고 밀어내기도 합니다. 혼자 결정하고 혼자 책임지는 자리가 익숙합니다.',
      strength: '결정적인 순간에 판을 뒤집는 돌파력',
      weak: '혼자 결정하고 혼자 감당합니다. 그 고독이 사람을 멀어지게 합니다.',
      money: '크게 벌고 크게 잃는 흐름입니다. 승부수는 좋지만, 생활비 통장만은 손대지 않는 규칙이 필요합니다.',
      job: '사업·영업·군경·스포츠·개척처럼 승부가 걸린 일',
      love: '밀고 당기는 관계가 많습니다. 다만 말보다 행동인 사람이라, 상대가 애정을 확인하기 어렵습니다.',
      mind: '긴장이 곧 연료입니다. 평온이 길어지면 오히려 무기력해집니다.',
      body: '외상과 급성 질환을 조심합니다. 몸을 혹사하는 습관이 가장 큰 적입니다.',
      people: '적이 곧 동지가 되는 자리입니다. 경쟁이 관계를 만듭니다.',
      home: '집에 오래 머물지 않습니다. 움직이는 쪽이 편합니다.',
      outside: '밖에서 존재감이 큽니다. 개척지에서 힘을 냅니다.'
    },
    '파군': {
      hanja: '破軍', kind: 'main', line: '천부계', elem: '수', tint: 'violet',
      key: ['개혁', '소모', '재창조', '추진'],
      one: '허물고 다시 짓는 사람',
      base: '파군은 앞장서서 부수는 별입니다. 이 별이 앉으면 낡은 것을 못 견디고 새로 짓습니다. 그 과정에서 손해도 크지만, 남들이 못 여는 문을 여는 것도 이 별입니다. 문제는 부순 뒤에 지을 힘을 남겨두지 않는다는 점입니다.',
      strength: '낡은 판을 허물고 새 판을 여는 개혁력',
      weak: '쓰는 힘이 커서 남기는 것이 적습니다. 인간관계도 한 번에 정리하는 습성이 있습니다.',
      money: '들어오고 나가는 폭이 큽니다. 큰돈을 만질 자리이지만, 비상금을 따로 두지 않으면 위험합니다.',
      job: '창업·개발·구조조정·건설·IT처럼 새로 짓는 일',
      love: '확실할 때까지 들어가지 않다가, 들어가면 올인합니다. 이별도 결단이 빠릅니다.',
      mind: '변화가 없으면 병이 납니다. 스스로 판을 바꾸는 습관이 건강의 일부입니다.',
      body: '수술·염증·피로 누적을 조심합니다. 무리한 일정이 몸에 먼저 나타납니다.',
      people: '관계의 정리가 잦습니다. 남는 사람은 오래 갑니다.',
      home: '이사·수리·개조가 잦습니다. 집을 고치는 데 돈이 갑니다.',
      outside: '밖에서 새 일을 벌입니다. 개척과 개혁의 자리에서 강합니다.'
    }
  };

  /* 보조성 해설 */
  var MINOR = {
    '좌보': { kind: 'lucky', txt: '결정적인 순간에 돕는 사람이 나타나는 별' },
    '우필': { kind: 'lucky', txt: '뒤에서 받쳐주는 사람과 인연이 붙는 별' },
    '문창': { kind: 'lucky', txt: '글과 시험, 자격에 힘이 붙는 별' },
    '문곡': { kind: 'lucky', txt: '말재주와 감각, 예능에 힘이 붙는 별' },
    '천괴': { kind: 'lucky', txt: '어려울 때 귀인이 나타나는 별' },
    '천월': { kind: 'lucky', txt: '사람을 통해 기회를 얻는 별' },
    '천마': { kind: 'misc', txt: '이동과 변화가 많은 별' },
    '홍란': { kind: 'lucky', txt: '인연과 혼사에 문이 열리는 별' },
    '천희': { kind: 'lucky', txt: '기쁜 일과 연애의 기운' },
    '천형': { kind: 'evil', txt: '규율과 시험, 법과 의료의 별' },
    '천요': { kind: 'misc', txt: '매력과 유흥, 인기의 별' },
    '태보': { kind: 'lucky', txt: '윗사람의 도움을 받는 별' },
    '봉고': { kind: 'lucky', txt: '상과 명예, 문서의 별' },
    '삼태': { kind: 'lucky', txt: '자리가 올라가는 별' },
    '팔좌': { kind: 'lucky', txt: '품위와 자리, 사람을 거느리는 별' },
    '은광': { kind: 'lucky', txt: '은근한 도움과 인정의 별' },
    '천귀': { kind: 'lucky', txt: '귀한 사람을 만나는 별' },
    '용지': { kind: 'lucky', txt: '물이 오르는 기세, 승진의 별' },
    '봉각': { kind: 'lucky', txt: '품격과 취향, 격을 올리는 별' },
    '해신': { kind: 'lucky', txt: '막힌 것을 푸는 별' },
    '천무': { kind: 'lucky', txt: '종교·의술·연구의 별' },
    '경양': { kind: 'evil', txt: '날카로운 칼 — 추진력이자 상처의 별' },
    '타라': { kind: 'evil', txt: '막힘과 지연의 별' },
    '화성': { kind: 'evil', txt: '폭발과 돌진의 별' },
    '영성': { kind: 'evil', txt: '속으로 타는 열, 신경질의 별' },
    '지공': { kind: 'evil', txt: '비어버림 — 계획이 새는 별' },
    '지겁': { kind: 'evil', txt: '꺼짐 — 손에서 놓치는 별' },
    '함지': { kind: 'evil', txt: '색과 유혹의 별' },
    '고진': { kind: 'evil', txt: '외로움의 별' },
    '과숙': { kind: 'evil', txt: '적적함의 별' },
    '음살': { kind: 'evil', txt: '보이지 않는 방해의 별' },
    '천곡': { kind: 'evil', txt: '슬픔과 눈물의 별' },
    '천허': { kind: 'evil', txt: '허무와 공허의 별' },
    '파쇄': { kind: 'evil', txt: '깨짐과 산산조각의 별' },
    '비렴': { kind: 'evil', txt: '구설과 소문의 별' },
    '절로': { kind: 'evil', txt: '길이 끊기는 자리' },
    '절공': { kind: 'evil', txt: '비어 있는 자리' },
    '순공': { kind: 'evil', txt: '속이 빈 자리 — 애써도 쉽게 채워지지 않는 결', label: '순공(旬空)' },
    '천상살': { kind: 'evil', txt: '상함 — 몸과 마음의 상처', label: '천상(傷)' },
    '천상': { kind: 'evil', txt: '상함 — 몸과 마음의 상처' },
    '천사': { kind: 'evil', txt: '사자 — 급한 일이 오는 자리' }
  };

  /* 12궁 영역 해설 */
  var DOMAIN = {
    ming: { read: '나 자신', you: '내 성격과 타고난 그릇' },
    xiong: { read: '형제·동료', you: '가까운 동기와 손발' },
    bucheo: { read: '배우자·연인', you: '한 사람과 오래 사는 방식' },
    janyeo: { read: '자녀·후배', you: '아랫사람과 작품' },
    jaebaek: { read: '돈', you: '돈을 벌고 쓰는 방식' },
    jilaek: { read: '몸', you: '몸과 생활 리듬' },
    cheoni: { read: '밖에서의 나', you: '나가서 만나는 판' },
    nobok: { read: '사람·인맥', you: '사람을 쓰고 사람에게 쓰이는 일' },
    gwanrok: { read: '일·직업', you: '직업과 사회적 자리' },
    jeontaek: { read: '집·자산', you: '집과 쌓이는 자산' },
    bokdeok: { read: '마음·취향', you: '혼자 있을 때의 나' },
    bumo: { read: '윗사람·문서', you: '윗사람과 문서·계약' }
  };

  /* ============================================================
     조사 도우미
     ============================================================ */
  function jong(s) {
    var t = String(s || '');
    for (var i = t.length - 1; i >= 0; i--) {
      var c = t.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28;
    }
    return -1;
  }
  function josa(w, a, b) { var j = jong(w); return String(w) + (j > 0 ? a : b); }
  function iga(w) { return josa(w, '이', '가'); }
  function eun(w) { return josa(w, '은', '는'); }
  function eul(w) { return josa(w, '을', '를'); }
  function gwa(w) { return josa(w, '과', '와'); }
  function euro(w) { var j = jong(w); return String(w) + (j > 0 && j !== 8 ? '으로' : '로'); }
  function iya(w) { return josa(w, '이다', '다'); }

  /* ---------- 궁 요약 ---------- */
  function starNames(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    return list.map(function (m) { return m.name; });
  }
  function starLine(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    if (!list.length) return '무주성';
    return list.map(function (m) { return m.name + '(' + BRIGHT_KO[m.bright] + ')'; }).join('·');
  }
  function starSentence(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    if (!list.length) return '주성이 없는 빈 궁';
    return list.map(function (m) { return m.name + '(' + BRIGHT_KO[m.bright] + ')'; }).join(' · ') + (p.mains.length ? '' : ' — 대궁에서 빌려 온 별');
  }
  function score(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    if (!list.length) return 3;
    return list.reduce(function (a, m) { return a + m.score; }, 0) / list.length;
  }
  function brightWord(p) {
    var s = score(p);
    if (s >= 4.6) return '아주 밝은';
    if (s >= 4) return '밝은';
    if (s >= 3.4) return '무난한';
    if (s >= 2.6) return '조금 흐린';
    return '눌린';
  }
  function firstMain(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    return list.length ? STAR[list[0].name] : null;
  }
  function firstMainName(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    return list.length ? list[0].name : null;
  }
  function minorNames(p, kind) {
    return p.minors.filter(function (m) {
      var meta = MINOR[m.name];
      return meta && (!kind || meta.kind === kind);
    }).map(function (m) { return m.name; });
  }

  /* ============================================================
     리포트
     ============================================================ */
  function report(chart) {
    var secs = [];
    var ming = chart.ming, shen = chart.shen;
    var jb = chart.palaceOf('jaebaek'), gr = chart.palaceOf('gwanrok'), bc = chart.palaceOf('bucheo');
    var bd = chart.palaceOf('bokdeok'), qn = chart.palaceOf('cheoni');
    var mStar = firstMain(ming);
    var nm = chart.input.name || '';
    var nameCall = nm ? nm + '님' : '이 사람';
    var sex = chart.input.gender === 'f' ? '여' : '남';

    function add(no, key, title, lead, paras) {
      var chars = paras.reduce(function (a, p) { return a + String(p.t || '').replace(/\s/g, '').length; }, 0);
      secs.push({ no: no, key: key, title: title, lead: lead, paras: paras, chars: chars });
    }

    /* 01 명궁 */
    var t1 = [
      { h: '명궁에 앉은 별', t: '자미두수의 명궁(命宮)은 태어난 시각과 달이 만나는 자리로, 그 사람이 세상에 나설 때 타고난 그릇을 봅니다. ' + nameCall + '의 명궁은 ' + chart.palaces[chart.mingIdx].ganji + ' 자리, ' + starSentence(ming) + '입니다. ' }
    ];
    if (mStar) {
      t1[0].t += mStar.base;
      t1.push({ h: '강점과 약점', t: '이 별의 강점은 ' + mStar.strength + '입니다. 반대로 ' + mStar.weak + ' 이 둘은 같은 뿌리에서 나온 것이라, 강점을 밀어붙이는 만큼 약점도 함께 커집니다. ' + nameCall + '이 자기에게 너그러워야 할 지점이 바로 여기입니다.' });
      t1.push({ h: '밝기 — ' + brightLabel(ming), t: '같은 별이라도 어느 자리에 앉았느냐에 따라 힘이 달라집니다. 이 궁에 앉은 별의 밝기는 ' + brightList(ming) + '입니다. ' + brightMeaning(ming) + ' ' + brightReading(ming) });
      if (ming.mains.length > 1) {
        t1.push({ h: '두 별이 같이 앉았을 때', t: '명궁에 ' + ming.mains.map(function (m) { return m.name; }).join('·') + ' 두 별이 함께 앉았습니다. ' + pairReading(ming.mains) + ' 두 기질이 번갈아 나오기 때문에, 주변 사람은 이 사람이 어느 날 갑자기 달라 보인다고 느낍니다. 그건 변덕이 아니라 두 별이 상황에 따라 앞으로 나서는 것입니다.' });
      }
      t1.push({ h: '명궁에 붙은 사화', t: sihuaOnPalace(chart, chart.mingIdx) });
      var mm = minorNames(ming);
      if (mm.length) t1.push({ h: '명궁을 채우는 보조성', t: minorReading(ming) });
    } else {
      t1.push({ h: '무주성 명궁', t: '명궁에 주성이 없습니다. 이 경우 대궁(맞은편 천이궁)의 별을 빌려 읽습니다. ' + (firstMainName(qn) ? '천이궁에 ' + firstMainName(qn) + '이 있으니 바깥에서 만나는 사람과 판이 이 사람의 성격을 대신 말해줍니다. ' : '') + '무주성 명궁은 자기 색이 옅은 대신, 살아온 환경과 만나는 사람에 따라 성격이 크게 달라집니다. 그래서 어디에 있느냐가 이 사람에게는 실제로 중요합니다.' });
    }
    add('01', 'ming', '명궁 — 타고난 그릇', starLine(ming) + ' · ' + chart.bureau.name + ' · ' + chart.yinYang + sex, t1);

    /* 02 신궁 */
    var sStar = firstMain(shen);
    var t2 = [{
      h: '신궁이란',
      t: '신궁(身宮)은 명궁과 달리 후천(後天)의 자리입니다. 태어날 때 정해진 성격이 아니라, 살아가면서 몸이 실제로 가 닿는 곳, 나이가 들수록 짙어지는 쪽입니다. 명궁이 "나는 어떤 사람인가"라면 신궁은 "결국 어디에 사는가"입니다. ' + nameCall + '의 신궁은 ' + shen.roleName + '(' + shen.ganji + ') 자리에 앉았습니다.'
    }];
    if (sStar) {
      t2.push({ h: '나중에 짙어지는 것', t: sStar.base + ' 그래서 이 사람은 나이가 들수록 ' + sStar.key.join('·') + ' 쪽으로 살이 붙습니다. 젊을 때는 명궁의 성격이 앞서지만, 마흔을 넘기면 신궁의 기질이 더 또렷해집니다.' });
      t2.push({ h: '명궁과 신궁의 거리', t: ming.idx === shen.idx ? '명궁과 신궁이 같은 자리에 앉았습니다. 이 경우 타고난 성격과 후천의 삶이 같은 방향을 봅니다. 일관성이 큰 대신, 고칠 기회가 적습니다. 어릴 때 굳은 습관이 평생 갑니다 — 그러니 지금 습관 하나만 바로잡아도 평생이 바뀝니다.' : '명궁과 신궁이 ' + (Math.abs(ming.idx - shen.idx) === 6 ? '정면으로 마주 보는 자리' : '서로 다른 자리') + '에 있습니다. 그래서 젊을 때의 나와 나이가 든 뒤의 내가 꽤 다르게 느껴질 수 있습니다. 그 변화를 두려워할 필요는 없습니다. 이 사람은 살면서 한 번 크게 달라지는 자리를 지나게 됩니다.' });
      t2.push({ h: '신궁에 붙은 사화', t: sihuaOnPalace(chart, shen.idx) });
      t2.push({ h: '후천은 만드는 것이다', t: '신궁은 타고난 자리가 아니라 살아가며 짙어지는 자리입니다. 그래서 이 자리는 노력으로 바꿀 수 있는 몇 안 되는 부분입니다. ' + nameCall + '이 신궁의 기질을 일찍 알아채면, 젊을 때부터 그 방향으로 경험을 쌓아둘 수 있습니다. 반대로 모르고 지나가면 마흔이 되어서야 “내가 이런 사람이었나” 하고 뒤늦게 알게 됩니다. 신궁은 미리 알면 이득이고, 늦게 알면 후회입니다.' });
    } else {
      t2.push({ h: '신궁의 빈자리', t: '신궁에 주성이 없습니다. 대궁의 기질을 빌려 오되, 실제로는 살아온 자리가 이 사람의 후천을 결정합니다. 어느 도시에 사는지, 어떤 사람과 사는지가 성격보다 큰 변수가 됩니다.' });
    }
    add('02', 'shen', '신궁 — 후천의 자리', starLine(shen) + ' · ' + shen.roleName, t2);

    /* 03 재백궁 */
    var jStar = firstMain(jb);
    var t3 = [{
      h: '재백궁이 보는 돈',
      t: '재백궁(財帛宮)은 돈을 버는 방식과 쓰는 방식을 봅니다. 얼마를 버느냐보다 "어떤 방식으로 돈이 들어오고 어디로 나가는가"를 보는 자리입니다. ' + nameCall + '의 재백궁은 ' + jb.ganji + ' 자리, ' + starSentence(jb) + '입니다.'
    }];
    if (jStar) {
      t3.push({ h: '돈이 들어오는 통로', t: jStar.money });
      t3.push({ h: '직업과 겹쳐 보기', t: '재백궁의 별 ' + eun(firstMainName(jb)) + ' ' + jStar.job + ' 쪽에서 힘을 냅니다. 재물은 대개 이 사람이 잘하는 일에서 나옵니다. 잘 못하는 일로 돈을 좇으면 재백궁이 아니라 몸이 상합니다.' });
    }
    t3.push({ h: '재백궁의 사화', t: sihuaOnPalace(chart, jb.idx) });
    t3.push({ h: '돈이 들어오는 세 갈래', t: moneyPaths(chart, jb) });
    t3.push({ h: '새는 곳과 막는 법', t: leakAdvice(chart, jb) });
    add('03', 'money', '재백궁 — 돈 그릇', starLine(jb) + ' · ' + brightWord(jb) + ' 자리', t3);

    /* 04 관록궁 */
    var gStar = firstMain(gr);
    var t4 = [{
      h: '관록궁이 보는 일',
      t: '관록궁(官祿宮)은 사회에서 서는 자리, 곧 직업과 역할을 봅니다. 어떤 일이 맞는지, 어떤 방식으로 일할 때 힘이 나는지를 보여줍니다. ' + nameCall + '의 관록궁은 ' + gr.ganji + ' 자리, ' + starSentence(gr) + '입니다.'
    }];
    if (gStar) {
      t4.push({ h: '맞는 일의 결', t: gStar.job + ' 같은 자리에서 오래 갑니다. 여기서 중요한 건 직업의 이름이 아니라 일하는 방식입니다. 이 사람의 무기는 ' + gStar.strength + '입니다. 이 방식이 살아 있는 일이면 이름이 뭐든 오래 갑니다.' });
      t4.push({ h: '일할 때의 습관', t: '관록궁의 별이 ' + firstMainName(gr) + '이라, 일할 때 ' + gStar.key.join('·') + ' 쪽이 앞섭니다. 반대로 ' + gStar.weak + ' 이 습관이 직장에서 평가를 깎는 지점입니다. 같은 실력을 가진 사람과 갈리는 곳이 바로 여기입니다.' });
    }
    t4.push({ h: '관록궁의 사화', t: sihuaOnPalace(chart, gr.idx) });
    t4.push({ h: '직업을 바꿀 때', t: jobChange(chart, gr) });
    var sf = chart.sanfangPalaces;
    t4.push({ h: '삼방사정으로 본 일의 판', t: '관록궁은 명궁·재백궁·천이궁과 함께 삼방사정을 이룹니다. 명궁의 ' + (firstMainName(ming) || '빈 자리') + ', 재백의 ' + (firstMainName(jb) || '빈 자리') + ', 천이의 ' + (firstMainName(qn) || '빈 자리') + '이 함께 힘을 보태는 구조입니다. 그래서 이 사람의 일은 혼자 하는 일보다 사람·돈·이동이 얽힌 일에서 커집니다.' });
    add('04', 'job', '관록궁 — 일과 자리', starLine(gr) + ' · ' + brightWord(gr) + ' 자리', t4);

    /* 05 부처궁 */
    var bStar = firstMain(bc);
    var t5 = [{
      h: '부처궁이 보는 인연',
      t: '부처궁(夫妻宮)은 배우자와의 관계, 그리고 한 사람과 오래 사는 방식을 봅니다. 어떤 사람에게 끌리는지, 함께 살면 어디서 부딪히는지를 보여줍니다. ' + nameCall + '의 부처궁은 ' + bc.ganji + ' 자리, ' + starSentence(bc) + '입니다.'
    }];
    if (bStar) {
      t5.push({ h: '끌리는 사람의 결', t: bStar.love });
      t5.push({ h: '함께 살 때 드러나는 것', t: firstMainName(bc) + ' 자리의 사람과 살면 ' + bStar.key.join('·') + ' 쪽이 관계의 중심이 됩니다. ' + bStar.weak + ' 이 부분이 부부 싸움의 단골 재료입니다. 상대가 아니라 이 별의 습관이 문제라는 걸 알면 싸움의 절반은 줄어듭니다.' });
    }
    t5.push({ h: '부처궁의 사화', t: sihuaOnPalace(chart, bc.idx) });
    t5.push({ h: '결혼·동거의 형태', t: marriageShape(chart, bc) });
    var hong = chart.starAt('홍란'), xi = chart.starAt('천희');
    t5.push({ h: '인연의 자리', t: '홍란은 ' + chart.palaces[hong].roleName + ', 천희는 ' + chart.palaces[xi].roleName + '에 앉았습니다. ' + (hong === bc.idx || xi === bc.idx ? '인연의 별이 부처궁에 직접 들어와 있어, 결혼이나 동거 같은 공식적인 인연이 일찍 오거나 또렷하게 옵니다.' : '인연의 별이 부처궁 밖에 있어, 관계가 자연스럽게 굳어지기보다 어느 순간 결정을 내려야 형태가 잡힙니다.') + ' 부처궁의 밝기가 ' + brightWord(bc) + ' 편이니, ' + (score(bc) >= 3.8 ? '관계의 기본 온도는 나쁘지 않습니다. 서두르지 않으면 오래 갑니다.' : '관계에서 말이 어긋나는 자리가 있습니다. 확인하지 않고 넘기지 않는 습관이 필요합니다.') });
    add('05', 'love', '부처궁 — 인연과 배우자', starLine(bc) + ' · ' + brightWord(bc) + ' 자리', t5);

    /* 06 복덕궁 */
    var dStar = firstMain(bd);
    var t6 = [{
      h: '복덕궁이 보는 마음',
      t: '복덕궁(福德宮)은 남이 모르는 나의 시간, 혼자 있을 때 무엇으로 채워지는지를 봅니다. 겉으로 보이는 성격과 달리, 이 자리가 실제 삶의 만족도를 결정합니다. ' + nameCall + '의 복덕궁은 ' + bd.ganji + ' 자리, ' + starSentence(bd) + '입니다.'
    }];
    if (dStar) {
      t6.push({ h: '혼자 있을 때의 나', t: dStar.mind + ' 그래서 이 사람은 ' + dStar.key.slice(0, 2).join('·') + ' 쪽에 시간을 쓸 때 충전됩니다. 남들이 보기에 별것 아닌 일이 이 사람에게는 생존의 문제입니다.' });
      t6.push({ h: '스트레스가 오는 길', t: '복덕궁이 흔들리면 잠이 먼저 무너지고, 그다음이 몸입니다. ' + firstMainName(bd) + ' 자리의 사람은 ' + brightWord(bd) + ' 복덕을 타고났으니, ' + (score(bd) >= 3.8 ? '회복이 빠른 편입니다. 다만 회복이 빠르다고 해서 계속 무리하면 어느 순간 한 번에 무너집니다.' : '회복이 더딘 편입니다. 쉬는 것을 미루지 말고 일정에 먼저 넣어야 합니다.') });
    }
    t6.push({ h: '복덕궁의 사화', t: sihuaOnPalace(chart, bd.idx) });
    t6.push({ h: '이 사람이 쉬는 법', t: restHow(chart, bd) });
    add('06', 'mind', '복덕궁 — 마음과 취향', starLine(bd) + ' · ' + brightWord(bd) + ' 자리', t6);

    /* 07 현재 대한 */
    var cur = chart.dahan[chart.curDahan];
    var t7 = [{
      h: '대한이 흐르는 방식',
      t: '대한(大限)은 10년마다 옮겨 가는 큰 흐름입니다. ' + chart.bureau.name + '이라 ' + chart.bureau.num + '세에 첫 대한을 시작하고, ' + (chart.dahanForward ? '순행(시계방향)' : '역행(반시계방향)') + '으로 열두 궁을 한 바퀴 돕니다. ' + chart.yinYang + sex + '이라 이 방향이 정해졌습니다.'
    }, {
      h: '지금 지나는 대한',
      t: '지금 ' + chart.age + '세(세는나이)는 ' + cur.startAge + '~' + cur.endAge + '세 대한, ' + cur.roleName + '(' + cur.ganji + ') 자리입니다. 이 자리의 주성은 ' + (cur.mains.length ? cur.mains.map(function (m) { return m.name + '(' + BRIGHT_KO[m.bright] + ')'; }).join('·') : '무주성') + '입니다. ' + dahanReading(chart, cur)
    }, {
      h: '이 10년에 벌어지는 일',
      t: dahanBody(chart, cur)
    }, {
      h: '다음 대한',
      t: '다음은 ' + chart.dahan[(chart.curDahan + 1) % 12].startAge + '세부터 ' + chart.dahan[(chart.curDahan + 1) % 12].roleName + '(' + chart.dahan[(chart.curDahan + 1) % 12].ganji + ') 자리로 넘어갑니다. ' + (function () {
        var nx = chart.dahan[(chart.curDahan + 1) % 12];
        var s = nx.mains.length ? firstMainName(chart.palaces[nx.idx]) : null;
        if (!s) return '주성이 없는 자리라, 그때 만나는 사람과 환경이 흐름을 대신 결정합니다.';
        return s + ' 자리로 넘어가니 ' + STAR[s].one + ' 쪽으로 삶의 무게가 옮겨 갑니다.';
      })() + ' 대한은 미리 알면 준비가 되고, 모르면 지나고 나서야 알게 됩니다.'
    }];
    add('07', 'dahan', '현재 대한 — 10년의 흐름', cur.startAge + '~' + cur.endAge + '세 · ' + cur.roleName + '(' + cur.ganji + ')', t7);

    /* 08 사화 */
    var t8 = [{
      h: '사화란',
      t: '사화(四化)는 태어난 해의 천간이 정하는 네 가지 변수입니다. 화록·화권·화과·화기는 별을 하나씩 골라 성질을 바꿉니다. 같은 별이라도 사화가 붙으면 전혀 다르게 작동합니다. 자미두수에서 명반을 읽는 이유의 절반이 이 사화에 있습니다. ' + chart.yearGanji + '년생이라 ' + GAN[chart.yearGan] + '(' + GAN_H[chart.yearGan] + ')간의 사화가 붙었습니다.'
    }];
    chart.sihua.forEach(function (s) {
      if (s.palace < 0) return;
      var p = chart.palaces[s.palace];
      var dm = DOMAIN[p.roleKey];
      t8.push({ h: SIHUA_KO[s.type] + ' — ' + s.star + '(' + p.roleName + ')', t: sihuaRead(chart, s) });
    });
    t8.push({ h: '네 글자를 겹쳐 보면', t: sihuaTogether(chart) });
    add('08', 'sihua', '사화 — 록·권·과·기 네 글자', chart.sihua.map(function (s) { return s.star + SIHUA_SHORT[s.type]; }).join(' · '), t8);

    /* 09 삼방사정 */
    var t9 = [{
      h: '삼방사정이란',
      t: '삼방사정(三方四正)은 한 궁과 그 삼합 두 궁, 그리고 정면의 대궁을 묶어 보는 방법입니다. 궁 하나만 보면 그 자리만 보이지만, 삼방사정으로 보면 그 사람의 판 전체가 보입니다. 자미두수에서 "명궁이 좋다"는 말은 대개 이 네 자리가 함께 좋다는 뜻입니다.'
    }, {
      h: '명궁의 삼방사정',
      t: '명궁 ' + starLine(ming) + ', 재백궁 ' + starLine(jb) + ', 관록궁 ' + starLine(gr) + ', 천이궁 ' + starLine(qn) + '. 이 네 자리가 서로를 어떻게 보태는지가 이 사람의 전체 그릇입니다. ' + sanfangRead(chart)
    }, {
      h: '이 구조의 강점',
      t: '삼방사정에 ' + sanfangGood(chart)
    }, {
      h: '이 구조의 약점',
      t: sanfangBad(chart)
    }];
    add('09', 'sanfang', '삼방사정 — 판 전체의 구조', chart.sanfangPalaces.map(function (p) { return p.roleName; }).join(' · '), t9);

    /* 10 12궁 한 바퀴 */
    var t10 = [];
    ['xiong', 'janyeo', 'jilaek', 'cheoni', 'nobok', 'jeontaek', 'bumo'].forEach(function (k) {
      var p = chart.palaceOf(k);
      var s = firstMainName(p);
      var dm = DOMAIN[k];
      t10.push({
        h: p.roleName + ' — ' + dm.you,
        t: p.ganji + ' 자리에 ' + starSentence(p) + '. ' + (s ? (STAR[s].base.split('. ')[0] + '. ') : '') + palaceRead(chart, p)
      });
    });
    add('10', 'twelve', '열두 궁 한 바퀴', '형제·자녀·질액·천이·노복·전택·부모', t10);

    /* 11 살성과 개운 */
    var evils = [], goods = [];
    chart.palaces.forEach(function (p) {
      p.minors.forEach(function (m) {
        var meta = MINOR[m.name];
        if (!meta) return;
        if (meta.kind === 'evil') evils.push({ name: m.name, role: p.roleName });
        if (meta.kind === 'lucky') goods.push({ name: m.name, role: p.roleName });
      });
    });
    var t11 = [{
      h: '이 명반의 살성',
      t: evils.length ? '살성(煞星)은 나쁜 별이 아니라 힘을 쓰는 방식이 거친 별입니다. ' + evils.slice(0, 6).map(function (e) { return e.name + '(' + e.role + ')'; }).join(', ') + '이 앉았습니다. ' + (evils.some(function (e) { return e.name === '경양' || e.name === '타라'; }) ? '경양·타라는 추진력이자 상처의 별이라, 급할 때 말과 행동이 날카로워집니다. ' : '') + (evils.some(function (e) { return e.name === '화성' || e.name === '영성'; }) ? '화성·영성은 폭발과 조바심의 별이라, 결정을 서두르는 순간 실수가 나옵니다. ' : '') + '이 별들은 없애는 것이 아니라 쓰는 법을 배우는 것입니다.' : '눈에 띄는 살성이 없습니다. 큰 파란 없이 가는 대신, 스스로 판을 흔들지 않으면 정체될 수 있습니다.'
    }, {
      h: '이 명반의 길성',
      t: goods.length ? goods.slice(0, 8).map(function (e) { return e.name + '(' + e.role + ')'; }).join(', ') + '이 함께 앉았습니다. ' + (goods.some(function (e) { return e.name === '좌보' || e.name === '우필'; }) ? '좌보·우필은 사람이 돕는 별이라, 혼자 하려는 습관만 버리면 일이 두 배로 풀립니다. ' : '') + '길성은 저절로 일을 만들어 주지 않습니다. 사람을 만나고 부탁하는 쪽으로 몸을 옮길 때 힘이 붙습니다.' : '길성이 눈에 띄지 않습니다. 이 경우 개운은 사람에게서 옵니다. 스스로 찾아가고 물어보는 것이 이 명반의 가장 큰 길성입니다.'
    }, {
      h: '도사님의 개운법',
      t: remedyText(chart)
    }];
    add('11', 'remedy', '살성·길성과 개운법', '이 명반에 붙은 별과 쓰는 법', t11);

    /* 12 격국 */
    var pat = chart.patterns;
    var pm = pat.main;
    var t12 = [{
      h: '격국이란',
      t: '격국(格局)은 열두 궁에 흩어진 별을 하나의 틀로 묶어 읽는 방식입니다. 같은 별 배합이라도 격이 서면 그 사람의 인생이 어떤 구조로 굴러가는지가 한 줄로 잡힙니다. 자미두수에서 "이 사람은 무슨 격인가"를 먼저 보는 이유가 여기 있습니다. 격은 좋고 나쁨의 등급이 아니라, 이 사람이 힘을 쓰는 방식의 이름입니다.'
    }, {
      h: '대표 격국 — ' + pm.name + (pm.hanja && pm.hanja !== '無格' ? '(' + pm.hanja + ')' : ''),
      t: pm.why + ' 이 명반은 ' + pm.grade + '(' + pm.gradeKo + ') 판정입니다.'
    }, {
      h: '왜 이 격으로 봤나',
      t: '명궁은 ' + chart.palaces[chart.mingIdx].ganji + ' 자리, ' + starSentence(ming) + '입니다. 삼방사정은 ' + chart.sanfangPalaces.map(function (p) { return p.roleName + '(' + starLine(p) + ')'; }).join(', ') + '. 여기에 사화 ' + chart.sihua.map(function (s) { return s.star + SIHUA_SHORT[s.type]; }).join('·') + '와 살성 ' + (pat.evils.length ? pat.evils.join('·') : '없음') + ', 길성 ' + (pat.goods.length ? pat.goods.slice(0, 6).join('·') : '없음') + '를 겹쳐 이 격이 성립했습니다.'
    }, {
      h: '성패 — ' + pm.grade + '(' + pm.gradeKo + ')',
      t: pm.gradeWhy + ' 격국은 명궁 하나로 결정되지 않습니다. 삼방사정이 받쳐주고 사화가 어디에 걸렸는지까지 봐야 실제 성적이 나옵니다. 그래서 같은 격이라도 사람마다 사는 방식이 달라집니다.'
    }];
    var others = pat.list.filter(function (x) { return x.name !== pm.name; });
    t12.push({
      h: '겹쳐 있는 다른 격',
      t: others.length
        ? others.map(function (x) { return x.name + '(' + x.hanja + ') — ' + x.why; }).join(' ') + ' 한 사람 안에 여러 격이 겹치는 것은 흔한 일입니다. 대표 격은 삶의 큰 줄기이고, 나머지 격은 그 줄기 안에서 상황에 따라 꺼내 쓰는 카드입니다.'
        : '대표 격 외에 뚜렷하게 겹치는 격은 없습니다. 한 격으로 깔끔하게 묶이는 명반이라, 그 격의 장점을 밀고 단점을 관리하는 쪽이 효율적입니다.'
    });
    t12.push({
      h: '이 격을 쓰는 법',
      t: (pm.grade === '성격'
        ? '성격(成格)은 격이 제대로 서 있다는 뜻입니다. 이 사람은 ' + (firstMainName(ming) ? STAR[firstMainName(ming)].strength : '만나는 사람을 흡수하는 힘') + '을 앞세울 때 일이 풀립니다. 격이 좋을수록 겸손이 방어막이 됩니다. 같은 말이라도 낮춰서 하면 사람이 오래 남습니다.'
        : pm.grade === '파격'
          ? '파격(破格)은 격이 깨졌다는 뜻이지 인생이 깨졌다는 뜻이 아닙니다. 이 명반은 격을 정면으로 밀기보다, 살성이 건드리는 자리를 미리 비켜 가는 쪽이 이깁니다. 급한 결정을 하루 묵히고, ' + (pat.evils.length ? pat.evils[0] + '이 앉은 자리' : '화기가 걸린 자리') + '의 돈과 약속은 한 번 더 확인하는 것이 핵심입니다.'
          : '반길(半吉)은 격의 반은 살아 있고 반은 흔들린다는 뜻입니다. 이 사람에게는 "잘될 때 더 조심하기"가 숙제입니다. 격이 서는 해에는 크게 벌리고, 흔들리는 해에는 지키는 쪽으로 무게를 옮기면 됩니다.') + ' 그리고 이 격은 ' + chart.bureau.name + '의 속도로 익습니다. ' + chart.bureau.num + '세에 시작한 대한을 따라 ' + (chart.dahanForward ? '순행' : '역행') + '하며 열두 궁을 도니, 지금은 ' + cur.roleName + ' 자리에서 격을 쓰는 중입니다.'
    });
    add('12', 'pattern', '격국 — 판의 뼈대', pm.name + ' · ' + pm.grade + '(' + pm.gradeKo + ')', t12);

    /* 13 유년 */
    var years = chart.years;
    var t13 = [{
      h: '유년이란',
      t: '유년(流年)은 해마다 옮겨 가는 1년짜리 운입니다. 그 해 지지의 궁이 유년 명궁이 되고, 그 해 천간의 사화가 새로 붙습니다. 대한이 10년의 큰 틀이라면 유년은 그 안에서 어느 달에 문이 열리고 어디서 막히는지를 말해줍니다. 대한과 유년이 같은 궁에서 겹치면 그 1년은 그 주제로 꽉 찹니다.'
    }];
    years.forEach(function (ln) {
      var hits = ln.sihua.map(function (s) { return s.star + SIHUA_SHORT[s.type] + '(' + s.roleName + ')'; }).join(' · ');
      t13.push({
        h: ln.year + ' ' + ln.ganji + '년 — 유년 명궁 ' + ln.palace.ganji + '(' + ln.palace.roleName + ')',
        t: ln.year + '년은 ' + ln.ganji + '년으로, 유년 명궁이 ' + ln.palace.ganji + ' ' + ln.palace.roleName + ' 자리에 섭니다. 이 자리의 원국 주성은 ' + ln.stars + '이고, 유년 사화는 ' + hits + '로 붙습니다. ' + liunianRead(chart, ln) + ' 유년의 삼방사정은 ' + ln.sanfang.join('·') + '이라, 이 해의 일은 이 네 자리를 통해 들어옵니다.'
      });
    });
    t13.push({
      h: '대한과 유년이 겹치는 곳',
      t: '지금 지나는 대한은 ' + cur.roleName + '(' + cur.startAge + '~' + cur.endAge + '세)입니다. ' + years.map(function (ln) {
        var bits = [];
        if (ln.sameAsDahan) bits.push('유년 명궁이 대한 궁과 같은 자리라 이 해의 주제가 곧 10년의 주제입니다');
        else if (ln.inDahan) bits.push('유년 명궁이 대한의 삼방사정 안에 있어 10년의 흐름 위에서 움직입니다');
        else bits.push('유년 명궁이 대한 밖에 있어 10년의 틀과는 다른 각도에서 일이 옵니다');
        if (ln.hitDahan.length) bits.push('유년 사화 중 ' + ln.hitDahan.map(function (s) { return s.star + SIHUA_SHORT[s.type] + '(' + s.roleName + ')'; }).join('·') + '가 대한의 판을 직접 때립니다');
        return ln.year + '년은 ' + bits.join('. ') + '.';
      }).join(' ') + ' 대한은 배경이고 유년은 그 배경 위에 찍히는 1년짜리 점입니다. 배경이 어두운 해라도 유년이 밝으면 그 1년은 쓸 만하고, 반대도 마찬가지입니다.'
    });
    t13.push({
      h: '올해와 내년에 쓸 것',
      t: years.map(function (ln) {
        var gi = ln.sihua.filter(function (s) { return s.type === '기'; })[0];
        var lo = ln.sihua.filter(function (s) { return s.type === '록'; })[0];
        var q = ln.sihua.filter(function (s) { return s.type === '권'; })[0];
        return ln.year + '년에는 ' + DOMAIN[chart.palaces[lo.idx].roleKey].read + '에서 이득이 오고, ' + DOMAIN[chart.palaces[gi.idx].roleKey].read + '에서 막힙니다. 그러니 ' + DOMAIN[chart.palaces[gi.idx].roleKey].read + ' 쪽은 서두르지 말고 한 번 더 확인하고, ' + DOMAIN[chart.palaces[q.idx].roleKey].read + ' 쪽은 먼저 나서서 결정하세요. 해가 바뀌면 이 네 글자도 통째로 바뀝니다.';
      }).join(' ')
    });
    add('13', 'year', '유년 — ' + years.map(function (ln) { return ln.year; }).join('·') + '년의 흐름', years.map(function (ln) { return ln.ganji + '(' + ln.palace.roleName + ')'; }).join(' · '), t13);

    var total = secs.reduce(function (a, s) { return a + s.chars; }, 0);
    var byKey = {};
    secs.forEach(function (s) { byKey[s.key] = s; });
    return { sections: secs, byKey: byKey, totalChars: total, readMin: Math.max(1, Math.round(total / 480)) };
  }

  /* 밝기 문장 — 같은 밝기가 겹치면 설명은 한 번만 쓴다 */
  function brightList(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    if (!list.length) return '무주성';
    return list.map(function (m) { return m.name + ' ' + BRIGHT_KO[m.bright] + '(' + m.bright + ')'; }).join(', ');
  }
  function brightMeaning(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    var seen = {}, out = [];
    list.forEach(function (m) {
      if (seen[m.bright]) return;
      seen[m.bright] = 1;
      out.push(BRIGHT_TXT[m.bright]);
    });
    return out.join(' 그런데 ') + '.';
  }
  function brightLabel(p) {
    var list = (p.mains.length ? p.mains : (p.borrowed || []));
    if (!list.length) return '무주성';
    return list.map(function (m) { return m.name + ' ' + BRIGHT_KO[m.bright]; }).join(' · ');
  }
  function brightReading(p) {
    var s = score(p);
    if (s >= 4.6) return '이 별이 제자리를 만나 힘이 거의 다 나옵니다. 이 사람의 장점은 노력하지 않아도 드러나고, 사람들도 그걸 알아봅니다. 다만 너무 밝은 자리는 주변을 눈부시게 해서, 겸손한 말 한마디가 관계를 지킵니다.';
    if (s >= 4) return '힘이 넉넉합니다. 하고 싶은 일을 밀면 대체로 됩니다. 대신 되는 일이 많아 지치는 속도를 스스로 관리해야 합니다.';
    if (s >= 3.4) return '무난한 자리입니다. 나쁘지 않지만 스스로 밀지 않으면 그대로 머뭅니다. 주변의 길성과 사화가 실제 성적을 가릅니다.';
    if (s >= 2.6) return '조금 흐린 자리입니다. 장점이 늦게 드러나고, 같은 일을 남보다 두세 번 더 해야 인정받습니다. 대신 한 번 자리를 잡으면 오래 갑니다.';
    return '눌린 자리입니다. 이 별의 장점은 서른 이후에나 제대로 나옵니다. 젊을 때의 부진을 재능 탓으로 돌리지 마세요. 이 자리는 늦게 피는 자리입니다.';
  }
  function pairReading(mains) {
    var a = mains[0].name, b = mains[1].name;
    var A = STAR[a], B = STAR[b];
    return A.key[0] + '과 ' + B.key[0] + '이 한 자리에 있으니, 상황에 따라 ' + A.one + '으로 나가다가도 ' + B.one + '으로 돌아섭니다. ';
  }
  function minorReading(p) {
    var list = p.minors.filter(function (m) { return MINOR[m.name]; });
    if (!list.length) return '';
    var parts = list.slice(0, 5).map(function (m) { return m.name + '(' + MINOR[m.name].txt + ')'; });
    return parts.join(', ') + '이 함께 앉았습니다. 이 별들은 성격의 결을 조금씩 바꿉니다. 특히 ' + eun(list[0].name) + ' 이 사람을 처음 만난 사람이 가장 먼저 느끼는 인상입니다.';
  }
  function sihuaOnPalace(chart, idx) {
    var here = chart.sihua.filter(function (s) { return s.palace === idx; });
    if (!here.length) {
      var near = chart.sihua.filter(function (s) { return Math.abs(((s.palace - idx + 18) % 12) - 6) <= 1; });
      if (!near.length) return '이 궁에는 사화가 직접 앉지 않았습니다. 사화가 없는 자리는 별 본연의 성질이 그대로 나옵니다. 나쁘게 말하면 변화가 적고, 좋게 말하면 흔들리지 않습니다.';
      return '이 궁에 사화가 직접 앉지는 않았지만, 이웃한 ' + near.map(function (s) { return chart.palaces[s.palace].roleName + '의 ' + s.star + SIHUA_SHORT[s.type]; }).join(' · ') + ' 쪽이 옆에서 영향을 줍니다.';
    }
    return here.map(function (s) { return sihuaOne(chart, s); }).join(' ');
  }
  function sihuaOne(chart, s) {
    var p = chart.palaces[s.palace];
    var dm = DOMAIN[p.roleKey];
    var map = {
      록: '화록은 그 자리에 돈과 인연이 붙는다는 뜻입니다. ' + s.star + '이 ' + p.roleName + '에 화록으로 앉았으니, ' + dm.read + ' 쪽에서 남보다 쉽게 이득을 봅니다. 노력하지 않아도 굴러들어 오는 자리라, 오히려 그걸 당연하게 여기면 새는 일이 생깁니다.',
      권: '화권은 그 자리에 힘과 결정권이 생긴다는 뜻입니다. ' + s.star + '이 ' + p.roleName + '에 화권으로 앉았으니, ' + dm.read + ' 쪽에서 이 사람 말이 먹힙니다. 대신 권한을 쥐는 만큼 주변의 반발도 함께 옵니다.',
      과: '화과는 그 자리에서 이름과 평판이 오른다는 뜻입니다. ' + s.star + '이 ' + p.roleName + '에 화과로 앉았으니, ' + dm.read + ' 쪽에서 소문과 인정이 따라붙습니다. 평판은 관리해야 유지됩니다.',
      기: '화기는 그 자리에 막힘과 집착이 생긴다는 뜻입니다. ' + s.star + '이 ' + p.roleName + '에 화기로 앉았으니, ' + dm.read + ' 쪽이 이 사람의 숙제입니다. 여기서 같은 실수를 반복하고, 여기서만 유난히 예민해집니다. 화기를 없애려 하지 말고 미리 알아채는 것이 답입니다.'
    };
    return map[s.type];
  }
  function sihuaRead(chart, s) {
    var p = chart.palaces[s.palace];
    var dm = DOMAIN[p.roleKey];
    var body = sihuaOne(chart, s);
    var extra = {
      록: '이 사람의 인생에서 ' + dm.read + '은 "굳이 애쓰지 않아도 되는" 영역입니다. 그래서 오히려 소홀해지기 쉽습니다. 화록은 챙길 때 오래갑니다.',
      권: '이 사람은 ' + dm.read + '에서 결정을 내리는 자리에 섭니다. 그 자리가 부담스러울 때도 있지만, 피하면 일이 꼬입니다.',
      과: '이 사람의 평판은 ' + dm.read + '에서 만들어집니다. 남들이 이 사람을 기억하는 방식이 여기서 정해집니다.',
      기: '이 사람이 밤에 혼자 곱씹는 것도 ' + dm.read + '입니다. 여기서 남보다 예민하고, 여기서 남보다 오래 붙듭니다.'
    }[s.type];
    return body + ' ' + extra;
  }
  function sihuaTogether(chart) {
    var loc = {};
    chart.sihua.forEach(function (s) { loc[s.type] = chart.palaces[s.palace].roleName + '의 ' + s.star; });
    var gi = chart.sihua.filter(function (s) { return s.type === '기'; })[0];
    var lo = chart.sihua.filter(function (s) { return s.type === '록'; })[0];
    return '록은 ' + loc['록'] + ', 권은 ' + loc['권'] + ', 과는 ' + loc['과'] + ', 기는 ' + loc['기'] + '에 앉았습니다. 이 네 글자가 만드는 이야기는 이렇습니다 — ' + (lo.palace === gi.palace ? '록과 기가 같은 궁에 모였습니다. 가장 좋은 것과 가장 걸리는 것이 같은 자리에 있으니, 그 영역에서 크게 얻고 크게 잃습니다. 이 사람의 인생에서 가장 뜨거운 자리가 여기입니다.' : '좋은 기운(록)은 ' + chart.palaces[lo.palace].roleName + '에서 들어오고, 걸리는 것(기)은 ' + chart.palaces[gi.palace].roleName + '에서 생깁니다. 그래서 이 사람은 ' + DOMAIN[chart.palaces[lo.palace].roleKey].read + '에서 힘을 얻어 ' + DOMAIN[chart.palaces[gi.palace].roleKey].read + '의 숙제를 풉니다. 인생의 순서가 이렇게 짜여 있다는 뜻입니다.');
  }
  function sanfangRead(chart) {
    var sf = chart.sanfangPalaces;
    var names = sf.map(function (p) { return firstMainName(p) || '무주성'; });
    var uniq = [];
    names.forEach(function (n) { if (uniq.indexOf(n) < 0) uniq.push(n); });
    return uniq.filter(function (n) { return n !== '무주성'; }).map(function (n) { return STAR[n].key.slice(0, 2).join('·'); }).join(', ') + ' — 이 기질들이 한 사람 안에서 번갈아 나옵니다. 그래서 이 사람은 한 가지로 설명되지 않습니다.';
  }
  function sanfangGood(chart) {
    var sf = chart.sanfangPalaces;
    var lucky = [];
    sf.forEach(function (p) {
      p.minors.forEach(function (m) { if (MINOR[m.name] && MINOR[m.name].kind === 'lucky') lucky.push(m.name); });
    });
    var bright = sf.filter(function (p) { return score(p) >= 4; }).length;
    return (bright >= 2 ? '네 자리 중 ' + bright + '개 궁이 밝습니다. 힘을 받는 자리가 많다는 뜻이라, 어느 하나가 흐려도 나머지가 받쳐줍니다. ' : '삼방사정의 밝기가 고르게 퍼져 있습니다. 크게 튀지는 않지만 무너지지도 않는 구조입니다. ') + (lucky.length ? lucky.slice(0, 5).join('·') + ' 같은 길성이 함께 있어, 결정적인 순간에 사람이 돕습니다.' : '눈에 띄는 길성은 적지만, 그만큼 스스로 만든 것이 오래 남습니다.');
  }
  function sanfangBad(chart) {
    var sf = chart.sanfangPalaces;
    var evil = [];
    sf.forEach(function (p) { p.minors.forEach(function (m) { if (MINOR[m.name] && MINOR[m.name].kind === 'evil') evil.push(m.name + '(' + p.roleName + ')'); }); });
    var dim = sf.filter(function (p) { return score(p) < 3; });
    var out = '';
    if (dim.length) out += dim.map(function (p) { return p.roleName; }).join('·') + '의 별빛이 약합니다. 이 영역은 남보다 두세 번 더 해야 결과가 나옵니다. ';
    if (evil.length) out += evil.slice(0, 4).join(', ') + '이 걸려 있습니다. 이 별들은 급할 때 터집니다. 결정을 하루만 묵히는 습관이 이 명반의 가장 값싼 보험이고 묵직한 방어입니다.';
    if (!out) out = '삼방사정에 큰 흠이 보이지 않습니다. 이런 명반은 스스로 판을 흔들지 않으면 정체되기 쉽습니다. 안정이 곧 위험입니다.';
    return out;
  }
  function liunianRead(chart, ln) {
    var p = ln.palace;
    var s = firstMainName(p);
    var dm = DOMAIN[p.roleKey];
    var lo = ln.sihua.filter(function (x) { return x.type === '록'; })[0];
    var gi = ln.sihua.filter(function (x) { return x.type === '기'; })[0];
    var out = '유년 명궁이 원국의 ' + p.roleName + '에 앉았다는 것은 이 해의 중심이 ' + euro(dm.read) + ' 옮겨 간다는 뜻입니다. ';
    out += s ? s + '의 ' + STAR[s].key.slice(0, 2).join('·') + ' 결로 그 일이 들어옵니다. ' : '주성이 비어 있어 사람과 환경이 이 해의 방향을 정합니다. ';
    out += '유년 화록은 ' + chart.palaces[lo.idx].roleName + '에 붙어 ' + DOMAIN[chart.palaces[lo.idx].roleKey].read + '에서 이득이 열리고, 유년 화기는 ' + chart.palaces[gi.idx].roleName + '에 붙어 ' + iga(DOMAIN[chart.palaces[gi.idx].roleKey].read) + ' 이 해의 숙제가 됩니다.';
    if (ln.sameAsDahan) out += ' 게다가 대한 궁과 유년 명궁이 겹쳐, 10년의 큰 흐름과 1년의 사건이 같은 방향으로 몰립니다. 크게 움직여도 되는 해이지만, 같은 이유로 크게 다칠 수도 있습니다.';
    else if (ln.inDahan) out += ' 대한의 판 안에서 움직이는 해라, 10년 계획을 이어가기 좋습니다.';
    return out;
  }

  function palaceRead(chart, p) {
    var s = firstMainName(p);
    var dm = DOMAIN[p.roleKey];
    var base = {
      xiong: '형제·동료와의 거리는 가까운데 자주 부딪히는 쪽입니다',
      janyeo: '자녀·후배에게 쏟는 마음이 큰 자리입니다',
      jilaek: '몸이 먼저 신호를 보내는 자리입니다',
      cheoni: '집을 나서면 판이 커지는 자리입니다',
      nobok: '사람을 통해 일이 생기고 사람 때문에 일이 꼬이는 자리입니다',
      jeontaek: '집과 자산이 이 사람의 안정을 결정합니다',
      bumo: '윗사람과 문서의 인연이 이 사람의 방향을 바꿉니다'
    }[p.roleKey] || '';
    var lead = s
      ? '이 자리는 ' + brightWord(p) + ' 자리입니다. '
      : '이 자리는 주성이 비어 있어, 대궁의 기운과 만나는 사람이 대신합니다. ';
    var tail = {
      xiong: '손발이 맞는 사람 한둘만 확실히 두면 나머지는 신경 쓰지 않아도 됩니다. 숫자보다 결이 맞는 사람이 중요합니다.',
      janyeo: '아이든 후배든 작품이든, 이 사람이 만든 것을 보는 눈이 남다릅니다. 다만 자기 기준을 그대로 들이대면 상대가 움츠러듭니다.',
      jilaek: (s ? STAR[s].body : '몸의 신호를 무시하지 마세요.') + ' 정기 검진과 수면을 일정에 먼저 넣는 것이 이 명반의 운을 지키는 가장 현실적인 방법입니다.',
      cheoni: '나가서 만나는 사람과 판이 이 사람의 기회입니다. 집에만 있으면 이 별이 힘을 못 씁니다.',
      nobok: '사람을 쓸 때는 계약을, 사람에게 쓸 때는 선을 지키세요. 이 자리가 흔들리면 돈과 마음이 함께 나갑니다.',
      jeontaek: '집을 사고 고치고 옮기는 일에 이 사람의 재물이 걸립니다. 급하게 결정하지 말고 한 번 더 보세요.',
      bumo: '윗사람과의 관계가 곧 문서운입니다. 계약서와 도장 앞에서 한 번 더 확인하는 습관이 평생의 방패가 됩니다.'
    }[p.roleKey] || '';
    return base + '. ' + lead + tail;
  }

  /* 돈이 들어오는 세 갈래 */
  function moneyPaths(chart, jb) {
    var s = firstMainName(jb);
    var key = s ? STAR[s].key : ['적응'];
    var sh = chart.sihua.filter(function (x) { return x.palace === jb.idx; });
    return '이 재백궁은 크게 세 갈래로 돈이 들어옵니다. 첫째, ' + key[0] + '을 무기로 한 자리에서 나오는 돈입니다. ' +
      '둘째, 사람을 거쳐 들어오는 돈입니다. ' + (chart.pos['좌보'] === jb.idx || chart.pos['우필'] === jb.idx ? '좌보·우필이 재백궁에 직접 앉아 소개와 중개가 곧 매출이 됩니다. ' : '소개와 소개로 이어지는 일이 오래 남습니다. ') +
      '셋째, ' + chart.bureau.elem + ' 기운이 도는 시기에 한 번에 들어오는 돈입니다. ' +
      (sh.length ? sh.map(function (x) { return SIHUA_KO[x.type] + '이 이 궁에 걸려 ' + ({ 록: '들어오는 통로가 막히지 않고', 권: '결정권을 쥐면 돈이 따라오며', 과: '이름이 붙으면 값이 올라가고', 기: '새는 곳도 함께 커집니다' }[x.type]); }).join('. ') + '. ' : '특히 사화가 걸리지 않은 재백궁은 별 본연의 성질대로 움직여, 화려하지 않지만 새지도 않습니다. ') +
      '세 갈래 중 이 사람이 실제로 키워야 하는 것은 첫째입니다. 나머지 둘은 첫째가 있어야 붙습니다.';
  }

  /* 직업을 바꿀 때 */
  function jobChange(chart, gr) {
    var s = firstMainName(gr);
    var cur = chart.dahan[chart.curDahan];
    var curS = firstMainName(chart.palaces[cur.idx]);
    return '직업을 바꾸는 판단은 관록궁 하나로 결정되지 않습니다. 지금 지나는 ' + cur.roleName + ' 대한이 ' + (curS ? curS + '의 결' : '주성이 없는 결') + '이라, 이 10년에 옮기는 일은 ' + (s ? s + ' 쪽의 관록궁과 부딪히지 않는지' : '관록궁의 빈자리를 채워주는지') + '를 먼저 보세요. ' +
      '옮겨야 할 때의 신호는 세 가지입니다. 첫째, 하던 일에서 배울 것이 없어졌다고 느낄 때. 둘째, 몸이 먼저 반응할 때(잠·소화·두통). 셋째, 사람이 떠날 때입니다. ' +
      '반대로 옮기지 말아야 할 때는 돈 때문에 급하게 움직일 때입니다. 관록궁이 ' + (s ? s + '의 결인데' : '비어 있는 구조인데') + ' 돈만 보고 옮긴 자리는 오래 못 갑니다.';
  }

  /* 결혼·동거의 형태 */
  function marriageShape(chart, bc) {
    var s = firstMainName(bc);
    var hong = chart.starAt('홍란'), xi = chart.starAt('천희');
    var age = chart.age;
    var next = chart.dahan[(chart.curDahan + 1) % 12];
    var inBc = hong === bc.idx || xi === bc.idx;
    return '결혼이나 동거의 형태는 ' + (inBc ? '인연의 별이 부처궁에 직접 들어와 있어' : '인연의 별이 부처궁 밖에 있어') + ' 대개 ' + (inBc ? '빠르고 분명하게' : '한 번 마음을 정하면 한 번에') + ' 결정됩니다. ' +
      (s ? STAR[s].key[0] + ' 쪽 사람과 사는 형태가 익숙합니다. ' : '') +
      '시기로 보면 지금 ' + age + '세이고, 다음 ' + next.startAge + '세부터 ' + next.roleName + ' 대한이 시작됩니다. ' +
      '이 전환점 앞뒤 1~2년에 관계의 형태가 정해지는 일이 많습니다. 그때 결정해야 할 것은 상대가 아니라 ' + (s ? '내가 어떤 방식으로 함께 살 것인가' : '내가 어디에 살 것인가') + '입니다. ' +
      '이 전환점을 그냥 지나가면 형태가 흐려진 채로 몇 년이 갑니다. 그 앞에서 한 번은 말로 정리하세요.';
  }

  /* 쉬는 법 */
  function restHow(chart, bd) {
    var s = firstMainName(bd);
    var evil = bd.minors.filter(function (m) { return MINOR[m.name] && MINOR[m.name].kind === 'evil'; }).map(function (m) { return MINOR[m.name].label || m.name; });
    return '이 사람이 진짜로 쉬는 방식은 남들이 보는 휴식과 다릅니다. ' + (s ? STAR[s].mind : '혼자만의 공간을 확보하는 것이 먼저입니다.') + ' ' +
      '그래서 남에게 맞춰 쉬면 쉰 것 같지가 않습니다. ' + (evil.length ? '다만 ' + evil.slice(0, 2).join('·') + '이 복덕궁에 걸려 있어, 쉬는 시간에도 생각이 꼬리를 물고 이어집니다. 몸을 쓰는 취미(걷기·수영·정리)가 머리를 끄는 가장 빠른 방법입니다. ' : '') +
      '한 주에 한 번, 아무도 부르지 않는 두 시간을 먼저 달력에 박아두세요. 그 두 시간이 이 사람의 한 주를 버티게 합니다.';
  }
  function leakAdvice(chart, jb) {
    var s = firstMainName(jb);
    var jbGood = score(jb) >= 3.8;
    var evil = jb.minors.filter(function (m) { return MINOR[m.name] && MINOR[m.name].kind === 'evil'; }).map(function (m) { return m.name; });
    var out = jbGood ? '재백궁이 ' + brightWord(jb) + ' 편이라 돈이 들어오는 힘은 나쁘지 않습니다. 문제는 새는 곳입니다. ' : '재백궁이 ' + brightWord(jb) + ' 편이라 버는 힘보다 지키는 힘이 중요합니다. ';
    if (evil.length) out += evil.slice(0, 3).join('·') + '이 걸려 있어 ' + (evil.indexOf('지공') >= 0 || evil.indexOf('지겁') >= 0 ? '계획한 돈이 중간에 새는 일이 생깁니다. 비상금을 따로 두고, 큰 지출은 하루 묵혀 결정하세요.' : '충동적인 지출이 생깁니다. 결제 전 하루만 기다리는 규칙이면 절반은 막힙니다.') + ' ';
    if (s) out += STAR[s].money.split('. ').slice(1).join('. ');
    return out + ' 그리고 살아 있는 돈보다 ' + (chart.bureau.elem === '토' ? '부동산·실물' : chart.bureau.elem === '금' ? '현금·예적금' : chart.bureau.elem === '수' ? '유동성 있는 자산' : chart.bureau.elem === '목' ? '성장하는 자산' : '분산된 자산') + ' 쪽이 이 명반의 그릇에 맞습니다.';
  }
  function dahanReading(chart, cur) {
    var p = chart.palaces[cur.idx];
    var s = firstMainName(p);
    var dm = DOMAIN[p.roleKey];
    if (!s) return '주성이 없는 대한이라, 이 10년은 이 사람이 만드는 것이 아니라 만나는 사람과 환경이 만듭니다. 그래서 사람을 고르는 일이 이 시기의 가장 큰 결정입니다.';
    return STAR[s].base + ' 이 10년의 무게가 ' + dm.read + ' 쪽으로 실립니다. ' + dm.you + '이 이 시기의 숙제이고, 동시에 가장 크게 열리는 문입니다.';
  }
  function dahanBody(chart, cur) {
    var p = chart.palaces[cur.idx];
    var s = firstMainName(p);
    var dm = DOMAIN[p.roleKey];
    var bad = p.minors.filter(function (m) { return MINOR[m.name] && MINOR[m.name].kind === 'evil'; }).map(function (m) { return m.name; });
    return (s ? s + '의 기운이 ' + brightWord(p) + ' 자리에서 도니, ' : '') + '이 10년은 ' + dm.read + '에서 열매가 맺히는 시기입니다. ' + (bad.length ? bad.slice(0, 3).join('·') + '이 함께 도니 그 자리에서 급하게 결정하지 마세요. ' : '') + '대한은 시작과 끝에 힘이 다릅니다. 앞의 5년에 씨를 뿌리고 뒤의 5년에 거두는 구조로 계획하면 이 10년이 남습니다. 그리고 ' + (chart.dahanForward ? '순행하는 대한' : '역행하는 대한') + '이라, 다음 자리로 갈 때 역할이 바뀝니다. 그 전환점이 대개 ' + cur.endAge + '세 무렵입니다.';
  }
  function remedyText(chart) {
    var ming = chart.ming;
    var s = firstMainName(ming);
    var elem = s ? STAR[s].elem : chart.bureau.elem;
    var color = { '목': '초록·청록', '화': '붉은색·주황', '토': '노랑·베이지', '금': '흰색·은색', '수': '검정·남색' };
    var e = elem.charAt(0);
    var dir = { '목': '동쪽', '화': '남쪽', '토': '중앙·남서', '금': '서쪽', '수': '북쪽' }[e] || '동쪽';
    var out = '이 명반의 균형추는 ' + e + ' 기운입니다. ' + (s ? s + '의 결이 세니, 그 기운을 채워주는 방향으로 살을 붙이면 됩니다. ' : '') + '색으로는 ' + (color[e] || '흰색') + ', 방향은 ' + dir + '입니다. ';
    out += '구체적으로는 ' + ({
      목: '아침에 걷고, 책을 읽고, 무언가를 새로 시작하는 시간을 일주일에 한 번은 확보하세요.',
      화: '사람을 만나 웃고 떠드는 자리를 일부러 만들어 두세요. 혼자 있는 시간이 길어지면 기운이 죽습니다.',
      토: '같은 시간에 밥을 먹고 같은 시간에 잠드는 규칙이 가장 큰 개운입니다.',
      금: '미루는 일을 하나씩 정리하고, 버릴 것을 버리는 결단이 기운을 살립니다.',
      수: '잠을 늘리고, 말이 많아질 때 물을 마시고 10분 쉬는 습관을 들이세요.'
    }[e] || '아침에 걷는 습관부터 시작하세요.') + ' ';
    out += '자미두수에서 개운은 특별한 부적이 아니라 생활의 순서입니다. 밥·잠·사람, 이 세 가지가 흐트러지면 명반이 아무리 좋아도 힘을 못 씁니다. 반대로 이 셋이 잡히면 흐린 명반도 제 몫을 합니다.';
    return out;
  }

  /* ---------- 종합정리본 ---------- */
  function digest(chart) {
    var ming = chart.ming, jb = chart.palaceOf('jaebaek'), gr = chart.palaceOf('gwanrok'), bc = chart.palaceOf('bucheo');
    var cur = chart.dahan[chart.curDahan];
    var s = firstMainName(ming);
    var oneLine = s ? s + ' — ' + STAR[s].one + '. ' + euro(STAR[s].key.slice(0, 3).join('·')) + ' 사는 사람' : '주성이 빈 명궁 — 만나는 사람이 나를 만든다';
    var good = [], warn = [];
    var lucky = [], evil = [];
    chart.palaces.forEach(function (p) {
      p.minors.forEach(function (m) {
        if (!MINOR[m.name]) return;
        if (MINOR[m.name].kind === 'lucky') lucky.push(m.name + '(' + p.roleName + ')');
        if (MINOR[m.name].kind === 'evil') evil.push(m.name + '(' + p.roleName + ')');
      });
    });
    var gi = chart.sihua.filter(function (x) { return x.type === '기'; })[0];
    var lo = chart.sihua.filter(function (x) { return x.type === '록'; })[0];
    good.push('명궁 ' + starLine(ming) + (s ? ' — ' + STAR[s].strength : ''));
    good.push('재백궁 ' + starLine(jb) + (firstMainName(jb) ? ' — ' + STAR[firstMainName(jb)].key.slice(0, 2).join('·') : ''));
    good.push('관록궁 ' + starLine(gr) + (firstMainName(gr) ? ' — ' + STAR[firstMainName(gr)].job.split('·')[0] + ' 쪽' : ''));
    good.push('현재 대한 ' + cur.roleName + '(' + cur.startAge + '~' + cur.endAge + '세)');
    if (lucky.length) good.push('길성 ' + lucky.slice(0, 4).join('·'));
    var pat = chart.patterns.main;
    if (pat.name !== '정격 없음') good.push('격국 ' + pat.name + '(' + pat.grade + ')');
    warn.push('화기 — ' + gi.star + '(' + chart.palaces[gi.palace].roleName + '): ' + DOMAIN[chart.palaces[gi.palace].roleKey].read + '에서 반복되는 숙제');
    if (evil.length) warn.push('살성 — ' + evil.slice(0, 4).join('·'));
    warn.push('부처궁 ' + starLine(bc) + ' — ' + (score(bc) >= 3.8 ? '말보다 확인이 필요한 자리' : '서운함을 쌓지 않는 연습이 필요'));
    return {
      oneLine: oneLine,
      keywords: (s ? STAR[s].key : ['무주성', '적응', '환경']).concat([chart.bureau.name, chart.yinYang + (chart.input.gender === 'f' ? '녀' : '남')]).concat(pat.name !== '정격 없음' ? [pat.name] : []),
      good: good, warn: warn,
      pattern: { name: pat.name, hanja: pat.hanja, grade: pat.grade, gradeKo: pat.gradeKo, why: pat.why },
      years: chart.years.map(function (ln) {
        var lo = ln.sihua.filter(function (x) { return x.type === '록'; })[0];
        var gi2 = ln.sihua.filter(function (x) { return x.type === '기'; })[0];
        return {
          year: ln.year + ' ' + ln.ganji,
          line: ln.palace.roleName + ' 자리 · ' + DOMAIN[chart.palaces[lo.idx].roleKey].read + ' 이득 / ' + DOMAIN[chart.palaces[gi2.idx].roleKey].read + ' 주의'
        };
      }),
      ming: { star: starLine(ming), palace: chart.palaces[chart.mingIdx].ganji, bureau: chart.bureau.name, shen: starLine(chart.shen) + ' · ' + chart.shen.roleName },
      sihua: chart.sihua.map(function (x) { return x.type + ' ' + x.star + ' → ' + chart.palaces[x.palace].roleName; }),
      dahan: cur.roleName + ' ' + cur.startAge + '~' + cur.endAge + '세'
    };
  }

  /* ---------- 명궁 주성 → 수호 캐릭터 4종 ---------- */
  /* 자미·천부·천상은 북극의 자미계, 태음·천기·천동·천량는 달빛의 태음계,
     칠살·파군·탐랑은 유성의 칠살계, 태양·거문·염정·무곡은 태양계로 묶는다.
     명궁이 무주성(차성안궁)이면 대궁에서 빌려온 주성으로 고른다. */
  var GUARDIAN = {
    ziwei: {
      key: 'ziwei', name: '자미', hanja: '紫微', title: '북극의 황제', family: '자미계',
      role: '북극의 황제 · 명궁 수호',
      stars: ['자미', '천부', '천상'],
      desc: '판의 한가운데를 잡는 별. 큰 그림을 그리고 한 번 정한 판은 끝까지 굴리는 기운을 지켜.'
    },
    taiyin: {
      key: 'taiyin', name: '태음', hanja: '太陰', title: '달빛 성좌', family: '태음계',
      role: '달빛 성좌 · 명궁 수호',
      stars: ['태음', '천기', '천동', '천량'],
      desc: '달이 차고 기우는 때를 아는 별. 서두르지 않고 때를 재는 쪽이 결국 이기는 기운을 지켜.'
    },
    qisha: {
      key: 'qisha', name: '칠살', hanja: '七殺', title: '유성 무사', family: '칠살계',
      role: '유성 무사 · 명궁 수호',
      stars: ['칠살', '파군', '탐랑'],
      desc: '한 번 뽑으면 물러서지 않는 별. 판이 막혔을 때 길을 뚫는 결단의 기운을 지켜.'
    },
    taiyang: {
      key: 'taiyang', name: '태양', hanja: '太陽', title: '태양 성좌', family: '태양계',
      role: '태양 성좌 · 명궁 수호',
      stars: ['태양', '거문', '염정', '무곡'],
      desc: '한낮의 해처럼 판을 밝히는 별. 숨기기보다 드러낼 때 일이 커지는 기운을 지켜.'
    }
  };
  var GUARDIAN_ORDER = ['ziwei', 'taiyin', 'qisha', 'taiyang'];

  /* 명궁(무주성이면 대궁 차성)의 주성 중 밝기가 가장 센 계열을 수호로 세운다.
     같은 점수면 자미 → 태음 → 칠살 → 태양 순서로 정해져 결과가 흔들리지 않는다. */
  function guardianOf(chart) {
    var p = chart.ming;
    var list = p.mains.length ? p.mains : (p.borrowed || []);
    var best = null;
    GUARDIAN_ORDER.forEach(function (k) {
      var g = GUARDIAN[k];
      var hits = list.filter(function (m) { return g.stars.indexOf(m.name) >= 0; });
      if (!hits.length) return;
      var score = hits.reduce(function (s, m) { return s + (m.score || 0); }, 0);
      if (best && score <= best.score) return;
      hits = hits.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      best = { g: g, score: score, hits: hits };
    });
    var g = best ? best.g : GUARDIAN.ziwei;
    var names = list.map(function (m) { return m.name; });
    var star = best ? best.hits[0].name : (names[0] || '자미');
    var joined = names.join('·');
    return {
      key: g.key, name: g.name, hanja: g.hanja, title: g.title, family: g.family,
      role: g.role, desc: g.desc, stars: g.stars.slice(),
      star: star, mainStars: names,
      borrowed: !p.mains.length,
      sentence: (p.mains.length
        ? '명궁에 ' + iga(joined) + ' 앉아 '
        : '명궁이 무주성이라 대궁의 별 ' + iga(joined) + ' 빌려 왔어. ') +
        '수호는 ' + g.name + ' · ' + g.title + '.'
    };
  }

  /* ---------- 웹툰 컷 대본 ---------- */
  function story(chart) {
    var ming = chart.ming, jb = chart.palaceOf('jaebaek'), gr = chart.palaceOf('gwanrok'), bc = chart.palaceOf('bucheo');
    var bd = chart.palaceOf('bokdeok'), qn = chart.palaceOf('cheoni'), xg = chart.palaceOf('xiong');
    var s = firstMainName(ming), j = firstMainName(jb), g = firstMainName(gr), l = firstMainName(bc);
    var nm = chart.input.name;
    var r = report(chart);
    var cur = chart.dahan[chart.curDahan];
    var gi = chart.sihua.filter(function (x) { return x.type === '기'; })[0];
    var lo = chart.sihua.filter(function (x) { return x.type === '록'; })[0];
    var pat = chart.patterns.main;
    var ln = chart.years[0], lnNext = chart.years[1];
    var lnLo = ln.sihua.filter(function (x) { return x.type === '록'; })[0];
    var lnGi = ln.sihua.filter(function (x) { return x.type === '기'; })[0];
    var nameBit = nm ? nm + ' ' : '';
    function st(n) { return STAR[n]; }
    var guardian = chart.guardian || guardianOf(chart);
    var reads = r.readMin;

    var beats = [
      {
        id: 'open', shot: 'mid', mood: 'gold', expr: 'base', impact: 1,
        chips: ['자미두수', chart.bureau.name, chart.yinYang + (chart.input.gender === 'f' ? '녀' : '남'), chart.age + '세', '수호 ' + guardian.name].concat(pat.name !== '정격 없음' ? [pat.name] : []),
        lines: bub([
          nameBit + '자미두수 명반을 뽑았어. 음력 ' + chart.lunar.m + '월 ' + chart.lunar.d + '일 ' + chart.hourName + '생.',
          '사주가 여덟 글자라면, 자미두수는 열두 칸에 별을 얹은 판이야. 별이 어디 앉았는지부터 볼게.'
        ], ['자미두수', chart.bureau.name, chart.hourName])
      },
      {
        id: 'ming', shot: 'close', mood: 'gold', expr: 'base', impact: 1,
        ask: '내 명궁은 어떤 별이야?',
        chips: [chart.palaces[chart.mingIdx].ganji, starLine(ming), s ? st(s).one : '무주성'].filter(Boolean),
        lines: bub([
          '명궁은 ' + chart.palaces[chart.mingIdx].ganji + ', ' + (ming.mains.length
            ? starSentence(ming) + '. ' + (s ? st(s).one + '이야.' : '')
            : '주성이 비어 있어. 맞은편 대궁에 앉은 별을 빌려 읽는데, 그게 ' + starLine(ming) + '이야.'),
          s ? st(s).base.split('. ').slice(0, 2).join('. ') + '.' : '명궁에 별이 없으면 대궁의 별을 빌려 읽어. 바깥에서 만나는 사람이 곧 나라는 뜻이지.'
        ], s ? [s, starLine(ming)] : ['무주성'])
      },
      {
        id: 'sihua', shot: 'mid', mood: 'violet', expr: 'sharp',
        ask: '사화는 어떻게 걸렸어?',
        chips: chart.sihua.map(function (x) { return x.star + SIHUA_SHORT[x.type]; }),
        lines: bub([
          chart.yearGanji + '년생이라 ' + GAN[chart.yearGan] + '(' + GAN_H[chart.yearGan] + ')간 사화가 붙었어. ' + chart.sihua.map(function (x) { return x.star + SIHUA_SHORT[x.type]; }).join(' · ') + '.',
          '록은 ' + chart.palaces[lo.palace].roleName + '에서 들어오고, 기는 ' + chart.palaces[gi.palace].roleName + '에서 걸려. ' + eun(DOMAIN[chart.palaces[gi.palace].roleKey].read) + ' 네 숙제야.'
        ], [chart.yearGanji, chart.palaces[gi.palace].roleName])
      },
      {
        id: 'money', shot: 'mid', mood: 'jade', expr: 'base',
        ask: '돈은 어디서 붙어?',
        chips: ['재백 ' + starLine(jb)].concat(j ? st(j).key.slice(0, 2) : []),
        lines: bub([
          '재백궁은 ' + starLine(jb) + '. ' + (j ? euro(st(j).key.slice(0, 3).join('·')) + ' 돈을 만지는 자리야.' : '주성이 비어 있어, 대궁의 별로 읽어.'),
          j ? st(j).money.split('. ')[0] + '.' : '돈은 네가 만드는 게 아니라 네가 만나는 사람을 따라와.'
        ], j ? [j] : ['재백궁'])
      },
      {
        id: 'job', shot: 'close', mood: 'sand', expr: 'base',
        ask: '일은 어떤 자리가 맞아?',
        chips: ['관록 ' + starLine(gr)].concat(g ? [st(g).job.split('·')[0]] : []),
        lines: bub([
          '관록궁은 ' + starLine(gr) + '. ' + (g ? st(g).job + ' 쪽이야.' : '주성이 비어 있어, 사람과 환경이 일을 정해.'),
          g ? st(g).weak : '네가 일을 고르는 게 아니라, 일이 너를 고르는 자리야.'
        ], g ? [g] : [])
      },
      {
        id: 'love', shot: 'mid', mood: 'rose', expr: 'warm',
        ask: '인연은 어떤 사람이야?',
        chips: ['부처 ' + starLine(bc)].concat(l ? st(l).key.slice(0, 2) : []),
        lines: bub([
          '부처궁은 ' + starLine(bc) + '. ' + (l ? st(l).one + '에게 끌려.' : '주성이 비어 있어, 만나는 자리가 인연을 정해.'),
          l ? st(l).love.replace(/\.$/, '') + '.' : '인연은 기다리는 게 아니라, 나가서 만나는 자리에서 옴.'
        ], l ? [l] : [])
      },
      {
        id: 'mind', shot: 'mid', mood: 'blue', expr: 'warm',
        ask: '내 속마음은?',
        chips: ['복덕 ' + starLine(bd), '신궁 ' + chart.shen.roleName],
        lines: bub([
          '복덕궁은 ' + starLine(bd) + ', 신궁은 ' + chart.shen.roleName + '이야.',
          firstMainName(bd) ? st(firstMainName(bd)).mind : '혼자 있는 시간이 길어야 충전되는 사람이야.'
        ], ['복덕궁', '신궁'])
      },
      {
        id: 'dahan', shot: 'sky', mood: 'indigo', expr: 'base',
        ask: '지금 10년은 어때?',
        chips: [cur.startAge + '~' + cur.endAge + '세', cur.roleName, ln.year + ' ' + ln.ganji],
        lines: bub([
          chart.age + '세, 지금은 ' + cur.roleName + '(' + cur.ganji + ') 대한이야. ' + (firstMainName(chart.palaces[cur.idx]) ? firstMainName(chart.palaces[cur.idx]) + '의 기운이 도는 시기.' : '주성이 없는 자리라 사람이 판을 만들어.'),
          ln.year + ' ' + ln.ganji + '년 유년 명궁은 ' + ln.palace.roleName + '이야. 유년 화록은 ' + chart.palaces[lnLo.idx].roleName + ', 유년 화기는 ' + chart.palaces[lnGi.idx].roleName + '에 걸려. ' + (ln.sameAsDahan ? '대한과 유년이 같은 자리에서 겹쳐, 10년의 주제가 그대로 1년으로 몰려.' : ln.inDahan ? '대한의 판 안에서 움직이는 해야.' : '대한의 판 밖에서 따로 오는 해라, 10년 계획과 다른 각도에서 일이 벌어져.') + ' 내년 ' + lnNext.ganji + '년엔 명궁이 ' + lnNext.palace.roleName + '으로 옮겨.'
        ], [cur.roleName, ln.ganji, ln.palace.roleName])
      },
      {
        id: 'sanfang', shot: 'mid', mood: 'dawn', expr: 'sharp',
        ask: '삼방사정은 뭐야?',
        chips: chart.sanfangPalaces.map(function (p) { return p.roleName.replace('궁', ''); }).concat(pat.name !== '정격 없음' ? [pat.name] : []),
        lines: bub([
          '명궁·재백·관록·천이, 이 네 자리가 네 판이야. ' + chart.sanfangPalaces.map(function (p) { return p.roleName + '에 ' + starLine(p); }).join(', ') + '.',
          '이 판이 만드는 격은 ' + pat.name + '(' + pat.grade + ')이야. ' + (pat.talk || pat.why) + ' 명반에서 궁을 누르면 그 궁의 삼방사정 네 칸이 같이 밝아져.'
        ], ['삼방사정', pat.name])
      },
      {
        id: 'warn', shot: 'close', mood: 'crimson', expr: 'sharp', impact: 1,
        ask: '조심할 건 뭐야?',
        chips: ['화기 ' + gi.star, chart.palaces[gi.palace].roleName, '신궁 ' + chart.shen.roleName],
        lines: bub([
          '화기는 ' + gi.star + '이 ' + chart.palaces[gi.palace].roleName + '에 걸렸어. ' + DOMAIN[chart.palaces[gi.palace].roleKey].read + '에서 같은 실수를 반복해.',
          '없애려 하지 말고, 그 자리에서 하루만 묵혀. 그거면 절반은 피해.'
        ], [gi.star, chart.palaces[gi.palace].roleName])
      },
      {
        id: 'remedy', shot: 'mid', mood: 'jade', expr: 'warm',
        ask: '개운은 어떻게 해?',
        chips: [st(s || firstMainName(bd) || '천동').elem + ' 기운', chart.bureau.name, '밥·잠·사람'],
        lines: bub([
          '개운은 거창하지 않아. ' + (s ? st(s).elem.charAt(0) : chart.bureau.elem) + ' 기운을 채우는 색과 방향, 그리고 밥·잠·사람이야.',
          '명반이 좋아도 이 셋이 흐트러지면 힘을 못 써. 반대로 이 셋이 잡히면 흐린 명반도 제 몫을 해.'
        ], ['개운', chart.bureau.name])
      },
      {
        id: 'close', shot: 'mid', mood: 'gold', expr: 'warm', impact: 1,
        chips: ['열두 궁', '심층 리포트 ' + r.totalChars.toLocaleString('ko-KR') + '자', '읽는 시간 약 ' + reads + '분'],        lines: bub([
          '열두 칸 다 봤어. ' + (s ? st(s).one + ' — 그게 네 출발점이야.' : '네 출발점은 네가 만나는 사람이야.'),
          '명반 그림이랑 리포트는 아래에 다 펼쳐뒀어. 별은 정해져 있지만, 그 별을 어디에 쓰느냐는 네 몫이야.'
        ], ['열두 궁', '리포트']),
        actions: [
          { label: '명반 펼쳐 보기', run: 'chart' },
          { label: '전체 리포트', run: 'report' },
          { label: '자미두수 공유', run: 'share' }
        ]
      }
    ];
    return { cast: guardian.key, role: guardian.role, beats: beats };
  }

  /* ---------- 컷 말풍선 강조 ---------- */
  function bub(lines, words) {
    return lines.map(function (ln) {
      var out = String(ln || '');
      (words || []).forEach(function (w) {
        if (!w || out.indexOf('**' + w + '**') >= 0) return;
        var i = out.indexOf(w);
        if (i < 0) return;
        out = out.slice(0, i) + '**' + w + '**' + out.slice(i + w.length);
      });
      return out;
    });
  }

  var Ziwei = {
    GAN: GAN, JI: JI, MAIN: MAIN, PALACES: PALACES, STAR: STAR, MINOR: MINOR,
    GUARDIAN: GUARDIAN, guardianOf: guardianOf,
    BRIGHT: BRIGHT, BRIGHT_KO: BRIGHT_KO, SIHUA: SIHUA, SIHUA_KO: SIHUA_KO, SIHUA_SHORT: SIHUA_SHORT,
    josa: josa, iga: iga, eun: eun, eul: eul, gwa: gwa, euro: euro,
    build: build, report: report, digest: digest, story: story,
    ziweiIndex: ziweiIndex, bureauOf: bureauOf, sanhapGroup: sanhapGroup,
    sanfangIdxs: sanfangIdxs, liunian: liunian, patterns: patterns, yearGanzhiOf: yearGanzhiOf
  };

  global.Ziwei = Ziwei;
  if (typeof module !== 'undefined' && module.exports) module.exports = Ziwei;
})(typeof window !== 'undefined' ? window : globalThis);

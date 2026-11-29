/* ============================================================
   운세도사 · 테마 피드 데이터 (themes.js)
   - 홈 피드의 카테고리 칩과 테마 사주 카드
   - 테마별 결과 화면의 초점(심층 리포트 항목 순서)과 첫마디
   - 말투: 옛날 도사체 대신 요즘 반말 (도발적이되 선은 지킨다)
   ============================================================ */
(function (global) {
  'use strict';

  var CATS = [
    { key: 'all', label: '전체' },
    { key: 'jeontong', label: '총운·리셋', title: '내 인생 스포부터', sub: '태어난 순간 이미 써놓은 여덟 글자' },
    { key: 'love', label: '연애·도파민', title: '끌림의 정체, 지금 밝힘', sub: '도화살부터 재회 타이밍까지' },
    { key: 'money', label: '재물·역전', title: '돈이 트이는 순간', sub: '새는 구멍부터 인생역전 타이밍까지' },
    { key: 'packpok', label: '팩폭·마라맛', title: '읽다가 욕 나오는데 다 맞음', sub: '각오하고 누르세요' },
    { key: 'newyear', label: '2027·케미', title: '2027, 판이 뒤집힌다', sub: '신년운세와 둘 사이 케미' }
  ];

  var THEMES = [
    /* ---------- 총운·리셋 ---------- */
    {
      key: 'jeontong-total', cat: 'jeontong', badge: 'BEST', tone: 'gold', glyph: '命', featured: 1,
      name: '인생 총정리 사주', hook: '네 팔자\n한 번에 훑자',
      sub: '일주 · 세력 · 용신 · 인생 키워드',
      quote: '팔자는 정해진 게 아니라, 네가 쓸 재료야.',
      focus: ['summary', 'personality', 'money', 'job', 'love', 'daeun', 'remedy']
    },
    {
      key: 'jeontong-ilju', cat: 'jeontong', tone: 'gold', glyph: '柱', featured: 1,
      name: '일주로 보는 내 정체', hook: '나는 어떤\n인간임?',
      sub: '일간 성격 · 일지 기질 · 관계 습관',
      quote: '같은 날 태어나도 시각 하나로 인간이 갈려.',
      focus: ['summary', 'personality', 'love']
    },
    {
      key: 'jeontong-strength', cat: 'jeontong', tone: 'gold', glyph: '戰',
      name: '내 사주 전투력 진단', hook: '이 사주는\n몇 급일까',
      sub: '세력 계산 · 용신 · 기신',
      quote: '센 애는 밀어붙이고, 여린 애는 눈치 본다. 끝.',
      focus: ['personality', 'remedy', 'summary']
    },
    {
      key: 'jeontong-remedy', cat: 'jeontong', badge: '추천', tone: 'gold', glyph: '運',
      name: '운 빨아들이는 개운 루틴', hook: '부족한 기운\n채우는 법',
      sub: '색 · 방향 · 음식 · 매일 루틴',
      quote: '운은 결심이 아니라 루틴에서 갈려.',
      focus: ['remedy', 'summary']
    },

    /* ---------- 연애·도파민 ---------- */
    {
      key: 'love-main', cat: 'love', badge: '인기', tone: 'rose', glyph: '緣', featured: 1,
      name: '도화살·치명적 매력 사주', hook: '내 매력\n몇 도야?',
      sub: '도화살 · 연애 패턴 · 만남 시기',
      quote: '인연은 찾는 게 아니라 판을 까는 거야.',
      focus: ['love', 'daeun', 'summary']
    },
    {
      key: 'love-spouse', cat: 'love', badge: 'BEST', tone: 'rose', glyph: '配', featured: 1,
      name: '결혼 상대 미리보기', hook: '결혼할 사람\n사주에 있음?',
      sub: '배우자 자리 · 잘 맞는 띠 · 인연의 시기',
      quote: '배우자 자리는 일지. 하루를 같이 보내는 자리야.',
      focus: ['love', 'summary', 'daeun']
    },
    {
      key: 'love-som', cat: 'love', tone: 'rose', glyph: '戀',
      name: '플러팅·연애 텐션 사주', hook: '그 사람 마음\n몇 %?',
      sub: '상대 성향 · 다가갈 타이밍 · 둘의 케미',
      quote: '마음은 소리가 없어도 글자에 남아.',
      focus: ['love', 'personality']
    },
    {
      key: 'love-reunion', cat: 'love', tone: 'rose', glyph: '返',
      name: '미련·재회 타이밍', hook: '헤어진 그 사람,\n다시 이어짐?',
      sub: '이별의 원인 · 남은 인연 · 새로 오는 사람',
      quote: '끝난 인연도 자리가 남아 있게 마련이야.',
      focus: ['love', 'daeun']
    },

    /* ---------- 재물·역전 ---------- */
    {
      key: 'money-main', cat: 'money', badge: 'BEST', tone: 'jade', glyph: '財', featured: 1,
      name: '재물 폭발 사주', hook: '돈 들어오는 길\nvs 새는 구멍',
      sub: '재성 개수 · 재물 그릇 · 투자 성향',
      quote: '벌기 전에 막는 법부터. 그게 순서야.',
      focus: ['money', 'daeun', 'summary']
    },
    {
      key: 'money-job', cat: 'money', badge: '인기', tone: 'jade', glyph: '職', featured: 1,
      name: '돈 되는 일 찾기', hook: '내가 돈 되는\n일 뭐임?',
      sub: '적성 5종 · 조직형 vs 독립형 · 성공 환경',
      quote: '직함보다 하루를 뭘로 쓰는지가 먼저야.',
      focus: ['job', 'personality', 'summary']
    },
    {
      key: 'money-move', cat: 'money', tone: 'jade', glyph: '轉',
      name: '인생역전 타이밍', hook: '지금 뛰어도\n됨?',
      sub: '대운 흐름 · 유리한 환경 · 피할 자리',
      quote: '때를 아는 애는 안 서두려도 앞서 가.',
      focus: ['job', 'daeun']
    },
    {
      key: 'money-side', cat: 'money', tone: 'jade', glyph: '業',
      name: '부수입·사업운', hook: '혼자 벌어도\n될 팔자?',
      sub: '독립 성향 · 돈 관리 · 동업 주의',
      quote: '관성 없는 사주는 남 밑에 오래 있기 답답해.',
      focus: ['job', 'money', 'summary']
    },

    /* ---------- 팩폭·마라맛 ---------- */
    {
      key: 'packpok-main', cat: 'packpok', badge: 'BEST', tone: 'violet', glyph: '毒', featured: 1,
      name: '마라맛 팩폭 사주', hook: '읽다가 욕 나옴\n근데 다 맞음',
      sub: '겉과 속 · 반복하는 실수 · 고칠 약점',
      quote: '성격 고치라는 게 아니라, 피하는 법을 배우라는 거야.',
      focus: ['personality', 'love', 'summary']
    },
    {
      key: 'packpok-weapon', cat: 'packpok', tone: 'violet', glyph: '性',
      name: '겉과 속 다른 반전 매력', hook: '반전 매력\n몇 개임?',
      sub: '숨은 무기 · 스트레스 패턴 · 판단 방식',
      quote: '무기는 만드는 게 아니라 이미 손에 있어.',
      focus: ['personality', 'summary']
    },
    {
      key: 'packpok-relation', cat: 'packpok', tone: 'violet', glyph: '人',
      name: '집착·소유욕 테스트', hook: '내 안의 집착\n몇 %?',
      sub: '일지 기질 · 갈등 포인트 · 귀인',
      quote: '가까운 사이일수록 말의 온도부터 봐.',
      focus: ['love', 'personality']
    },

    /* ---------- 2027·케미 ---------- */
    {
      key: 'newyear-main', cat: 'newyear', badge: 'BEST', tone: 'ember', glyph: '未', featured: 1,
      name: '2027 신년운세', hook: '2027, 내 판\n뒤집힌다',
      sub: '세운 십신 · 상·하반기 · 계절별 흐름',
      quote: '2027은 정미년. 붉은 양의 기운이 들어오는 해야.',
      focus: ['daeun', 'summary', 'money']
    },
    {
      key: 'newyear-daeun', cat: 'newyear', tone: 'ember', glyph: '大',
      name: '10년 대운 리셋 타이밍', hook: '10년마다\n판 갈아엎음',
      sub: '현재 대운 · 다음 대운 · 준비할 시점',
      quote: '10년마다 판 바뀌니까, 지금 안 풀린다고 조급해 마.',
      focus: ['daeun', 'job', 'summary']
    },
    {
      key: 'newyear-compat', cat: 'newyear', tone: 'sky', glyph: '合', href: 'compatibility.html',
      name: '궁합 케미 사주', hook: '우리 둘,\n몇 점임?',
      sub: '일간·일지 관계 · 오행 보완도 · 갈등 지점',
      quote: '두 글자 마주 보면 맞고 어긋나는 자리가 보여.',
      focus: []
    }
  ];

  var ORDER = THEMES.map(function (t) { return t.key; });
  var MAP = {};
  THEMES.forEach(function (t) { MAP[t.key] = t; CATS.forEach(function (c) { if (c.key === t.cat) t.catLabel = c.label; }); });

  function catOf(key) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].key === key) return CATS[i];
    return CATS[0];
  }

  /* ---------- 테마별 첫마디 (사주 값으로 채운다) ---------- */
  function intro(theme, chart) {
    var F = global.Fortune;
    var g = F.GAN[chart.dayMaster.gan];
    var j = F.JI[chart.pillars.day.ji];
    var y27 = chart.years[1];
    var d = chart.daeun.current;
    var jae = (chart.sipsinCount['정재'] || 0) + (chart.sipsinCount['편재'] || 0);
    var name = chart.input.name ? chart.input.name + '님' : '너';
    var ilju = chart.dayMaster.ilju;

    switch (theme.key) {
      case 'jeontong-total':
        return '어서 와, ' + name + '. 여덟 글자 세어보니까 ' + ilju + '(' + chart.dayMaster.iljuHanja + ') 일주에 ' + josa(g.short, '이', '가') + ' 중심이야. 세력은 ' + chart.strength + ' 쪽. 인생 큰 줄기부터 바로 갈게.';
      case 'jeontong-ilju':
        return ilju + ' 일주구나. 겉으로는 ' + g.short + ', 속으로는 ' + j.keyword + ' 기운이 돌고 있어. 이 두 결이 부딪히고 맞물리는 게 네 인생 리듬이야.';
      case 'jeontong-strength':
        return '네 사주는 ' + chart.strength + '이야. ' + (chart.strength === '신강' ? '기운이 세니까 밀고 나가는 힘은 최고인데, 그 힘으로 사람까지 밀어내면 손해야.' : chart.strength === '신약' ? '기운이 여린 대신 주변 도움을 잘 빨아들이는 사주야. 누구를 곁에 두는지가 곧 운이지.' : '기운이 고르게 잡혀서 어디든 적응해. 대신 기준을 안 세우면 남의 판에 끌려다녀.') + ' 약은 ' + chart.yongsin.elem + ' 기운이고.';
      case 'jeontong-remedy':
        return '네 사주에 약은 ' + chart.yongsin.elem + ' 기운이야. 넘치는 ' + chart.maxElem + '은 덜어내고, 모자란 ' + chart.minElem + '은 채우면 돼. 거창하게 말고 매일 하나씩.';
      case 'love-main':
        return name + ', 연애 자리부터 볼게. 일지 ' + josa(j.name, '이', '가') + ' 배우자 자리야. ' + j.keyword + ' 결이고, 인연의 문이 열리는 때는 ' + (chart.input.gender === 'm' ? '재성' : '관성') + '이 들어오는 해야.';
      case 'love-spouse':
        return '배우자 자리인 일지 ' + josa(j.name, '이', '가') + ' ' + j.keyword + ' 결이야. 여기에 ' + chart.yongsin.elem + ' 기운 가진 사람이 오면 생활이 편해져. 언제, 어떤 사람인지 바로 갈게.';
      case 'love-som':
        return '마음 가는 사람 있나 보네. ' + josa(j.name, '과', '와') + ' 맞는 상대, 피해야 할 결이 따로 있어. 조급해하지 말고 그 사람 글자부터 보자.';
      case 'love-reunion':
        return '끝난 인연 다시 보겠다는 거지. 이별은 사주에 흔적을 남겨. 남은 인연이 있는지, 새 사람이 먼저 오는지 하나씩 짚어줄게.';
      case 'money-main':
        return name + ', 돈 얘기부터 하자. 재성(財星)이 ' + jae + '개야. ' + (jae === 0 ? '원국에 안 드러났으니 버는 힘보다 관리 시스템에서 돈이 모이는 사주야.' : jae >= 3 ? '많이 들어오는 만큼 새는 자리도 많아. 어디에 둘지 정하는 눈이 재물 크기를 가른다.' : '한두 개 확실한 수입원을 깊게 파는 쪽이 맞아.') + ' 유리한 기운은 ' + chart.yongsin.elem + '이고.';
      case 'money-job':
        var jobWords = String(g.job || '').split('·').slice(0, 2).join(', ');
        return '일은 ' + jobWords + ' 쪽으로 가닥 잡아. 어디서 힘 붙고 어디서 지치는지까지 바로 짚어줄게.';
      case 'money-move':
        return '지금 ' + (d ? d.ganzi + ' 대운(' + d.startAge + '~' + d.endAge + '세), ' + d.ganSipsin + ' 흐름' : '아직 대운 열리기 전') + '이야. 2027 ' + y27.ganzi + '년은 ' + y27.ganSipsin + ' 운이니까, 뛸 때와 버틸 때를 나눠 보자.';
      case 'money-side':
        var gwanCnt = (chart.sipsinCount['정관'] || 0) + (chart.sipsinCount['편관'] || 0);
        return '혼자 벌어볼 생각이지. ' + (gwanCnt === 0
          ? '이 사주는 관성이 안 드러나서 남 밑에 오래 있기 답답한 팔자야. 대신 동업이랑 돈 관리에서 새는 구멍을 조심해.'
          : '관성이 ' + gwanCnt + '개라 조직에서 실력 쌓고 움직이는 순서가 안전해.');
      case 'packpok-main':
        return name + ', 팩폭이라 했으니까 각오해. 겉은 ' + g.short + ', 속은 ' + josa(j.keyword, '이야', '야') + '. 사람들이 모르는 그 속을 내가 말해줄게.';
      case 'packpok-weapon':
        return '네 무기는 ' + g.strength + '이야. 이건 억지로 만드는 게 아니라 이미 손에 있는 도구라, 쓰는 법만 알면 돼. 급소도 같이 알려줄게.';
      case 'packpok-relation':
        return '일지 ' + josa(j.name, '이', '가') + ' 관계의 자리야. 이 사주의 결은 가까운 사람한테 특히 진하게 나와. 말의 온도부터 봐.';
      case 'newyear-main':
        return '2027년은 정미(丁未)년, 붉은 양의 해야. 너 일간 기준으로 ' + y27.ganSipsin + '(' + F.SIPSIN[y27.ganSipsin].hanja + ') 운이 들어와. ' + F.YEAR2027[y27.ganSipsin] + ' 상·하반기 나눠서 갈게.';
      case 'newyear-daeun':
        return (d ? '지금은 ' + d.ganzi + '(' + d.hanja + ') 대운의 ' + chart.daeun.yearsIntoDaeun + '년째야. ' : '아직 대운 열리기 전이고. ') + '10년마다 판 갈아엎으니까, 다음 판을 언제 준비할지 같이 보자.';
      case 'newyear-compat':
        return '두 사람 글자를 마주 보게 하면, 뭐가 맞고 뭐가 어긋나는지 바로 보여.';
      default:
        return '어서 와. 생년월일만 알려주면 여덟 글자 풀어줄게.';
    }
  }

  function josa(word, withJong, withoutJong) {
    var t = String(word || ''), c = 0;
    for (var i = t.length - 1; i >= 0; i--) {
      c = t.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return t + ((c - 0xAC00) % 28 !== 0 ? withJong : withoutJong);
    }
    return t + withoutJong;
  }

  global.Themes = {
    cats: CATS,
    list: THEMES,
    order: ORDER,
    map: MAP,
    catOf: catOf,
    intro: intro
  };
})(window);

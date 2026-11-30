/* ============================================================
   운세도사 · 홈 (home.js)
   - OTT형 홈의 탭·섹션 구성
   - 테마별 포스터 아트(우리 캐릭터 기반 오리지널)와 1줄 훅
   - 테마 인트로의 블러 3줄 티저 카피  ([[ ]] 안은 블러 처리)
   카피·구성은 운세도사 오리지널. 특정 서비스의 문구·이미지·코드를 쓰지 않는다.
   ============================================================ */
(function (global) {
  'use strict';

  /* 홈 상단 탭 — 전체 / 총운 / 연애 / 궁합 / 2027 신년 / 팩폭 */
  var TABS = [
    { key: 'all', label: '전체' },
    { key: 'total', label: '총운', sections: ['jeontong', 'money'] },
    { key: 'love', label: '연애', sections: ['love'] },
    { key: 'compat', label: '궁합', sections: ['compat'] },
    { key: 'newyear', label: '2027 신년', sections: ['newyear'] },
    { key: 'packpok', label: '팩폭', sections: ['packpok'] }
  ];

  /* 홈 카드 섹션 — 탭 하나가 섹션 여러 개를 묶을 수 있다(총운 = 총운·리셋 + 재물·역전) */
  var SECTIONS = [
    {
      key: 'jeontong', tab: 'total', kicker: '총운 · 리셋',
      title: '내 인생 스포부터', sub: '태어난 순간 이미 써놓은 여덟 글자'
    },
    {
      key: 'love', tab: 'love', kicker: '연애 · 도화',
      title: '끌리는 이유부터', sub: '도화살부터 재회 타이밍까지'
    },
    {
      key: 'money', tab: 'total', kicker: '재물 · 역전',
      title: '돈이 트이는 순간', sub: '새는 구멍부터 인생역전 타이밍까지'
    },
    {
      key: 'compat', tab: 'compat', kicker: '궁합 · 재회',
      title: '둘 사이, 몇 점일까', sub: '궁합 케미와 남은 인연까지',
      items: ['newyear-compat', 'love-reunion', 'love-spouse', 'love-som']
    },
    {
      key: 'newyear', tab: 'newyear', kicker: '2027 · 대운',
      title: '2027, 판이 뒤집힌다', sub: '정미년 신년운세와 10년 대운'
    },
    {
      key: 'packpok', tab: 'packpok', kicker: '팩폭 · 마라맛',
      title: '읽다가 욕 나오는데 다 맞음', sub: '각오하고 누르세요'
    }
  ];

  /* 테마별 포스터 아트 — 카테고리별 오리지널 아트 (같은 사주 행 안에서 그림이 겹치지 않게 A/B 교차) */
  var POSTER = {
    jeontong: 'assets/poster-total.webp?v=1',
    jeontongB: 'assets/poster-total-b.webp?v=1',
    love: 'assets/poster-love.webp?v=1',
    loveB: 'assets/poster-love-b.webp?v=1',
    money: 'assets/poster-money.webp?v=1',
    packpok: 'assets/poster-packpok.webp?v=1',
    newyear: 'assets/poster-2027.webp?v=1',
    compat: 'assets/poster-compat.webp?v=1'
  };
  var THEME_POSTER = {
    'jeontong-total': 'jeontong',
    'jeontong-ilju': 'jeontongB',
    'jeontong-strength': 'jeontong',
    'jeontong-remedy': 'jeontongB',
    'love-main': 'love',
    'love-spouse': 'loveB',
    'love-som': 'love',
    'love-reunion': 'loveB',
    'newyear-compat': 'compat'
  };

  /* 홈 카드에 붙는 1줄 직설 훅 */
  var LINE = {
    'jeontong-total': '여덟 글자에 네 다음 10년이 이미 적혀 있어.',
    'jeontong-ilju': '같은 날 태어나도 시각 하나로 인간이 갈려.',
    'jeontong-strength': '이 사주가 센 건지 여린 건지, 지금 갈린다.',
    'jeontong-remedy': '운은 결심이 아니라 루틴에서 갈려.',
    'love-main': '네가 끌리는 데는 다 이유가 적혀 있어.',
    'love-spouse': '결혼할 사람, 사주에 이미 자리가 있어.',
    'love-som': '그 사람 마음, 글자로 읽으면 보여.',
    'love-reunion': '끝난 인연도 자리가 남아 있게 마련이야.',
    'money-main': '벌기 전에 막는 법부터. 그게 순서야.',
    'money-job': '직함보다 하루를 뭘로 쓰는지가 먼저야.',
    'money-move': '때를 아는 애는 안 서두려도 앞서 가.',
    'money-side': '남 밑에 오래 있기 답답한 팔자인지 바로 나와.',
    'packpok-main': '읽다가 욕 나오는데 다 맞음.',
    'packpok-weapon': '무기는 만드는 게 아니라 이미 손에 있어.',
    'packpok-relation': '가까운 사이일수록 말의 온도부터 봐.',
    'newyear-main': '2027 정미년, 붉은 양의 기운이 들어온다.',
    'newyear-daeun': '10년마다 판 갈아엎으니까 조급해 마.',
    'newyear-compat': '두 글자 마주 보면 어긋나는 자리가 보여.'
  };

  /* 테마 인트로 — 블러 티저 3줄 */
  var TEASER = {
    'jeontong-total': [
      '지금 네가 버티는 이유, [[사주에 다 적혀]] 있어',
      '3년 안에 [[판이 갈아엎히는 해]]가 온다',
      '자꾸 [[같은 자리에서 넘어지는]] 데는 이유가 있다'
    ],
    'jeontong-ilju': [
      '네가 [[말보다 먼저 나가는]] 표정',
      '사람들이 [[너를 오해하는]] 진짜 이유',
      '겉으론 쿨한데 [[속은 제일 뜨거운]] 타입'
    ],
    'jeontong-strength': [
      '네 사주 [[세력이 몇 급]]인지',
      '밀어붙이면 [[이기는 자리]]와 지는 자리',
      '기운 채우는 [[단 하나의 방향]]'
    ],
    'jeontong-remedy': [
      '네게 부족한 [[기운 한 글자]]',
      '색·방향·음식으로 [[매일 채우는 법]]',
      '3주만 해보면 [[달라지는 것]]'
    ],
    'love-main': [
      '네 안의 [[도화]]가 몇 개인지',
      '끌리는데 [[오래 못 가는]] 이유',
      '네가 [[진짜 약해지는]] 상대 유형'
    ],
    'love-spouse': [
      '결혼할 사람, [[사주에 이미 있는지]]',
      '[[얼굴과 성격]] 어느 쪽으로 오는지',
      '인연의 문이 열리는 [[그 해]]'
    ],
    'love-som': [
      '그 사람 마음 [[몇 퍼센트인지]]',
      '지금 말 걸면 [[어떻게 되는지]]',
      '네가 먼저 vs [[기다리는 게 맞는지]]'
    ],
    'love-reunion': [
      '헤어진 그 사람과 [[남은 인연]]',
      '연락이 오는 [[시기]]가 따로 있다',
      '새 사람이 먼저인지 [[재회인지]]'
    ],
    'money-main': [
      '네 재물 그릇 [[생각보다 큰지 작은지]]',
      '돈이 새는 [[딱 한 구멍]]',
      '들어오는 길과 [[막는 순서]]'
    ],
    'money-job': [
      '네가 돈 되는 [[일 다섯 가지]]',
      '조직형 vs [[혼자 벌어도 되는 팔자]]',
      '힘 붙는 자리와 [[지치는 자리]]'
    ],
    'money-move': [
      '지금 뛰어도 되는지 [[대운으로 판정]]',
      '다음 판이 열리는 [[그 구간]]',
      '피해야 할 [[자리와 사람]]'
    ],
    'money-side': [
      '월급 말고 [[혼자 벌어도 되는지]]',
      '부수입이 트이는 [[재성의 자리]]',
      '동업에서 [[새는 구멍]]'
    ],
    'packpok-main': [
      '겉은 차분한데 [[속은 계산 중]]',
      '네가 반복하는 [[그 실수]]',
      '고치라는 말 대신 [[피하는 법]]'
    ],
    'packpok-weapon': [
      '사람들이 모르는 [[네 무기]]',
      '스트레스 받으면 [[나오는 패턴]]',
      '그 무기가 [[독이 되는 순간]]'
    ],
    'packpok-relation': [
      '네 안의 집착 [[몇 퍼센트인지]]',
      '갈등이 터지는 [[그 지점]]',
      '네 곁에 있어야 할 [[귀인]]'
    ],
    'newyear-main': [
      '2027년 네 사주에 [[들어오는 기운]]',
      '상반기 vs 하반기 [[터지는 시점]]',
      '돈·연애·일 [[각각의 달]]'
    ],
    'newyear-daeun': [
      '지금 네 대운 [[몇 년째인지]]',
      '다음 판이 열리는 [[나이]]',
      '그 전에 [[준비해둘 것]]'
    ],
    'newyear-compat': [
      '우리 둘 [[몇 점인지]]',
      '끌리는 이유와 [[부딪히는 지점]]',
      '오래 가려면 [[바꿔야 할 한 가지]]'
    ]
  };

  function posterOf(theme) {
    if (!theme) return POSTER.jeontong;
    var k = THEME_POSTER[theme.key] || theme.cat;
    return POSTER[k] || POSTER.jeontong;
  }
  function lineOf(theme) { return (theme && LINE[theme.key]) || (theme && theme.quote) || ''; }
  function teaserOf(theme) {
    return (theme && TEASER[theme.key]) || [
      '네 사주에 [[먼저 적힌]] 것부터',
      '지금 흐름이 [[어디로 가는지]]',
      '네가 [[놓치고 있는]] 한 가지'
    ];
  }

  global.Home = {
    tabs: TABS,
    sections: SECTIONS,
    poster: POSTER,
    posterOf: posterOf,
    lineOf: lineOf,
    teaserOf: teaserOf
  };
})(window);

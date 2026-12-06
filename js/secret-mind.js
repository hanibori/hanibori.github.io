/* ============================================================
   이세계 사주 · 💘 금단의 속마음 해독 (secret-mind.js)
   - 팔로우 무료 쿠폰(LUMI-####)으로 여는 시크릿 메뉴
   - 캐릭터 말풍선 없이 [ SYSTEM ] 문서형 4챕터 리포트
   - 같은 원국 → 같은 근거, 관계 상태·마지막 연락 → 다른 해석
   - 기존 무료 메뉴(이세계 사주·정밀사주·자미두수·궁합·2027)는 건드리지 않는다
   ============================================================ */
(function (global) {
  'use strict';

  var CODES = global.SECRET_CODES || [];
  var MASTER = ['LUMI-MASTER', 'LUMI-0000'];
  var LS_USED = 'isekai_secret_used_v1';
  var LS_SAVED = 'isekai_secret_saved_v1';
  var LS_PROF = 'isekai_secret_prof_v1';
  var PRICE = '3,900원';

  var ELEM_KO = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function track(name, params) {
    try { if (typeof global.gtag === 'function') global.gtag('event', name, params || {}); } catch (e) { }
  }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }

  /* ---------------- 관계 상태 ---------------- */
  var STATE = {
    some: {
      label: '썸', short: '이름 붙이기 전', third: '관계 진전',
      surface: '그 사람은 지금 "친한 사람"이라는 말 뒤에 서 있어. 다정하지만 확실한 말은 안 하고, 만나면 즐거운데 다음 약속은 네가 잡게 되는 상태. 이건 밀당이 아니라 선택을 미루는 거야. 미루는 동안 관계는 편안해지고, 편안해질수록 시작하기는 어려워져.',
      hidden: '속으로는 이미 네 쪽으로 반쯤 기울어 있어. 다만 그 사람은 "내가 먼저 좋아한다고 말했다가 어색해지면 어쩌지"를 계산하고 있어. 그래서 네가 한 발 물러서면 두 발 가까워지고, 네가 확실해지면 한 발 물러서. 이 오르내림이 밀당이 아니라 그 사람이 안전하다고 느끼는 거리야.',
      defenses: [
        ['확신이 없으면 안 움직이는 형', '그 사람은 감정이 생기면 오히려 말수가 줄어. 좋아할수록 실수할까 봐 조심하니까, 네 눈에는 관심이 식은 것처럼 보여.'],
        ['호감을 농담으로 덮는 형', '진심을 말할 자리가 되면 웃으면서 넘겨. 네가 진지하게 받아 주면 부담, 같이 웃으면 편안. 이 사람은 웃을 때가 오히려 진심에 가까워.'],
        ['네가 먼저 말하게 기다리는 형', '먼저 고백하면 지는 것 같아서 못 하는 게 아니야. 거절당했을 때 관계가 사라지는 게 무서운 거야. 그래서 확실한 신호를 계속 확인하려 해.']
      ],
      cause: '네 쪽에서 이미 신호를 여러 번 보냈어. 문제는 그 신호가 "호의"로도 읽힌다는 거야. 그 사람 입장에서는 확신이 서지 않으니 움직이지 않고, 너는 신호를 더 세게 보내고. 이 악순환이 지금의 정체야.',
      weeks: [
        '접점을 늘리되 약속을 조르지 않는 구간이야. 대화는 하루 한 번, 길게 말고 짧게 끊어. 이 사람은 여운이 있을 때 다음을 생각해.',
        '승부처야. 이 시기에 "같이 할 일"을 하나 만들어. 밥 약속보다 목적이 있는 약속(전시·산책·고양이 카페)이 좋아. 목적이 있으면 거절당해도 관계가 안 다쳐.',
        '확인이 필요한 때야. 대화가 잘 되는데도 약속이 안 잡히면, 그건 타이밍이 아니라 우선순위야. 그때는 물러서서 상대가 잡게 만들어.'
      ],
      sms: [
        '보내면 안 되는 문자: "나 요즘 너한테 자꾸 신경 쓰이는데, 우리 뭐야?" — 이건 대답을 요구하는 문자야. 확신이 없는 사람은 이 질문 앞에서 도망가.',
        '보내야 하는 문자: "이번 주 금요일 저녁에 그 전시 가려는데, 너 시간 되면 같이 가자. 안 되면 다음에." — 초대와 여지를 같이 줘. 이 사람은 선택권이 있을 때 움직여.'
      ],
      distance: '연락을 끊는 게 아니라 리듬을 바꾸는 거야. 네가 매번 먼저 보내던 걸 하루에 한 번, 상대가 답하면 두 번은 안 보내. 3일만 해 봐. 상대가 먼저 보내는지가 이 관계의 진짜 온도야.',
      sns: '인스타 스토리에 네 일상을 올려. 상대와 관련된 걸 노골적으로 올리면 계산이 보여. 대신 "요즘 잘 지내는 너"가 보이게. 24시간 뒤 사라지는 스토리에 하루 하나, 3일 연속. 그 사람이 보면 답이 오고, 안 보면 그게 답이야.',
      trap: '가장 위험한 건 "확실히 해 달라"고 몰아붙이는 거야. 이 관계는 확신을 요구할수록 멀어지고, 여유를 보일수록 가까워지는 구조야.'
    },
    crush: {
      label: '짝사랑', short: '한쪽만 아는 마음', third: '고백 성공',
      surface: '그 사람은 네 마음을 모르거나, 알면서도 모르는 척해. 어느 쪽이든 지금 관계는 "편한 사람"으로 고정돼 있어. 네가 다정하게 해도 그건 친절로 처리되고, 너는 그 처리 방식에 매번 상처받아.',
      hidden: '짝사랑의 상대는 대개 "이 사람이 나를 어떻게 생각하지"를 먼저 의식해. 그래서 네가 다가가면 거리를 재고, 네가 사라지면 궁금해해. 지금 그 사람 머릿속에는 네가 "있지만 정리되지 않은 사람"이야. 정리되지 않은 건 싫어하지도 좋아하지도 않는다는 뜻이야.',
      defenses: [
        ['친구라는 안전한 자리', '그 사람은 너를 "편한 사람"으로 분류해 두면 잃을 게 없어. 그래서 네가 호감을 보여도 친구의 다정함으로 처리해. 이 처리가 계속되면 너만 소모돼.'],
        ['모르는 척하기', '눈치가 있는 사람은 이미 알고 있어. 알면서 반응을 안 하는 건 거절이 아니라 결정을 미루는 거야. 결정을 미루면 네가 계속 곁에 있으니까.'],
        ['다른 사람 이야기로 거리 두기', '그 사람이 네 앞에서 다른 사람 이야기를 꺼낸다면, 그건 너를 정리하려는 신호일 수도 있어. 다만 네 반응을 보려는 시험이기도 해. 구분법은 그 이야기를 한 뒤에 네 반응을 얼마나 오래 보는지야.']
      ],
      cause: '네 원국을 보면 마음을 표현하는 통로가 좁아. 좋아하는데 말보다 행동으로 먼저 나가고, 그 행동이 상대에게는 "좋은 사람"으로만 읽혀. 상대는 네 마음의 크기를 모르는 채로 너의 호의를 받고 있어.',
      weeks: [
        '내 마음을 정리하는 시간이야. 상대의 반응을 보는 게 아니라, 내가 이 사람에게 무엇을 원하는지 종이에 세 줄로 적어 봐. 이게 없으면 고백은 그냥 불안의 배출이 돼.',
        '접점을 한 번 크게 만들어. 단체가 아니라 둘이 만나는 자리를 한 번. 이때 고백하지 않아도 돼. 대신 "나랑 있으면 재밌지?"를 느끼게 해.',
        '결정의 때야. 그때까지 상대가 먼저 연락한 적이 한 번도 없다면, 고백은 상대에게 부담을 넘기는 일이야. 먼저 물러서서 네 생활을 보여 줘.'
      ],
      sms: [
        '보내면 안 되는 문자: "나 너 좋아하는 것 같아. 어때?" — 상대에게 즉답을 요구하는 문자야. 준비 안 된 사람은 거절로 답해.',
        '보내야 하는 문자: "이번 주말에 ○○ 보러 갈 건데, 너도 관심 있으면 같이." — 취향이 겹치는 제안 하나. 짝사랑은 고백보다 함께하는 장면에서 자라.'
      ],
      distance: '지금 필요한 건 더 다가가는 게 아니라, 네가 사라졌을 때 상대가 허전한지 확인하는 거야. 2주 동안 먼저 연락하지 마. 그 사이 상대가 먼저 연락하면 그건 호기심이고, 그 호기심이 시작점이야.',
      sns: '스토리에 네가 다른 사람들과 즐겁게 있는 모습을 올려. 짝사랑 상대는 "나 없이도 잘 지내네"에서 자극을 받아. 단, 다른 이성과의 사진은 역효과야. 친구들, 취미, 운동 정도가 딱 좋아.',
      trap: '고백을 "관계의 끝"으로 생각하는 거야. 고백은 끝이 아니라 상대에게 결정을 넘기는 일이야. 준비 없이 넘기면 상대는 거절로 처리해.'
    },
    dating: {
      label: '연애중', short: '지금 곁에 있는 사이', third: '오래가기',
      surface: '그 사람은 요즘 "바빠", "피곤해"라는 말을 자주 해. 싸운 것도 아닌데 대화가 짧아지고, 만나도 각자 폰을 보는 시간이 늘었어. 이건 사랑이 식은 게 아니라, 관계가 편해지면서 긴장이 사라진 상태야.',
      hidden: '속으로는 너에게 미안해하고 있어. 다만 그 미안함을 "바쁘다"로 덮고 있어. 이 사람은 관계를 소홀히 하는 게 아니라, 소홀해도 괜찮다고 믿고 있어. 그 믿음이 만들어 낸 게 지금의 온도야.',
      defenses: [
        ['바쁨으로 덮기', '실제로 바쁠 수 있어. 하지만 바쁜 와중에도 연락하는 사람은 있어. 이 사람이 연락을 미루는 건 시간이 없어서가 아니라, 미뤄도 네가 이해해 줄 거라고 믿어서야.'],
        ['문제를 말하지 않기', '이 사람은 갈등이 생기면 조용히 넘겨. 네가 화를 내면 더 조용해져. 이건 회피가 아니라 "싸우면 관계가 상할까 봐" 하는 방어야. 그래서 문제는 항상 네 안에 쌓여.'],
        ['익숙함을 사랑으로 착각하기', '같이 있는 게 편해서 사랑이라고 느끼는 단계야. 이 단계에서 관계는 유지되지만 새로워지지는 않아. 새로움을 만들지 않으면 이 온도가 계속 내려가.']
      ],
      cause: '네 원국은 관계에서 먼저 챙기는 쪽이야. 상대가 편해지면 네가 더 많이 챙기고, 그게 반복되면 상대는 챙김을 당연하게 받아. 네가 서운하다고 말하면 "그런 걸로?"가 돌아와. 구조가 이미 그렇게 굳었어.',
      weeks: [
        '관계의 리듬을 되돌리는 구간이야. 연락을 늘리라고 하지 않을게. 대신 네가 먼저 보내던 걸 하루 줄여. 상대가 먼저 보내는 날이 생기면 그게 회복의 신호야.',
        '새로운 장면을 하나 만들어. 익숙한 데이트가 아니라 처음 가는 곳, 처음 해 보는 것. 이 사람은 새로운 장면에서 다시 긴장하고, 긴장이 설렘을 되살려.',
        '솔직한 대화를 한 번. "요즘 네가 바쁜 건 알겠는데, 나는 이게 조금 서운해"까지만 말해. 이 사람에게는 결론보다 감정의 이름을 알려 주는 게 효과적이야.'
      ],
      sms: [
        '보내면 안 되는 문자: "우리 요즘 왜 이래? 나랑 있기 싫어?" — 이 사람은 이 문자를 공격으로 읽고 더 조용해져.',
        '보내야 하는 문자: "오늘 하루 어땠어? 나는 ○○ 때문에 좀 웃겼어." — 질문 하나와 내 이야기 하나. 이 사람은 부담 없는 대화에서 다시 열려.'
      ],
      distance: '거리두기는 연락을 끊는 게 아니라, 네가 상대의 하루를 다 챙기지 않는 거야. "밥 먹었어?" 대신 네 하루를 한 번씩 먼저 말해. 이 사람은 네가 기다리는 사람이 아니라 자기 삶을 사는 사람일 때 다시 쳐다봐.',
      sns: '둘 다 팔로우한 계정에 커플 사진을 갑자기 올리는 건 역효과야. 대신 상대가 좋아하는 취미를 네 스토리에 자연스럽게 올려. "우리"보다 "너"가 이 사람의 시선을 끌어.',
      trap: '가장 위험한 건 "예전처럼 돌아가자"고 요구하는 거야. 예전으로 돌아갈 수 없고, 이 사람은 그 요구를 부담으로 느껴. 돌아가는 게 아니라 새로 만드는 거야.'
    },
    breakup: {
      label: '이별·재회', short: '끊어진 뒤의 사이', third: '재회',
      surface: '그 사람은 "정리됐다"고 말해. 최소한 그렇게 보이려고 해. 연락은 답이 짧고, 만나자는 말에는 시간을 준다. 이건 미련이 없어서가 아니라, 다시 시작했다가 또 끝나는 걸 견디기 싫어서야.',
      hidden: '속으로는 아직 정리되지 않았어. 이별 후 사람은 감정을 정리하는 게 아니라 "그 사람을 생각하지 않는 방법"을 배우는 거야. 그 방법이 아직 완벽하지 않아서, 네가 갑자기 나타나면 무너지고, 너무 자주 나타나면 단단해져. 지금 그 사람은 그 경계에 서 있어.',
      defenses: [
        ['이유를 합리화하기', '그 사람은 이별의 이유를 계속 다듬고 있어. 다듬는 이유는 명확해져서가 아니라, 스스로 납득해야 견딜 수 있어서야. 그래서 네가 이유를 물으면 준비된 답만 나와.'],
        ['연락을 재우기', '답을 늦게 하는 건 감정을 감추는 방식이야. 늦게 답하면 자기가 덜 흔들린다고 믿어. 이 사람의 답장 속도는 마음의 크기보다 자존심의 크기를 보여 줘.'],
        ['좋았던 기억만 남기기', '이별한 사람은 나쁜 기억을 먼저 지워. 그래서 시간이 지나면 상대 머릿속에는 좋았던 장면만 남아. 이건 재회에 유리하지만, 그 기억이 그리움으로 바뀌는 데는 시간이 필요해.']
      ],
      cause: '네 원국에서 관계의 축이 한 번씩 끊기는 자리가 보여. 이별이 감정의 문제가 아니라 리듬의 문제였을 가능성이 커. 그래서 재회도 감정으로 밀면 안 되고, 리듬을 다시 만드는 방식으로 접근해야 해.',
      weeks: [
        '절대 연락하지 않는 구간이야. 이 시기에 보내는 연락은 그리움이 아니라 불안으로 읽혀. 상대는 네 연락을 받고 안도하면서도 "역시 못 견디네"라고 확인해.',
        '접점을 하나 만들어. 직접 연락이 아니라 우연처럼 보이는 접점. 상대가 좋아하던 콘텐츠에 반응하거나, 공통 지인을 통한 소식. 이 시기에 상대는 네가 없는 일상을 처음으로 견디기 시작해.',
        '문이 열리는 때야. 이때 한 번, 짧고 가벼운 연락. 용건이 있는 척이 좋아. "그때 네가 말한 책 제목 뭐였지?" 같은 것. 답이 오면 거기서 끝내. 그게 다음 문을 열어.'
      ],
      sms: [
        '보내면 안 되는 문자: "보고 싶어. 우리 다시 해보자." — 이별 직후 이 문자는 상대를 방어적으로 만들어. 상대는 이걸 감정의 폭력으로 느껴.',
        '보내야 하는 문자: "안녕, 갑자기 연락해서 미안. 전에 네가 알려준 책 제목이 기억 안 나서. 하나만 알려줄 수 있어?" — 용건 하나, 사과 하나, 여지 하나. 답이 오면 고맙다고만 하고 끝내.'
      ],
      distance: '이별 후 거리두기는 냉정이 아니라 신뢰를 다시 쌓는 일이야. 최소 3주는 먼저 연락하지 마. 그 시간에 상대는 네가 없는 하루를 견디고, 네 연락의 무게를 다시 계산해. 너무 일찍 움직이면 그 계산이 사라져.',
      sns: '상대가 볼 수 있는 곳에 너의 회복을 보여 줘. 슬픈 글, 의미심장한 노래는 금지야. 대신 운동, 여행, 새로운 취미. 이별 후 상대가 다시 끌리는 건 "나 없이도 잘 사는 사람"의 모습이야.',
      trap: '가장 위험한 건 "왜 헤어졌는지 다시 이야기하자"고 하는 거야. 그 대화는 대개 과거의 싸움을 다시 꺼내고, 상대는 그 자리에서 이별을 재확인해.'
    }
  };

  /* 이별 뒤 시간이 꽤 지난 경우 — '3주 참기' 조언이 골든타임과 어긋나지 않게 */
  var BREAKUP_LATE = {
    weeks: [
      '이미 시간이 지났어. 이번 주는 연락을 참는 게 아니라 보낼 말을 한 줄로 줄이는 구간이야. 길게 쓰면 그리움이 되고, 짧게 쓰면 용건이 돼.',
      '골든타임에 한 번 닿아. 용건 하나로 짧게, 사과 하나 곁들여서. 답이 와도 그 자리에서 끝내는 게 핵심이야.',
      '두 번째 접점은 만들지 마. 한 번 닿았으면 상대가 움직일 공간을 줘야 해. 그 공간에서 답이 오면 그때가 진짜 문이야.'
    ],
    distanceLong: '몇 달이 지났으면 더 기다리는 건 전략이 아니라 회피야. 이제 필요한 건 한 번의 가벼운 접점이야. 골든타임에 용건 하나로 짧게 닿고, 답이 와도 그 자리에서 끝내. 두 번째 연락은 상대 몫으로 남겨.',
    distanceMonth: '한 달은 애매한 구간이야. 3주를 더 버티기보다 이번 30일 안에 한 번 짧게 닿는 쪽이 나아. 단, 한 번이야. 두 번 보내면 그리움으로 읽혀.'
  };

  var LAST = {
    today: { label: '오늘', note: '아직 온도가 살아 있는 구간이야. 지금 보내는 말이 다음 3주의 방향을 정해.' },
    week: { label: '이번 주', note: '이번 주가 이 관계에서 제일 예민한 구간이야. 상대 머릿속에 네 목소리가 아직 남아 있어.' },
    month: { label: '한 달 전', note: '한 달이 지나면 장면이 흐려지기 시작해. 지금은 그리움보다 습관이 남은 시기야.' },
    long: { label: '몇 달 전', note: '몇 달이 지나면 기다리는 쪽만 시간이 가. 지금 필요한 건 연락이 아니라 이유야.' }
  };

  /* ---------------- 원국에서 꺼내는 사실 ---------------- */
  function partnerStar(f) {
    var c = f.counts || {};
    if (f.gender === 'f') {
      return { name: '관성', detail: '편관·정관', n: (c['편관'] || 0) + (c['정관'] || 0) };
    }
    return { name: '재성', detail: '편재·정재', n: (c['편재'] || 0) + (c['정재'] || 0) };
  }

  var SEAT = {
    saengIn: {
      short: '배우자궁이 나를 살리는 자리',
      long: '일지가 일간을 생하는 자리야. 배우자궁이 나를 살리는 구조라, 관계에서 상대가 먼저 챙기고 먼저 기다리는 쪽으로 기울어. 그래서 네가 아무것도 하지 않아도 상대가 오는 관계가 익숙한데, 그 익숙함이 지금은 독이야. 상대는 오다가 지쳐. 네가 원하는 걸 말하지 않아도 알 거라고 믿는 그 마음이 관계를 멈추게 해.'
    },
    geukIn: {
      short: '배우자궁이 나를 누르는 자리',
      long: '일지가 일간을 극하는 자리야. 배우자궁이 나를 누르는 구조라, 끌릴수록 몸이 긴장하고 긴장할수록 말이 줄어. 상대는 네 침묵을 관심 없음으로 읽어. 네 속은 상대의 이름으로 가득한데, 밖으로 나오는 건 한 마디도 없어. 이 간극이 이 관계의 진짜 거리야.'
    },
    saengOut: {
      short: '내가 배우자궁을 살리는 자리',
      long: '네가 일지를 생하는 자리야. 나는 더 퍼주고 더 먼저 연락하는 쪽이고, 상대는 그걸 편하게 받아. 문제는 편안함이 마음의 크기를 가린다는 거야. 상대는 네가 좋아서 챙기는 건지, 습관이라 챙기는 건지 구분을 못 해. 네가 멈추면 비로소 네 크기를 알게 돼.'
    },
    geukOut: {
      short: '내가 배우자궁을 누르는 자리',
      long: '네가 일지를 극하는 자리야. 좋아서 챙기는데 그 챙김이 상대에게는 검사처럼 느껴져. 연락 시간, 만난 사람, 표정 하나까지 신경이 가는 게 이 자리의 습성일 수 있어. 상대는 네 마음을 알면서도 숨이 막혀서 물러서. 이 자리에서는 "확인"보다 "신뢰"를 먼저 배워야 해.'
    },
    same: {
      short: '배우자궁이 나와 닮은 자리',
      long: '일지와 일간이 같은 오행이야. 배우자궁이 나와 닮은 자리라 편하고, 말하지 않아도 통하는 순간이 있어. 그런데 같은 사람끼리는 서로 알아서 하겠지 하고 기다려. 둘 다 기다리면 아무도 움직이지 않아. 지금의 정체가 딱 그 자리야.'
    }
  };

  var ELEM_MAX = {
    '목': '시작하는 힘과 뻗어나가는 힘이 좋아. 다만 관계에서는 "먼저 다가가는" 쪽으로만 쓰여서, 상대는 네가 원하는 걸 물어보지 않아. 네가 많이 주는데 왜 모를까 싶겠지만, 상대는 준 만큼이 아니라 물어본 만큼을 기억해.',
    '화': '감정의 온도가 높고 표현이 빨라. 좋으면 확 불고, 서운하면 바로 티가 나. 문제는 화가 세면 데우는 것보다 태우는 속도가 빨라서, 상대가 아직 준비가 안 됐는데 너는 이미 결론을 내려. 이 속도 차이가 관계를 끊어.',
    '토': '버티는 힘이 좋아. 관계를 쉽게 놓지 않고 오래 가는 사주야. 다만 버티는 동안 말을 안 해서, 상대는 네가 괜찮은 줄 알아. 참는 게 미덕이라고 믿는 순간 관계는 조용히 멀어져.',
    '금': '선을 긋는 힘이 강해. 좋고 싫음이 분명하고, 아니면 아니라고 말해. 관계에서는 이게 신뢰가 되지만, 상대가 다가오려는 순간 칼같이 자르면 다시는 못 들어와. 결론을 서두르지 않는 게 관건이야.',
    '수': '생각이 깊고 감정을 안으로 삭인다. 상대의 말을 다 읽으면서 정작 네 마음은 안 꺼내. 상대는 네가 다 이해하고 있다고 믿어서 물어보지 않아. 말하지 않은 마음은 없는 마음으로 취급돼.'
  };
  var ELEM_LACK = {
    '목': '시작하는 말', '화': '표현하는 온도', '토': '버티는 중심', '금': '선을 긋는 결단', '수': '상대를 읽는 감각'
  };
  var DAEUN_GROUP = {
    '식신': '감정을 표현하는 힘이 커지는 대운', '상관': '감정이 밖으로 세게 나가는 대운',
    '정재': '현실과 약속이 함께 움직이는 대운', '편재': '사람과 기회가 넓게 움직이는 대운',
    '정관': '관계가 형식과 책임으로 정리되는 대운', '편관': '압박과 승부가 관계에 끼어드는 대운',
    '정인': '기다림이 채워지고 보호받는 대운', '편인': '혼자 생각이 깊어지는 대운',
    '비견': '내가 먼저 움직이고 싶어지는 대운', '겁재': '경쟁과 자존심이 관계에 끼어드는 대운'
  };

  /* ---------------- 30일 스캔 ---------------- */
  function dayScan(chart, n) {
    var S = global.Saju, out = [];
    var base = new Date(); base.setHours(12, 0, 0, 0);
    var gong = (chart.gicho && chart.gicho.gongmang && chart.gicho.gongmang.jis) || [];
    for (var i = 0; i < n; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var c;
      try {
        c = S.build({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: 12, minute: 0, calendar: 'solar', gender: chart.input.gender });
      } catch (e) { continue; }
      if (!c || c.error) continue;
      var p = c.pillars.day;
      var sp = S.sipsin(chart.dayMaster.gan, p.gan);
      var rels = S.jiRel(chart.pillars.day.ji, p.ji) || [];
      var sc = 0, tags = [];
      rels.forEach(function (r) {
        if (r.kind === '육합') { sc += 3; tags.push('육합'); }
        else if (r.kind === '삼합') { sc += 2; tags.push('삼합'); }
        else if (r.kind === '방합') { sc += 1; }
        else if (r.kind === '충') { sc -= 3; tags.push('충'); }
        else if (r.kind === '형') { sc -= 2; tags.push('형'); }
        else { sc -= 1; }
      });
      sc += ({ '정관': 2, '정재': 2, '식신': 2, '편재': 1, '정인': 1, '편인': -1, '겁재': -1, '상관': -2, '편관': -2, '비견': 0 }[sp] || 0);
      if (gong.indexOf(p.jiName) >= 0) { sc -= 1; tags.push('공망'); }
      out.push({
        i: i, d: d,
        m: d.getMonth() + 1, day: d.getDate(), wd: WD[d.getDay()],
        gz: p.hangul, hanja: p.hanja, gan: p.ganName, ji: p.jiName,
        sp: sp, sc: sc, tags: tags,
        cls: sc >= 4 ? 'open' : sc >= 1 ? 'warm' : sc >= -1 ? 'flat' : 'close'
      });
    }
    return out;
  }
  function dLabel(x) { return x.m + '월 ' + x.day + '일(' + x.wd + ')'; }
  function dWhy(x) {
    var t = [];
    if (x.tags.indexOf('육합') >= 0) t.push('네 일지와 육합이 걸려');
    if (x.tags.indexOf('삼합') >= 0) t.push('삼합으로 기운이 모여');
    if (x.tags.indexOf('충') >= 0) t.push('일지와 충이 부딪혀');
    var sp = {
      '정관': '정관이 앉아 약속과 책임의 말이 잘 통하는 날',
      '정재': '정재가 앉아 현실적인 대화가 잘 되는 날',
      '식신': '식신이 앉아 말이 부드럽게 풀리는 날',
      '편재': '편재가 앉아 가볍게 안부를 꺼내기 좋은 날',
      '정인': '정인이 앉아 기다리던 답이 오는 날',
      '편인': '편인이 앉아 혼자 생각이 많아지는 날',
      '상관': '상관이 앉아 말이 세져서 다툼이 나기 쉬운 날',
      '편관': '편관이 앉아 압박과 긴장이 커지는 날',
      '겁재': '겁재가 앉아 자존심 경쟁이 붙는 날',
      '비견': '비견이 앉아 담백하게 말하기 좋은 날'
    }[x.sp];
    if (sp) t.push(sp);
    return t.join('. ') || '크게 열리지도 닫히지도 않는 날';
  }
  function badWhy(x) {
    var t = [];
    if (x.tags.indexOf('충') >= 0) t.push('네 일지와 충이 부딪혀');
    if (x.tags.indexOf('형') >= 0) t.push('형이 걸려 감정이 꼬여');
    if (x.tags.indexOf('공망') >= 0) t.push('공망이 끼어 말이 닿지 않아');
    if (x.sp === '상관') t.push('상관이 앉아 말이 세져');
    if (x.sp === '편관') t.push('편관이 앉아 압박이 커져');
    if (x.sp === '겁재') t.push('겁재가 앉아 자존심이 붙어');
    if (x.sp === '편인') t.push('편인이 앉아 생각이 꼬여');
    return t.length ? t.join('. ') : '기운이 비껴가는 날';
  }

  /* ---------------- 수치 ---------------- */
  function score(f, stateKey, lastKey) {
    var base = { some: 58, crush: 43, dating: 72, breakup: 47 }[stateKey] || 55;
    var s = base;
    s += ({ saengIn: 8, same: 4, saengOut: -2, geukIn: -6, geukOut: -4 }[f.daySeat] || 0);
    s += Math.min(6, (f.hap || 0) * 3) - Math.min(9, (f.chung || 0) * 3);
    if (f.dohwa) s += 5;
    if (f.hongyeom) s += 3;
    var ps = partnerStar(f).n;
    s += ps === 0 ? -6 : (ps <= 2 ? 3 : 5);
    if (lastKey === 'today') s += 6; else if (lastKey === 'week') s += 3; else if (lastKey === 'long') s -= 6;
    s += (f.strength === '신강' ? 2 : -2);
    return Math.max(22, Math.min(93, Math.round(s)));
  }
  function gauges(f, stateKey, lastKey) {
    var sc = score(f, stateKey, lastKey);
    var temp = Math.max(30, Math.min(95, sc + (f.dohwa ? 5 : 0) + (stateKey === 'dating' ? 6 : 0) + 2));
    var contact = sc;
    var third = Math.max(18, Math.min(90, sc - 7));
    return { temp: temp, contact: contact, third: third, base: sc };
  }
  function gLabel(v) {
    if (v >= 85) return '거의 열려 있어';
    if (v >= 70) return '움직이는 중';
    if (v >= 55) return '열렸다 닫히는 중';
    if (v >= 40) return '아직은 아님';
    return '시간이 필요해';
  }
  function tLabel(v) {
    if (v >= 85) return '거의 확신에 가까워';
    if (v >= 70) return '계속 너를 보고 있어';
    if (v >= 55) return '마음은 있는데 확신이 없어';
    if (v >= 40) return '아직 재는 중이야';
    return '아직 닫혀 있어';
  }
  function hasJong(s) {
    s = String(s || '');
    var c = s.charCodeAt(s.length - 1);
    return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : false;
  }
  function iga(s) { return s + (hasJong(s) ? '이' : '가'); }
  function bar(label, v, note) {
    return '<div class="sr-gauge"><div class="sr-gauge-h"><b>' + esc(label) + '</b><em>' + v + '<i>%</i></em></div>' +
      '<div class="sr-track"><span style="width:' + v + '%" data-v="' + v + '"></span></div>' +
      '<p class="sr-gauge-n">' + esc(note) + '</p></div>';
  }

  /* ---------------- 리포트 ---------------- */
  function chartTable(f) {
    var P = (f.chart && f.chart.pillars) || {};
    var order = [['year', '년'], ['month', '월'], ['day', '일'], ['hour', '시']];
    var cells = order.map(function (o) {
      var p = P[o[0]];
      if (!p) return '<div class="pr-cell empty"><i>' + o[1] + '</i><b>?</b><em>시간 모름</em></div>';
      return '<div class="pr-cell' + (o[0] === 'day' ? ' dm' : '') + '"><i>' + o[1] + '</i>' +
        '<b>' + esc(p.hangul[0]) + '<span>' + esc(p.hangul[1]) + '</span></b>' +
        '<em>' + esc(p.hanja) + '</em>' +
        '<u>' + esc((p.ganSipsin || '') + (p.jiSipsin ? '·' + p.jiSipsin : '')) + '</u></div>';
    }).join('');
    return '<div class="pr-table">' + cells + '</div>' +
      '<div class="pr-tablecaption">일간 ' + esc(f.gan) + ' · ' + esc(f.strength) + ' · 용신 ' + esc(f.yong) + ' · ' + esc(f.daeun) + ' · ' + esc(f.s2027) + '</div>';
  }

  function buildReport(f, stateKey, lastKey, code) {
    var st = STATE[stateKey] || STATE.some, last = LAST[lastKey] || LAST.week;
    var g = gauges(f, stateKey, lastKey);
    var star = partnerStar(f);
    var nm = f.name ? esc(f.name) : '너';
    var days = dayScan(f.chart, 30);
    /* 전략상 연락을 참는 구간은 '문이 열리는 날'에서 뺀다 */
    var gate = (stateKey === 'breakup' && (lastKey === 'today' || lastKey === 'week')) ? 21
      : (stateKey === 'crush' && (lastKey === 'today' || lastKey === 'week')) ? 14 : 0;
    var live = days.filter(function (x) { return x.i >= gate; });
    var good = live.filter(function (x) { return x.sc >= 2; });
    var bad = live.filter(function (x) { return x.sc <= -2; });
    var open = days.filter(function (x) { return x.cls === 'open'; });
    var ranked = good.slice().sort(function (a, b) { return b.sc - a.sc || a.i - b.i; });
    var top = ranked[0] || null;
    var best = ranked.slice(0, 3).sort(function (a, b) { return a.i - b.i; });
    var worst = bad.slice().sort(function (a, b) { return a.sc - b.sc || a.i - b.i; }).slice(0, 2);
    var seat = SEAT[f.daySeat] || SEAT.same;
    var weeks = (stateKey === 'breakup' && (lastKey === 'month' || lastKey === 'long')) ? BREAKUP_LATE.weeks : st.weeks;
    var dist = stateKey === 'breakup' && lastKey === 'long' ? BREAKUP_LATE.distanceLong
      : stateKey === 'breakup' && lastKey === 'month' ? BREAKUP_LATE.distanceMonth : st.distance;
    var maxPct = (f.percents && f.percents[f.maxElem]) || 0;
    var lack = (f.missing && f.missing.length) ? f.missing : [f.minElem];
    var dg = (f.daeunSp || '').split('·')[0];
    var sg = (f.s2027Sp || '').split('·')[0];
    var h = '';

    h += '<header class="sr-head">' +
      '<div class="sr-sys">[ SYSTEM // 금단의 속마음 해독 ]</div>' +
      '<div class="sr-title-row"><h2>' + (f.name ? nm + ' · ' : '') + '그 사람의 진짜 감정</h2><span class="sr-stamp">SEAL RELEASED</span></div>' +
      '<p class="sr-sub">' + esc(st.label) + ' · ' + esc(f.ilju) + ' 일주 기준 · 30일 흐름 · 정가 ' + PRICE + ' 상당</p>' +
      '<div class="pr-chips">' +
      [f.ilju + ' 일주', f.animal + '띠', f.strength, f.daeun, f.s2027 + ' ' + (f.s2027Sp || '')].filter(Boolean)
        .map(function (c) { return '<span class="pr-chip">' + esc(c) + '</span>'; }).join('') +
      '</div></header>';

    /* ---------- 핵심 요약 ---------- */
    h += '<section class="sr-summary">' +
      '<div class="sr-summary-h"><span>핵심 요약</span><em>3 LINES</em></div>' +
      '<ol class="sr-sum">' +
      '<li><b>겉온도 ' + g.temp + '%</b> — 그 사람이 지금 보여 주는 태도는 <b>' + esc(tLabel(g.temp)) + '</b>. ' + (g.temp >= 60 ? '속은 이보다 더 뜨거워.' : '속은 겉보다 한 겹 더 닫혀 있어.') + '</li>' +
      '<li><b>연락이 열리는 문</b> — ' + (top ? '<b>' + dLabel(top) + '</b>이 가장 열린 날. ' + (ranked.length > 1 ? '그다음은 ' + dLabel(ranked[1]) + '.' : '이 날 하나만 기억해.') : (gate ? '이번 30일은 보내지 말고 준비하는 게 나아.' : '이번 30일에는 크게 열리는 날이 없어. 그 전에 보내는 무거운 연락은 읽히기만 해.')) + '</li>' +
      '<li><b>지금 하면 안 되는 것</b> — ' + esc(st.trap.split('.')[0]) + '.</li>' +
      '</ol>' +
      '<div class="sr-gauges">' +
      bar('감정 온도', g.temp, '그 사람이 너를 생각하는 지금의 온도') +
      bar('연락 확률', g.contact, '먼저 연락이 올 가능성 — ' + tLabel(g.contact)) +
      bar(st.third + ' 지수', g.third, '이 관계가 다음 단계로 갈 힘') +
      '</div>' +
      '<p class="sr-note">수치는 네 원국(배우자궁·합충·도화·' + esc(star.name) + ')과 관계 상태를 점수화한 값이야. 확답이 아니라 방향을 보는 지표로 써.</p>' +
      '</section>';

    /* ---------- 01 ---------- */
    h += '<section class="sr-ch">' +
      '<div class="sr-ch-h"><span class="sr-no">01</span><h3>그 사람의 현재 머릿속</h3><em>MIND</em></div>' +
      '<p class="sr-lead">' + esc(st.surface) + '</p>' +
      '<h4 class="sr-h4">겉으로 보이는 태도 vs 속으로 숨기는 감정</h4>' +
      '<p class="sr-p">' + esc(st.hidden) + '</p>' +
      '<p class="sr-p">' + esc(seat.long) + '</p>' +
      '<div class="sr-quote"><span>배우자궁 판독</span><b>' + esc(seat.short) + '</b><p>' + esc(f.dayJi) + ' 일지 · ' + esc(f.daySipsin) + ' · 일간 ' + esc(f.gan) + '(' + esc(f.elemKo) + ')</p></div>' +
      '<div class="sr-points">' +
      '<div class="sr-point"><i>01</i><b>그 사람이 보는 너</b><p>' + esc(starText(f, star)) + '</p></div>' +
      '<div class="sr-point"><i>02</i><b>끌림의 재료</b><p>' + esc(charmText(f)) + '</p></div>' +
      '<div class="sr-point"><i>03</i><b>아직 말하지 못한 것</b><p>' + esc(hiddenText(f, st)) + '</p></div>' +
      '</div>' +
      '<h4 class="sr-h4">네 원국 — 이 해독의 근거</h4>' + chartTable(f) +
      '</section>';

    /* ---------- 02 ---------- */
    h += '<section class="sr-ch">' +
      '<div class="sr-ch-h"><span class="sr-no">02</span><h3>어긋나는 결정적 원인</h3><em>CAUSE</em></div>' +
      '<p class="sr-lead">' + esc(st.cause) + ' 아래 세 가지는 이 관계 상태에서 그 사람이 쓰는 방어기제야. 네 원국이 그 방어를 받아 주는 구조라 더 오래가.</p>' +
      '<ol class="sr-def">' + st.defenses.map(function (d, i) {
        return '<li><span>방어기제 ' + (i + 1) + '</span><b>' + esc(d[0]) + '</b><p>' + esc(d[1]) + '</p></li>';
      }).join('') + '</ol>' +
      '<h4 class="sr-h4">원국이 말하는 어긋남의 구조</h4>' +
      '<p class="sr-p">' + esc(structText(f)) + '</p>' +
      '<p class="sr-p">' + esc(elemText(f, maxPct, lack)) + '</p>' +
      '<div class="sr-trap"><span>주의 // 이렇게 하면 끝난다</span><p>' + esc(st.trap) + '</p></div>' +
      '</section>';

    /* ---------- 03 ---------- */
    h += '<section class="sr-ch">' +
      '<div class="sr-ch-h"><span class="sr-no">03</span><h3>앞으로 30일 — 흐름과 골든타임</h3><em>30 DAYS</em></div>' +
      '<p class="sr-lead">오늘부터 30일을 하루씩 일진으로 계산했어. ' + (gate ? '처음 ' + gate + '일은 먼저 연락하지 않는 구간이라 빼고, 그 뒤에 열리는 문만 골랐어. ' : '') + '문이 크게 열리는 날 <b>' + good.length + '일</b>, 부딪히는 날 <b>' + bad.length + '일</b>. ' +
      (top ? '가장 좋은 날은 <b>' + dLabel(top) + '</b>이야.' : (gate ? '전략 구간 뒤에는 크게 열리는 날이 없어. 이번 달은 닫히는 날을 피하고 준비하는 게 나아.' : '이번 달은 크게 열리는 날이 없어. 대신 닫히는 날을 피하는 게 전부야.')) +
      ' ' + esc(last.note) + '</p>' +
      '<div class="sr-cal">' + days.map(function (x) {
        var mark = best.some(function (b) { return b.i === x.i; }) ? '★' : (worst.some(function (b) { return b.i === x.i; }) ? '✕' : '');
        return '<div class="sr-day ' + x.cls + (x.i === 0 ? ' today' : '') + '" title="' + x.m + '/' + x.day + ' ' + x.gz + ' ' + x.sp + '">' +
          '<em>' + x.day + '</em><span>' + x.wd + '</span>' + (mark ? '<i>' + mark + '</i>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="sr-cal-legend"><span class="open">★ 골든타임</span><span class="warm">좋은 날</span><span class="flat">무난</span><span class="close">✕ 피할 날</span></div>' +
      '<h4 class="sr-h4">골든타임 — 이 날에 움직여</h4>' +
      '<ol class="sr-days">' + (best.length ? best.map(function (x) {
        return '<li><b>' + dLabel(x) + '</b><em>' + esc(x.gz) + '일 · ' + esc(x.sp) + '</em><p>' + esc(dWhy(x)) + '. ' + esc(goldenAct(stateKey)) + '</p></li>';
      }).join('') : '<li><b>이번 30일은 비워 두는 게 좋아</b><em>관망</em><p>문이 열리는 날이 없어. 이 시기에 억지로 움직이면 상대는 부담을 느껴. 대신 닫히는 날을 피하고 네 생활을 채워.</p></li>') + '</ol>' +
      '<h4 class="sr-h4">피할 날 — 이 날은 보내지 마</h4>' +
      '<ul class="sr-avoid">' + (worst.length ? worst.map(function (x) {
        return '<li><b>' + dLabel(x) + '</b><em>' + esc(x.gz) + '일</em><p>' + esc(badWhy(x)) + '. 이 날 보낸 말은 상대에게 오래 남아.</p></li>';
      }).join('') : '<li><b>크게 부딪히는 날은 없어</b><em>안정</em><p>다만 무난한 날에 보낸 진지한 말은 묻혀. 타이밍을 골라.</p></li>') + '</ul>' +
      '<h4 class="sr-h4">3구간 흐름</h4>' +
      '<div class="sr-weeks">' + weeks.map(function (w, i) {
        return '<div class="sr-week"><span>' + (i === 0 ? '1주차' : i === 1 ? '2~3주차' : '4주차') + '</span><p>' + esc(w) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="sr-summary-h sr-summary-h--sub"><span>이번 달 함정</span><em>TRAP</em></div>' +
      '<p class="sr-p">' + esc(trapText(f, stateKey, g)) + '</p>' +
      '</section>';

    /* ---------- 04 ---------- */
    h += '<section class="sr-ch">' +
      '<div class="sr-ch-h"><span class="sr-no">04</span><h3>오늘 당장 쓰는 실전 처방전</h3><em>ACTION</em></div>' +
      '<p class="sr-lead">읽고 끝내면 아무것도 안 남아. 아래 셋 중 하나만 오늘 해. ' + nm + '의 사주는 결심보다 한 번의 행동에 반응해.</p>' +
      '<div class="sr-rx">' +
      '<div class="sr-rx-card"><span>처방 1 · 연락</span><b>문장을 바꿔서 한 번</b><p>' + esc(st.sms[0]) + '</p>' + (st.sms[1] ? '<p>' + esc(st.sms[1]) + '</p>' : '') + '</div>' +
      '<div class="sr-rx-card"><span>처방 2 · 거리두기</span><b>' + esc(distTitle(stateKey, lastKey)) + '</b><p>' + esc(dist) + '</p></div>' +
      '<div class="sr-rx-card"><span>처방 3 · SNS</span><b>보이게 하되 계산은 숨기기</b><p>' + esc(st.sns) + '</p></div>' +
      '</div>' +
      '<div class="pr-check sr-check"><b>오늘의 체크</b><ul>' +
      '<li>' + (top ? dLabel(top) + '에 보낼 문자 한 줄을 미리 적어 두기' : '이번 주에 보낼 문자는 보내지 말고 메모만') + '</li>' +
      '<li>상대의 답장을 기다리는 시간에 내 일 하나 끝내기</li>' +
      '<li>이 리포트에서 제일 찔린 문장 하나를 캡처해 두기</li>' +
      '</ul></div>' +
      '<p class="sr-p sr-p--last">' + esc(lastLine(f, stateKey)) + '</p>' +
      '</section>';

    /* ---------- 푸터 ---------- */
    h += '<footer class="sr-foot">' +
      '<div class="sr-foot-meta">' + esc(st.label) + ' · ' + esc(f.ilju) + ' 일주 · 쿠폰 ' + esc(maskCode(code)) + ' · 정가 ' + PRICE + ' 상당</div>' +
      '<div class="sr-foot-btns">' +
      '<a class="sr-btn sr-btn--primary" href="https://hanibori.github.io/couple-lab/" target="_blank" rel="noopener">커플랩에서 연애 테스트 더 보기</a>' +
      '<button type="button" class="sr-btn" data-sm-again>다른 사람 해독하기</button>' +
      '</div>' +
      '<p class="sr-foot-note">이 리포트는 네 사주의 배우자궁·합충·오행과 지금 대운·세운, 30일 일진을 겹쳐 읽은 참고용 풀이야. 상대의 실제 마음을 단정하지 않아. 의료·법률·투자 판단의 근거로 쓰지 말고, 사람 사이의 일은 결국 대화로 풀어.</p>' +
      '</footer>';

    return '<div class="sr-wrap">' + h + '</div>';
  }

  function starText(f, star) {
    if (star.n === 0) {
      return '원국에 ' + star.name + '(' + star.detail + ')이 한 개도 없어. 인연을 스스로 문 앞까지 데려오는 힘이 약한 사주야. 기회가 와도 "이게 맞나" 하고 한 박자 늦게 반응해. 그래서 지금 이 사람도 네가 놓치고 있는 게 아니라, 아직 붙잡는 법을 모르는 거야.';
    }
    if (star.n <= 2) {
      return '원국에 ' + star.name + '이 ' + star.n + '개 있어. 그 사람을 향한 통로가 좁지 않아. 다만 통로가 있다고 다 이어지는 건 아니야. 이 사주는 마음이 생기면 상대의 반응을 너무 오래 재. 재는 동안 상대는 기다리다 지쳐.';
    }
    return '원국에 ' + star.name + '이 ' + star.n + '개로 많은 편이야. 이건 선택지가 많다는 뜻이 아니라 마음이 여러 방향으로 열려 있다는 뜻이야. 그래서 한 사람에게 확실히 서는 순간 관계가 강해져. 지금은 그 확실함이 부족해.';
  }
  function charmText(f) {
    var s = [];
    if (f.dohwa) s.push('도화가 원국에 앉아 있어. 첫눈에 사람을 끄는 힘이 있고, 네가 의식하지 않아도 시선이 붙어.');
    if (f.hongyeom) s.push('홍염이 있어서 가까운 사람에게 은근히 스며드는 매력이 있어. 강하게 끌기보다 오래 남는 쪽이야.');
    if (!f.dohwa && !f.hongyeom) s.push('도화·홍염이 없는 사주야. 첫눈에 끌리게 만드는 힘은 약한 대신, 한 번 마음이 붙으면 오래 가. 이 관계도 그렇게 붙은 거야.');
    if (f.yeokma) s.push('역마가 있어서 움직이는 자리에서 인연이 붙어. 정적인 자리에서 기다리면 안 돼.');
    s.push('지금 대운은 ' + (f.daeun || '') + '이야. 이 대운의 ' + (f.daeunSp || '') + ' 기운이 관계에 ' + (dgTone(f.daeunSp)) + ' 쪽으로 작용해.');
    return s.join(' ');
  }
  function dgTone(sp) {
    var g = (sp || '').split('·')[0];
    if (g === '상관' || g === '식신') return '말과 표현이 앞서는';
    if (g === '정관' || g === '편관') return '책임과 긴장이 붙는';
    if (g === '정재' || g === '편재') return '현실과 만남이 함께 움직이는';
    if (g === '정인' || g === '편인') return '기다림과 생각이 깊어지는';
    return '내가 먼저 움직이고 싶은';
  }
  function hiddenText(f, st) {
    if (f.strength === '신약') return '기운이 약한 사주라 상대의 기분에 쉽게 휘둘려. 상대가 조금만 식어도 네 하루가 흔들리고, 그 흔들림을 감추느라 더 조용해져. 지금 필요한 건 상대의 마음을 확인하는 게 아니라, 네 중심을 다시 세우는 일이야.';
    if (f.strength === '중화') return '기운이 고른 사주라 어느 쪽으로도 치우치지 않아. 좋을 때도 나쁠 때도 온도가 비슷해서, 상대는 네 마음이 어느 쪽인지 잘 못 읽어. 그래서 네가 한 번 확실하게 말해 주는 것이 이 사주에서는 가장 큰 신호가 돼.';
    return '기운이 센 사주라 밀면 밀리는 힘이 있어. 그래서 상대의 흐름을 거스르기보다 방향을 바꾸는 쪽이 효과적이야. 지금 멈춰 있는 건 힘이 없어서가 아니라, 어디로 써야 할지 몰라서야.';
  }
  function structText(f) {
    var parts = [];
    if ((f.chung || 0) > 0) parts.push('원국에 충이 ' + f.chung + '개 잡혀 있어(' + (f.relText || '') + '). 충은 감정이 없어서 생기는 게 아니라, 가까워질 때마다 서로의 자리가 밀려서 생겨. 그래서 이 관계는 가까워졌다가 한 번씩 끊기는 리듬을 반복해. 지금 끊긴 것도 그 리듬의 한 마디야.');
    else if ((f.hap || 0) > 0) parts.push('원국에 합이 ' + f.hap + '개 있어. 끊어도 다시 붙는 힘이 있어. 문제는 그게 그리움인지 습관인지 구분이 안 된다는 거야. 그 구분을 못 하면 같은 이별을 반복해.');
    else parts.push('충도 합도 크지 않은 원국이야. 이 관계의 문제는 사주가 아니라 타이밍이야. 같은 마음이라도 엇갈린 시점에 꺼내면 거절이 되고, 맞는 시점에 꺼내면 시작이 돼.');
    if ((f.hitGong || []).indexOf('day') >= 0) parts.push('게다가 배우자궁이 공망에 걸려 있어. 채워지는 순간에도 한 칸이 비어 있는 느낌이 남는 자리야. 상대가 곁에 있어도 허전한 이유가 여기 있을 수 있어.');
    if ((f.chung || 0) > 2) parts.push('충이 세 개 이상이면, 관계를 오래 유지하는 힘보다 끊는 힘이 강해져. 이건 네가 나쁜 사람이라서가 아니라, 같은 패턴을 반복하고 있다는 신호야. 이번엔 끊는 대신 말로 풀어 봐.');
    return parts.join(' ');
  }
  function elemText(f, maxPct, lack) {
    var p = f.percents || {};
    var dg = (f.daeunSp || '').split('·')[0];
    var sg = (f.s2027Sp || '').split('·')[0];
    var lackPhrase = lack.map(function (e) { return ELEM_LACK[e] || e; }).join('·');
    var s = '오행을 보면 ' + f.maxElem + '(' + ELEM_KO[f.maxElem] + ')이 ' + maxPct + '%로 가장 세. ' + (ELEM_MAX[f.maxElem] || '') + ' ';
    s += '반대로 ' + lack.join('·') + ' 기운이 비어 있어. 관계에서 ' + iga(lackPhrase) + ' 필요한 순간마다 네가 서툴러지는 자리야. 이건 성격이 아니라 연습량의 문제야. ';
    s += '그리고 지금 대운 ' + (f.daeun || '') + '은 ' + (DAEUN_GROUP[dg] || '관계의 방식을 바꾸는 대운') + '이야. ' + (f.s2027 || '2027') + '은 ' + (f.s2027Sp || '') + '이 들어오는 해라, 관계에서는 ' + s2027Tone(f.s2027Sp) + ' 흐름이야.';
    return s;
  }
  function s2027Tone(sp) {
    var t = String(sp || '');
    if (/상관|편관/.test(t)) return '말과 감정이 세져서 다툼이 늘기 쉬운';
    if (/정관/.test(t)) return '약속과 책임이 형식으로 정리되는';
    if (/정재/.test(t)) return '현실적인 약속이 굳어지는';
    if (/식신/.test(t)) return '표현이 편해지고 대화가 늘어나는';
    if (/정인|편인/.test(t)) return '기다림과 생각이 깊어지는';
    if (/편재/.test(t)) return '새로운 만남이 넓어지지만 마음이 흩어지기 쉬운';
    return '내가 먼저 움직이고 싶어지는';
  }
  function trapText(f, stateKey, g) {
    var t = [];
    if (g.contact < 50) t.push('연락 확률이 ' + g.contact + '%로 낮은 구간이야. 이 숫자를 올리려고 연락을 늘리면 반대로 내려가. 이 사주는 상대가 스스로 움직일 공간을 줘야 확률이 올라.');
    else t.push('연락 확률이 ' + g.contact + '%로 낮지 않아. 문제는 이 숫자가 "지금 보내면 답이 온다"는 뜻이 아니라 "네가 보내면 반응할 수 있다"는 뜻이라는 거야. 답이 와도 관계가 바뀌지 않으면 그건 그냥 안부야.');
    if (f.strength === '신강') t.push('기운이 센 사주라 이번 달은 특히 "확실히 하자"는 말이 세게 나와. 그 말이 상대에게는 압박으로 들려.');
    else if (f.strength === '중화') t.push('기운이 고른 사주라 이번 달은 극단으로 치우치기 쉬워. 좋았다가 갑자기 정리하려는 마음이 올라오면, 그건 결론이 아니라 피로야.');
    else t.push('기운이 약한 사주라 이번 달은 상대의 짧은 답장 하나에 하루가 무너질 수 있어. 답장의 길이를 마음의 크기로 읽지 마.');
    return t.join(' ');
  }
  function distTitle(stateKey, lastKey) {
    if (stateKey === 'breakup' && (lastKey === 'month' || lastKey === 'long')) return '한 번만, 짧게';
    if (stateKey === 'breakup') return '3주는 먼저 연락하지 않기';
    if (stateKey === 'dating') return '챙김을 하루 줄이기';
    return '3일 리듬 바꾸기';
  }
  function goldenAct(stateKey) {
    return {
      some: '짧은 초대 하나를 보내기에 가장 좋은 날이야. 대답이 없으면 다음 골든타임까지 기다려.',
      crush: '이 날은 대화를 길게 끌기보다, 다음 만남의 씨앗을 심는 데 써. "그거 같이 해볼래?" 한 마디.',
      dating: '이 날은 새로운 장면을 만들기에 좋아. 처음 가는 곳, 처음 먹는 것. 익숙한 데이트는 이 사람을 깨우지 못해.',
      breakup: '이 날은 용건 하나로 짧게 닿기 좋은 날이야. 답이 와도 그 자리에서 끝내. 그게 다음 문을 열어.'
    }[stateKey] || '';
  }
  function lastLine(f, stateKey) {
    var base = {
      some: '이 관계는 네가 확신을 요구할 때 멀어지고, 여유를 보일 때 가까워져. 오늘은 확신을 요구하지 마. 대신 네 하루를 보여 줘.',
      crush: '짝사랑은 상대의 마음을 알아내는 게임이 아니야. 네 마음의 크기를 상대가 알 수 있게 만드는 일이야. 오늘은 그 한 칸만.',
      dating: '오래 가는 관계는 큰 이벤트가 아니라 작은 새로움으로 유지돼. 오늘 한 가지만 처음으로 해 봐.',
      breakup: '재회는 감정이 아니라 타이밍과 이유로 결정돼. 오늘은 이유를 만들지 말고, 네가 괜찮다는 걸 보여 주는 데 써.'
    }[stateKey] || '';
    return base + ' ' + (f.dohwa ? '도화가 있는 사주라 네가 조금만 여유를 보여도 상대는 다시 봐.' : '이 사주는 서두르지 않을 때 오히려 상대가 돌아봐.');
  }
  function maskCode(code) {
    if (!code) return '—';
    var m = String(code).replace(/[^A-Z0-9-]/gi, '');
    if (m.length <= 4) return m;
    return m.slice(0, 4) + '-••' + m.slice(-2);
  }

  /* ---------------- 쿠폰 ---------------- */
  function normalizeCode(v) {
    var c = String(v || '').toUpperCase().replace(/[\s\u3000]/g, '').replace(/[‐-–—_]/g, '-');
    if (/^LUMI\d{4}$/.test(c)) c = 'LUMI-' + c.slice(4);
    return c;
  }
  function isValid(code) {
    if (!code) return false;
    if (MASTER.indexOf(code) >= 0) return true;
    return CODES.indexOf(code) >= 0;
  }
  function isReusable(code) { return MASTER.indexOf(code) >= 0; }

  global.SecretMind = {
    STATE: STATE, LAST: LAST, PRICE: PRICE,
    buildReport: buildReport, normalizeCode: normalizeCode, isValid: isValid, isReusable: isReusable,
    codeCount: CODES.length + MASTER.length
  };
})(typeof window !== 'undefined' ? window : globalThis);

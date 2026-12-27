/* 테스트 6종 데이터 + 채점 — 우리 사이, 몇 %? */
(function (root, factory) {
  var api = factory(root);
  root.COUPLE_TESTS = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var CL = (typeof module === "object" && module.exports) ? require("./engine.js") : root.CL;
  var R = CL.round;

  /* ─────────────────────────────────────────────
     공통: 축 정의
  ───────────────────────────────────────────── */
  var AXIS_ORDER = ["contact", "affection", "conflict", "date", "values"];

  var AXES = {
    contact: {
      label: "연락 템포", emoji: "💬",
      levels: ["하루 종일 붙어 있고 싶은 편", "아침·저녁 정도면 충분", "볼 일 있을 때만 연락", "연락은 짧게, 만나서 몰아서"]
    },
    affection: {
      label: "애정표현", emoji: "💗",
      levels: ["말로 확실하게 표현", "스킨십·행동으로 표현", "선물·기념일로 표현", "티 안 내고 마음속에 담아둠"]
    },
    conflict: {
      label: "갈등 해결", emoji: "🌦️",
      levels: ["그 자리에서 바로 푸는 편", "정리해서 나중에 말하는 편", "먼저 다가가 화해하는 편", "혼자 삭히는 편"]
    },
    date: {
      label: "데이트 취향", emoji: "🎡",
      levels: ["집에서 푹 쉬는 데이트", "카페·산책 같은 잔잔한 데이트", "새로운 곳 개척하는 데이트", "몸 쓰고 나가는 액티비티"]
    },
    values: {
      label: "가치관", emoji: "🧭",
      levels: ["내가 다 챙기는 스타일", "번갈아 내는 게 편함", "더치페이가 편함", "상황 따라 유연하게"]
    }
  };

  /* ─────────────────────────────────────────────
     1) 우리 사이, 몇 %? — 연인 2인 시그널 궁합
  ───────────────────────────────────────────── */
  var COUPLE_QUESTIONS = [
    {
      axis: "contact", q: "연락, 어느 정도가 딱 좋아?",
      opts: [
        { t: "틈만 나면 톡. 하루 종일 이어져도 좋아", v: 0 },
        { t: "아침에 한 번, 자기 전에 한 번이면 충분", v: 1 },
        { t: "볼 일 있을 때만. 급하면 전화", v: 2 },
        { t: "연락은 짧게, 만나서 몰아서", v: 3 }
      ]
    },
    {
      axis: "contact", q: "연인이 3시간째 답장이 없어. 그때 나는?",
      opts: [
        { t: "뭐 하냐고 한 번 더 보낸다", v: 0 },
        { t: "읽씹은 아니겠지… 하면서 기다린다", v: 1 },
        { t: "바쁜가 보다 하고 내 일 한다", v: 2 },
        { t: "오히려 좋아. 내 시간 생겼음", v: 3 }
      ]
    },
    {
      axis: "affection", q: "내 애정표현, 솔직히 어느 쪽?",
      opts: [
        { t: "\"사랑해\"를 하루에도 몇 번, 말로 확실하게", v: 0 },
        { t: "말은 쑥스럽고, 손잡고 안아주는 걸로", v: 1 },
        { t: "기념일·선물로 확실하게 보여준다", v: 2 },
        { t: "티 안 내는 편. 마음속에 담아둔다", v: 3 }
      ]
    },
    {
      axis: "affection", q: "연인을 SNS에 올리는 편이야?",
      opts: [
        { t: "프로필부터 커플사진, 다 올린다", v: 0 },
        { t: "같이 찍은 사진 가끔 올린다", v: 1 },
        { t: "올리진 않아도 좋아요는 꾹꾹", v: 2 },
        { t: "우리 관계는 우리만 아는 게 좋다", v: 3 }
      ]
    },
    {
      axis: "affection", q: "기념일과 서프라이즈는?",
      opts: [
        { t: "기념일은 다 챙기고 이벤트도 준비한다", v: 0 },
        { t: "기념일은 챙기는데 이벤트는 가끔", v: 1 },
        { t: "큰 날만 기억하면 된다", v: 2 },
        { t: "기념일보다 평소가 더 중요하다", v: 3 }
      ]
    },
    {
      axis: "conflict", q: "다툰 직후, 나는?",
      opts: [
        { t: "그 자리에서 다 말하고 바로 푼다", v: 0 },
        { t: "일단 시간을 갖고 정리해서 말한다", v: 1 },
        { t: "먼저 다가가 \"미안\"이라고 한다", v: 2 },
        { t: "혼자 삭히는 편. 시간이 약이다", v: 3 }
      ]
    },
    {
      axis: "conflict", q: "연인이 내 말에 상처받은 것 같을 때",
      opts: [
        { t: "일단 \"내가 잘못했어\" 하고 달랜다", v: 0 },
        { t: "왜 상처받았는지 차분히 물어본다", v: 1 },
        { t: "말없이 안아주고 나중에 얘기한다", v: 2 },
        { t: "나도 할 말이 있어서 논리로 설명한다", v: 3 }
      ]
    },
    {
      axis: "date", q: "이번 주말, 이상한 데이트는?",
      opts: [
        { t: "집에서 배달음식 + 정주행", v: 0 },
        { t: "조용한 카페에서 수다 + 산책", v: 1 },
        { t: "전시·팝업·새로 생긴 데이트 코스", v: 2 },
        { t: "액티비티·운동·당일치기 여행", v: 3 }
      ]
    },
    {
      axis: "date", q: "데이트 중 제일 설레는 순간은?",
      opts: [
        { t: "집에서 같이 아무것도 안 하고 있을 때", v: 0 },
        { t: "오붓한 카페에서 마주 앉아 있을 때", v: 1 },
        { t: "처음 가본 곳에서 같이 두리번거릴 때", v: 2 },
        { t: "같이 땀 흘리고 나서 마시는 맥주", v: 3 }
      ]
    },
    {
      axis: "values", q: "데이트 비용, 우리한테 자연스러운 건?",
      opts: [
        { t: "내가 다 내는 게 편하다", v: 0 },
        { t: "번갈아 내는 게 자연스럽다", v: 1 },
        { t: "더치페이가 서로 편하다", v: 2 },
        { t: "상황 봐서 유연하게", v: 3 }
      ]
    },
    {
      axis: "values", q: "연인의 이성 친구는?",
      opts: [
        { t: "없는 게 편하다", v: 0 },
        { t: "있어도 되는데 자주 보는 건 싫다", v: 1 },
        { t: "믿으니까 괜찮다", v: 2 },
        { t: "나도 있으니 서로 자유롭게", v: 3 }
      ]
    },
    {
      axis: "values", q: "결혼 얘기가 나오면?",
      opts: [
        { t: "미래까지 그리고 싶다, 진지하게", v: 0 },
        { t: "1~2년 안에 결혼 생각 있다", v: 1 },
        { t: "지금은 즐기는 게 먼저", v: 2 },
        { t: "아직 생각 안 해봤다, 지금 정하기 싫다", v: 3 }
      ]
    }
  ];

  var COUPLE_TYPES = {
    talk_squirrel: {
      key: "talk_squirrel", axis: "contact", side: "low", emoji: "🐿️",
      name: "톡쟁이 다람쥐", full: "안부가 취미인 톡쟁이 다람쥐",
      tagline: "하루의 절반이 \"뭐 해?\"로 채워지는 사람",
      keywords: ["0분 템포", "안부 중독", "리액션 부자"],
      strengths: [
        "먼저 안부를 건네서 관계의 온도를 계속 데워둬요.",
        "상대의 작은 변화도 제일 먼저 알아채요."
      ],
      watch: "답장이 늦으면 혼자 상상이 커져요. \"바쁜가 보다\"를 한 번 더 연습하면 좋아요.",
      match: "쿨한 고양이처럼 템포를 맞춰주는 사람과, 서로의 \"보고 싶다\"를 아끼지 않는 사이가 잘 맞아요."
    },
    cool_cat: {
      key: "cool_cat", axis: "contact", side: "high", emoji: "🐈",
      name: "쿨한 고양이", full: "내 시간도 사랑인 쿨한 고양이",
      tagline: "연애도 좋지만 내 루틴도 소중한 사람",
      keywords: ["마이페이스", "몰아서 연락", "무던함"],
      strengths: [
        "서로의 시간을 존중해서 같이 있어도 숨 막히지 않아요.",
        "감정 기복 없이 오래 가는 편이에요."
      ],
      watch: "무던함이 \"관심 없다\"로 보일 수 있어요. 하루 한 번 먼저 톡 하는 것만으로도 달라져요.",
      match: "톡쟁이 다람쥐와는 \"먼저 연락하는 쪽\"을 정해두면 오히려 오래 가요."
    },
    sunny_puppy: {
      key: "sunny_puppy", axis: "affection", side: "low", emoji: "🐶",
      name: "직진 햇살 강아지", full: "좋으면 티 나는 직진 햇살 강아지",
      tagline: "좋아하면 눈에 다 보이는 사람",
      keywords: ["말로 표현", "애정 과몰입", "리액션 만렙"],
      strengths: [
        "상대가 사랑받고 있다는 걸 매일 느끼게 해줘요.",
        "분위기를 밝혀서 같이 있으면 기분이 좋아져요."
      ],
      watch: "표현이 큰 만큼 상대가 따라오지 못하면 서운할 수 있어요. 상대의 방식도 애정이라는 걸 기억해요.",
      match: "무뚝뚝 고슴도치와는 \"말 대신 행동\"을 알아봐 주면 최고의 조합이 돼요."
    },
    quiet_hedgehog: {
      key: "quiet_hedgehog", axis: "affection", side: "high", emoji: "🦔",
      name: "무뚝뚝 고슴도치", full: "말보다 행동인 무뚝뚝 고슴도치",
      tagline: "사랑한다는 말 대신 우산을 챙겨주는 사람",
      keywords: ["행동파", "표현 서툼", "속은 다정"],
      strengths: [
        "티 안 내도 챙길 건 다 챙겨요.",
        "말이 적은 대신 약속은 잘 지켜요."
      ],
      watch: "표현을 아끼면 상대는 \"나를 안 좋아하나?\" 싶어져요. 하루 한 번은 말로 해주세요.",
      match: "직진 햇살 강아지가 표현을 채워주면, 둘 다 편하게 오래 갈 수 있어요."
    },
    otter_mender: {
      key: "otter_mender", axis: "conflict", side: "low", emoji: "🦦",
      name: "화해 장인 수달", full: "그 자리에서 푸는 화해 장인 수달",
      tagline: "싸우면 그날 안에 끝내야 잠이 오는 사람",
      keywords: ["즉시 해결", "먼저 미안", "감정 정리 빠름"],
      strengths: [
        "문제가 쌓이지 않아서 관계가 깔끔해요.",
        "상대가 편하게 말할 수 있게 문을 열어줘요."
      ],
      watch: "급하게 풀려다 상대의 \"시간이 필요해\"를 놓칠 수 있어요. 화해도 상대 속도에 맞춰요.",
      match: "밤올빼미처럼 혼자 정리하는 시간이 필요한 사람과는 \"언제 얘기할지\"만 정해두면 잘 맞아요."
    },
    night_owl: {
      key: "night_owl", axis: "conflict", side: "high", emoji: "🦉",
      name: "밤올빼미", full: "혼자 삭히다 정리해서 말하는 밤올빼미",
      tagline: "그 자리에서 말하기보다 밤에 정리해서 보내는 사람",
      keywords: ["시간 필요", "생각 많은", "긴 문자"],
      strengths: [
        "감정이 아니라 정리된 말로 얘기해서 상처를 덜 내요.",
        "한 번 넘어가면 오래 끌지 않아요."
      ],
      watch: "삭히는 동안 상대는 \"나를 피하나?\" 싶어요. \"지금은 좀 시간이 필요해\" 한마디면 충분해요.",
      match: "화해 장인 수달과는 시간을 정해두고 만나면 서로 편해져요."
    },
    home_hamster: {
      key: "home_hamster", axis: "date", side: "low", emoji: "🐹",
      name: "홈바디 햄스터", full: "집이 제일 좋은 홈바디 햄스터",
      tagline: "데이트의 정답은 우리 집 소파",
      keywords: ["집순이", "포근함", "루틴 사랑"],
      strengths: [
        "같이 있는 것만으로 편안함을 줘요.",
        "작은 루틴을 같이 만들면 관계가 단단해져요."
      ],
      watch: "밖으로 나가는 데이트가 계속 없으면 상대가 심심해할 수 있어요. 한 달에 한 번은 밖으로!",
      match: "밖순이 여우와는 \"집 데이트 : 밖 데이트\" 비율을 정해두면 딱 좋아요."
    },
    out_fox: {
      key: "out_fox", axis: "date", side: "high", emoji: "🦊",
      name: "밖순이 여우", full: "주말엔 무조건 나가는 밖순이 여우",
      tagline: "집에 있으면 몸이 근질근질한 사람",
      keywords: ["새로움", "액티비티", "즉흥 여행"],
      strengths: [
        "관계에 늘 새로운 추억을 만들어줘요.",
        "심심할 틈이 없게 해줘요."
      ],
      watch: "상대가 지쳐 있을 때도 나가자고 하면 부담이 돼요. \"쉬는 날\"도 데이트예요.",
      match: "홈바디 햄스터와는 번갈아 코스를 정하면 둘 다 만족해요."
    },
    turtle_planner: {
      key: "turtle_planner", axis: "values", side: "low", emoji: "🐢",
      name: "장기 플래너 거북이", full: "미래까지 그리는 장기 플래너 거북이",
      tagline: "오늘 데이트보다 3년 뒤 계획이 먼저 그려지는 사람",
      keywords: ["진지함", "장기 계획", "안정 추구"],
      strengths: [
        "관계를 대충 넘기지 않아서 믿음이 가요.",
        "같이 미래를 그리면 든든한 파트너가 돼요."
      ],
      watch: "너무 앞서가면 상대는 지금이 즐겁지 않을 수 있어요. 오늘 데이트도 챙겨주세요.",
      match: "자유로운 나비와는 \"지금은 지금대로, 미래는 천천히\" 합의만 하면 잘 맞아요."
    },
    free_butterfly: {
      key: "free_butterfly", axis: "values", side: "high", emoji: "🦋",
      name: "자유로운 나비", full: "지금 이 순간이 중요한 자유로운 나비",
      tagline: "계획보다 지금의 기분을 믿는 사람",
      keywords: ["즉흥", "지금이 중요", "쿨한 결혼관"],
      strengths: [
        "관계에 숨통을 틔워줘요.",
        "압박 없이 편하게 해줘서 같이 있으면 자유로워요."
      ],
      watch: "\"미래\" 얘기를 피하면 상대는 진지하지 않다고 느껴요. 지금의 마음을 말로 보여주세요.",
      match: "장기 플래너 거북이와는 \"언젠가\" 대신 \"1년 뒤 우리\"를 한 번 얘기해보면 좋아요."
    },
    balance_penguin: {
      key: "balance_penguin", axis: "balance", side: "mid", emoji: "🐧",
      name: "올라운더 펭귄", full: "어디에나 맞는 올라운더 펭귄",
      tagline: "상대에 맞춰 온도를 바꾸는 사람",
      keywords: ["적응력", "중간값", "무던함"],
      strengths: [
        "상대의 리듬에 맞출 줄 알아서 어디서든 잘 어울려요.",
        "극단으로 치우치지 않아 싸움이 커지지 않아요."
      ],
      watch: "맞춰주다 보면 내가 뭘 좋아하는지 잊을 수 있어요. 가끔은 \"나는 이게 좋아\"를 말해보세요.",
      match: "어떤 유형이든 \"내 취향 한 가지\"만 확실히 말해주면 금방 가까워져요."
    }
  };

  var PAIR_TEXT = {
    contact: {
      same: "연락 온도가 거의 같아요. 답장 속도로 서운할 일은 없겠네요.",
      near: "한 명이 조금 더 자주 연락하고 싶어 해요. \"먼저 톡\" 담당을 정해두면 금방 맞아요.",
      far: "한 명은 하루 종일, 한 명은 하루 한 번이 딱 좋아요. 연락 양보다 약속을 정해두세요.",
      top: "둘 다 연락 온도가 비슷해서 \"답장 왜 늦어\"로 싸울 일이 거의 없어요.",
      landmine: "연락 양이 달라서 한 명이 \"나한테 관심 없나?\" 싶어질 수 있어요.",
      cheat: "하루 한 번 \"도착 보고\" 톡. 그거 하나로 서운함이 절반으로 줄어요."
    },
    affection: {
      same: "애정표현 온도가 같아요. 표현이 서로 통하는 게 제일 큰 복이에요.",
      near: "표현 방식이 살짝 달라요. 상대의 방식(말·행동·선물)을 애정으로 번역해 주세요.",
      far: "\"사랑해\"가 필요한 사람과 행동으로 보여주는 사람이에요. 말 한마디, 행동 하나를 서로 맞춰보세요.",
      top: "애정표현 방식이 통해서, 사랑받고 있다는 느낌을 서로 놓치지 않아요.",
      landmine: "표현 온도가 달라서 \"사랑한다는 말이 왜 없지?\" 싶어질 수 있어요.",
      cheat: "상대의 애정을 방식으로 번역해 보세요. 말이 없어도 우산은 챙겨줬을 거예요."
    },
    conflict: {
      same: "싸우는 방식까지 비슷해요. 싸움도 둘만의 리듬으로 풀어요.",
      near: "한 명은 바로, 한 명은 시간을 두고 풀고 싶어 해요. \"언제 얘기할지\"만 미리 정해두세요.",
      far: "갈등 해결 속도가 정반대예요. 여기가 제일 조심해야 할 지점이에요.",
      top: "싸워도 푸는 속도가 비슷해서, 화가 길게 남지 않아요.",
      landmine: "다툰 뒤 풀고 싶은 속도가 달라서, 한 명만 계속 기다리게 돼요.",
      cheat: "\"지금 말할까, 한 시간 뒤에 말할까?\" 30초만 물어보세요. 그것만으로 싸움이 절반으로 줄어요."
    },
    date: {
      same: "데이트 취향이 잘 맞아요. 주말 계획이 편해요.",
      near: "집 데이트와 밖 데이트 비율만 맞추면 좋아요. 번갈아 정해보세요.",
      far: "한 명은 소파, 한 명은 야외예요. 한 달에 한 번씩 서로의 취향 데이트를 해주세요.",
      top: "주말에 뭘 할지 고민이 짧아요. 취향이 붙어 있어요.",
      landmine: "주말 계획에서 한 명이 계속 양보하게 돼요.",
      cheat: "이번 주는 너, 다음 주는 나. 데이트 코스를 번갈아 정해보세요."
    },
    values: {
      same: "돈·친구·미래까지 보는 눈이 비슷해요. 큰 싸움할 거리가 적어요.",
      near: "가치관이 크게 다르진 않은데 표현이 달라요. 중요한 건 합의라는 걸 기억해요.",
      far: "돈·결혼·이성 친구에서 생각이 꽤 달라요. 지금 정하지 말고, 한 번은 진지하게 얘기해보세요.",
      top: "돈·친구·미래 얘기가 편해요. 큰 방향이 같아서 안심이 돼요.",
      landmine: "돈·결혼 이야기가 나오면 온도차가 크게 느껴져요.",
      cheat: "정답을 정하려 하지 말고 \"나는 이렇게 생각해\"만 말해보세요. 합의는 그다음이에요."
    }
  };

  function typeFor(axis, side) {
    for (var k in COUPLE_TYPES) {
      var t = COUPLE_TYPES[k];
      if (t.axis === axis && t.side === side) return t;
    }
    return COUPLE_TYPES.balance_penguin;
  }

  function coupleCompute(answers) {
    var byAxis = {};
    AXIS_ORDER.forEach(function (k) { byAxis[k] = []; });
    COUPLE_QUESTIONS.forEach(function (q, i) {
      byAxis[q.axis].push(q.opts[answers[i]].v);
    });
    var means = {};
    AXIS_ORDER.forEach(function (k) { means[k] = CL.mean(byAxis[k]); });

    var best = AXIS_ORDER[0], bestD = -1;
    AXIS_ORDER.forEach(function (k) {
      var d = Math.abs(means[k] - 1.5);
      if (d > bestD + 1e-9) { bestD = d; best = k; }
    });
    var type = bestD < 0.3
      ? COUPLE_TYPES.balance_penguin
      : typeFor(best, means[best] < 1.5 ? "low" : "high");

    var bars = AXIS_ORDER.map(function (k) {
      var m = means[k];
      return {
        label: AXES[k].label,
        emoji: AXES[k].emoji,
        pct: R(m / 3 * 100),
        desc: AXES[k].levels[Math.max(0, Math.min(3, R(m)))]
      };
    });

    return {
      kind: "single",
      testId: "couple",
      hero: {
        label: "나의 연애 유형",
        emoji: type.emoji,
        title: type.name,
        value: "",
        subtitle: type.tagline
      },
      chips: type.keywords,
      blocks: [
        { type: "text", title: "한 줄 요약", body: type.full + ". " + type.tagline + "." },
        { type: "list", title: "나의 연애 강점", items: type.strengths },
        { type: "text", title: "조심할 점", body: type.watch },
        { type: "text", title: "나랑 찰떡인 상대", body: type.match },
        { type: "bars", title: "내 연애 온도 5축", items: bars }
      ],
      card: {
        kind: "single",
        kicker: "커플 연애 시그널 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: type.keywords,
        value: "",
        bars: bars.slice(0, 5)
      },
      type: type,
      means: means
    };
  }

  function couplePair(aProfile, bProfile) {
    var ca = coupleCompute(aProfile.answers);
    var cb = coupleCompute(bProfile.answers);
    var W = { contact: 1.0, affection: 1.05, conflict: 1.35, date: 0.85, values: 1.25 };

    var axes = [], sum = 0, wsum = 0;
    AXIS_ORDER.forEach(function (k) {
      var diff = Math.abs(ca.means[k] - cb.means[k]);
      var s = CL.clamp(R(100 - diff * 27), 22, 100);
      var band = s >= 85 ? "same" : (s >= 60 ? "near" : "far");
      axes.push({
        key: k,
        label: AXES[k].label,
        emoji: AXES[k].emoji,
        pct: s,
        desc: PAIR_TEXT[k][band],
        band: band
      });
      sum += s * W[k];
      wsum += W[k];
    });

    var avg = sum / wsum;
    var score = CL.clamp(R(100 * Math.pow(avg / 100, 1.22) * 0.98), 42, 98);
    var tier = score >= 88 ? "환상의 티키타카 커플"
      : score >= 80 ? "손잡고 오래 갈 궁합"
      : score >= 72 ? "쿵짝 맞추면 평생 갈 사이"
      : score >= 62 ? "다름이 매력인 사이"
      : "서로의 언어를 배워야 하는 사이";

    var sorted = axes.slice().sort(function (x, y) {
      if (y.pct !== x.pct) return y.pct - x.pct;
      return W[y.key] - W[x.key];
    });
    var top = sorted.slice(0, 2);
    var land = axes.slice().sort(function (x, y) {
      if (x.pct !== y.pct) return x.pct - y.pct;
      return W[y.key] - W[x.key];
    })[0];

    return {
      kind: "pair",
      testId: "couple",
      hero: {
        label: "우리 궁합",
        emoji: "💞",
        title: tier,
        value: String(score),
        subtitle: aProfile.name + " × " + bProfile.name
      },
      chips: [ca.type.emoji + " " + ca.type.name, cb.type.emoji + " " + cb.type.name],
      blocks: [
        {
          type: "bars", title: "영역별 궁합",
          items: axes.map(function (a) {
            return { label: a.label, emoji: a.emoji, pct: a.pct, desc: a.desc };
          })
        },
        {
          type: "list", title: "우리가 제일 잘 맞는 포인트",
          items: top.map(function (a) {
            return PAIR_TEXT[a.key].top + " (" + a.label + " " + a.pct + "점)";
          })
        },
        { type: "callout", title: "조심해야 할 지뢰밭", tone: "warn", body: PAIR_TEXT[land.key].landmine + " — " + land.label + " " + land.pct + "점" },
        { type: "callout", title: "화해 치트키", tone: "good", body: PAIR_TEXT[land.key].cheat }
      ],
      card: {
        kind: "couple",
        kicker: "우리 사이, 몇 %?",
        value: String(score),
        title: tier,
        names: [aProfile.name, bProfile.name],
        typeA: ca.type.name,
        typeB: cb.type.name,
        emojiA: ca.type.emoji,
        emojiB: cb.type.emoji,
        highlight: PAIR_TEXT[top[0].key].top,
        bars: axes.map(function (a) { return { label: a.label, pct: a.pct }; })
      },
      score: score,
      axes: axes
    };
  }

  var COUPLE = {
    id: "couple",
    title: "우리 사이, 몇 %?",
    short: "연인 시그널 궁합",
    subtitle: "연인 2인 시그널 궁합 테스트",
    desc: "12문항으로 내 연애 유형을 확인하고, 링크를 보내면 상대와의 1:1 궁합까지 바로 나와요.",
    emoji: "💞",
    cats: ["couple"],
    minutes: 3,
    qcount: 12,
    badge: "BEST",
    questions: COUPLE_QUESTIONS,
    compute: coupleCompute,
    pair: couplePair
  };

  /* ─────────────────────────────────────────────
     2) 연애 흑화 유형 테스트
  ───────────────────────────────────────────── */
  var DIMS = {
    jealousy: {
      key: "jealousy", emoji: "🐲", name: "질투 몬스터", full: "상상이 먼저 달리는 질투 몬스터",
      tagline: "좋아하는 마음이 상상력으로 변하는 사람",
      keywords: ["상상력", "SNS 정찰", "표정 굳음"],
      trigger: "연인의 시선이 다른 사람에게 1초라도 가 있을 때",
      show: "표정이 굳고 말수가 줄어요. 그러고는 조용히 SNS를 뒤져요.",
      partner: "왜 화난지 모르겠는데 분위기가 싸늘해요.",
      fix: [
        "질투가 올라오면 \"사실은 나 불안해서 그래\"로 말을 바꿔보세요.",
        "상상과 사실을 구분하는 메모: \"내가 확인한 사실은 뭐지?\"",
        "질투를 말할 땐 한 번만. 같은 얘기를 반복하지 않기."
      ]
    },
    cling: {
      key: "cling", emoji: "🌿", name: "집착 넝쿨", full: "좋아서 더 붙어 있고 싶은 집착 넝쿨",
      tagline: "사랑이 넝쿨처럼 자라나는 사람",
      keywords: ["같이 있자", "일정 파악", "애정 과다"],
      trigger: "연인이 나 없이 즐거운 걸 봤을 때",
      show: "같이 있는 시간을 계속 늘리려 하고, 약속을 다 알고 싶어 해요.",
      partner: "사랑인 건 알겠는데 숨이 조금 막혀요.",
      fix: [
        "하루 30분은 \"연인 없는 시간\"을 일부러 만들어보세요.",
        "\"같이 있자\" 대신 \"이번 주 언제 볼까?\"로 물어보기.",
        "내 삶의 재미를 연인에게만 기대지 않기 (취미 하나)."
      ]
    },
    avoid: {
      key: "avoid", emoji: "🤿", name: "잠수함", full: "힘들면 일단 물속으로 들어가는 잠수함",
      tagline: "감정이 커지면 잠수 타는 사람",
      keywords: ["회피", "답장 지연", "시간 필요"],
      trigger: "감정이 커지거나 다툼이 길어질 때",
      show: "답장이 느려지고 자리를 피해요. 나중에 아무 일 없던 것처럼 돌아와요.",
      partner: "나를 피하는 것 같아서 더 불안해져요.",
      fix: [
        "\"지금 잠수할게, 내일 9시에 얘기하자\"처럼 시간을 알려주세요.",
        "사라지기 전에 한 줄만 남기는 습관.",
        "돌아온 뒤 \"미안, 정리하느라 시간이 필요했어\"를 꼭 말하기."
      ]
    },
    cool: {
      key: "cool", emoji: "🧊", name: "쿨병 환자", full: "좋아도 티 안 내는 게 멋이라 믿는 쿨병 환자",
      tagline: "먼저 좋아하는 쪽이 지는 것 같은 사람",
      keywords: ["쿨한 척", "표현 아낌", "선톡 금지"],
      trigger: "내가 더 좋아하는 게 들킬 것 같을 때",
      show: "먼저 연락하지 않고 표현을 아껴요. \"난 원래 이런 사람\"이라고 해요.",
      partner: "좋아하는지 아닌지 잘 모르겠어요.",
      fix: [
        "쿨한 척은 관계를 지키는 기술이 아니라 거리두기라는 걸 기억하세요.",
        "하루 한 번은 먼저 표현하기. 말이 어려우면 이모티콘 하나.",
        "\"보고 싶었어\"를 세 글자만 줄여서 보내보기."
      ]
    },
    control: {
      key: "control", emoji: "📢", name: "간섭 오지라퍼", full: "걱정이 조언으로 나오는 간섭 오지라퍼",
      tagline: "좋아서 다 알려주고 싶은 사람",
      keywords: ["조언", "걱정", "기준 있음"],
      trigger: "연인이 내 기준과 다르게 행동할 때",
      show: "옷, 친구, 일정에 하나씩 말이 붙어요. 다 걱정 때문이에요.",
      partner: "엄마 같아요. 고맙긴 한데 조금 지쳐요.",
      fix: [
        "조언하기 전에 \"물어볼까?\"를 먼저 묻기.",
        "\"네가 알아서 해\"를 연습하기. 한 번에 하나씩.",
        "걱정이면 \"걱정돼서 그래\"로 말하고 지시하지 않기."
      ]
    },
    sulk: {
      key: "sulk", emoji: "🫙", name: "서운함 저장고", full: "괜찮다고 하고 마음에 쌓아두는 서운함 저장고",
      tagline: "\"괜찮아\"가 제일 무서운 사람",
      keywords: ["삭힘", "괜찮아", "한꺼번에 터짐"],
      trigger: "서운한 일이 생겼는데 말하면 싸울 것 같을 때",
      show: "\"괜찮아\"라고 하고 나중에 한꺼번에 터져요.",
      partner: "어느 날 갑자기 왜 이렇게 화난 건지 모르겠어요.",
      fix: [
        "서운함은 유통기한이 있어요. 24시간 안에 한 번 말하기.",
        "\"괜찮아\" 대신 \"지금은 좀 서운해, 나중에 얘기할래\".",
        "저장고에 쌓인 것 중 하나만 꺼내서 연습해보기."
      ]
    },
    anxious: {
      key: "anxious", emoji: "🔍", name: "확인 중독", full: "확인해야 안심되는 확인 중독",
      tagline: "읽음 표시가 마음의 날씨인 사람",
      keywords: ["읽음 확인", "접속 시간", "말투 분석"],
      trigger: "연인의 반응이 평소와 다를 때",
      show: "읽음 표시, 접속 시간, 말투를 계속 확인해요.",
      partner: "믿어주는 건지 싶어서 오히려 미안해져요.",
      fix: [
        "확인하고 싶을 때 10분만 미뤄보기 (타이머).",
        "불안은 사실이 아니라 예측이라는 걸 적어보기.",
        "\"나 지금 불안한데, 안아줄래?\"로 직접 말하기."
      ]
    },
    numb: {
      key: "numb", emoji: "🌫️", name: "감정 무채색", full: "화도 안 나고 슬프지도 않은 감정 무채색",
      tagline: "편해진 건지 식은 건지 헷갈리는 사람",
      keywords: ["무덤덤", "기념일 패스", "감정 저전력"],
      trigger: "관계가 너무 편해지거나 감정 소모가 반복될 때",
      show: "다정한 말이 잘 안 나오고 기념일도 그냥 넘어가요.",
      partner: "나를 좋아하는지 잘 모르겠어요.",
      fix: [
        "감정이 안 올라와도 챙기는 행동은 할 수 있어요.",
        "하루 한 번 \"오늘 어땠어\" 물어보기.",
        "기분이 안 느껴질 땐 몸으로 먼저. 안아주기, 손잡기."
      ]
    }
  };

  var DARK_QUESTIONS = [
    {
      q: "연인이 단톡방에서 이성 친구와 티키타카 하는 걸 봤다.",
      opts: [
        { t: "그 장면만 계속 다시 보게 된다", d: "jealousy", w: 2 },
        { t: "단톡방에서 빼달라고 말할 것 같다", d: "control", w: 2 },
        { t: "아무렇지 않은 척하고 넘긴다", d: "cool", w: 1 },
        { t: "원래 그럴 수 있지, 신경 안 쓴다", d: "numb", w: 0 }
      ]
    },
    {
      q: "연인이 \"오늘 친구들 만나서 늦을 것 같아\"라고 했다.",
      opts: [
        { t: "몇 시쯤 끝나는지 계속 확인하게 된다", d: "anxious", w: 2 },
        { t: "알겠다고 하고 혼자 서운함을 쌓는다", d: "sulk", w: 1 },
        { t: "그럼 나도 내 약속 잡고 연락을 줄인다", d: "avoid", w: 1 },
        { t: "좋아, 재밌게 놀아", d: "numb", w: 0 }
      ]
    },
    {
      q: "연인의 답장이 평소보다 짧다.",
      opts: [
        { t: "혹시 나한테 관심 없어진 건가 싶다", d: "jealousy", w: 2 },
        { t: "왜 짧은지 물어보고 싶어서 못 참는다", d: "cling", w: 2 },
        { t: "바쁜가 보다 하고 넘긴다", d: "cool", w: 1 },
        { t: "나도 짧게 답하고 나중에 얘기한다", d: "sulk", w: 1 }
      ]
    },
    {
      q: "싸운 뒤 연인에게서 먼저 연락이 없다.",
      opts: [
        { t: "이 기회에 나도 연락 안 한다", d: "avoid", w: 2 },
        { t: "30분마다 폰을 확인한다", d: "anxious", w: 2 },
        { t: "시간이 해결해주겠지", d: "cool", w: 1 },
        { t: "결국 내가 먼저 연락한다", d: "cling", w: 1 }
      ]
    },
    {
      q: "연인이 이성 친구와 둘이 밥을 먹었다는 걸 알았다.",
      opts: [
        { t: "앞으로 그런 자리는 미리 말해달라고 한다", d: "control", w: 2 },
        { t: "그 사람이 누군지 SNS를 찾아본다", d: "jealousy", w: 2 },
        { t: "알려줬으니 됐지", d: "numb", w: 0 },
        { t: "괜찮다고 하고 마음에 담아둔다", d: "sulk", w: 1 }
      ]
    },
    {
      q: "연인이 나보다 친구랑 더 자주 노는 것 같다.",
      opts: [
        { t: "나랑 있는 시간을 더 만들어달라고 한다", d: "cling", w: 2 },
        { t: "각자 생활이지 뭐", d: "cool", w: 0 },
        { t: "나보다 친구가 좋은 건가 싶다", d: "anxious", w: 1 },
        { t: "나도 내 생활에 집중한다", d: "avoid", w: 1 }
      ]
    },
    {
      q: "연인이 내 카톡을 읽고 답장을 안 했다.",
      opts: [
        { t: "왜 읽고 답을 안 하는지 계속 생각난다", d: "anxious", w: 2 },
        { t: "바쁜가 보다", d: "cool", w: 1 },
        { t: "다음에 만나면 살짝 얘기한다", d: "sulk", w: 1 },
        { t: "읽씹은 좀 아니지 않냐고 말한다", d: "control", w: 1 }
      ]
    },
    {
      q: "연인 SNS에 내가 모르는 사람과 찍은 사진이 올라왔다.",
      opts: [
        { t: "누군지 바로 물어본다", d: "jealousy", w: 1 },
        { t: "물어볼 필요까지 있나", d: "numb", w: 0 },
        { t: "혹시 나를 숨기는 건가 싶다", d: "anxious", w: 1 },
        { t: "굳이 물어보지 않고 넘긴다", d: "avoid", w: 1 }
      ]
    },
    {
      q: "연인이 \"요즘 우리 좀 심심하지 않아?\"라고 했다.",
      opts: [
        { t: "내가 뭘 더 해야 하는지 바로 고민한다", d: "cling", w: 1 },
        { t: "그 말이 부담스러워서 화제를 돌린다", d: "avoid", w: 1 },
        { t: "그럴 수 있지, 우리 원래 그런 편이지", d: "cool", w: 0 },
        { t: "내가 부족한가 싶어 혼자 생각한다", d: "sulk", w: 1 }
      ]
    },
    {
      q: "연인이 나에게 서운한 점을 말하기 시작했다.",
      opts: [
        { t: "듣기 싫어서 \"그만하자\"고 한다", d: "avoid", w: 2 },
        { t: "그럼 너는 이건 어땠는데? 하고 되짚는다", d: "control", w: 1 },
        { t: "혹시 헤어지자는 건가 싶어 불안해진다", d: "anxious", w: 1 },
        { t: "그럴 수도 있겠다, 알겠어", d: "numb", w: 0 }
      ]
    }
  ];

  var DIM_ORDER = ["jealousy", "cling", "avoid", "cool", "control", "sulk", "anxious", "numb"];

  function darkCompute(answers) {
    var count = {}, weight = {}, total = 0, maxTotal = 0;
    DIM_ORDER.forEach(function (k) { count[k] = 0; weight[k] = 0; });
    DARK_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      count[o.d] += 1;
      weight[o.d] += o.w;
      total += o.w;
      maxTotal += Math.max.apply(null, q.opts.map(function (x) { return x.w; }));
    });
    var best = DIM_ORDER[0];
    DIM_ORDER.forEach(function (k) {
      if (count[k] > count[best] || (count[k] === count[best] && weight[k] > weight[best])) best = k;
    });
    var dim = DIMS[best];
    var index = CL.clamp(R(total / maxTotal * 100), 0, 100);

    var level = index >= 76 ? "흑화 만개 🌕"
      : index >= 51 ? "흑화 경계 🌗"
      : index >= 26 ? "가끔 흑화 🌓"
      : "평화로운 편 🌕";

    return {
      kind: "single",
      testId: "dark",
      hero: {
        label: "나의 흑화 유형",
        emoji: dim.emoji,
        title: dim.name,
        value: String(index),
        valueSuffix: "%",
        subtitle: dim.tagline
      },
      chips: dim.keywords,
      blocks: [
        { type: "text", title: "흑화 지수 " + index + "% · " + level, body: dim.full + ". " + dim.tagline + "." },
        { type: "text", title: "이럴 때 발동해요", body: dim.trigger },
        { type: "text", title: "이렇게 나와요", body: dim.show },
        { type: "callout", title: "상대는 이렇게 느껴요", tone: "warn", body: "\"" + dim.partner + "\"" },
        { type: "list", title: "처방전", items: dim.fix },
        { type: "text", title: "기억할 한마디", body: "흑화는 나쁜 게 아니에요. 내가 어디서 불안해지는지 알려주는 신호일 뿐이니까, 타입을 알아챈 것만으로 절반은 고친 거예요." }
      ],
      card: {
        kind: "single",
        kicker: "연애 흑화 유형 테스트",
        emoji: dim.emoji,
        title: dim.name,
        subtitle: dim.tagline,
        chips: dim.keywords,
        value: String(index),
        valueSuffix: "%",
        bars: []
      },
      dim: dim,
      index: index
    };
  }

  var DARK = {
    id: "dark",
    title: "연애 흑화 유형",
    short: "흑화 유형 테스트",
    subtitle: "\"좋아서 그래\"가 무서워지는 순간",
    desc: "10문항으로 내 연애 흑화 캐릭터와 흑화 지수, 그리고 처방전까지 확인해요.",
    emoji: "😈",
    cats: ["dark", "love"],
    minutes: 2,
    qcount: 10,
    badge: "HOT",
    questions: DARK_QUESTIONS,
    compute: darkCompute
  };

  /* ─────────────────────────────────────────────
     3) 커플 권태기 & 설렘 온도 테스트
  ───────────────────────────────────────────── */
  var EMBER_QUESTIONS = [
    {
      area: "설렘", q: "요즘 연인에게 \"보고 싶다\"는 말을?",
      opts: [
        { t: "하루에도 몇 번, 생각나면 바로", v: 10 },
        { t: "가끔. 마음이 동할 때", v: 7 },
        { t: "거의 안 한다", v: 3 },
        { t: "마지막이 언제였는지 기억 안 난다", v: 0 }
      ]
    },
    {
      area: "대화", q: "요즘 연인과 카톡은?",
      opts: [
        { t: "하루 종일 이어져요", v: 10 },
        { t: "안부 + 필요한 얘기 정도", v: 7 },
        { t: "하루에 몇 줄", v: 3 },
        { t: "읽고 나중에 답하는 편", v: 0 }
      ]
    },
    {
      area: "데이트", q: "요즘 주말 데이트는?",
      opts: [
        { t: "매주 새로운 코스를 찾아봐요", v: 10 },
        { t: "익숙한 곳이어도 같이면 좋아요", v: 7 },
        { t: "한 달에 한두 번", v: 3 },
        { t: "요즘엔 각자 시간을 보내요", v: 0 }
      ]
    },
    {
      area: "갈등", q: "다툰 뒤 요즘은?",
      opts: [
        { t: "빨리 풀고 오히려 더 가까워져요", v: 10 },
        { t: "며칠 걸려도 결국 풀려요", v: 7 },
        { t: "그냥 넘어가요", v: 3 },
        { t: "요즘은 귀찮아서 말을 안 해요", v: 0 }
      ]
    },
    {
      area: "스킨십", q: "손잡기·포옹 같은 스킨십은?",
      opts: [
        { t: "자연스럽게 자주 해요", v: 10 },
        { t: "만나면 하는 편", v: 7 },
        { t: "가끔", v: 3 },
        { t: "요즘엔 조금 어색해요", v: 0 }
      ]
    },
    {
      area: "대화", q: "연인의 하루를 어디까지 알아?",
      opts: [
        { t: "거의 다 알아요. 뭘 먹었는지까지", v: 10 },
        { t: "큰일은 알아요", v: 7 },
        { t: "물어보면 알려줘요", v: 3 },
        { t: "요즘 뭐 하는지 잘 몰라요", v: 0 }
      ]
    },
    {
      area: "설렘", q: "같이 있을 때 시간은?",
      opts: [
        { t: "가는 줄 몰라요", v: 10 },
        { t: "편하고 좋아요", v: 7 },
        { t: "조용한 순간이 늘었어요", v: 3 },
        { t: "각자 폰을 봐요", v: 0 }
      ]
    },
    {
      area: "설렘", q: "연인에게 마지막으로 설렌 건?",
      opts: [
        { t: "오늘, 아니면 어제", v: 10 },
        { t: "이번 주", v: 7 },
        { t: "한 달 전쯤", v: 3 },
        { t: "기억이 안 나요", v: 0 }
      ]
    },
    {
      area: "미래", q: "여행·결혼·집 같은 미래 얘기는?",
      opts: [
        { t: "자주 하고, 얘기할 때 즐거워요", v: 10 },
        { t: "가끔 해요", v: 7 },
        { t: "요즘은 피하게 돼요", v: 3 },
        { t: "요즘엔 안 해요", v: 0 }
      ]
    },
    {
      area: "전체", q: "지금 이 관계, 솔직히?",
      opts: [
        { t: "지금도 최고예요", v: 10 },
        { t: "좋은데 노력이 필요해요", v: 7 },
        { t: "요즘 좀 심심해요", v: 3 },
        { t: "요즘 자주 고민해요", v: 0 }
      ]
    }
  ];

  var EMBER_BANDS = [
    {
      min: 36.5, emoji: "🔥", title: "지금 한여름, 불타는 중",
      desc: "설렘 온도가 끓는점 근처예요. 지금 이 온도를 기록해두면 나중에 큰 힘이 돼요.",
      missions: [
        "오늘 설렌 순간 하나를 메모해서 연인에게 보내기",
        "처음 데이트했던 곳을 다음 주에 다시 가보기"
      ]
    },
    {
      min: 34, emoji: "☀️", title: "따뜻한 온천 상태",
      desc: "설렘과 편안함이 같이 있는 좋은 구간이에요. 조금만 관리하면 오래 유지돼요.",
      missions: [
        "요즘 고마웠던 일 하나를 말로 전하기",
        "주말 하루는 폰 내려놓고 온전히 같이 있기"
      ]
    },
    {
      min: 30, emoji: "🌤️", title: "미지근, 온기 충전 필요",
      desc: "나쁘진 않은데 온도가 살짝 내려갔어요. 새로운 자극 하나면 금방 올라가요.",
      missions: [
        "이번 주에 처음 해보는 데이트 하나 (전시·팝업·산책 코스)",
        "\"요즘 우리 어때?\" 30분 진지 대화 한 번"
      ]
    },
    {
      min: 25, emoji: "🌥️", title: "냉기 시작, 권태기 초입",
      desc: "익숙함이 설렘을 덮기 시작한 구간이에요. 지금 잡으면 2주 안에 온도가 올라가요.",
      missions: [
        "하루 10분 \"오늘 어땠어\" 통화 시간 정하기",
        "서로 좋아하는 것 3개씩 말해보기"
      ]
    },
    {
      min: -99, emoji: "❄️", title: "냉동실 직전",
      desc: "온도가 많이 내려갔어요. 하지만 아직 끝은 아니에요. 작은 시도 하나가 방향을 바꿔요.",
      missions: [
        "이번 주에 둘만의 시간 2시간 확보하기 (핑계 금지)",
        "감정이 아니라 사실로 말하기: \"나는 요즘 ~하게 느껴\""
      ]
    }
  ];

  var AREA_MISSIONS = {
    "설렘": "연인이 최근에 좋아한 것 하나를 준비해보기 (작은 간식도 좋아요)",
    "대화": "하루 10분, 폰 없이 오늘 있었던 일 얘기하기",
    "스킨십": "만나고 헤어질 때 5초 이상 안아보기",
    "데이트": "이번 주말 코스는 상대가 정하게 해보기",
    "미래": "\"1년 뒤 우리\"를 상상해서 한 가지씩 말해보기",
    "갈등": "미뤄둔 서운함 하나를 오늘 부드럽게 꺼내보기"
  };

  function emberBand(temp) {
    for (var i = 0; i < EMBER_BANDS.length; i++) {
      if (temp >= EMBER_BANDS[i].min) return EMBER_BANDS[i];
    }
    return EMBER_BANDS[EMBER_BANDS.length - 1];
  }

  function emberCompute(answers) {
    var total = 0, max = 0, area = {};
    EMBER_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      total += o.v;
      max += 10;
      if (q.area !== "전체") {
        if (!area[q.area]) area[q.area] = { sum: 0, n: 0 };
        area[q.area].sum += o.v;
        area[q.area].n += 1;
      }
    });
    var temp = Math.round((12 + total / max * 26.5) * 10) / 10;
    var band = emberBand(temp);

    var areaOrder = ["설렘", "대화", "스킨십", "데이트", "미래"];
    var bars = areaOrder.map(function (k) {
      var pct = R(area[k].sum / (area[k].n * 10) * 100);
      var desc = pct >= 80 ? "아주 뜨거워요" : pct >= 60 ? "따뜻해요" : pct >= 35 ? "미지근해요" : "온기 보충 필요";
      return { label: k, pct: pct, desc: desc };
    });

    var lows = bars.slice().sort(function (a, b) { return a.pct - b.pct; }).slice(0, 3);
    var missions = band.missions.slice();
    lows.forEach(function (b) {
      if (AREA_MISSIONS[b.label] && missions.length < 5) missions.push(AREA_MISSIONS[b.label] + " (" + b.label + " " + b.pct + "%)");
    });

    return {
      kind: "single",
      testId: "ember",
      hero: {
        label: "우리 연애 온도",
        emoji: band.emoji,
        title: band.title,
        value: String(temp),
        valueSuffix: "°C",
        subtitle: band.desc
      },
      chips: bars.map(function (b) { return b.label + " " + b.pct + "%"; }),
      blocks: [
        {
          type: "meter", title: "온도계",
          pct: R((temp - 12) / 26.5 * 100),
          left: "12°C", right: "38.5°C",
          label: temp + "°C · " + band.title
        },
        { type: "bars", title: "영역별 온도", items: bars },
        {
          type: "callout", title: "온도가 낮다고 다 권태기는 아니에요", tone: "good",
          body: "① 같이 있어도 불편하지 않은가 ② 앞으로의 계획이 그려지는가 ③ 다시 설레고 싶은 마음이 있는가 — 세 개 중 두 개가 '그렇다'면 권태기가 아니라 '편안해진 사랑'일 수 있어요."
        },
        { type: "missions", title: "설렘 되살리기 미션", items: missions }
      ],
      card: {
        kind: "single",
        kicker: "커플 설렘 온도 테스트",
        emoji: band.emoji,
        title: temp + "°C",
        subtitle: band.title,
        chips: bars.slice(0, 3).map(function (b) { return b.label + " " + b.pct + "%"; }),
        value: "",
        bars: bars
      },
      temp: temp,
      band: band,
      bars: bars
    };
  }

  var EMBER = {
    id: "ember",
    title: "권태기 & 설렘 온도",
    short: "설렘 온도 테스트",
    subtitle: "우리 연애, 지금 몇 도일까?",
    desc: "10문항으로 지금 우리 관계의 온도를 °C로 재고, 온도를 올리는 미션을 받아요.",
    emoji: "🌡️",
    cats: ["couple", "love"],
    minutes: 2,
    qcount: 10,
    badge: "NEW",
    questions: EMBER_QUESTIONS,
    compute: emberCompute
  };

  /* ─────────────────────────────────────────────
     4) 겉바속촉 연애 사용설명서
  ───────────────────────────────────────────── */
  var MANUAL_QUESTIONS = [
    {
      axis: "outer", q: "처음 만난 사람이 나를 보면?",
      opts: [
        { t: "말 걸기 편해 보인대", warm: true },
        { t: "처음엔 무서워 보인대", warm: false },
        { t: "조용하고 얌전해 보인대", warm: false },
        { t: "웃고 다녀서 친절해 보인대", warm: true }
      ]
    },
    {
      axis: "outer", q: "연인이 처음 느낀 나는?",
      opts: [
        { t: "다정한 줄 알았다", warm: true },
        { t: "도도한 줄 알았다", warm: false },
        { t: "무뚝뚝한 줄 알았다", warm: false },
        { t: "따뜻한 줄 알았다", warm: true }
      ]
    },
    {
      axis: "outer", q: "내 기본 표정은?",
      opts: [
        { t: "잘 웃는 편", warm: true },
        { t: "무표정이 기본값", warm: false },
        { t: "웃는 게 좀 어렵다", warm: false },
        { t: "리액션이 큰 편", warm: true }
      ]
    },
    {
      axis: "outer", q: "내 카톡 말투는?",
      opts: [
        { t: "이모티콘 많이, 다정하게", warm: true },
        { t: "짧고 건조하게", warm: false },
        { t: "ㅇㅋ 위주로", warm: false },
        { t: "\"고마워~\" 애교도 섞어서", warm: true }
      ]
    },
    {
      axis: "outer", q: "모르는 사람에게 부탁을 받으면?",
      opts: [
        { t: "친절하게 다 해준다", warm: true },
        { t: "필요한 것만 해준다", warm: false },
        { t: "어쩔 수 없이 해준다", warm: false },
        { t: "웃으면서 해준다", warm: true }
      ]
    },
    {
      axis: "inner", q: "속으로는 연인 생각을?",
      opts: [
        { t: "하루 종일 한다", warm: true },
        { t: "자주 하는 편", warm: true },
        { t: "가끔 한다", warm: false },
        { t: "내 일에 집중한다", warm: false }
      ]
    },
    {
      axis: "inner", q: "연인이 아프다고 하면?",
      opts: [
        { t: "바로 달려간다", warm: true },
        { t: "연락하고 필요한 걸 챙긴다", warm: true },
        { t: "병원 가라고 한다", warm: false },
        { t: "상황 봐서 판단한다", warm: false }
      ]
    },
    {
      axis: "inner", q: "기념일 준비는?",
      opts: [
        { t: "미리미리 준비한다", warm: true },
        { t: "당일에라도 챙긴다", warm: true },
        { t: "기억나면 챙긴다", warm: false },
        { t: "잘 기억 못 한다", warm: false }
      ]
    },
    {
      axis: "inner", q: "연인이 늦게 답장하면 속으로?",
      opts: [
        { t: "계속 신경 쓰인다", warm: true },
        { t: "조금 신경 쓰인다", warm: true },
        { t: "별생각 없다", warm: false },
        { t: "오히려 편하다", warm: false }
      ]
    },
    {
      axis: "inner", q: "이별을 상상하면?",
      opts: [
        { t: "생각만 해도 슬프다", warm: true },
        { t: "좀 슬플 것 같다", warm: true },
        { t: "담담할 것 같다", warm: false },
        { t: "별 감정 없을 것 같다", warm: false }
      ]
    }
  ];

  var MANUAL_TYPES = {
    bb: {
      key: "bb", code: "겉바속바", emoji: "🧊", name: "무뚝뚝 얼음",
      tagline: "밖도 안도 쿨한 사람. 알고 보면 편안함이 무기예요.",
      chips: ["무표정 기본", "짧은 답장", "알아서 잘함"],
      caution: [
        "\"관심 없어 보인다\"는 오해를 자주 사요. 하루 한 번은 온도를 올려주세요.",
        "감정을 물으면 \"없어\"라고 답해요. 대신 행동으로 보여주는 타입이에요."
      ],
      keep: [
        "혼자만의 시간을 충분히 주세요. 붙어 있으면 오히려 마음이 멀어져요.",
        "간섭보다 신뢰가 잘 맞아요. 확인보다 \"믿어\"가 효과적이에요."
      ],
      use: [
        "말보다 행동을 알아봐 주면 좋아요. 물 챙겨주면 100점.",
        "다정한 표현을 받으면 어색해하지만 싫지는 않아요. 한 번 더 해주세요."
      ],
      as: "다투면 시간을 주세요. 먼저 다가오면 금방 풀리지만, 몰아붙이면 더 멀어져요."
    },
    bc: {
      key: "bc", code: "겉바속촉", emoji: "🥛", name: "무뚝뚝 우유",
      tagline: "겉은 차가운데 속은 따뜻한, 제일 많이 오해받는 타입.",
      chips: ["무뚝뚝", "속은 다정", "행동파"],
      caution: [
        "표정과 말투가 감정을 못 따라가요. 그러니 말로 한 번 더 해주세요.",
        "\"너 원래 이런 사람이지\"라는 말에 상처받아요. 다정한 게 어색해서 그런 거예요."
      ],
      keep: [
        "자주 표현하지 않아도 알아봐 주면 마음이 열려요.",
        "고맙다는 말을 들으면 오래 기억해요. 자주 말해주세요."
      ],
      use: [
        "무뚝뚝할 때는 대개 배고프거나 피곤한 거예요. 먼저 밥 챙겨주세요.",
        "손잡아주면 말보다 빨리 풀려요."
      ],
      as: "다투면 \"네가 무뚝뚝해서 서운했어\"를 말로 해주세요. 알아듣고 조용히 바뀌어요."
    },
    cb: {
      key: "cb", code: "겉촉속바", emoji: "🐱", name: "다정한 현실주의자",
      tagline: "다정해 보이지만 속은 계산이 빠른 사람.",
      chips: ["스윗", "현실감각", "선 긋기"],
      caution: [
        "다정함이 다 진심은 아니에요. 그게 나쁜 게 아니라, 선을 넘으면 물러나요.",
        "속마음을 잘 안 보여줘서 \"나를 좋아하나?\" 싶게 만들 수 있어요."
      ],
      keep: [
        "예의와 선을 지켜주면 오래 편해요. 갑자기 깊게 들어오면 부담을 느껴요.",
        "약속을 지키는 사람에게 마음을 열어요."
      ],
      use: [
        "칭찬과 인정을 해주면 다정함이 진짜로 바뀌어요.",
        "결정을 미루지 말고 확실하게 말해주세요. 애매함을 싫어해요."
      ],
      as: "다투면 논리보다 \"내가 서운했던 마음\"을 먼저 말해주세요. 그때 마음이 움직여요."
    },
    cc: {
      key: "cc", code: "겉촉속촉", emoji: "🍞", name: "햇살 식빵",
      tagline: "밖도 안도 따뜻한 사람. 함께 있으면 마음이 편해져요.",
      chips: ["다정", "표현 잘함", "분위기 메이커"],
      caution: [
        "다 주다가 지칠 수 있어요. 나도 받을 줄 알아야 오래 가요.",
        "상대가 무뚝뚝하면 내가 사랑받지 못한다고 느낄 수 있어요."
      ],
      keep: [
        "온기가 마르지 않게, 나를 위한 시간도 꼭 챙겨주세요.",
        "상대의 방식이 다르다는 걸 알면 덜 서운해져요."
      ],
      use: [
        "표현을 받으면 그대로 돌려줘요. 고맙다고 말해주면 더 잘해줘요.",
        "서운한 게 있으면 웃으면서 넘기지 말고 말해주세요."
      ],
      as: "다투면 \"괜찮아\"를 먼저 말하지 마세요. 진짜 괜찮아질 때까지 안아주는 게 답이에요."
    }
  };

  function manualCompute(answers) {
    var outer = { warm: 0, n: 0 }, inner = { warm: 0, n: 0 };
    MANUAL_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      if (q.axis === "outer") { outer.n++; if (o.warm) outer.warm++; }
      else { inner.n++; if (o.warm) inner.warm++; }
    });
    var op = R(outer.warm / outer.n * 100);
    var ip = R(inner.warm / inner.n * 100);
    var type = MANUAL_TYPES[(op >= 50 ? "c" : "b") + (ip >= 50 ? "c" : "b")];

    return {
      kind: "single",
      testId: "manual",
      hero: {
        label: "나의 연애 포지션",
        emoji: type.emoji,
        title: type.name,
        value: type.code,
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "bars", title: "내 온도 두 개",
          items: [
            { label: "겉 온도 (밖에서 보이는 나)", pct: op, desc: op >= 50 ? "다정해 보이는 편" : "무뚝뚝해 보이는 편" },
            { label: "속 온도 (마음속 온도)", pct: ip, desc: ip >= 50 ? "속도 따뜻한 편" : "속은 쿨한 편" }
          ]
        },
        { type: "list", title: "취급 주의사항", items: type.caution },
        { type: "list", title: "보관 방법", items: type.keep },
        { type: "list", title: "이렇게 대해주면 좋아요", items: type.use },
        { type: "callout", title: "AS 규정 (화해법)", tone: "good", body: type.as }
      ],
      card: {
        kind: "single",
        kicker: "연애 사용설명서",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.code + " · " + type.tagline,
        chips: type.chips,
        value: type.code,
        bars: [
          { label: "겉 온도", pct: op },
          { label: "속 온도", pct: ip }
        ]
      },
      type: type,
      outer: op,
      inner: ip
    };
  }

  var MANUAL = {
    id: "manual",
    title: "겉바속촉 사용설명서",
    short: "연애 사용설명서",
    subtitle: "나는 어떤 연애 포지션일까?",
    desc: "10문항으로 겉온도·속온도를 재서 나만의 연애 취급주의서를 만들어요.",
    emoji: "📦",
    cats: ["dark", "love"],
    minutes: 2,
    qcount: 10,
    badge: "NEW",
    questions: MANUAL_QUESTIONS,
    compute: manualCompute
  };

  /* ─────────────────────────────────────────────
     5) 테토·에겐 연애 에너지 테스트
     축 3개(에너지·표현·리듬) × 각 4문항 → 8유형
  ───────────────────────────────────────────── */
  var TETO_QUESTIONS = [
    {
      axis: "energy", q: "데이트 장소, 누가 정해?",
      opts: [
        { t: "대략 정하고 나머지는 가서 정해요", v: 2 },
        { t: "상대가 정해주면 제일 좋아요", v: 0 },
        { t: "여기 가자고 내가 콕 찍어요", v: 3 },
        { t: "서로 후보를 내고 맞춰봐요", v: 1 }
      ]
    },
    {
      axis: "energy", q: "연인이 \"오늘 힘들었어\"라고 한다.",
      opts: [
        { t: "일단 \"고생했어\" 하고 얘기를 다 들어줘요", v: 1 },
        { t: "바로 전화해서 \"나와, 맛있는 거 먹자\" 해요", v: 3 },
        { t: "그 마음이 어떤지 같이 느껴보며 안아줘요", v: 0 },
        { t: "무슨 일인지 묻고 해결책부터 같이 찾아요", v: 2 }
      ]
    },
    {
      axis: "energy", q: "처음 가는 모임에서 나는?",
      opts: [
        { t: "아는 사람 옆에서 시원하게 얘기해요", v: 2 },
        { t: "적당히 어울리며 흐름을 봐요", v: 1 },
        { t: "먼저 인사하고 분위기를 띄워요", v: 3 },
        { t: "조용히 있다가 마음 맞는 한 명과 깊게 얘기해요", v: 0 }
      ]
    },
    {
      axis: "energy", q: "싸운 다음 날, 먼저 움직이는 건?",
      opts: [
        { t: "내가 먼저 \"미안\"이라고 보내요", v: 2 },
        { t: "상대가 먼저 말 걸어주면 좋겠어요", v: 0 },
        { t: "그날 안에 결론 내자고 전화해요", v: 3 },
        { t: "상대가 풀릴 때까지 기다려요", v: 1 }
      ]
    },
    {
      axis: "express", q: "연인에게 애정 표현은?",
      opts: [
        { t: "말은 쑥스러워서 행동으로 보여줘요", v: 1 },
        { t: "\"사랑해\"를 하루에도 몇 번 말해요", v: 3 },
        { t: "티 안 내는 게 편해요", v: 0 },
        { t: "좋을 때 바로바로 말하는 편이에요", v: 2 }
      ]
    },
    {
      axis: "express", q: "연인이 오늘 유난히 예뻐 보인다.",
      opts: [
        { t: "그냥 평소처럼 행동해요", v: 0 },
        { t: "사진 찍어주자고 해요", v: 2 },
        { t: "바로 \"오늘 진짜 예쁘다\" 말해요", v: 3 },
        { t: "마음속으로 감탄하고 지나가요", v: 1 }
      ]
    },
    {
      axis: "express", q: "연인과 찍은 사진, SNS에는?",
      opts: [
        { t: "가끔 올리는 편이에요", v: 2 },
        { t: "우리 관계는 우리만 아는 게 좋아요", v: 0 },
        { t: "좋으면 바로 올려요", v: 3 },
        { t: "올리진 않고 폰에만 저장해요", v: 1 }
      ]
    },
    {
      axis: "express", q: "내 카톡 답장 스타일은?",
      opts: [
        { t: "짧지만 필요한 건 다 해요", v: 1 },
        { t: "이모티콘 가득, 길고 다정하게", v: 3 },
        { t: "\"ㅇㅇ\" \"ㅇㅋ\" 위주로 건조하게", v: 0 },
        { t: "성의껏 다정하게", v: 2 }
      ]
    },
    {
      axis: "rhythm", q: "마음에 드는 사람이 생기면?",
      opts: [
        { t: "일주일 안에 마음을 정해요", v: 3 },
        { t: "두 달쯤 지켜보며 알아가요", v: 1 },
        { t: "오래 천천히 알아가야 편해요", v: 0 },
        { t: "몇 번 만나보고 빨리 판단해요", v: 2 }
      ]
    },
    {
      axis: "rhythm", q: "연애 초반, 하루 연락량은?",
      opts: [
        { t: "필요할 때만, 만나서 몰아서 해요", v: 0 },
        { t: "자주 하는 편이에요", v: 2 },
        { t: "하루 종일 이어져도 안 질려요", v: 3 },
        { t: "아침저녁 정도면 충분해요", v: 1 }
      ]
    },
    {
      axis: "rhythm", q: "우리 관계에 특별한 날을 만드는 편은?",
      opts: [
        { t: "기념일마다 이벤트를 준비해요", v: 2 },
        { t: "매일 똑같이 편한 게 좋아요", v: 0 },
        { t: "한 달에 한 번은 뭔가 크게 해요", v: 3 },
        { t: "가끔 생각날 때 특별하게 해요", v: 1 }
      ]
    },
    {
      axis: "rhythm", q: "요즘 관계가 심심해진 것 같다면?",
      opts: [
        { t: "시간이 해결해주길 기다려요", v: 1 },
        { t: "바로 새로운 걸 시도해요 (여행·취미)", v: 3 },
        { t: "잔잔한 것도 원래 그런 거라 생각해요", v: 0 },
        { t: "얘기로 빨리 풀어봐요", v: 2 }
      ]
    }
  ];

  var TETO_TYPES = {
    "teto-rush": {
      key: "teto-rush", code: "테토·직진·몰입", emoji: "🚀", name: "돌진 테토",
      tagline: "좋아하면 일단 달려요. 뒤는 가면서 생각해요.",
      chips: ["직진 본능", "결정 빠름", "행동파"],
      summary: "마음이 움직이면 머리보다 몸이 먼저 나가는 타입. 고백도, 데이트 신청도, 연락도 내가 먼저 하는 쪽이라 관계의 속도를 내가 정해요.",
      love: "끌리면 그 자리에서 다음 약속을 잡아요. 상대가 망설이면 기다리기보다 '일단 해보자'로 밀어붙이는 편이라, 관계가 시작되는 순간이 유난히 짧아요.",
      express: [
        "좋으면 '좋아'라고 바로 말해요. 애매하게 두는 걸 못 견뎌요.",
        "데이트 코스도 선물도 내가 먼저 정해서 들이밀어요.",
        "싸우면 그날 안에 끝내자고 먼저 전화해요."
      ],
      partner: "망설이는 상대에게는 이 추진력이 제일 큰 선물이에요. 다만 밀어붙이기 전에 '지금 어때?' 한 번만 물어보면 완벽해요.",
      caution: "상대가 준비될 시간을 빼앗을 수 있어요. 내 속도가 100이라도 상대는 60일 수 있어요.",
      match: "은은 잔잔 에겐 🌸 — 내가 앞에서 끌고, 상대가 분위기를 받쳐주는 조합",
      tip: "직진은 매력이에요. 다만 진짜 직진은 '상대 속도까지 읽는 것'이라는 것만 기억해요."
    },
    "teto-lead": {
      key: "teto-lead", code: "테토·직진·잔잔", emoji: "👑", name: "직진 리더 테토",
      tagline: "앞에서 끌고 가되, 관계는 길게 보는 사람.",
      chips: ["리더 기질", "솔직한 말", "장기전 강함"],
      summary: "할 말은 하고 결정도 내가 하지만, 그 결론을 오래 끌고 가는 타입. 감정보다 방향을 먼저 보고, 관계를 꾸준히 굴러가게 만들어요.",
      love: "데이트든 여행이든 판을 내가 짜고, 상대는 그 안에서 편하게 놀게 해줘요. 다만 그 판을 매번 혼자 짜다 보면 상대 의견이 사라질 수 있어요.",
      express: [
        "'이건 이렇게 하자'라고 먼저 정리해서 말해요.",
        "좋다는 표현도 계획의 일부처럼 챙겨서 해요.",
        "싸우면 감정보다 원인과 해결책을 먼저 꺼내요."
      ],
      partner: "'저 사람이 알아서 하겠지' 하고 기대기만 하면, 어느 순간 나만 일하는 것 같아질 수 있어요. 중간중간 '네 생각은 어때'를 꼭 꺼내주세요.",
      caution: "해결에 집중하다 보면 상대 감정을 건너뛰기 쉬워요. 결론 전에 공감 한 스푼을 넣어주세요.",
      match: "눈치 만렙 에겐 🐰 — 내가 방향을 잡고, 상대가 섬세한 부분을 채우는 조합",
      tip: "리더는 혼자 결정하는 사람이 아니라, 다 같이 결정하게 만드는 사람이에요."
    },
    "teto-crusty": {
      key: "teto-crusty", code: "테토·쿨·몰입", emoji: "🍫", name: "겉쿨속따 테토",
      tagline: "티는 안 내는데, 속으로는 이미 다 달려가 있음.",
      chips: ["무심한 척", "속은 뜨거움", "밀당 고수"],
      summary: "겉으로는 'ㅇㅇ' 한 글자로 답하면서, 속으로는 상대의 하루를 다 궁금해하는 타입. 표현을 아끼는 게 쿨해서가 아니라, 들키는 게 부끄러워서예요.",
      love: "먼저 좋아한다는 게 티 나는 게 싫어서 일부러 한 박자 늦게 반응해요. 하지만 상대가 힘들다고 하면 제일 먼저 달려가는 것도 나예요.",
      express: [
        "'보고 싶다'를 세 번 고쳐 쓰다가 '뭐 해'로 보내요.",
        "선물은 준비해놓고 '그냥 있다가'라고 말해요.",
        "칭찬은 하고 싶은데 장난처럼 포장해서 해요."
      ],
      partner: "쿨한 말투에 속아 넘어가지 마세요. 행동을 보면 마음이 보여요.",
      caution: "표현을 아끼면 상대는 '좋아하는 건가?' 확신이 없어져요. 하루 한 번은 그냥 말로 해주세요.",
      match: "감성 몰입 에겐 🌙 — 서로 말보다 마음을 먼저 읽는 조합",
      tip: "쿨함은 무기가 아니라 갑옷이에요. 벗어도 충분히 멋있어요."
    },
    "teto-chill": {
      key: "teto-chill", code: "테토·쿨·잔잔", emoji: "🧊", name: "무심 테토",
      tagline: "쿨하고 담백함. 그런데 이상하게 자꾸 생각나는 사람.",
      chips: ["무심", "자기 페이스", "오래 가는 타입"],
      summary: "관계에서 크게 흔들리지 않고 자기 리듬을 지키는 타입. 표현이 적고 밀당을 즐기지도 않아서 처음엔 '관심 있나?' 싶지만, 한 번 정하면 오래 조용히 곁에 있어요.",
      love: "연애를 인생의 전부로 두지 않고, 연인도 각자의 시간이 있어야 한다고 생각해요. 그 담백함이 편안함으로 느껴지는 사람에게는 최고의 짝이에요.",
      express: [
        "연락은 필요한 만큼. 하루 종일 톡은 오히려 부담이에요.",
        "기념일보다 평소의 편안함을 중요하게 여겨요.",
        "싸우면 시간을 두고, 정리되면 담담하게 말해요."
      ],
      partner: "무심한 게 아니라 원래 온도가 낮은 거예요. 애정을 확인하려고 몰아붙이면 더 멀어져요.",
      caution: "상대가 서운함을 쌓고 있어도 알아채기 어려워요. 가끔은 먼저 물어봐 주세요.",
      match: "다정 직진 에겐 ☀️ — 내 빈자리를 상대의 다정함이 채워주는 조합",
      tip: "담백함도 사랑이에요. 다만 가끔은 내 온도를 알려주세요."
    },
    "egen-straight": {
      key: "egen-straight", code: "에겐·다정·몰입", emoji: "☀️", name: "다정 직진 에겐",
      tagline: "좋아서 다정하고, 다정해서 직진하는 사람.",
      chips: ["다정 그 자체", "표현 풍부", "상대 중심"],
      summary: "상대의 기분을 먼저 살피고, 좋은 마음을 아낌없이 표현하는 타입. 배려가 행동으로 바로 나와서 '만나면 기분 좋아지는 사람'이라는 말을 자주 들어요.",
      love: "상대가 좋아하는 것, 싫어하는 것을 다 기억해두고 챙겨요. 연애에서 가장 큰 기쁨은 '내가 준 걸 좋아해 주는 것'이에요.",
      express: [
        "'고마워', '사랑해', '예뻐'를 아끼지 않아요.",
        "기념일도, 별일 아닌 날도 작은 선물과 이벤트로 표현해요.",
        "상대가 힘들면 해결보다 먼저 감정을 같이 느껴줘요."
      ],
      partner: "받는 것보다 주는 게 편한 타입이라, 고마움을 말해주면 더 잘해줘요.",
      caution: "다 주다가 지치면 어느 날 갑자기 확 식어요. 나를 챙기는 시간도 꼭 필요해요.",
      match: "무심 테토 🧊 — 내 표현을 담백하게 받아주고, 나를 편하게 해주는 조합",
      tip: "다정함에 조건을 붙이지 않아도 괜찮아요. 받는 연습도 사랑이에요."
    },
    "egen-soft": {
      key: "egen-soft", code: "에겐·다정·잔잔", emoji: "🌸", name: "은은 잔잔 에겐",
      tagline: "화려하지 않지만, 오래 곁에 있고 싶은 사람.",
      chips: ["은은한 다정", "꾸준함", "잔잔한 설렘"],
      summary: "큰 이벤트보다 매일의 작은 챙김으로 마음을 보여주는 타입. 좋아한다는 말을 자주 하진 않지만, 상대가 필요할 때 정확히 거기 있어요.",
      love: "관계가 급격히 뜨거워지는 것보다 천천히 깊어지는 걸 좋아해요. 그 잔잔함이 심심함이 아니라 안정으로 느껴지는 사람과 오래 가요.",
      express: [
        "'오늘 뭐 먹었어'처럼 작은 안부로 마음을 표현해요.",
        "선물은 거창하지 않아도, 상대가 말했던 걸 기억해서 준비해요.",
        "싸우면 감정이 가라앉을 때까지 기다렸다가 다정하게 풀어요."
      ],
      partner: "잔잔함이 무관심으로 보이지 않게, 가끔은 '좋아한다'를 말로 꺼내주세요.",
      caution: "갈등을 피하려다 참는 게 쌓이면 한 번에 터져요. 작은 서운함도 그때그때 말해요.",
      match: "돌진 테토 🚀 — 내 잔잔함을 흔들어주는 추진력이 잘 맞는 조합",
      tip: "은은함은 지루함이 아니에요. 가장 오래 가는 온도예요."
    },
    "egen-deep": {
      key: "egen-deep", code: "에겐·쿨·몰입", emoji: "🌙", name: "감성 몰입 에겐",
      tagline: "표현은 서툰데, 마음은 제일 깊은 사람.",
      chips: ["깊은 몰입", "감정 과몰입", "말보다 마음"],
      summary: "좋아하면 상대의 말 한마디를 오래 곱씹는 타입. 표현은 담백한데 속에서는 감정이 크게 움직여서, 혼자 상상하고 혼자 설레요.",
      love: "상대의 말투, 표정, 답장 속도를 다 기억해요. 그만큼 상처도 깊게 받지만, 한 번 마음을 열면 쉽게 닫지 않아요.",
      express: [
        "마음속으로는 하고 싶은 말이 수십 개인데, 실제로는 절반도 못 해요.",
        "편지를 쓰거나 긴 메시지로 정리해서 보내는 편이에요.",
        "상대가 힘들면 말없이 곁에 있어주는 걸 좋아해요."
      ],
      partner: "표현이 적은 게 마음이 적은 게 아니에요. 말보다 분위기와 태도를 읽어주세요.",
      caution: "혼자 상상하다 보면 사실이 아닌 것에 서운해질 수 있어요. 궁금하면 확인하고 물어보세요.",
      match: "겉쿨속따 테토 🍫 — 서로 말 없이도 통하는 조합",
      tip: "마음속 대본을 조금만 꺼내 보여주세요. 그게 제일 큰 고백이에요."
    },
    "egen-shy": {
      key: "egen-shy", code: "에겐·쿨·잔잔", emoji: "🐰", name: "눈치 만렙 에겐",
      tagline: "상대 기분은 다 읽는데, 내 마음은 못 꺼내는 사람.",
      chips: ["눈치 빠름", "조심스러움", "속마음 감춤"],
      summary: "분위기를 읽는 능력이 최고라, 상대가 조금만 달라져도 바로 알아차려요. 그런데 정작 내 마음을 말하는 건 제일 어려워서 '괜찮아'로 넘기는 타입.",
      love: "상대가 싫어할까 봐 하고 싶은 말을 삼켜요. 그래서 연애에서 '나는 어떤 사람인지' 보여주는 데 시간이 걸려요.",
      express: [
        "하고 싶은 말을 세 번 고쳐 쓰다가 결국 안 보내요.",
        "상대가 좋아하는 걸 먼저 챙기고 내 취향은 뒤로 미뤄요.",
        "서운해도 '괜찮아'라고 하고 혼자 정리해요."
      ],
      partner: "이 사람이 '괜찮아'라고 할 때는 한 번 더 물어봐 주세요. 먼저 다가와 주면 금방 마음을 열어요.",
      caution: "눈치 보다 보면 상대는 내 속마음을 모른 채 지나가요. 작은 것부터 말해보세요.",
      match: "직진 리더 테토 👑 — 내 망설임을 먼저 물어봐 주는 조합",
      tip: "눈치가 빠른 건 능력이에요. 그 능력을 나한테도 써주세요."
    }
  };

  function tetoHigh(axisSum, last) {
    return axisSum > 6 || (axisSum === 6 && last >= 2);
  }

  function tetoCompute(answers) {
    var axes = {
      energy: { sum: 0, last: 0 },
      express: { sum: 0, last: 0 },
      rhythm: { sum: 0, last: 0 }
    };
    TETO_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      a.sum += o.v;
      a.last = o.v;
    });

    var energyHigh = tetoHigh(axes.energy.sum, axes.energy.last);
    var expressHigh = tetoHigh(axes.express.sum, axes.express.last);
    var rhythmHigh = tetoHigh(axes.rhythm.sum, axes.rhythm.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var energyPct = pct(axes.energy.sum);
    var expressPct = pct(axes.express.sum);
    var rhythmPct = pct(axes.rhythm.sum);

    var key = energyHigh
      ? (expressHigh ? (rhythmHigh ? "teto-rush" : "teto-lead") : (rhythmHigh ? "teto-crusty" : "teto-chill"))
      : (expressHigh ? (rhythmHigh ? "egen-straight" : "egen-soft") : (rhythmHigh ? "egen-deep" : "egen-shy"));
    var type = TETO_TYPES[key];

    var egenPct = 100 - energyPct;
    var leadPct = energyHigh ? energyPct : egenPct;
    var leadName = energyHigh ? "테토" : "에겐";

    return {
      kind: "single",
      testId: "teto",
      hero: {
        label: "나의 " + leadName + " 에너지",
        emoji: type.emoji,
        title: type.name,
        value: String(leadPct),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "테토 " + energyPct + "% : 에겐 " + egenPct + "%",
          body: type.summary
        },
        {
          type: "bars", title: "내 연애 에너지 세 가지",
          items: [
            { label: "테토 에너지", pct: energyPct, desc: energyHigh ? "주도하고 직진하는 쪽" : "다정하고 공감하는 쪽" },
            { label: "표현 온도", pct: expressPct, desc: expressHigh ? "좋으면 바로 말하고 보여줘요" : "마음은 담백하게, 티는 아껴요" },
            { label: "관계 리듬", pct: rhythmPct, desc: rhythmHigh ? "빠르게 몰입하고 속도를 내요" : "잔잔하게 천천히 오래 가요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.love },
        { type: "list", title: "내 표현 방식", items: type.express },
        { type: "callout", title: "상대가 알면 좋은 점", tone: "good", body: type.partner },
        { type: "callout", title: "조심할 점", tone: "warn", body: type.caution },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        kicker: "테토·에겐 연애 에너지 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: [leadName + " " + leadPct + "%"].concat(type.chips),
        value: String(leadPct),
        valueSuffix: "%",
        bars: [
          { label: "테토 에너지", pct: energyPct },
          { label: "표현 온도", pct: expressPct },
          { label: "관계 리듬", pct: rhythmPct }
        ]
      },
      type: type,
      energyPct: energyPct,
      expressPct: expressPct,
      rhythmPct: rhythmPct
    };
  }

  var TETO = {
    id: "teto",
    title: "테토·에겐 연애 에너지",
    short: "테토·에겐 테스트",
    subtitle: "나는 직진 테토? 다정 에겐?",
    desc: "12문항으로 테토·에겐 에너지와 표현 방식, 관계 리듬을 재서 8가지 연애 에너지 유형으로 알려드려요.",
    emoji: "⚡",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: TETO_QUESTIONS,
    compute: tetoCompute
  };

  /* ─────────────────────────────────────────────
     6) 연애 애착 레이더 테스트
     축 3개(불안·회피·표현) × 각 4문항 → 8유형
  ───────────────────────────────────────────── */
  var ATTACH_QUESTIONS = [
    {
      axis: "anxiety", q: "연인이 3시간째 답장이 없어. 머릿속은?",
      opts: [
        { t: "바쁜가 보다 하고 내 할 일을 해요", v: 0 },
        { t: "뭐 하고 있나 궁금하지만 참아요", v: 1 },
        { t: "혹시 나한테 화난 건가 싶어 대화를 다시 봐요", v: 2 },
        { t: "확인하고 싶어서 결국 카톡을 또 보내요", v: 3 }
      ]
    },
    {
      axis: "anxiety", q: "연인이 \"오늘 좀 피곤해\"라고만 보냈다.",
      opts: [
        { t: "\"그렇구나, 푹 쉬어\" 하고 넘겨요", v: 0 },
        { t: "무슨 일인지 조금 궁금해요", v: 1 },
        { t: "내가 뭘 잘못했나 싶어 대화를 다시 읽어요", v: 2 },
        { t: "서운해서 \"나랑 얘기하기 싫어?\"라고 물어요", v: 3 }
      ]
    },
    {
      axis: "anxiety", q: "연인 폰이 뒤집혀 있고 알림이 계속 온다.",
      opts: [
        { t: "신경 안 써요. 각자의 폰이죠", v: 0 },
        { t: "누구랑 톡 하나 살짝 궁금해요", v: 1 },
        { t: "알림 소리가 계속 신경 쓰여요", v: 2 },
        { t: "확인하고 싶은 마음이 확 올라와요", v: 3 }
      ]
    },
    {
      axis: "anxiety", q: "요즘 관계가 좋은데, 문득 드는 생각은?",
      opts: [
        { t: "이 정도면 잘 되고 있는 거죠", v: 0 },
        { t: "이대로 계속 갔으면 좋겠어요", v: 1 },
        { t: "혹시 식은 건 아닐까 싶어요", v: 2 },
        { t: "좋을수록 언제 끝날지 불안해요", v: 3 }
      ]
    },
    {
      axis: "avoid", q: "연인이 \"우리 요즘 너무 붙어 있는 것 같지 않아?\"라고 한다.",
      opts: [
        { t: "서운해서 왜 그런 말을 하는지 물어요", v: 0 },
        { t: "서운하지만 알겠다고 해요", v: 1 },
        { t: "그렇다고 하고 적당히 거리를 둬요", v: 2 },
        { t: "오히려 반가워요. 나도 그게 편해요", v: 3 }
      ]
    },
    {
      axis: "avoid", q: "연인이 하루 종일 보고 싶다고 한다.",
      opts: [
        { t: "나도 보고 싶으니까 바로 보자고 해요", v: 0 },
        { t: "좋지만 내 시간도 필요하다고 말해요", v: 1 },
        { t: "좋아도 적당히 만나자고 해요", v: 2 },
        { t: "하루 종일은 좀 부담스러워요", v: 3 }
      ]
    },
    {
      axis: "avoid", q: "힘든 일이 생겼을 때 나는?",
      opts: [
        { t: "연인에게 바로 전화해서 다 얘기해요", v: 0 },
        { t: "정리되면 말하려고 해요", v: 1 },
        { t: "혼자 좀 삭히다가 나중에 말해요", v: 2 },
        { t: "혼자 해결하는 게 편해요. 굳이 말 안 해요", v: 3 }
      ]
    },
    {
      axis: "avoid", q: "연인이 내 고민을 캐물을 때?",
      opts: [
        { t: "다 얘기하는 편이라 편해요", v: 0 },
        { t: "아는 만큼 얘기해요", v: 1 },
        { t: "얘기하다 보면 선을 긋게 돼요", v: 2 },
        { t: "\"괜찮아\" 하고 화제를 돌려요", v: 3 }
      ]
    },
    {
      axis: "express", q: "좋아하는 마음이 커질 때 나는?",
      opts: [
        { t: "티 안 내는 게 편해요", v: 0 },
        { t: "행동으로 은근히 보여줘요", v: 1 },
        { t: "말하고 싶은데 한 박자 참아요", v: 2 },
        { t: "바로 \"좋아\"라고 말해요", v: 3 }
      ]
    },
    {
      axis: "express", q: "서운한 일이 생겼을 때?",
      opts: [
        { t: "\"괜찮아\" 하고 넘겨요", v: 0 },
        { t: "표정에 다 드러나요", v: 1 },
        { t: "돌려서 말해요", v: 2 },
        { t: "바로 \"나 이거 서운했어\"라고 말해요", v: 3 }
      ]
    },
    {
      axis: "express", q: "다툰 직후, 연락은?",
      opts: [
        { t: "먼저 연락하지 않아요. 시간이 약이죠", v: 0 },
        { t: "괜찮은 척 짧게 보내요", v: 1 },
        { t: "화해하고 싶다고 정리해서 보내요", v: 2 },
        { t: "바로 \"우리 얘기하자\"고 전화해요", v: 3 }
      ]
    },
    {
      axis: "express", q: "연인이 다른 사람과 다정하게 얘기하는 걸 봤다.",
      opts: [
        { t: "별생각 없이 넘겨요", v: 0 },
        { t: "조금 신경 쓰이지만 말 안 해요", v: 1 },
        { t: "집에 가서 돌려서 말해요", v: 2 },
        { t: "그 자리에서 \"나 좀 서운했어\"라고 말해요", v: 3 }
      ]
    }
  ];

  var ATTACH_TYPES = {
    "attachment-secure": {
      key: "attachment-secure", code: "안정 · 표현", emoji: "☀️", name: "안정형",
      full: "흔들려도 돌아오는 안정형",
      tagline: "좋아도 나를 잃지 않고, 서운하면 서운하다고 말하는 사람",
      chips: ["단단한 중심", "솔직한 표현", "회복 탄력"],
      summary: "애정이 커져도 내 중심을 잃지 않는 타입. 상대가 바쁘면 기다릴 줄 알고, 서운하면 돌려 말하지 않고 그 자리에서 꺼내요. 관계가 흔들려도 대화로 돌아오는 힘이 있어요.",
      love: "연애에서 가장 큰 무기는 '확신'이에요. 상대의 애정을 의심하기보다 있는 그대로 받아들이고, 필요한 건 말로 정확히 전해요. 그래서 이 사람과 있으면 관계가 이상하게 안정돼요.",
      signals: [
        "연락이 늦으면 '바쁜가 보다' 하고 내 일을 해요.",
        "좋으면 '좋다'고, 서운하면 '서운하다'고 바로 말해요.",
        "싸운 뒤에도 '우리 이거 풀자'고 먼저 문을 열어요."
      ],
      mine: "솔직함이 때로는 상대에게 '너는 괜찮겠지'라는 부담으로 느껴질 수 있어요. 상대의 속도가 느릴 때 조급해하기.",
      fix: "내가 편한 만큼 상대도 편한 건 아니에요. '지금 어때?'를 한 번 더 물어보면 안정감이 배로 전해져요.",
      match: "불안 레이더형 📡 — 내가 흔들리지 않아서 상대의 불안을 가라앉혀 주는 조합",
      clash: "밀당 혼란형 🎭 — 서로 확인하는 방식이 달라서 피곤해질 수 있어요",
      tip: "안정형은 '안 흔들리는 사람'이 아니라, 흔들려도 돌아오는 사람이에요."
    },
    "attachment-balanced": {
      key: "attachment-balanced", code: "안정 · 담백", emoji: "🌳", name: "현실 균형형",
      full: "담백하게 오래 가는 현실 균형형",
      tagline: "설렘보다 편안함, 이벤트보다 매일이 중요한 사람",
      chips: ["담백함", "현실 감각", "오래 가는 온도"],
      summary: "감정에 휩쓸리기보다 현실을 같이 보는 타입. 좋아하는 마음은 크지만 굳이 말로 요란하게 하지 않고, 챙길 건 조용히 챙겨요. 관계를 '오래 굴러가는 것'으로 생각해요.",
      love: "데이트 코스를 짜고, 생활 리듬을 맞추고, 무리하지 않게 관계를 굴러가게 해요. 문제가 생기면 감정보다 해결 순서를 먼저 보는 편이라 연애가 길게 가요.",
      signals: [
        "연락은 필요한 만큼, 대신 약속은 잘 지켜요.",
        "좋아한다는 말은 아끼지만 밥은 꼭 챙겨요.",
        "갈등이 생기면 감정보다 해결 순서를 먼저 봐요."
      ],
      mine: "표현을 아끼다 보면 상대는 '나를 좋아하긴 하나' 확신이 없어질 수 있어요.",
      fix: "하루 한 번은 이유 없이 '좋아한다'를 말해 주세요. 현실적인 사람의 고백은 그래서 더 묵직해요.",
      match: "올인 과몰입형 🔥 — 내 담백함이 상대의 과열된 마음을 식혀주는 조합",
      clash: "쿨내 진동 회피형 😎 — 둘 다 말을 아껴서 관계가 조용히 멀어질 수 있어요",
      tip: "편안함은 설렘의 반대말이 아니라, 설렘이 오래 머무는 자리예요."
    },
    "attachment-allin": {
      key: "attachment-allin", code: "불안 · 표현", emoji: "🔥", name: "올인 과몰입형",
      full: "좋아하면 온몸으로 다 주는 올인 과몰입형",
      tagline: "좋아하면 하루 종일 그 사람 생각만 가득한 사람",
      chips: ["과몰입", "표현 폭발", "확인 욕구"],
      summary: "마음이 커지는 만큼 표현도 커지는 타입. 상대의 하루가 궁금하고, 내 마음도 다 보여주고 싶어요. 그만큼 상처도 크게 받지만, 그만큼 깊게 사랑해요.",
      love: "좋아하는 사람에게 내 모든 걸 맞춰요. 상대가 좋아하는 것, 싫어하는 것, 컨디션까지 다 기억하고 챙겨요. 관계가 내 하루의 중심이 되는 편이라, 답장 하나에 기분이 크게 흔들려요.",
      signals: [
        "좋아하면 '보고 싶어'를 하루에도 몇 번 말해요.",
        "상대의 답장 속도에 내 기분이 같이 움직여요.",
        "기념일과 이벤트를 내가 다 준비해요."
      ],
      mine: "표현이 앞서면 상대는 숨이 막힐 수 있어요. 확인을 요구하기 전에 한 박자 쉬어가기.",
      fix: "내 마음의 100을 한 번에 다 보여주는 대신, 상대가 받을 수 있는 온도로 나눠서 주세요. 친구·취미로 채우는 시간도 꼭 필요해요.",
      match: "안정형 ☀️ — 내 큰 마음을 받아주면서도 흔들리지 않는 조합",
      clash: "동굴 잠수 회피형 🕳️ — 나는 다가가고 싶고 상대는 숨고 싶어서 서로 상처가 돼요",
      tip: "많이 사랑하는 건 죄가 아니에요. 다만 그 사랑 안에 나도 꼭 넣어주세요."
    },
    "attachment-radar": {
      key: "attachment-radar", code: "불안 · 감춤", emoji: "📡", name: "불안 레이더형",
      full: "작은 변화를 다 읽는 불안 레이더형",
      tagline: "상대의 작은 변화는 다 읽는데, 정작 내 마음은 못 꺼내는 사람",
      chips: ["눈치 레이더", "혼자 상상", "말 대신 관찰"],
      summary: "상대의 말투·답장 속도·이모티콘 개수까지 다 기억하는 타입. 이상 신호를 빨리 감지하지만, 확인하는 대신 혼자 상상하며 마음을 졸여요.",
      love: "상대가 평소와 조금만 달라도 하루 종일 그 장면을 곱씹어요. 서운해도 '괜찮아'로 넘기고, 밤에 혼자 결론을 내려요. 사실 확인 없이 결론부터 내리는 게 제일 큰 함정이에요.",
      signals: [
        "답장이 평소와 다르면 대화를 처음부터 다시 읽어요.",
        "'나 왜 이럴까' 혼자 분석하다가 결국 아무 말도 안 해요.",
        "서운해도 '괜찮아'로 넘기고 밤에 혼자 생각해요."
      ],
      mine: "확인하지 않은 상상이 관계를 더 불안하게 만들어요. 사실과 상상을 구분하는 연습이 필요해요.",
      fix: "'혹시 나한테 서운한 거 있어?'를 한 번만 물어보세요. 대부분의 불안은 확인 한 번으로 절반이 사라져요.",
      match: "안정형 ☀️ — 내 레이더를 '과하다'가 아니라 '섬세하다'고 읽어주는 조합",
      clash: "쿨내 진동 회피형 😎 — 내가 신호를 보내도 상대는 티를 안 내서 오해만 쌓여요",
      tip: "네가 읽은 신호보다, 네가 물어보지 않은 게 더 문제일 때가 많아요."
    },
    "attachment-cool": {
      key: "attachment-cool", code: "회피 · 표현", emoji: "😎", name: "쿨내 진동 회피형",
      full: "좋아도 티 안 내는 쿨내 진동 회피형",
      tagline: "좋아도 티 안 내고, 가까워질수록 한 발 물러서는 사람",
      chips: ["쿨한 척", "거리 조절", "농담으로 방어"],
      summary: "마음이 없는 게 아니라, 마음이 드러나는 게 부담스러운 타입. 진지한 대화가 길어지면 농담으로 넘기고, '너무 좋아하는 것 같다' 싶으면 스스로 거리를 둬요.",
      love: "좋아할수록 일부러 한 박자 늦게 반응해요. 먼저 좋아한다는 게 들키는 게 싫어서 밀당을 하는 것처럼 보이지만, 속으로는 상대의 하루가 다 궁금해요.",
      signals: [
        "'보고 싶다' 대신 '뭐 해'라고 보내요.",
        "진지한 얘기가 나오면 'ㅋㅋ'로 화제를 돌려요.",
        "상대가 가까워지면 갑자기 약속이 생겨요."
      ],
      mine: "쿨한 척이 반복되면 상대는 '관심 없구나' 결론을 내려요. 그 전에 마음을 한 번은 보여줘야 해요.",
      fix: "농담 한 번, 진심 한 번. '사실 너랑 있으면 좋아'를 장난처럼이라도 꺼내보세요.",
      match: "안정형 ☀️ — 내 물러섬을 붙잡지 않고 기다려주는 조합",
      clash: "올인 과몰입형 🔥 — 다가오는 속도와 물러나는 속도가 정반대라 서로 지쳐요",
      tip: "쿨함은 매력이지만, 갑옷으로 쓰면 상대가 문을 못 찾아요."
    },
    "attachment-cave": {
      key: "attachment-cave", code: "회피 · 감춤", emoji: "🕳️", name: "동굴 잠수 회피형",
      full: "힘들면 혼자 들어가는 동굴 잠수 회피형",
      tagline: "힘들면 말없이 동굴로 들어가 혼자 정리하는 사람",
      chips: ["혼자 정리", "잠수", "말보다 시간"],
      summary: "감정이 복잡해지면 대화보다 혼자만의 시간이 먼저 필요한 타입. 싸운 직후 연락이 끊기는 게 밉살이 아니라, 머릿속을 정리하는 방식이에요.",
      love: "관계가 가까워질수록 내 공간이 필요해져요. 상대가 힘들어하는 걸 모르는 게 아니라, 어떻게 반응해야 할지 몰라 말없이 있어지는 거예요.",
      signals: [
        "싸우면 연락을 끊고 혼자 정리해요.",
        "힘든 일이 있어도 '괜찮아'라고 하고 나중에 털어놔요.",
        "연락이 뜸해졌다가 갑자기 평소처럼 돌아와요."
      ],
      mine: "잠수 중이라는 말을 안 하면 상대는 '버려진 것 같다'고 느껴요. 사라지기 전에 한 줄만 남기기.",
      fix: "'나 좀 정리할 시간이 필요해, 내일 얘기하자' 한 줄이면 상대의 불안이 크게 줄어요.",
      match: "현실 균형형 🌳 — 내 빈 시간을 이해하고 자기 일을 하는 조합",
      clash: "불안 레이더형 📡 — 내 침묵이 상대에게는 최악의 상상이 돼요",
      tip: "동굴은 나를 지키는 곳이에요. 다만 문을 잠그지는 마세요."
    },
    "attachment-chaos": {
      key: "attachment-chaos", code: "불안 · 회피 · 표현", emoji: "🎭", name: "밀당 혼란형",
      full: "가까우면 숨고 멀면 보고 싶은 밀당 혼란형",
      tagline: "가까우면 숨고, 멀어지면 보고 싶은 사람",
      chips: ["밀당", "감정 롤러코스터", "양가감정"],
      summary: "애정과 두려움이 같이 움직이는 타입. 다가오면 부담스럽고, 멀어지면 불안해져요. 그래서 상대 눈에는 '오늘은 다정, 내일은 냉랭'으로 보여요.",
      love: "좋아서 다가갔다가, 상대가 진짜 다가오면 갑자기 겁이 나요. 마음과 반대되는 말을 툭 던지고 나서 혼자 후회하는 일이 많아요. 밀당을 즐기는 게 아니라 스스로도 혼란스러운 거예요.",
      signals: [
        "연락이 뜸하면 불안해지고, 연락이 몰리면 잠깐 숨고 싶어요.",
        "마음과 반대로 툭툭 던지는 말이 많아요.",
        "관계가 진전될수록 이유 없이 회피하고 싶어져요."
      ],
      mine: "밀당이 계속되면 상대는 '나를 시험하는 건가'라고 느껴요. 관계에 지친 사람이 먼저 떠나요.",
      fix: "끌어당기고 밀어내는 대신, 지금 내 감정을 한 문장으로 말해보세요. '나 지금 좀 불안해'만으로도 충분해요.",
      match: "안정형 ☀️ — 내 흔들림을 탓하지 않고 중심을 잡아주는 조합",
      clash: "츤데레 방어형 🦔 — 둘 다 진심을 숨겨서 관계가 영영 안 풀려요",
      tip: "같이 있어도 외롭다면, 그건 밀당이 아니라 말이 부족한 거예요."
    },
    "attachment-guard": {
      key: "attachment-guard", code: "회피 · 감춤 · 방어", emoji: "🦔", name: "츤데레 방어형",
      full: "속으로는 다 좋은데 입 밖으로 안 나오는 츤데레 방어형",
      tagline: "속으로는 다 좋은데, 입 밖으로는 안 나오는 사람",
      chips: ["방어막", "말보다 행동", "은근한 다정"],
      summary: "좋아하는 게 들킬까 봐 먼저 무뚝뚝해지는 타입. 하지만 챙길 건 다 챙기고, 상대가 힘들면 말없이 옆에 있어요. 진심은 통역이 필요해요.",
      love: "다정한 말을 하려다가 '별거 아닌데'로 포장해요. 좋아하는 사람일수록 툭툭 대고, 그 사람이 다른 사람과 잘 지내면 괜히 말수가 줄어요. 그게 다 애정인데 티가 안 나요.",
      signals: [
        "'좋아해' 대신 '밥은 먹었어'라고 물어요.",
        "칭찬은 '별거 아닌데…'로 포장해요.",
        "서운하면 말 대신 말수가 줄어요."
      ],
      mine: "무뚝뚝함이 계속되면 상대는 '나를 미워하나' 오해해요. 특히 싸운 뒤 침묵이 가장 위험해요.",
      fix: "하루 한 번은 포장 없이 말해보세요. '오늘 같이 있어서 좋았어'면 충분해요.",
      match: "올인 과몰입형 🔥 — 내 무뚝뚝함을 애정으로 해석해주는 조합",
      clash: "쿨내 진동 회피형 😎 — 둘 다 말을 아껴서 속마음이 영영 안 보여요",
      tip: "방어막을 벗는 순간, 아껴둔 다정함이 제일 먼저 상대에게 닿아요."
    }
  };

  function attachHigh(axisSum, last) {
    return axisSum > 6 || (axisSum === 6 && last >= 2);
  }

  function attachCompute(answers) {
    var axes = {
      anxiety: { sum: 0, last: 0 },
      avoid: { sum: 0, last: 0 },
      express: { sum: 0, last: 0 }
    };
    ATTACH_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      a.sum += o.v;
      a.last = o.v;
    });

    var anxietyHigh = attachHigh(axes.anxiety.sum, axes.anxiety.last);
    var avoidHigh = attachHigh(axes.avoid.sum, axes.avoid.last);
    var expressHigh = attachHigh(axes.express.sum, axes.express.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var anxietyPct = pct(axes.anxiety.sum);
    var avoidPct = pct(axes.avoid.sum);
    var expressPct = pct(axes.express.sum);

    var key = !anxietyHigh && !avoidHigh
      ? (expressHigh ? "attachment-secure" : "attachment-balanced")
      : anxietyHigh && !avoidHigh
        ? (expressHigh ? "attachment-allin" : "attachment-radar")
        : !anxietyHigh && avoidHigh
          ? (expressHigh ? "attachment-cool" : "attachment-cave")
          : (expressHigh ? "attachment-chaos" : "attachment-guard");
    var type = ATTACH_TYPES[key];

    var securePct = CL.clamp(100 - R((axes.anxiety.sum + axes.avoid.sum) / 24 * 100), 0, 100);

    return {
      kind: "single",
      testId: "attachment",
      hero: {
        label: "나의 애착 안정 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(securePct),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "불안 " + anxietyPct + "% · 회피 " + avoidPct + "% · 표현 " + expressPct + "%",
          body: type.summary
        },
        {
          type: "bars", title: "내 애착 레이더",
          items: [
            { label: "불안 민감도", pct: anxietyPct, desc: anxietyHigh ? "작은 변화에도 마음이 크게 움직여요" : "상대의 속도와 내 마음을 분리해서 봐요" },
            { label: "거리 두기(회피)", pct: avoidPct, desc: avoidHigh ? "가까워질수록 혼자만의 공간이 필요해요" : "가까워지는 게 편하고 자연스러워요" },
            { label: "표현 온도", pct: expressPct, desc: expressHigh ? "좋으면 말로, 서운하면 그 자리에서 말해요" : "마음은 크지만 말로 꺼내는 건 서툴러요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.love },
        { type: "list", title: "내 연애 시그널", items: type.signals },
        { type: "callout", title: "지뢰밭", tone: "warn", body: type.mine },
        { type: "callout", title: "처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        kicker: "연애 애착 레이더 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["애착 안정 " + securePct + "%"].concat(type.chips),
        value: String(securePct),
        valueSuffix: "%",
        bars: [
          { label: "불안 민감도", pct: anxietyPct },
          { label: "거리 두기(회피)", pct: avoidPct },
          { label: "표현 온도", pct: expressPct }
        ]
      },
      type: type,
      anxietyPct: anxietyPct,
      avoidPct: avoidPct,
      expressPct: expressPct,
      securePct: securePct
    };
  }

  var ATTACHMENT = {
    id: "attachment",
    title: "연애 애착 레이더",
    short: "애착 유형 테스트",
    subtitle: "나는 회피형일까, 안정형일까?",
    desc: "12문항으로 불안·회피·표현 세 축을 재서, 안정형부터 밀당 혼란형까지 8가지 연애 애착 유형 중 내 자리를 찾아요.",
    emoji: "🧭",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: ATTACH_QUESTIONS,
    compute: attachCompute
  };

  /* ─────────────────────────────────────────────
     7) 바람 판정 시트
     축 3개(몸·마음·온라인) × 각 4문항 → 8유형
     답 0=바람 … 3=완전 OK, 엄격도 = 3-답
  ───────────────────────────────────────────── */
  var CHEAT_QUESTIONS = [
    {
      axis: "body", q: "연인이 이성 친구와 둘만 늦게까지 술을 마셨다.",
      opts: [
        { t: "이건 바람이지. 둘이 술자리까진 안 돼", v: 0 },
        { t: "바람은 아니어도 기분 나빠. 말은 해야 해", v: 1 },
        { t: "찝찝하지만 믿고 넘어갈 수 있어", v: 2 },
        { t: "이 정도 술자리는 괜찮아", v: 3 }
      ]
    },
    {
      axis: "body", q: "연인이 이성의 머리를 쓰다듬고 손을 잡아 줬다.",
      opts: [
        { t: "이건 넘었지. 스킨십은 바람이야", v: 0 },
        { t: "바람은 아니어도 손은 안 돼", v: 1 },
        { t: "찝찝해도 사진 한 장이면 넘어가", v: 2 },
        { t: "친한 사이면 그럴 수도 있지", v: 3 }
      ]
    },
    {
      axis: "body", q: "연인이 이성 친구와 1박 2일로 여행을 다녀왔다(단둘이).",
      opts: [
        { t: "이건 그냥 바람이야", v: 0 },
        { t: "바람까진 아니어도 절대 못 봐줘", v: 1 },
        { t: "믿는다면 보내줄 수 있어", v: 2 },
        { t: "단둘 여행도 각자의 자유야", v: 3 }
      ]
    },
    {
      axis: "body", q: "연인이 아픈 이성 친구 집에 찾아가 밤새 간호했다.",
      opts: [
        { t: "이건 바람이지. 집에 밤새 있는 건 안 돼", v: 0 },
        { t: "바람은 아니어도 밤샘 간호는 싫어", v: 1 },
        { t: "찝찝하지만 착한 일이니 넘어가", v: 2 },
        { t: "사람 살리는 일이면 괜찮아", v: 3 }
      ]
    },
    {
      axis: "heart", q: "연인이 힘든 일을 나보다 이성 친구에게 먼저 털어놨다.",
      opts: [
        { t: "마음이 이미 그쪽으로 간 거야. 바람이지", v: 0 },
        { t: "바람은 아니어도 서운해. 나한테 먼저였으면", v: 1 },
        { t: "말하기 편한 사람이 있으면 그럴 수 있어", v: 2 },
        { t: "상담 상대일 뿐이야. 괜찮아", v: 3 }
      ]
    },
    {
      axis: "heart", q: "연인이 이성과 둘만 아는 별명으로 부르고, 둘만 아는 추억 얘기로 신나 한다.",
      opts: [
        { t: "이건 정서적 바람이지", v: 0 },
        { t: "바람은 아니어도 그런 건 나랑 하고 싶어", v: 1 },
        { t: "오래된 친구면 그럴 수 있지", v: 2 },
        { t: "친구 사이 추억은 추억일 뿐이야", v: 3 }
      ]
    },
    {
      axis: "heart", q: "연인이 이성에게 「너랑 있으면 편해, 너는 좀 특별해」라고 말했다.",
      opts: [
        { t: "그 말은 이미 마음이 간 거야", v: 0 },
        { t: "바람은 아니어도 그 말은 나한테만 해줘", v: 1 },
        { t: "말 실수일 수도 있지, 넘어가", v: 2 },
        { t: "칭찬은 칭찬일 뿐이야", v: 3 }
      ]
    },
    {
      axis: "heart", q: "연인이 이성의 생일을 내 생일보다 더 챙겼다(0시 축하, 선물 준비까지).",
      opts: [
        { t: "이건 바람이지. 마음이 그쪽에 있어", v: 0 },
        { t: "바람은 아니어도 서운해. 나보다 먼저?", v: 1 },
        { t: "친한 친구면 그럴 수도 있지", v: 2 },
        { t: "생일 챙기는 건 그냥 성격이야", v: 3 }
      ]
    },
    {
      axis: "online", q: "연인이 특정 이성의 인스타 사진마다 하트를 누른다.",
      opts: [
        { t: "이건 바람이지. 한 사람만 콕 집어서?", v: 0 },
        { t: "바람은 아니어도 신경 쓰여", v: 1 },
        { t: "하트 정도는 그럴 수 있어", v: 2 },
        { t: "좋아요는 그냥 손가락 운동이야", v: 3 }
      ]
    },
    {
      axis: "online", q: "연인이 이성과 매일 밤 DM을 나누고, 그 대화방은 보관 처리해 뒀다.",
      opts: [
        { t: "숨긴 순간 바람이지", v: 0 },
        { t: "바람은 아니어도 숨긴 건 못 봐줘", v: 1 },
        { t: "찝찝하지만 물어보고 넘어갈 수 있어", v: 2 },
        { t: "대화 숨기는 건 각자의 사생활이야", v: 3 }
      ]
    },
    {
      axis: "online", q: "연인이 전 연인의 SNS를 아직 팔로우하고, 가끔 게시물을 본다.",
      opts: [
        { t: "이건 바람이지. 아직 미련이야", v: 0 },
        { t: "바람은 아니어도 기분 나빠", v: 1 },
        { t: "궁금할 수 있지. 넘어가", v: 2 },
        { t: "지나간 인연 정도는 괜찮아", v: 3 }
      ]
    },
    {
      axis: "online", q: "연인이 전 연인에게 온 생일 축하 메시지에 답장하고, 몇 마디 더 나눴다.",
      opts: [
        { t: "이건 바람이지", v: 0 },
        { t: "바람은 아니어도 답장은 싫어", v: 1 },
        { t: "인사 정도면 넘어갈 수 있어", v: 2 },
        { t: "예의상 답장은 괜찮아", v: 3 }
      ]
    }
  ];

  var CHEAT_TYPES = {
    "cheat-allguard": {
      key: "cheat-allguard", code: "몸 · 마음 · 온라인", emoji: "🛡️", name: "철벽 판정관",
      full: "빈틈없이 다 내 거인 철벽 판정관",
      tagline: "몸도 마음도 온라인도, 셋 다 넘으면 안 되는 사람",
      chips: ["전 구역 엄격", "기준 선명", "숨김에 민감"],
      summary: "세 개의 선을 모두 높게 잡는 타입. 스킨십도, 마음이 가는 것도, SNS의 작은 흔적도 다 걸려요. 대신 내 기준이 워낙 선명해서, 상대가 한 번만 알면 헷갈릴 일은 없어요.",
      judge: "판정할 때 숨겼는지를 먼저 봐요. 행동 자체보다 나 몰래 했는지가 더 크게 다가와서, 숨긴 게 드러나면 작은 일도 크게 느껴져요.",
      signals: [
        "이성과 둘만 늦게까지 술 → ❌ 바람",
        "특정인 인스타 하트 → 🚫 신경 쓰임",
        "전 연인 생일 답장 → ❌ 안 돼"
      ],
      mine: "기준이 촘촘해서 상대는 뭘 해도 걸린다고 느낄 수 있어요. 말이 세게 나가면 사랑이 아니라 검사처럼 들려요.",
      fix: "「이건 싫어」보다 「이건 나한테 이렇게 느껴져」로 말해 보세요. 기준은 그대로 두고 온도만 낮춰도 훨씬 잘 들려요.",
      match: "쿨한 오픈 마인드 🕊️ — 내 선을 존중하면서 유연하게 맞춰주는 조합",
      clash: "디엠 감시탑 📱 — 보는 곳이 겹쳐서 확인만 늘어나요",
      tip: "선이 많은 게 나쁜 게 아니에요. 다만 선을 다 보여줘야 지킬 수 있어요."
    },
    "cheat-bodyheart": {
      key: "cheat-bodyheart", code: "몸 · 마음", emoji: "🔒", name: "몸·마음 올인형",
      full: "온라인은 봐주는데 사람은 안 되는 몸·마음 올인형",
      tagline: "하트는 봐줘도, 단둘이 만나 마음 나누는 건 안 돼요",
      chips: ["사람이 기준", "온라인 관대", "만남에 민감"],
      summary: "SNS 좋아요나 DM 정도는 그럴 수 있지 하고 넘겨요. 대신 실제로 만나서 시간을 쓰고 마음을 나누는 건 완전히 다른 문제라고 봐요. 화면 속 흔적은 가볍게, 오프라인의 만남은 진짜 마음으로 읽는 타입이에요.",
      judge: "몸이 움직였는지, 마음이 움직였는지를 봐요. 둘 중 하나라도 있으면 선을 넘은 거고, 화면 안에서 끝난 일은 대부분 넘어가요.",
      signals: [
        "인스타 하트·DM → ⭕️ 대체로 봐줌",
        "둘만 늦게까지 술 → ❌ 바람",
        "힘든 일 이성에게 먼저 상담 → 🚫 서운함"
      ],
      mine: "온라인을 봐주니까 상대는 이 정도는 괜찮겠지 하고 오프라인으로 넘어올 수 있어요. 어디서 선이 바뀌는지 미리 말해 두는 게 좋아요.",
      fix: "「화면에서의 일은 괜찮고, 만나는 건 안 돼」를 처음부터 말해 두세요. 그 한 줄이 나중의 큰 싸움을 막아요.",
      match: "마음 감시 레이더 💔 — 온라인 감각은 비슷하고, 마음의 선을 서로 이해하는 조합",
      clash: "스킨십 제로존 🚫 — 만남에 대한 온도가 너무 달라요",
      tip: "온라인을 봐주는 건 쿨해서가 아니라, 진짜 중요한 게 따로 있어서예요."
    },
    "cheat-bodyonline": {
      key: "cheat-bodyonline", code: "몸 · 온라인", emoji: "🧱", name: "현실 이중 잠금형",
      full: "마음 흔들림은 넘어가는데 행동은 안 되는 현실 이중 잠금형",
      tagline: "마음은 흔들릴 수 있다고 봐요. 대신 행동으로 옮기면 끝",
      chips: ["행동주의", "온라인 예민", "마음은 유연"],
      summary: "사람 마음이 잠깐 흔들리는 건 인정해요. 대신 스킨십, 단둘 만남, SNS에 남는 노골적인 흔적처럼 눈에 보이는 행동은 넘어가지 않아요. 생각은 자유, 행동은 책임이 내 기준이에요.",
      judge: "마음먹은 것보다 남는 흔적을 봐요. 사진, 대화방, 함께 보낸 시간처럼 확인되는 게 있으면 바로 선을 긋고, 속마음만으로는 판정하지 않아요.",
      signals: [
        "특정인 인스타 하트 → 🚫 신경 쓰여",
        "둘만의 밤 술자리 → ❌ 바람",
        "「너는 특별해」 말 → ⭕️ 넘어감"
      ],
      mine: "마음을 봐주다 보니 상대는 말만 조심하면 된다고 배울 수 있어요. 행동만 막으면 마음이 커지는 건 놓칠 수 있어요.",
      fix: "행동은 안 된다에서 멈추지 말고, 요즘 우리 대화가 부족한가를 같이 물어보세요.",
      match: "디엠 감시탑 📱 — 흔적을 보는 눈이 같아서 서로 설명이 필요 없어요",
      clash: "톡방 순수주의자 🫧 — 나는 행동, 상대는 마음을 보는데 서로 그게 안 보여요",
      tip: "행동을 막는 건 쉬워요. 마음이 어디로 가는지 보는 건 그보다 훨씬 어렵고요."
    },
    "cheat-body": {
      key: "cheat-body", code: "몸", emoji: "🚫", name: "스킨십 제로존",
      full: "마음은 이해하는데 몸은 안 되는 스킨십 제로존",
      tagline: "마음이 잠깐 가는 건 이해해요. 손잡는 순간은 달라요",
      chips: ["몸의 선", "온라인 쿨", "마음 이해"],
      summary: "좋아하는 마음이 생기는 건 어쩔 수 없다고 봐요. 대신 스킨십과 단둘의 밤, 몸이 닿는 순간은 절대 안 돼요. 온라인에서의 하트나 대화는 대부분 가볍게 넘겨요.",
      judge: "눈에 보이는 접촉을 봐요. 손, 어깨, 같은 공간에서 보낸 밤. 그 전까지는 대부분 그럴 수 있지 하고 넘어가요.",
      signals: [
        "둘만 늦게까지 술 → ❌ 바람",
        "이성 손잡고 사진 → ❌ 안 돼",
        "매일 밤 DM → ⭕️ 대체로 봐줌"
      ],
      mine: "스킨십만 아니면 된다는 기준이 상대에겐 여기까진 괜찮다는 허가증처럼 읽혀요. 마음이 멀어지는 건 놓칠 수 있어요.",
      fix: "몸의 선은 분명히 말하되, 마음이 어디로 가는지도 같이 물어보세요. 둘 다 봐야 관계가 안전해져요.",
      match: "현실 이중 잠금형 🧱 — 행동의 선을 같이 보는 조합",
      clash: "톡방 순수주의자 🫧 — 나는 몸, 상대는 마음을 보는데 자꾸 어긋나요",
      tip: "몸의 선은 분명할수록 좋아요. 다만 그 선이 관계의 전부는 아니에요."
    },
    "cheat-heartonline": {
      key: "cheat-heartonline", code: "마음 · 온라인", emoji: "🫧", name: "톡방 순수주의자",
      full: "몸보다 마음이 떠나는 게 더 싫은 톡방 순수주의자",
      tagline: "몸은 아직인데 마음이 가는 건 용서가 안 돼요",
      chips: ["정서적 외도", "대화 집착", "마음 기준"],
      summary: "스킨십이나 단둘 만남은 상황에 따라 이해할 수 있다고 봐요. 대신 마음이 나 아닌 사람에게 가는 것, 그게 대화로 드러나는 건 못 넘겨요. 정서적 외도가 내 기준의 한가운데예요.",
      judge: "누구에게 마음을 여는지를 봐요. 고민 상담, 밤늦은 대화, 둘만 아는 말. 그게 나를 건너뛰고 다른 사람에게 가면 선을 넘은 거예요.",
      signals: [
        "힘든 일 이성에게 먼저 상담 → ❌ 바람",
        "매일 밤 DM·보관 처리 → ❌ 안 돼",
        "가벼운 스킨십 → ⭕️ 상황 따라"
      ],
      mine: "마음의 움직임은 눈에 안 보여서 확인하고 싶은 마음이 커져요. 대화를 뒤지기 시작하면 관계가 검사가 돼요.",
      fix: "누구에게 먼저 말하는지를 기준으로 삼되, 확인 대신 나한테도 말해줘로 요청해 보세요.",
      match: "마음 감시 레이더 💔 — 마음의 선이 같아서 설명이 빨라요",
      clash: "스킨십 제로존 🚫 — 서로가 보는 선이 완전히 달라요",
      tip: "마음은 잠글 수 없어요. 대신 어디로 가는지 같이 볼 수는 있어요."
    },
    "cheat-heart": {
      key: "cheat-heart", code: "마음", emoji: "💔", name: "마음 감시 레이더",
      full: "마음이 어디로 가는지 다 읽는 마음 감시 레이더",
      tagline: "행동은 봐줘도, 마음이 나를 떠나는 건 못 봐줘요",
      chips: ["마음 레이더", "정서 감지", "행동 관대"],
      summary: "스킨십도, SNS의 흔적도 의외로 쿨하게 넘겨요. 대신 상대의 말투, 누구에게 마음을 여는지, 어떤 대화에 신나 하는지는 다 읽어요. 눈에 안 보이는 게 더 크게 느껴지는 타입이에요.",
      judge: "이 사람이 지금 누구를 신경 쓰는가를 봐요. 행동이 아니라 온도요. 평소와 다른 다정함은 금방 알아채요.",
      signals: [
        "「너는 특별해」 말 → ❌ 바람",
        "이성 손잡고 사진 → ⭕️ 상황 따라",
        "특정인 하트 → ⭕️ 대체로 넘어감"
      ],
      mine: "확인 없이 혼자 읽다 보면 사실이 아닌 것까지 결론이 나요. 상대는 왜 화난지 모르는데 나는 이미 시나리오를 다 써 놨어요.",
      fix: "요즘 너 좀 다르다에서 멈추지 말고 내가 이렇게 느꼈어까지 말해 보세요. 읽은 걸 말로 옮겨야 확인이 돼요.",
      match: "톡방 순수주의자 🫧 — 마음의 기준이 같아서 말이 통하는 조합",
      clash: "현실 이중 잠금형 🧱 — 나는 마음을, 상대는 행동을 보는데 서로 안 보여요",
      tip: "네가 읽은 마음보다, 네가 물어보지 않은 마음이 더 문제일 때가 많아요."
    },
    "cheat-online": {
      key: "cheat-online", code: "온라인", emoji: "📱", name: "디엠 감시탑",
      full: "하트·댓글·디엠이 다 보이는 디엠 감시탑",
      tagline: "만나는 건 봐줘도, 화면 속 흔적은 못 봐줘요",
      chips: ["온라인 예민", "흔적 집착", "오프라인 관대"],
      summary: "단둘 만남이나 스킨십은 상황에 따라 하고 넘겨요. 대신 특정인에게 가는 하트, 숨긴 대화방, 전 연인의 흔적처럼 화면에 남는 건 그냥 지나치지 못해요. 기록이 남는 게 더 신경 쓰이는 타입이에요.",
      judge: "남는 기록을 봐요. 좋아요, 댓글, 대화방, 팔로우. 지워지지 않는 흔적이 쌓이면 선을 넘은 거예요.",
      signals: [
        "특정인 하트만 → ❌ 바람",
        "대화방 보관 처리 → ❌ 안 돼",
        "둘만의 술자리 → ⭕️ 대체로 봐줌"
      ],
      mine: "화면만 보다 보면 실제 관계의 온도를 놓쳐요. 흔적은 많은데 대화는 없는 관계가 되기 쉬워요.",
      fix: "핸드폰을 보는 대신 요즘 연락은 어떻게 하는 게 편해?를 물어보세요. 규칙을 같이 정하면 흔적을 볼 일이 줄어요.",
      match: "현실 이중 잠금형 🧱 — 흔적을 보는 눈이 같아요",
      clash: "쿨한 오픈 마인드 🕊️ — 나는 흔적, 상대는 그냥 그런 거지라서 자꾸 부딪혀요",
      tip: "흔적은 마음의 증거가 아니에요. 다만 네가 신경 쓰인다면 그건 말해도 돼요."
    },
    "cheat-chill": {
      key: "cheat-chill", code: "관대 · 신뢰", emoji: "🕊️", name: "쿨한 오픈 마인드",
      full: "대부분 이해하는 쿨한 오픈 마인드",
      tagline: "웬만한 건 넘어가요. 다만 선을 넘으면 한 번에 정리해요",
      chips: ["관대함", "신뢰 기반", "한 번에 말함"],
      summary: "하트도, 단둘 술자리도, 전 연인 흔적도 대부분 그럴 수 있지 하고 넘겨요. 대신 내가 넘어갈 수 없는 지점은 분명히 있어서, 거기까지 오면 조용히 결론을 내려요.",
      judge: "하나하나 세지 않고 전체를 봐요. 이 사람이 나를 존중하는가가 기준이라, 작은 행동보다 태도를 봐요.",
      signals: [
        "특정인 하트 → ⭕️ 괜찮아",
        "둘만의 술자리 → ⭕️ 믿으면 넘어감",
        "숨긴 대화방 → 🚫 여기서는 선 넘음"
      ],
      mine: "쿨한 게 무관심으로 보일 수 있어요. 상대는 나 신경 안 쓰나 싶어서 일부러 확인하고 싶어져요.",
      fix: "넘어가는 것과 괜찮은 것은 달라요. 이건 진짜 괜찮아를 말해 주면 상대의 불안이 크게 줄어요.",
      match: "마음 감시 레이더 💔 — 내 쿨함이 상대의 예민함을 가라앉혀 주는 조합",
      clash: "철벽 판정관 🛡️ — 기준의 개수가 너무 달라서 서로 답답해요",
      tip: "관대함은 좋아요. 다만 관대한 사람도 선은 있어요. 그 선을 말해 두세요."
    }
  };

  function cheatHigh(sum, last) {
    return sum > 6 || (sum === 6 && last >= 2);
  }

  function cheatCompute(answers) {
    var axes = {
      body: { sum: 0, last: 0 },
      heart: { sum: 0, last: 0 },
      online: { sum: 0, last: 0 }
    };
    CHEAT_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      var strict = 3 - o.v;
      a.sum += strict;
      a.last = strict;
    });

    var bodyHigh = cheatHigh(axes.body.sum, axes.body.last);
    var heartHigh = cheatHigh(axes.heart.sum, axes.heart.last);
    var onlineHigh = cheatHigh(axes.online.sum, axes.online.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var bodyPct = pct(axes.body.sum);
    var heartPct = pct(axes.heart.sum);
    var onlinePct = pct(axes.online.sum);
    var total = axes.body.sum + axes.heart.sum + axes.online.sum;
    var strictPct = CL.clamp(R(total / 36 * 100), 0, 100);

    var key = bodyHigh && heartHigh && onlineHigh ? "cheat-allguard"
      : bodyHigh && heartHigh ? "cheat-bodyheart"
        : bodyHigh && onlineHigh ? "cheat-bodyonline"
          : heartHigh && onlineHigh ? "cheat-heartonline"
            : bodyHigh ? "cheat-body"
              : heartHigh ? "cheat-heart"
                : onlineHigh ? "cheat-online"
                  : "cheat-chill";
    var type = CHEAT_TYPES[key];

    return {
      kind: "single",
      testId: "cheat",
      hero: {
        label: "나의 바람 경계선",
        emoji: type.emoji,
        title: type.name,
        value: String(strictPct),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "몸 " + bodyPct + "% · 마음 " + heartPct + "% · 온라인 " + onlinePct + "%",
          body: type.summary
        },
        {
          type: "bars", title: "내 바람 경계선",
          items: [
            { label: "몸의 선", pct: bodyPct, desc: bodyHigh ? "스킨십·단둘의 밤은 선을 넘었다고 봐요" : "스킨십은 상황에 따라 이해하는 편이에요" },
            { label: "마음의 선", pct: heartPct, desc: heartHigh ? "마음이 나를 떠나는지부터 봐요" : "마음이 잠깐 흔들리는 건 어쩔 수 없다고 봐요" },
            { label: "온라인의 선", pct: onlinePct, desc: onlineHigh ? "하트·DM·흔적까지 다 보여요" : "화면 속 일은 대체로 넘어가요" }
          ]
        },
        { type: "text", title: "판정할 때 이래요", body: type.judge },
        { type: "list", title: "내 판정표", items: type.signals },
        { type: "callout", title: "지뢰밭", tone: "warn", body: type.mine },
        { type: "callout", title: "처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        {
          type: "list", title: "둘이 맞춰볼 3가지",
          items: [
            "「이성 친구랑 둘만 밥 먹는 건 어디까지 괜찮아?」",
            "「SNS에 하트 누르는 건 어때? 나는 이래.」",
            "「우리 사이 선 하나만 정해보면, 뭐가 제일 중요해?」"
          ]
        },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        kicker: "바람 판정 시트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["경계선 " + strictPct + "%"].concat(type.chips),
        value: String(strictPct),
        valueSuffix: "%",
        bars: [
          { label: "몸의 선", pct: bodyPct },
          { label: "마음의 선", pct: heartPct },
          { label: "온라인의 선", pct: onlinePct }
        ]
      },
      type: type,
      bodyPct: bodyPct,
      heartPct: heartPct,
      onlinePct: onlinePct,
      strictPct: strictPct
    };
  }

  var CHEAT = {
    id: "cheat",
    title: "바람 판정 시트",
    short: "바람 판정 테스트",
    subtitle: "여기까지는 봐줄까, 여기부터는 바람?",
    desc: "요즘 스트리머들 사이에서 도는 바람 판정 시트. 12가지 상황에 답하면 몸·마음·온라인 세 개의 선으로 내 바람 경계선을 재고, 8가지 판정 유형 중 내 자리를 알려드려요.",
    emoji: "🥂",
    cats: ["trend", "couple", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: CHEAT_QUESTIONS,
    compute: cheatCompute
  };

  /* ─────────────────────────────────────────────
     8) 플러팅 무드 테스트
     축 3개(다가가는 속도·표현 수단·대화 톤) × 각 4문항 → 8유형
     높을수록 = 빠르게 다가감 · 말로 표현 · 장난스러운 톤
  ───────────────────────────────────────────── */
  var FLIRT_QUESTIONS = [
    {
      axis: "pace", q: "마음에 드는 사람이 생겼다. 첫 일주일, 나는?",
      opts: [
        { t: "\"주말에 시간 돼?\" 하고 바로 약속부터 잡는다", v: 3 },
        { t: "상대가 먼저 다가오는지 조심스럽게 지켜본다", v: 0 },
        { t: "자주 볼 일을 만들어 조금씩 거리를 좁힌다", v: 2 },
        { t: "핑계를 하나 만들어 여기저기 말을 걸어본다", v: 1 }
      ]
    },
    {
      axis: "pace", q: "썸 상대가 \"주말에 뭐 해?\"라고 물었다.",
      opts: [
        { t: "\"아직 안 정했어. 너는?\" 하고 맞춰본다", v: 2 },
        { t: "\"집에 있지 뭐\" 하고 흘려보낸다", v: 0 },
        { t: "\"너 볼래?\" 하고 그 자리에서 잡는다", v: 3 },
        { t: "잡고 싶은데 부담 줄까 봐 고민만 한다", v: 1 }
      ]
    },
    {
      axis: "pace", q: "고백, 나는 언제 하는 편이야?",
      opts: [
        { t: "확실해질 때까지 오래 지켜본다", v: 1 },
        { t: "마음이 생기면 빨리 말한다. 애매한 게 더 싫다", v: 3 },
        { t: "고백은 상대가 먼저 하게 두고 싶다", v: 0 },
        { t: "상대도 마음이 있다는 신호가 보이면 말한다", v: 2 }
      ]
    },
    {
      axis: "pace", q: "단체 모임에서 썸 상대가 나타났다.",
      opts: [
        { t: "멀리서 분위기만 본다", v: 0 },
        { t: "자리부터 상대 옆으로 옮긴다", v: 3 },
        { t: "눈은 자꾸 가는데 먼저 말은 못 건다", v: 1 },
        { t: "자연스럽게 대화에 끼어든다", v: 2 }
      ]
    },
    {
      axis: "mode", q: "상대가 새 옷을 입고 나왔다.",
      opts: [
        { t: "\"그 색 진짜 너한테 잘 어울린다\" 하고 콕 집어 말한다", v: 3 },
        { t: "\"좋아 보인다\" 한마디만 짧게 한다", v: 1 },
        { t: "\"오~ 오늘 좀 다른데?\" 하고 티를 낸다", v: 2 },
        { t: "말 대신 사진 찍어주자고 한다", v: 0 }
      ]
    },
    {
      axis: "mode", q: "상대가 감기 기운이 있다고 한다.",
      opts: [
        { t: "아무 말 없이 다음에 만날 때 핫팩을 챙겨 간다", v: 0 },
        { t: "\"약은 먹었어? 내가 사갈까?\" 하고 바로 말한다", v: 3 },
        { t: "몰래 약이나 따뜻한 차를 준비해 둔다", v: 1 },
        { t: "\"푹 쉬어, 걱정된다\" 하고 길게 보낸다", v: 2 }
      ]
    },
    {
      axis: "mode", q: "내 호감을 상대가 알아채게 하는 방법은?",
      opts: [
        { t: "상대가 좋아하는 걸 기억해뒀다가 챙긴다", v: 1 },
        { t: "\"너 좋아하는 것 같아\" 분위기를 말로 만든다", v: 3 },
        { t: "조용히 자리를 지키고 필요한 걸 해준다", v: 0 },
        { t: "칭찬과 관심 표현으로 티를 낸다", v: 2 }
      ]
    },
    {
      axis: "mode", q: "상대가 힘들다고 털어놓았다.",
      opts: [
        { t: "\"네 잘못 아니야\" 하고 말로 정리해준다", v: 3 },
        { t: "말없이 옆에 있어준다", v: 0 },
        { t: "들어주면서 필요한 걸 슬쩍 준비한다", v: 1 },
        { t: "물어보고 같이 얘기하면서 풀어준다", v: 2 }
      ]
    },
    {
      axis: "tone", q: "썸 대화, 내 기본 톤은?",
      opts: [
        { t: "드립과 장난으로 텐션을 올린다", v: 3 },
        { t: "티키타카 치다가 가끔 진심을 꺼낸다", v: 2 },
        { t: "무뚝뚝하게 필요한 말만 한다", v: 0 },
        { t: "차분하게 진심으로 얘기한다", v: 1 }
      ]
    },
    {
      axis: "tone", q: "상대가 \"너 나 좋아해?\"라고 장난스럽게 물었다.",
      opts: [
        { t: "\"갑자기 왜 그래 ㅋㅋ\" 하고 넘긴다", v: 1 },
        { t: "\"글쎄~?\" 하고 밀당한다", v: 2 },
        { t: "잠깐 진지하게 \"좋아하는데?\"라고 한다", v: 0 },
        { t: "\"맞아, 좋아해. 왜?\" 하고 받아친다", v: 3 }
      ]
    },
    {
      axis: "tone", q: "답장 템포로 밀당하는 편이야?",
      opts: [
        { t: "가끔 일부러 늦게 답해서 궁금하게 만든다", v: 3 },
        { t: "밀당이 어렵다. 오면 바로 답한다", v: 0 },
        { t: "상황 봐서 텐션을 조절한다", v: 2 },
        { t: "성실하게 답하되 표현은 아낀다", v: 1 }
      ]
    },
    {
      axis: "tone", q: "상대가 다른 이성과 친해 보인다.",
      opts: [
        { t: "티 안 내고 속으로만 신경 쓴다", v: 1 },
        { t: "진지하게 \"나 이거 신경 쓰여\"라고 말한다", v: 0 },
        { t: "\"아 그렇구나~\" 하고 삐진 티를 낸다", v: 2 },
        { t: "\"나 좀 서운한데?\" 하고 장난처럼 투정한다", v: 3 }
      ]
    }
  ];

  var FLIRT_TYPES = {
    "flirt-rush-talk-play": {
      key: "flirt-rush-talk-play", code: "빠르게 · 말로 · 장난", emoji: "😜", name: "드립 폭격 직진러",
      full: "웃기면서 마음도 직진하는 드립 폭격 직진러",
      tagline: "좋아하면 농담부터 쏘고, 그 농담 속에 진심을 숨기는 사람",
      chips: ["텐션 만렙", "드립 폭격", "선톡 장인"],
      summary: "마음에 들면 일단 말부터 건다. 드립과 장난으로 텐션을 올리고, 상대가 웃어주면 그게 신호라고 믿는 타입. 썸이 시작되는 속도가 빠르고, 어색한 침묵이 제일 싫다.",
      love: "먼저 톡을 보내고, 먼저 약속을 잡고, 먼저 웃긴다. 상대가 편하게 웃을 수 있게 판을 깔아주는 게 이 사람의 방식이라, 어느새 상대는 이 사람이 없는 자리를 심심해한다.",
      signals: [
        "웃긴 짤과 드립을 먼저 보내 대화를 연다.",
        "약속을 잡을 때 \"그럼 토요일 두 시?\"까지 정해서 보낸다.",
        "칭찬을 장난처럼 포장해서 \"이 정도면 나 좋아하는 거지?\"라고 한다."
      ],
      strength: "분위기를 띄우는 힘이 좋다. 상대가 부담 없이 다가올 수 있게 문을 열어주고, 썸 초반의 어색함을 제일 빨리 없애는 타입이다.",
      mine: "농담이 많아서 진심이 장난처럼 보인다. 상대는 \"이 사람은 원래 다 호의적이지 않나?\" 싶어서 내 마음을 확신하지 못하기도 한다.",
      fix: "제일 웃긴 순간 다음에, 한 번은 웃지 않고 진심으로 \"너랑 있으면 좋아\"를 말해보세요. 그 갭 하나가 관계를 바꾼다.",
      match: "새벽 장문 진심러 🌙 — 내가 텐션을 올리고, 상대가 진심으로 받아주는 조합",
      clash: "눈치 장난꾸러기 🐰 — 둘 다 장난만 치다가 아무도 고백을 안 한다",
      tip: "농담은 마음을 숨기는 기술이 아니라, 마음을 보여주는 포장지다.",
      tips: [
        "오늘 보낸 드립 다음에 \"근데 진짜 보고 싶었어\"를 한 번 붙여보기",
        "상대가 웃었던 농담을 다음에 또 꺼내서 \"너 이거 좋아했지\"라고 하기",
        "약속 잡을 때 내가 하고 싶은 걸 하나 정해서 먼저 말하기"
      ]
    },
    "flirt-rush-talk-sincere": {
      key: "flirt-rush-talk-sincere", code: "빠르게 · 말로 · 진심", emoji: "💌", name: "정면 돌파 고백러",
      full: "헷갈리게 안 하는 정면 돌파 고백러",
      tagline: "좋으면 '좋아'라고 먼저 말하는, 애매함이 제일 싫은 사람",
      chips: ["직진 고백", "말로 확실", "애매함 싫음"],
      summary: "마음이 정해지면 빨리 말한다. 돌려 말하거나 밀당하는 데 에너지를 쓰기보다, 확실하게 알려주고 상대의 대답을 듣는 쪽이 편하다. 그래서 이 사람의 썸은 길게 늘어지지 않는다.",
      love: "먼저 다가가고, 먼저 말하고, 먼저 약속을 잡는다. 상대가 망설이면 기다려주지만, 계속 애매하면 스스로 정리하고 끝낸다. 좋아하는 마음을 숨기는 데 익숙하지 않다.",
      signals: [
        "\"나 너 좋아하는 것 같아\"를 늦어도 두세 번 만남 안에 말한다.",
        "칭찬이 구체적이다. \"오늘 웃는 거 좋았다\"처럼 콕 집어 말한다.",
        "애매한 신호가 계속되면 \"나 어떻게 생각해?\"라고 직접 물어본다."
      ],
      strength: "상대가 헷갈릴 틈을 주지 않는다. 마음이 분명해서 관계의 방향이 빨리 잡히고, 서로 시간을 낭비하지 않게 만든다.",
      mine: "속도가 빠른 만큼 상대가 마음을 정리할 시간을 빼앗을 수 있다. 직진이 부담으로 느껴지는 순간이 있다.",
      fix: "고백 전에 \"요즘 나 어떻게 보여?\"를 한 번 물어보세요. 상대가 어디쯤인지 확인하면 직진이 훨씬 편안하게 닿는다.",
      match: "그림자 챙김러 🧸 — 내가 말로 확실하게 해주고, 상대가 조용히 챙겨주는 조합",
      clash: "밀당 텐션 장인 🎐 — 나는 답을 원하고 상대는 시간을 벌려 해서 서로 지친다",
      tip: "솔직함은 가장 빠른 길이다. 다만 그 길을 상대와 같이 걷는지 확인하고 걸어라.",
      tips: [
        "고백 전에 \"지금 우리 어때?\" 한 번 물어보기",
        "\"좋아한다\" 다음에 \"그래서 네 생각은?\"까지 꼭 붙이기",
        "상대가 느리면 \"기다릴게, 급하지 않아\"를 한 번 말해주기"
      ]
    },
    "flirt-rush-act-play": {
      key: "flirt-rush-act-play", code: "빠르게 · 행동 · 장난", emoji: "🐾", name: "툭툭이 스킨십러",
      full: "말보다 손이 먼저 나가는 툭툭이 스킨십러",
      tagline: "툭 치고 놀리면서 어느새 자리를 파고드는 사람",
      chips: ["장난 스킨십", "몸으로 말함", "티키타카"],
      summary: "말로 '좋아한다'고 하기보다, 옆에 앉고, 툭 치고, 같이 뭐 하자고 하는 쪽. 장난처럼 보이지만 실제로는 거리를 좁히는 계산이 깔려 있다.",
      love: "다가가는 속도는 빠른데 표현은 몸과 행동으로 한다. 같은 걸 먹고, 같은 걸 하고, 같이 있는 시간을 늘리면서 자연스럽게 '우리'를 만든다.",
      signals: [
        "말할 때 어깨나 팔을 툭 치는 장난이 늘었다.",
        "\"이거 같이 하자\"며 뭔가를 자꾸 같이 하려고 한다.",
        "상대가 다른 사람과 있어도 자연스럽게 그 자리에 끼어든다."
      ],
      strength: "어색함을 몸으로 넘긴다. 말보다 몸이 편한 사람에게는 이 방식이 제일 빠르게 통하고, 같이 있으면 리듬이 잘 맞는다.",
      mine: "장난이 스킨십으로 이어지다 보면 상대가 \"나를 이렇게 대하는 게 다 호의인가?\" 싶어 한다. 말로 한 번은 확인을 해줘야 한다.",
      fix: "\"장난치는 거 좋아하는데, 나 너 좋아해서 그러는 거야\"를 한 번은 말로 꺼내보세요. 길게 할 필요 없다.",
      match: "눈치 장난꾸러기 🐰 — 둘 다 장난으로 시작해서 텐션이 잘 맞는다. 대신 고백은 한 명이 해야 한다",
      clash: "새벽 장문 진심러 🌙 — 나는 몸으로, 상대는 글로 표현해서 서로 신호를 못 읽는다",
      tip: "몸으로 하는 표현은 빠르다. 대신 말로 확인해주는 순간 그게 진심이 된다.",
      tips: [
        "다음에 만날 때 \"나 너랑 있으면 편해\"를 말로 한 번",
        "장난으로 넘긴 말 중 하나를 진지하게 다시 꺼내보기",
        "같이 하고 싶은 걸 하나 정해서 날짜까지 잡아보기"
      ]
    },
    "flirt-rush-act-sincere": {
      key: "flirt-rush-act-sincere", code: "빠르게 · 행동 · 진심", emoji: "🧣", name: "다 갖다 주는 챙김 돌격대",
      full: "말은 아끼고 손은 빠른 챙김 돌격대",
      tagline: "좋아하면 말보다 먼저 손과 발이 나가는 사람",
      chips: ["행동 직진", "말은 아낌", "챙김 만렙"],
      summary: "마음이 생기면 망설임 없이 챙긴다. 다만 그 과정을 설명하지 않아서, 상대는 다 받고 나서야 '혹시 이 사람이 나를 좋아하나?' 하고 알아챈다.",
      love: "먼저 다가가되 조용히 다가간다. 데리러 가고, 챙겨주고, 필요한 걸 미리 준비한다. 말은 짧은데 속도는 빠른, 앞뒤가 안 맞는 것 같은 타입.",
      signals: [
        "상대가 말한 사소한 걸 다음 만남에 이미 준비해 온다.",
        "\"내가 갈게\", \"내가 할게\"가 대화에 자주 나온다.",
        "좋아한다고 말한 적은 없는데 만나는 빈도는 확실히 늘었다."
      ],
      strength: "믿음이 간다. 말이 아니라 행동으로 증명하기 때문에, 한 번 신뢰를 얻으면 관계가 단단하게 간다.",
      mine: "설명을 안 하니 상대는 호의인지 애정인지 헷갈린다. 잘해주다가 갑자기 힘들어지면 \"왜 이제는 안 해줘?\"가 될 수 있다.",
      fix: "챙긴 다음에 한마디를 붙이세요. \"너라서 챙기는 거야\" 한 문장이면 행동이 애정으로 번역된다.",
      match: "밀당 텐션 장인 🎐 — 내가 확실한 행동으로 받쳐주고, 상대가 분위기를 만들어주는 조합",
      clash: "정면 돌파 고백러 💌 — 상대는 말을 듣고 싶은데 나는 계속 행동만 해서 답답해진다",
      tip: "행동은 이미 고백이다. 다만 상대가 그 언어를 못 읽을 수 있으니 통역을 한 번 해줘라.",
      tips: [
        "챙겨준 다음 \"너라서 하는 거야\" 한마디",
        "\"나 너한테 관심 있어\"를 문자로라도 한 번",
        "받는 것도 연습하기. 상대가 해주면 고맙다고 말로 표현하기"
      ]
    },
    "flirt-slow-talk-play": {
      key: "flirt-slow-talk-play", code: "천천히 · 말로 · 장난", emoji: "🎐", name: "밀당 텐션 장인",
      full: "답장 템포로 설렘을 만드는 밀당 텐션 장인",
      tagline: "궁금하게 만드는 게 제일 큰 무기인 사람",
      chips: ["밀당 고수", "템포 조절", "궁금하게"],
      summary: "마음은 있는데 다 보여주지 않는다. 속도를 조절하고, 가끔 한 발 물러서고, 그 여백으로 상대가 먼저 궁금해하게 만든다. 티키타카의 리듬을 아는 타입.",
      love: "먼저 다가가기보다 상대가 다가오게 만든다. 대화는 재밌게 이끌지만 결정적인 순간엔 살짝 비켜서고, 상대가 마음을 표현하면 그때 웃으면서 받아준다.",
      signals: [
        "답장이 빠를 때와 느릴 때가 분명히 갈린다.",
        "\"너 나 좋아해?\" 같은 질문에 바로 답하지 않고 웃는다.",
        "약속은 잡아주지만 다음 약속은 상대가 잡게 한다."
      ],
      strength: "설렘의 리듬을 안다. 지루할 틈을 주지 않고, 관계가 너무 빨리 식지 않게 온도를 유지한다.",
      mine: "여백이 길어지면 상대는 \"관심 없나?\" 결론을 내린다. 밀당은 언제 멈출지가 진짜 실력이다.",
      fix: "마음이 정해졌으면 한 번은 밀당을 내려놓으세요. \"나 너 좋아해, 장난 아니야\"가 그다음 설렘을 훨씬 크게 만든다.",
      match: "드립 폭격 직진러 😜 — 내 템포에 상대의 텐션이 맞물리면 제일 재밌는 조합",
      clash: "정면 돌파 고백러 💌 — 상대는 답을 원하고 나는 시간을 벌어서 결국 서로 지친다",
      tip: "밀당은 설렘을 만드는 기술이지만, 진심까지 밀면 관계가 끊긴다.",
      tips: [
        "밀당을 멈출 지점을 미리 정해두기 (예: 세 번째 만남)",
        "상대가 진지하게 물으면 그때는 바로 답하기",
        "장난으로 넘긴 말 뒤에 \"반은 진심이야\" 한마디 붙이기"
      ]
    },
    "flirt-slow-talk-sincere": {
      key: "flirt-slow-talk-sincere", code: "천천히 · 말로 · 진심", emoji: "🌙", name: "새벽 장문 진심러",
      full: "낮엔 조용하고 새벽엔 길게 열리는 새벽 장문 진심러",
      tagline: "마음을 정리해서 글로 보내는 사람",
      chips: ["장문 러버", "새벽 감성", "신중한 진심"],
      summary: "썸 초반엔 조심스럽고 말수가 적다. 그런데 밤이 되면 마음이 길게 열려서, 낮에 못 한 말을 정리해서 보낸다. 표현은 느리지만 깊다.",
      love: "상대의 말 한마디를 오래 곱씹고, 답장을 세 번 고쳐 쓴다. 먼저 다가가기보다 확신이 들 때까지 기다리고, 확신이 들면 긴 글로 마음을 전한다.",
      signals: [
        "낮에는 짧게 답하다가 새벽에 갑자기 긴 메시지를 보낸다.",
        "상대가 했던 말을 며칠 뒤에 정확히 기억하고 꺼낸다.",
        "고백은 말보다 글이나 편지 쪽이 편하다."
      ],
      strength: "진심이 깊어서 쉽게 흔들리지 않는다. 한 번 마음을 열면 오래 가고, 상대도 그 무게를 느낀다.",
      mine: "느린 속도가 무관심으로 보인다. 상대가 이미 마음을 접은 뒤에야 고백이 도착하는 일이 생긴다.",
      fix: "완성된 문장을 기다리지 말고, 지금 느낌 그대로 한 줄만 보내세요. \"오늘 네 생각 많이 났어\"면 충분하다.",
      match: "드립 폭격 직진러 😜 — 상대가 문을 열어주면 내 진심이 제대로 닿는 조합",
      clash: "밀당 텐션 장인 🎐 — 둘 다 속을 안 보여서 아무 일도 일어나지 않는다",
      tip: "긴 편지보다, 그날의 한 줄이 더 빨리 닿을 때가 많다.",
      tips: [
        "고쳐 쓰지 말고 한 줄만 보내보기",
        "낮에 \"지금 네 생각 났어\"를 짧게 보내기",
        "좋아하는 마음을 정리한 메모를 언젠가 한 번 보여주기"
      ]
    },
    "flirt-slow-act-play": {
      key: "flirt-slow-act-play", code: "천천히 · 행동 · 장난", emoji: "🐰", name: "눈치 장난꾸러기",
      full: "티 안 나게 놀리면서 혼자 설레는 눈치 장난꾸러기",
      tagline: "장난은 많은데 고백은 못 하는 사람",
      chips: ["눈치 만렙", "티 안 냄", "혼자 설렘"],
      summary: "상대 기분은 누구보다 잘 읽는다. 장난으로 거리를 좁히긴 하는데, 정작 마음이 드러날까 봐 한 발 물러선다. 겉으로는 제일 편한 사람, 속으로는 제일 설레는 사람.",
      love: "같이 웃고 놀지만 결정적인 말은 못 한다. 상대가 다른 사람과 잘 지내면 장난으로 툭툭 던지고, 집에 와서 혼자 그 대화를 다시 읽는다.",
      signals: [
        "상대에게만 장난이 많고, 다른 사람에게는 무난하다.",
        "상대가 좋아하는 걸 조용히 기억해뒀다가 슬쩍 꺼낸다.",
        "고백할 타이밍을 몇 번이나 놓치고 집에 와서 후회한다."
      ],
      strength: "상대를 편하게 한다. 부담 없이 다가가서 친해지고, 그 과정에서 자연스럽게 신뢰를 쌓는다.",
      mine: "친구로만 남을 위험이 크다. 상대는 장난을 호의로만 읽고 넘어갈 수 있다.",
      fix: "장난 한 번 뒤에 진심 한 번. \"너랑 이렇게 노는 거 좋아. 근데 진짜 좋아하는 거야\"를 한 번은 꺼내세요.",
      match: "툭툭이 스킨십러 🐾 — 장난 텐션이 맞아서 편하고, 상대가 먼저 다가와 준다",
      clash: "밀당 텐션 장인 🎐 — 둘 다 속을 안 보여서 영원히 친구로 끝난다",
      tip: "눈치가 빠른 건 능력이다. 그 능력을 나를 위해서도 한 번 써봐라.",
      tips: [
        "장난 다음에 \"농담 아니야\"를 한 번 붙이기",
        "좋아하는 이유를 하나 정해서 말해보기",
        "상대가 다른 사람과 있을 때의 내 기분을 솔직하게 말해보기"
      ]
    },
    "flirt-slow-act-sincere": {
      key: "flirt-slow-act-sincere", code: "천천히 · 행동 · 진심", emoji: "🧸", name: "그림자 챙김러",
      full: "아무도 모르게 제일 오래 챙기는 그림자 챙김러",
      tagline: "티 안 내고 조용히 곁을 지키는 사람",
      chips: ["은근한 다정", "조용한 관찰", "오래 가는"],
      summary: "마음을 크게 표현하지 않는다. 대신 상대가 필요한 순간에 정확히 그 자리에 있다. 좋아한다는 말 대신, 기억하고 챙기는 걸로 말한다.",
      love: "상대의 말투, 좋아하는 것, 컨디션을 다 기억한다. 먼저 다가가기보다 곁에서 기다리고, 상대가 힘들 때 조용히 힘이 되어준다.",
      signals: [
        "상대가 좋아한다고 했던 걸 한참 뒤에 준비해 온다.",
        "힘들어 보이면 말없이 옆에 있거나 필요한 걸 해준다.",
        "좋아하는 티는 안 내는데, 상대 이야기만 하면 표정이 달라진다."
      ],
      strength: "오래 간다. 요란하지 않은 다정함이 쌓여서, 상대는 어느 순간 '이 사람이 없으면 안 될 것 같다'를 느낀다.",
      mine: "너무 조용해서 마음이 전달되지 않는다. 잘해주는 사람으로만 남고 연인으로 넘어가지 못할 수 있다.",
      fix: "챙긴 것에 한 문장만 붙이세요. \"너는 그냥 지나칠 거 알아서 내가 챙겼어\"처럼 이유를 말해주면 마음이 보인다.",
      match: "정면 돌파 고백러 💌 — 상대가 내 마음을 말로 꺼내주면 제일 편한 조합",
      clash: "밀당 텐션 장인 🎐 — 둘 다 표현을 아껴서 관계가 조용히 멀어진다",
      tip: "조용한 마음도 소리는 낸다. 다만 상대가 들을 수 있는 크기로 말해야 한다.",
      tips: [
        "챙겨준 것에 이유를 한 줄 붙이기",
        "\"요즘 너한테 자꾸 신경 쓰여\" 한 번 말해보기",
        "상대가 좋아하는 걸 같이 해보자고 먼저 제안하기"
      ]
    }
  };

  function flirtHigh(sum, last) {
    return sum > 6 || (sum === 6 && last >= 2);
  }

  function flirtTeaseLevel(pct) {
    return pct >= 78 ? "티 안 낼 생각이 없는 편"
      : pct >= 58 ? "슬쩍 티가 나는 편"
        : pct >= 38 ? "알아채면 알아채는 편"
          : pct >= 20 ? "은근하게 스며드는 편"
            : "비밀 작전급으로 티가 안 나는 편";
  }

  function flirtCompute(answers) {
    var axes = {
      pace: { sum: 0, last: 0 },
      mode: { sum: 0, last: 0 },
      tone: { sum: 0, last: 0 }
    };
    FLIRT_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      a.sum += o.v;
      a.last = o.v;
    });

    var paceHigh = flirtHigh(axes.pace.sum, axes.pace.last);
    var modeHigh = flirtHigh(axes.mode.sum, axes.mode.last);
    var toneHigh = flirtHigh(axes.tone.sum, axes.tone.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var pacePct = pct(axes.pace.sum);
    var modePct = pct(axes.mode.sum);
    var tonePct = pct(axes.tone.sum);
    var tease = CL.clamp(R((axes.pace.sum * 2 + axes.mode.sum * 2 + axes.tone.sum) / 60 * 100), 0, 100);

    var key = "flirt-" + (paceHigh ? "rush" : "slow") + "-" + (modeHigh ? "talk" : "act") + "-" + (toneHigh ? "play" : "sincere");
    var type = FLIRT_TYPES[key];

    return {
      kind: "single",
      testId: "flirt",
      hero: {
        label: "나의 플러팅 무드",
        emoji: type.emoji,
        title: type.name,
        value: String(tease),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "티나는 지수 " + tease + "% · " + flirtTeaseLevel(tease),
          body: type.summary
        },
        {
          type: "bars", title: "내 플러팅 세 축",
          items: [
            { label: "다가가는 속도", pct: pacePct, desc: paceHigh ? "먼저 말 걸고 먼저 약속을 잡는 편이에요" : "상대 반응을 보며 천천히 거리를 좁혀요" },
            { label: "표현 수단", pct: modePct, desc: modeHigh ? "좋으면 말과 칭찬으로 확실하게 전해요" : "말보다 챙기고 해주는 걸로 보여줘요" },
            { label: "대화 톤", pct: tonePct, desc: toneHigh ? "드립과 장난으로 텐션을 올려요" : "진심과 담백함으로 차분하게 다가가요" }
          ]
        },
        { type: "text", title: "썸 시작할 때 이래요", body: type.love },
        { type: "list", title: "내 플러팅 시그널", items: type.signals },
        { type: "callout", title: "이 무기의 진짜 힘", tone: "good", body: type.strength },
        { type: "callout", title: "지뢰밭", tone: "warn", body: type.mine },
        { type: "text", title: "처방전", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "썸에서 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        kicker: "플러팅 무드 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["티나는 지수 " + tease + "%"].concat(type.chips),
        value: String(tease),
        valueSuffix: "%",
        bars: [
          { label: "다가가는 속도", pct: pacePct },
          { label: "표현 수단", pct: modePct },
          { label: "대화 톤", pct: tonePct }
        ]
      },
      type: type,
      pacePct: pacePct,
      modePct: modePct,
      tonePct: tonePct,
      tease: tease
    };
  }

  var FLIRT = {
    id: "flirt",
    title: "플러팅 무드 테스트",
    short: "플러팅 유형 테스트",
    subtitle: "좋아하는 사람 앞에서 나는 어떤 모드?",
    desc: "요즘 도는 플러팅 유형 테스트. 12가지 썸 장면에 답하면 다가가는 속도·표현 수단·대화 톤 세 축으로 정면 돌파 고백러부터 그림자 챙김러까지 8가지 플러팅 무드가 나와요.",
    emoji: "💘",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: FLIRT_QUESTIONS,
    compute: flirtCompute
  };

  /* ─────────────────────────────────────────────
     9) 연애 호구력 테스트
     축 3개(퍼주기·참기·주도권) × 각 4문항 → 8유형
     높을수록 = 더 퍼줌 · 더 참음 · 주도권을 내가 쥠
     호구력 = 퍼주기 45% + 참기 35% + (주도권 낮음) 20%
  ───────────────────────────────────────────── */
  var HOGU_QUESTIONS = [
    {
      axis: "give", q: "데이트 계산, 요즘 우리는?",
      opts: [
        { t: "내가 먼저 카드 꺼내는 편이에요", v: 3 },
        { t: "번갈아 내지만 내가 조금 더 내요", v: 2 },
        { t: "번갈아 딱 맞게 내요", v: 1 },
        { t: "요즘은 상대가 대부분 내요", v: 0 }
      ]
    },
    {
      axis: "give", q: "연인이 「이거 갖고 싶다」고 말했다.",
      opts: [
        { t: "몰래 사서 이벤트처럼 준다", v: 3 },
        { t: "생일·기념일 맞춰서 사준다", v: 2 },
        { t: "마음은 있는데 가격 보면 망설여진다", v: 1 },
        { t: "「사고 싶다니 다행이다」 하고 넘긴다", v: 0 }
      ]
    },
    {
      axis: "give", q: "내 주말 계획에 연인 일정이 끼어들면?",
      opts: [
        { t: "내 계획은 미루고 상대에게 맞춘다", v: 3 },
        { t: "중요한 약속 아니면 바꾼다", v: 2 },
        { t: "반반 섞어서 조정한다", v: 1 },
        { t: "내 계획 먼저, 상대는 그다음", v: 0 }
      ]
    },
    {
      axis: "give", q: "연인이 「오늘 힘든데 좀 와줄래?」라고 한다.",
      opts: [
        { t: "하는 일 다 제쳐두고 달려간다", v: 3 },
        { t: "일정 조정해서 최대한 간다", v: 2 },
        { t: "상황 봐서 가능한 선에서 간다", v: 1 },
        { t: "전화로 들어주고 다음에 본다", v: 0 }
      ]
    },
    {
      axis: "hold", q: "연인이 30분 늦는데 연락도 없었다.",
      opts: [
        { t: "「괜찮아」 하고 속으로 삭힌다", v: 3 },
        { t: "웃으며 넘기는데 표정에 다 나온다", v: 2 },
        { t: "왜 연락이 없었는지 말로 한다", v: 1 },
        { t: "서운하다고 바로 말한다", v: 0 }
      ]
    },
    {
      axis: "hold", q: "연인 친구들이 나를 놀리는 농담을 했다.",
      opts: [
        { t: "웃으며 넘기고 집에 와서 혼자 생각한다", v: 3 },
        { t: "그 자리에선 웃고 나중에 말한다", v: 2 },
        { t: "「그건 좀 별로였어」 하고 그 자리에서 말한다", v: 1 },
        { t: "표정이 굳고 바로 말한다", v: 0 }
      ]
    },
    {
      axis: "hold", q: "연인이 약속을 미룬 게 이번이 세 번째다.",
      opts: [
        { t: "세 번이면… 그래도 이해한다", v: 3 },
        { t: "서운한데 말하면 싸울까 봐 넘긴다", v: 2 },
        { t: "이번엔 좀 서운하다고 말한다", v: 1 },
        { t: "더는 안 된다고 선을 긋는다", v: 0 }
      ]
    },
    {
      axis: "hold", q: "내가 하고 싶은 데이트와 상대 취향이 갈렸다.",
      opts: [
        { t: "그럼 상대가 하고 싶은 걸로 한다", v: 3 },
        { t: "지금은 맞춰주고 다음에 내 걸로 하자고 한다", v: 2 },
        { t: "번갈아 하자고 제안한다", v: 1 },
        { t: "이번엔 내가 하고 싶다고 한다", v: 0 }
      ]
    },
    {
      axis: "lead", q: "이번 주말 뭐 할지, 누가 정해?",
      opts: [
        { t: "내가 코스까지 다 정해서 데려간다", v: 3 },
        { t: "내가 몇 개 추려서 상대가 고른다", v: 2 },
        { t: "번갈아 정한다", v: 1 },
        { t: "상대가 정해오면 그대로 따라간다", v: 0 }
      ]
    },
    {
      axis: "lead", q: "우리 관계에서 결정권은?",
      opts: [
        { t: "내가 정하고 상대가 따라오는 편", v: 3 },
        { t: "큰일은 내가, 작은 건 같이", v: 2 },
        { t: "큰일은 같이, 작은 건 상대", v: 1 },
        { t: "거의 다 상대가 정한다", v: 0 }
      ]
    },
    {
      axis: "lead", q: "다툰 뒤 화해 방식은?",
      opts: [
        { t: "내 방식대로 정리하자고 한다", v: 3 },
        { t: "둘 다 편한 방식을 찾자고 한다", v: 2 },
        { t: "상대가 원하는 방식으로 푼다", v: 1 },
        { t: "상대가 풀어주면 풀린다", v: 0 }
      ]
    },
    {
      axis: "lead", q: "연인이 내 옷·머리·말투에 조언을 한다.",
      opts: [
        { t: "내 스타일은 내가 정한다고 말한다", v: 3 },
        { t: "들어보고 내가 결정한다", v: 2 },
        { t: "하라는 대로 한두 개는 바꾼다", v: 1 },
        { t: "그냥 다 바꾼다. 싸우기 싫어서", v: 0 }
      ]
    }
  ];

  var HOGU_TYPES = {
    "hogu-legend": {
      key: "hogu-legend", code: "퍼줌 · 참음 · 맡김", emoji: "🐃", name: "전설의 흑우",
      full: "다 퍼주고 다 참고 결정까지 맡기는 전설의 흑우",
      tagline: "사랑 앞에서는 지갑도 시간도 내 선도 다 열려 있는 사람",
      chips: ["호구력 만렙", "다 퍼줌", "결정은 네가"],
      summary: "돈도 시간도 마음도 아끼지 않아요. 상대가 좋아하면 나도 좋고, 상대가 편하면 그게 제일 편해요. 문제는 그게 상대에게는 「이 사람은 다 해줘도 되겠다」로 읽힌다는 거예요.",
      scene: "상대가 힘들다 하면 일정부터 비우고, 데이트 코스도 상대 취향으로 짜고, 계산도 자연스럽게 내가 해요. 싸운 다음엔 거의 내가 먼저 미안하다고 하죠.",
      signals: [
        "연인에게 쓴 돈은 세어본 적이 없어요",
        "서운해도 「괜찮아」로 넘기고 혼자 삭혀요",
        "「뭐 먹을까?」 물으면 늘 「네가 먹고 싶은 거」라고 해요"
      ],
      mine: "다 해주는 게 사랑이라고 믿다 보면, 어느 날 「나만 이렇게 하는 것 같다」가 한꺼번에 터져요. 상대는 그때까지 아무 문제 없는 줄 알죠.",
      fix: "한 번은 「오늘은 내가 고를게」를 연습해 보세요. 다정함은 유지하되, 내가 원하는 걸 한 가지만 말해도 관계가 훨씬 건강해져요.",
      match: "조용한 실세 🕵️ — 내 다정함을 받아주면서 판은 짜주는 조합",
      clash: "철벽 냉장고 🧊 — 내가 다 주면 상대는 다 받기만 해서 결국 내가 지쳐요",
      tips: [
        "이번 데이트는 내가 먹고 싶은 걸 먼저 말해보기",
        "서운한 것 하나를 「괜찮아」 대신 말로 꺼내기",
        "이번 주에 나만을 위한 지출 하나 하기"
      ],
      tip: "호구가 아니라 정이 많은 거예요. 다만 그 정에 나도 넣어주세요."
    },
    "hogu-steward": {
      key: "hogu-steward", code: "퍼줌 · 참음 · 쥠", emoji: "🧸", name: "다정한 총무",
      full: "다 챙기고 다 참는데 판은 내가 짜는 다정한 총무",
      tagline: "챙길 건 다 챙기고, 결정도 내가 하는 사람",
      chips: ["챙김 만렙", "판 짜는 사람", "속은 다정"],
      summary: "돈도 시간도 아끼지 않는데, 데이트 코스부터 여행 일정까지 내가 정해요. 상대는 편하게 놀기만 하면 되죠. 참는 것도 잘해서 겉보기엔 완벽한데, 속으로는 조금씩 피로가 쌓여요.",
      scene: "예약도 내가 하고, 짐도 내가 챙기고, 갈등도 내 방식대로 정리해요. 상대는 「알아서 다 해주니까 편하다」고 말하죠.",
      signals: [
        "여행 계획표를 내가 다 짜서 보내요",
        "서운한 게 있어도 「내가 맞춰주면 되지」 하고 넘겨요",
        "상대가 「넌 안 힘들어?」 물으면 「괜찮아」라고 해요"
      ],
      mine: "다 해주는데 결정도 내가 하면, 상대는 점점 「생각하는 사람」이 아니게 돼요. 어느 순간 나만 일하는 관계가 되고, 그게 제일 큰 함정이에요.",
      fix: "결정 하나를 일부러 넘겨보세요. 「이번 주말은 네가 정해봐」 한마디가 관계의 균형을 바꿔요. 참는 것도 24시간 안에 한 번은 꺼내는 게 좋아요.",
      match: "전설의 흑우 🐃 — 내가 끌고 가고 상대가 다 받아주는, 서로 편한 조합",
      clash: "철벽 냉장고 🧊 — 둘 다 판을 쥐려 해서 부딪혀요",
      tips: [
        "이번 주말 계획은 상대에게 맡겨보기",
        "참고 있던 서운함 하나를 가볍게 꺼내기",
        "내가 대접받는 날을 한 번 만들어보기"
      ],
      tip: "다 해주는 사람도, 가끔은 받는 연습이 필요해요."
    },
    "hogu-sweet": {
      key: "hogu-sweet", code: "퍼줌 · 말함 · 맡김", emoji: "🎁", name: "솔직 다정러",
      full: "다 퍼주면서 서운하면 서운하다고 말하는 솔직 다정러",
      tagline: "다 해주지만, 삐친 건 삐쳤다고 말하는 사람",
      chips: ["퍼주는 편", "할 말은 함", "삐짐 없음"],
      summary: "상대에게 아낌없이 주지만, 서운한 건 그날 안에 말해요. 그래서 관계가 깔끔하고 오래가요. 다만 결정은 상대에게 맡기는 편이라, 끝까지 양보하는 순간이 있어요.",
      scene: "데이트는 상대가 원하는 걸로 하고, 대신 「오늘은 네가 늦어서 서운했어」는 꼭 말해요. 싸워도 길게 안 끌죠.",
      signals: [
        "「네가 하고 싶은 거 해」 하고 내 취향은 뒤로 미뤄요",
        "서운한 건 웃으면서 바로 말해요",
        "결정은 상대에게 맡기지만, 불만은 숨기지 않아요"
      ],
      mine: "말은 하는데 결정은 계속 넘기다 보면, 내가 뭘 좋아하는지 상대가 모르게 돼요. 서운함보다 「내 취향」을 말하는 게 더 필요해요.",
      fix: "서운함만 말하지 말고 원하는 것도 같이 말해보세요. 「이번엔 내가 고른 데 가자」가 훨씬 잘 들려요.",
      match: "조용한 실세 🕵️ — 내 솔직함을 받아주고 결정까지 해주는 조합",
      clash: "철벽 냉장고 🧊 — 내가 맞춰주는데 상대는 자기 자리만 지켜서 서운해져요",
      tips: [
        "서운함 말한 다음에 「대신 이건 해줘」까지 붙이기",
        "내가 좋아하는 데이트 하나를 구체적으로 말해보기",
        "상대가 정해오면 「고마워, 좋아」를 말로 표현하기"
      ],
      tip: "말하는 다정함은 관계를 오래 살아있게 해요."
    },
    "hogu-captain": {
      key: "hogu-captain", code: "퍼줌 · 말함 · 쥠", emoji: "🎩", name: "퍼주는 대장",
      full: "다 챙기고 할 말은 하고 판까지 짜는 퍼주는 대장",
      tagline: "아낌없이 주지만, 내 말은 틀리지 않았다고 믿는 사람",
      chips: ["통 큰 리더", "할 말은 함", "결정 빠름"],
      summary: "호구가 아니라 리더 쪽에 가까운 타입이에요. 돈도 시간도 아끼지 않고, 서운하면 말하고, 결정도 내가 해요. 주는 만큼 내 기준도 분명하죠.",
      scene: "맛집도 내가 찾고, 상대가 싫어하면 다른 걸로 바로 바꿔줘요. 대신 내 기준에 어긋나면 그 자리에서 말해요.",
      signals: [
        "내가 낸 것도 많은데, 기분 나쁜 건 못 참고 말해요",
        "상대가 「너무 세게 말해」 한다는 말을 들어본 적 있어요",
        "주면서도 내 기준은 꺾지 않아요"
      ],
      mine: "퍼주는 데다 말까지 세면, 상대는 사랑이 아니라 통제로 느낄 수 있어요. 잘해준 만큼 요구하는 것처럼 보이는 순간이 위험해요.",
      fix: "말을 꺼내기 전에 「이건 내 바람이야」를 붙여보세요. 같은 말도 훨씬 부드럽게 들려요.",
      match: "전설의 흑우 🐃 — 내가 끌고 가는 만큼 상대가 편하게 따라와 주는 조합",
      clash: "조용한 실세 🕵️ — 둘 다 결정권을 놓지 않아서 조용히 힘겨루기 해요",
      tips: [
        "지적 대신 부탁으로 말해보기 (「~해줄래?」)",
        "상대가 정한 것에 한 번은 그냥 따르기",
        "잘해준 걸 말로 요구하지 않기"
      ],
      tip: "주는 사람이 가장 조심할 건, 그 마음을 계산서로 쓰지 않는 거예요."
    },
    "hogu-candle": {
      key: "hogu-candle", code: "맞춤 · 참음 · 맡김", emoji: "🕯️", name: "다 태우는 양초",
      full: "돈은 안 쓰는데 마음은 다 태우는 양초",
      tagline: "지갑은 지키면서 마음은 다 내어주는 사람",
      chips: ["정신적 호구", "맞춤형", "감정 노동"],
      summary: "계산은 잘 안 하는데, 시간과 감정은 다 내어줘요. 상대의 기분을 먼저 살피고, 하고 싶은 걸 다 접고, 결정도 다 맡겨요. 물질은 안 퍼주는데 마음은 과하게 퍼주는 타입이에요.",
      scene: "상대가 힘들다 하면 밤새 들어주고, 내 취향은 늘 뒤로 미뤄요. 돈은 안 쓰지만 같이 있는 시간은 전부 상대 중심으로 짜요.",
      signals: [
        "상대 기분이 안 좋으면 하루 종일 마음이 무거워요",
        "「네가 좋으면 나도 좋아」가 입버릇이에요",
        "결정이 필요할 때 「네가 정해」라고 하고 눈치를 봐요"
      ],
      mine: "돈을 안 쓰니까 주는 게 없는 것 같아서, 시간과 감정을 더 퍼줘요. 그런데 상대는 그게 다정인지 애정인지 모른 채 받기만 하죠.",
      fix: "내 시간은 아껴도 돼요. 대신 「지금 이거는 나한테 중요해」를 말해보세요. 감정도 내 것을 남겨두는 연습이 필요해요.",
      match: "퍼주는 대장 🎩 — 내가 맞춰주는 부분을 상대가 확실하게 채워주는 조합",
      clash: "철벽 냉장고 🧊 — 내가 마음을 다 주는데 상대는 선만 그어서 제일 지쳐요",
      tips: [
        "상대 기분을 살피기 전에 내 기분부터 적어보기",
        "이번 데이트 하나는 내가 정해보기",
        "들어주는 데도 시간을 정해두기 (예: 30분)"
      ],
      tip: "마음을 태우는 건 사랑이 아니라 소모일 때가 있어요."
    },
    "hogu-hidden": {
      key: "hogu-hidden", code: "아낌 · 참음 · 쥠", emoji: "🕵️", name: "조용한 실세",
      full: "참는 척하면서 판은 내가 짜는 조용한 실세",
      tagline: "호구처럼 보이는데, 실은 관계의 방향을 다 쥐고 있는 사람",
      chips: ["숨은 실세", "알뜰함", "결정권 쥠"],
      summary: "겉으론 잘 참고 맞춰주는 것 같은데, 큰 결정은 다 내가 해요. 돈은 크게 안 쓰지만 필요한 데는 쓰고, 선은 조용히 지키죠. 호구력 검사에서 의외로 낮게 나오는 타입이에요.",
      scene: "상대가 원하는 데를 가는 것 같지만, 최종 선택은 내가 해요. 서운한 건 참다가도 결정적인 순간에 정확히 꺼내죠.",
      signals: [
        "「다 너 좋으라고」 하면서 실제로는 내가 원하는 방향으로 정리돼 있어요",
        "싸울 것 같으면 참지만, 결정은 안 놓아요",
        "돈은 안 크게 쓰는데 같이 쓰는 돈엔 계산이 있어요"
      ],
      mine: "참는 척하다가 결정만 쥐고 있으면, 상대는 나중에 「이 사람이 나를 쥐고 있네」 하고 느껴요. 신뢰가 조용히 깎여요.",
      fix: "흘려 넘긴 서운함을 쌓아두지 말고, 결정에 대해서도 「나는 이렇게 생각해」를 먼저 말해보세요. 투명함이 무기예요.",
      match: "전설의 흑우 🐃 — 내가 판을 짜고 상대가 다 받아주는, 제일 편한 조합",
      clash: "퍼주는 대장 🎩 — 결정권을 서로 놓지 않아서 은근히 힘들어요",
      tips: [
        "결정한 이유를 상대에게 한 번 설명하기",
        "참고 있던 것 하나를 그날 말로 꺼내기",
        "상대가 정하게 해보고 그대로 따라가기"
      ],
      tip: "판을 짜는 게 나쁜 건 아니에요. 다만 같이 짜야 오래가요."
    },
    "hogu-cool": {
      key: "hogu-cool", code: "아낌 · 말함 · 맡김", emoji: "🫥", name: "쿨한 방관러",
      full: "연애는 하는데 판은 네가 짜는 쿨한 방관러",
      tagline: "안 퍼주고, 안 참고, 결정도 상대에게 — 그런데 왜 자꾸 미안해지는 사람",
      chips: ["마이페이스", "호구력 제로", "애매한 무관심"],
      summary: "돈도 시간도 아끼고, 서운하면 말하고, 결정은 상대에게 맡겨요. 호구력은 제일 낮은데, 그래서 상대가 자꾸 「나만 좋아하는 것 같다」고 느껴요.",
      scene: "약속은 상대가 잡고, 데이트 코스도 상대가 짜요. 나는 따라가고, 싫은 건 싫다고 말해요. 편하긴 한데 어딘가 애매하죠.",
      signals: [
        "「어디 갈지 정해줘」가 늘 내 대답이에요",
        "서운한 건 말하는데, 먼저 챙기는 건 잘 안 해요",
        "연애에 쓰는 시간과 돈이 딱 정해져 있어요"
      ],
      mine: "호구력이 낮은 게 자랑은 아니에요. 상대는 계속 다 하는데 나는 받고 판단만 하면, 관계의 온도가 조용히 식어요.",
      fix: "먼저 해보는 연습 하나만 하세요. 데이트 하나 잡고, 상대가 좋아하는 걸 하나 기억해서 준비해보면 온도가 확 달라져요.",
      match: "다정한 총무 🧸 — 상대가 판을 짜고 내가 따라가면 서로 편한 조합",
      clash: "전설의 흑우 🐃 — 상대가 다 주다가 결국 지쳐서 떠나요",
      tips: [
        "이번 주 데이트는 내가 잡아보기",
        "상대가 좋아하는 걸 하나 기억해서 챙겨주기",
        "「고마워」를 하루 세 번 말해보기"
      ],
      tip: "호구력이 낮은 건 괜찮아요. 다만 애정은 한 번씩 먼저 꺼내야 보여요."
    },
    "hogu-fridge": {
      key: "hogu-fridge", code: "아낌 · 말함 · 쥠", emoji: "🧊", name: "철벽 냉장고",
      full: "내 선이 제일 선명한 철벽 냉장고",
      tagline: "호구력 0%. 줄 건 주고, 안 줄 건 안 주는 사람",
      chips: ["선명한 선", "자기중심", "호구력 제로"],
      summary: "아낄 건 아끼고, 서운하면 바로 말하고, 결정도 내가 해요. 호구력 테스트에서 가장 낮게 나오는 타입이지만, 이 단단함이 관계를 지켜주기도 해요. 다만 너무 차가워 보이면 상대가 문 앞에서 망설여요.",
      scene: "데이트는 반반, 서운한 건 그 자리에서 말하고, 결정도 내가 해요. 상대는 「이 사람은 흔들리지 않네」라고 느껴요.",
      signals: [
        "계산은 정확하게, 서운한 건 바로 말해요",
        "「나도 이건 못 해줘」를 부담 없이 말해요",
        "내 시간과 돈은 내가 정한 만큼만 써요"
      ],
      mine: "선이 너무 선명하면 상대는 다가갈 틈을 못 찾아요. 사랑은 계산이 아니라서, 조금은 손해 보는 자리가 필요해요.",
      fix: "한 달에 한 번은 이유 없이 퍼줘보세요. 상대가 좋아하는 걸 미리 준비하거나, 먼저 안아주는 것만으로도 충분해요.",
      match: "솔직 다정러 🎁 — 내 단단함을 받아주면서 온기를 채워주는 조합",
      clash: "전설의 흑우 🐃 — 상대만 계속 주다가 「나만 손해」가 돼요",
      tips: [
        "이유 없이 먼저 챙겨보기 (작은 거면 충분해요)",
        "말로 「좋아한다」를 한 번 꺼내기",
        "서운함을 말할 때 온도 한 단계 낮추기"
      ],
      tip: "단단한 건 좋아요. 다만 문을 잠그지는 마세요."
    }
  };

  function hoguHigh(sum, last) {
    return sum > 6 || (sum === 6 && last >= 2);
  }

  function hoguLevel(pct) {
    return pct >= 82 ? "흑우 등극"
      : pct >= 62 ? "호구력 상당"
        : pct >= 42 ? "중간값 다정러"
          : pct >= 22 ? "선 지키는 편"
            : "호구력 제로";
  }

  function hoguCompute(answers) {
    var axes = {
      give: { sum: 0, last: 0 },
      hold: { sum: 0, last: 0 },
      lead: { sum: 0, last: 0 }
    };
    HOGU_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      a.sum += o.v;
      a.last = o.v;
    });

    var giveHigh = hoguHigh(axes.give.sum, axes.give.last);
    var holdHigh = hoguHigh(axes.hold.sum, axes.hold.last);
    var leadHigh = hoguHigh(axes.lead.sum, axes.lead.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var givePct = pct(axes.give.sum);
    var holdPct = pct(axes.hold.sum);
    var leadPct = pct(axes.lead.sum);

    var hogu = CL.clamp(R((axes.give.sum * 0.45 + axes.hold.sum * 0.35 + (12 - axes.lead.sum) * 0.2) / 12 * 100), 2, 98);

    var key = giveHigh
      ? (holdHigh ? (leadHigh ? "hogu-steward" : "hogu-legend") : (leadHigh ? "hogu-captain" : "hogu-sweet"))
      : (holdHigh ? (leadHigh ? "hogu-hidden" : "hogu-candle") : (leadHigh ? "hogu-fridge" : "hogu-cool"));
    var type = HOGU_TYPES[key];

    return {
      kind: "single",
      testId: "hogu",
      hero: {
        label: "나의 연애 호구력",
        emoji: type.emoji,
        title: type.name,
        value: String(hogu),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "호구력 " + hogu + "% · " + hoguLevel(hogu),
          body: type.summary
        },
        {
          type: "bars", title: "내 호구력 세 축",
          items: [
            { label: "퍼주기", pct: givePct, desc: giveHigh ? "돈·시간·마음을 아낌없이 내어줘요" : "내 것을 지키는 편이에요" },
            { label: "참기", pct: holdPct, desc: holdHigh ? "서운해도 괜찮다며 넘기는 편이에요" : "서운하면 그 자리에서 말해요" },
            { label: "주도권", pct: leadPct, desc: leadHigh ? "데이트도 결정도 내가 이끌어요" : "결정은 상대에게 맡기는 편이에요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.scene },
        { type: "list", title: "내 호구 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 호구력 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["호구력 " + hogu + "%"].concat(type.chips),
        value: String(hogu),
        valueSuffix: "%",
        bars: [
          { label: "퍼주기", pct: givePct },
          { label: "참기", pct: holdPct },
          { label: "주도권", pct: leadPct }
        ]
      },
      type: type,
      givePct: givePct,
      holdPct: holdPct,
      leadPct: leadPct,
      hogu: hogu
    };
  }

  var HOGU = {
    id: "hogu",
    title: "연애 호구력 테스트",
    short: "호구력 테스트",
    subtitle: "나는 연애할 때 얼마나 호구일까?",
    desc: "요즘 도는 연애 호구력 테스트. 12가지 상황에 답하면 퍼주기·참기·주도권 세 축으로 전설의 흑우부터 철벽 냉장고까지 8가지 연애 유형이 나오고, 호구력 지수까지 숫자로 알려드려요.",
    emoji: "🐃",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: HOGU_QUESTIONS,
    compute: hoguCompute
  };

  /* ─────────────────────────────────────────────
     연애 도파민 중독 테스트 (dopa) — 12문항 · 자극·흔들림·과열 3축 · 8유형
  ───────────────────────────────────────────── */
  var DOPA_QUESTIONS = [
    {
      axis: "spark", q: "연인이 자정 넘어 「자기 전에 보고 싶다」고 한다.",
      opts: [
        { t: "설레서 바로 나갈 준비 한다", v: 3 },
        { t: "고민하다가 결국 나간다", v: 2 },
        { t: "다음 날 보자고 달랜다", v: 1 },
        { t: "자는 게 우선이라고 한다", v: 0 }
      ]
    },
    {
      axis: "shake", q: "연인이 세 시간째 답장이 없다.",
      opts: [
        { t: "머릿속으로 온갖 이유를 만들어본다", v: 3 },
        { t: "몇 번 확인하다가 넘긴다", v: 2 },
        { t: "바쁜가 보다 하고 기다린다", v: 1 },
        { t: "신경 안 쓰고 내 일 한다", v: 0 }
      ]
    },
    {
      axis: "rush", q: "마음에 드는 사람과 첫 데이트를 마쳤다.",
      opts: [
        { t: "그날 밤 다음 열 번의 데이트를 상상한다", v: 3 },
        { t: "다음 약속부터 바로 잡는다", v: 2 },
        { t: "좋았다고 말하고 기다린다", v: 1 },
        { t: "천천히 지켜본다", v: 0 }
      ]
    },
    {
      axis: "spark", q: "3년 된 연애, 요즘 매일이 똑같다.",
      opts: [
        { t: "새로운 걸 시도해서 자극을 만든다", v: 3 },
        { t: "이벤트를 한 번 크게 준비한다", v: 2 },
        { t: "그럴 수 있다고 생각한다", v: 1 },
        { t: "똑같아서 오히려 좋다", v: 0 }
      ]
    },
    {
      axis: "shake", q: "오늘따라 연인 말투가 짧다.",
      opts: [
        { t: "하루 종일 그 말투가 신경 쓰인다", v: 3 },
        { t: "저녁에 무슨 일 있냐고 물어본다", v: 2 },
        { t: "기분 탓이겠지 넘긴다", v: 1 },
        { t: "그럴 수도 있지 싶다", v: 0 }
      ]
    },
    {
      axis: "rush", q: "연애를 시작하면 3개월쯤에 나는?",
      opts: [
        { t: "확 식어서 권태기가 빨리 온다", v: 3 },
        { t: "권태기가 와서 일부러 노력한다", v: 2 },
        { t: "편해지면서 더 좋아진다", v: 1 },
        { t: "처음보다 더 깊어진다", v: 0 }
      ]
    },
    {
      axis: "spark", q: "설레는 사람이 생겼다. 가장 먼저 드는 생각은?",
      opts: [
        { t: "이 사람이면 내 일상이 어떻게 바뀔까", v: 3 },
        { t: "이번엔 오래 갈 수 있을까", v: 2 },
        { t: "천천히 알아보자", v: 1 },
        { t: "괜히 마음 쓰기 싫다", v: 0 }
      ]
    },
    {
      axis: "shake", q: "연인이 「오늘 좀 피곤해」라고만 한다.",
      opts: [
        { t: "내가 뭘 잘못했나 돌아본다", v: 3 },
        { t: "무슨 일인지 물어본다", v: 2 },
        { t: "푹 쉬라고 하고 둔다", v: 1 },
        { t: "그럼 나도 내 할 일 한다", v: 0 }
      ]
    },
    {
      axis: "rush", q: "좋아하는 사람과 밤새 통화했다.",
      opts: [
        { t: "다음 날도 밤새 통화한다", v: 3 },
        { t: "이틀은 들떠서 산다", v: 2 },
        { t: "하루 자고 나면 평소로 돌아온다", v: 1 },
        { t: "처음부터 페이스를 조절한다", v: 0 }
      ]
    },
    {
      axis: "spark", q: "연애가 심심하다는 느낌이 들면?",
      opts: [
        { t: "바로 뭔가 바꾼다 (여행·이벤트)", v: 3 },
        { t: "고민이 되기 시작한다", v: 2 },
        { t: "잠깐 그럴 수 있다고 본다", v: 1 },
        { t: "심심한 게 당연하다고 본다", v: 0 }
      ]
    },
    {
      axis: "shake", q: "연인이 「나중에 얘기하자」하고 연락이 없다.",
      opts: [
        { t: "계속 신경 쓰여 먼저 물어본다", v: 3 },
        { t: "하루 기다려보고 물어본다", v: 2 },
        { t: "바쁜 일이 있겠거니 한다", v: 1 },
        { t: "잊고 지낸다", v: 0 }
      ]
    },
    {
      axis: "rush", q: "새 연애 첫 달, 내 연락량은?",
      opts: [
        { t: "하루 종일 여러 번 한다", v: 3 },
        { t: "평소보다 자주 하는 편", v: 2 },
        { t: "평소와 비슷하다", v: 1 },
        { t: "처음부터 내 페이스다", v: 0 }
      ]
    }
  ];

  var DOPA_TYPES = {
    "dopa-ride": {
      key: "dopa-ride", code: "자극 · 밀당 · 과열", emoji: "🎢", name: "롤러코스터 중독자",
      level: "도파민 만렙",
      full: "새벽 통화와 눈물의 화해가 있어야 사랑 같다고 느끼는 롤러코스터 중독자",
      tagline: "평온하면 심심하고, 불안하면 설레는 사람",
      chips: ["도파민 만렙", "밀당에 약함", "새벽 감성"],
      summary: "짜릿한 순간에는 세상이 다 빛나는데, 잔잔해지면 금방 심심해져요. 연락이 불규칙할수록 더 끌리고, 화해하는 순간의 안도감을 사랑으로 착각하기 쉬워요.",
      scene: "답장이 반나절 없다가 오면 하루가 살아나고, 다정하고 예측 가능한 사람을 만나면 「왠지 설렘이 없다」고 느껴요. 싸우고 나서 더 뜨거워지는 패턴이 반복되죠.",
      signals: [
        "읽씹당한 날이 더 마음에 남아요",
        "잔잔한 연애는 3개월이면 심심해져요",
        "화해하는 순간에 제일 사랑을 느껴요"
      ],
      mine: "불안을 설렘으로 착각하면, 나를 편하게 해주는 사람이 아니라 나를 흔드는 사람을 계속 고르게 돼요. 그 롤러코스터는 사랑이 아니라 보상 회로예요.",
      fix: "새 사람을 만나기 전에 「이 사람은 나를 편하게 하는가」를 기준으로 한 번만 바꿔보세요. 심심함은 2주만 견디면 대부분 적응돼요.",
      match: "평온 요새 🏰 — 내 자극을 받아주면서 바닥을 잡아주는 조합",
      clash: "밀당 시음가 🍸 — 둘 다 텐션을 원해서 불꽃놀이만 하고 끝나요",
      tips: [
        "답장 기다리는 시간에 다른 일 하나 끝내기",
        "심심한 데이트를 「안정」이라고 이름 붙여보기",
        "설렘 대신 오늘 고마웠던 것 하나 적기"
      ],
      tip: "짜릿함은 좋아요. 다만 그게 사랑의 전부는 아니에요."
    },
    "dopa-mixer": {
      key: "dopa-mixer", code: "자극 · 밀당 · 천천히", emoji: "🍸", name: "밀당 시음가",
      level: "밀당 과몰입",
      full: "천천히 데워지는데, 불확실한 신호엔 목말라하는 밀당 시음가",
      tagline: "확 타오르진 않지만, 애매한 신호엔 오래 흔들리는 사람",
      chips: ["해석 장인", "확신 기다림", "겉은 쿨"],
      summary: "첫 만남에 확 빠지진 않는데, 상대의 온도가 오락가락하면 머릿속이 그쪽으로 다 채워져요. 겉으론 쿨한데, 답장 하나에 하루 컨디션이 갈리죠.",
      scene: "좋아하는 마음은 천천히 커지는데, 상대가 애매하면 혼자 해석을 시작해요. 확신이 들 때까지 마음을 잘 안 열어서, 상대는 내가 관심 없는 줄 알기도 해요.",
      signals: [
        "답장 시간을 은근히 재고 있어요",
        "확신이 없으면 고백을 못 해요",
        "상대 온도가 바뀌면 하루가 흔들려요"
      ],
      mine: "천천히 가는 건 좋은데, 확신을 기다리다 타이밍을 놓치기 쉬워요. 그리고 애매한 사람을 붙잡는 데 쓰는 에너지가 생각보다 커요.",
      fix: "애매함을 해석하는 대신 한 번 물어보세요. 「나한테 관심 있어?」 한 문장이 몇 주를 아껴줘요. 좋아하면 좋아한다고 먼저 말하는 연습도요.",
      match: "첫눈 올인 🪄 — 내 속도를 존중하면서 확신을 먼저 보여주는 조합",
      clash: "심심 사냥꾼 🏹 — 상대는 새로움만 찾고 나는 해석만 하다 지쳐요",
      tips: [
        "애매한 신호는 해석 대신 질문으로 바꾸기",
        "좋아하는 마음이 30%면 30%만큼 말하기",
        "답장 기다리는 동안 폰 뒤집어 두기"
      ],
      tip: "밀당은 상대가 하는 게 아니라, 내가 안 하는 것에서 시작돼요."
    },
    "dopa-spark": {
      key: "dopa-spark", code: "자극 · 쿨함 · 과열", emoji: "🌠", name: "설렘 불꽃",
      level: "설렘 과몰입",
      full: "확 타오르고 확 식는, 미련은 없는 설렘 불꽃",
      tagline: "불꽃은 화려한데, 잔불을 남기지 않는 사람",
      chips: ["첫눈 과몰입", "빠른 식음", "미련 없음"],
      summary: "좋아지면 하루 만에 온 세상이 그 사람이 되는데, 그 열기는 오래가지 않아요. 대신 미련도 없어서 다음 사람에게 금방 마음을 돌리죠.",
      scene: "첫 데이트에서 이미 마음이 다 열리고, 몇 주 뒤면 「아, 이 사람이구나」 싶은 게 사라져요. 상대는 내가 식은 걸 보고 당황하죠.",
      signals: [
        "첫 만남에 이미 마음이 다 열려요",
        "권태기가 빨리 와요",
        "끝나면 미련 없이 다음으로 가요"
      ],
      mine: "빠르게 타오르는 만큼 상대는 그 열기를 진심으로 받아들이는데, 내가 식는 속도를 상대는 모르죠. 그 온도차가 상처가 돼요.",
      fix: "첫 달의 열기를 기준으로 판단하지 말고, 3개월 뒤의 나를 한 번 상상해보세요. 새로움 대신 「같이 쌓는 것」을 하나 정하면 오래 갑니다.",
      match: "새벽 확인러 🔔 — 내 텐션을 받아주면서 관계를 천천히 붙잡아주는 조합",
      clash: "평온 요새 🏰 — 상대는 내 속도를 따라올 수 없고 나는 심심해져요",
      tips: [
        "3개월 뒤에도 좋아할 사람인지 한 번 물어보기",
        "새로움은 사람이 아니라 데이트에서 찾기",
        "식는 느낌이 오면 바로 말로 꺼내기"
      ],
      tip: "불꽃은 예쁘지만, 오래가는 건 온기예요."
    },
    "dopa-hunter": {
      key: "dopa-hunter", code: "자극 · 쿨함 · 천천히", emoji: "🏹", name: "심심 사냥꾼",
      level: "자극 탐험가",
      full: "새로움은 즐기되, 내 페이스는 잃지 않는 심심 사냥꾼",
      tagline: "짜릿함을 사냥하지만, 내 일상은 흔들리지 않는 사람",
      chips: ["새로움 추구", "텐션 무관심", "마이페이스"],
      summary: "새로운 사람과 새로운 자극을 좋아해요. 다만 답장 텐션에 목매지도 않고, 초반에 확 과열되지도 않아요. 그래서 「쿨하다」는 말을 자주 듣죠.",
      scene: "새로움은 즐기지만 내 루틴은 그대로예요. 상대는 내가 관심 있는지 없는지 헷갈려 하고, 나는 내 방식대로 관계를 즐기죠.",
      signals: [
        "새로운 데이트를 찾아다녀요",
        "답장이 늦어도 내 일에 집중해요",
        "좋아해도 내 일정은 잘 안 바꿔요"
      ],
      mine: "자극만 찾다 보면 관계가 얕게 끝나기 쉬워요. 상대는 내 관심을 확인하려고 애를 쓰고, 그게 지치면 조용히 떠나요.",
      fix: "새로움 말고 「깊어짐」을 한 번 실험해보세요. 같은 사람과 새로운 걸 같이 해보면 자극과 안정을 동시에 얻을 수 있어요.",
      match: "풍선 심장 🎈 — 내 텐션을 채워주고 관계에 온기를 더하는 조합",
      clash: "새벽 확인러 🔔 — 상대는 확인을 원하고 나는 거리를 두니 서로 피곤해요",
      tips: [
        "이번 주 데이트 하나는 처음 하는 것으로",
        "관심 있다는 걸 말로 한 번 확인해주기",
        "새 사람보다 같은 사람의 새 면 찾기"
      ],
      tip: "심심함을 견디는 힘이 관계를 깊게 해요."
    },
    "dopa-balloon": {
      key: "dopa-balloon", code: "평온 · 밀당 · 과열", emoji: "🎈", name: "풍선 심장",
      level: "설렘 요동",
      full: "확 부풀었다가, 답장 하나에 하루 만에 꺼질 듯 흔들리는 풍선 심장",
      tagline: "초반엔 뜨거운데, 불확실한 신호에 혼자 다 흔들리는 사람",
      chips: ["초반 과열", "혼자 흔들림", "원하는 건 안정"],
      summary: "첫 만남에는 마음이 확 부풀어요. 그런데 확신이 안 들면 그 풍선이 금방 꺼질 듯 흔들려요. 원하는 건 잔잔한 연애인데, 초반 텐션이 너무 높아서 스스로 지치죠.",
      scene: "처음엔 적극적으로 다가가는데, 상대 온도가 조금만 달라져도 밤새 생각해요. 결국 원하는 건 안정인데, 그 과정이 너무 요동쳐요.",
      signals: [
        "초반엔 연락을 먼저 자주 해요",
        "상대 온도가 바뀌면 하루 종일 생각나요",
        "결국 원하는 건 잔잔한 연애예요"
      ],
      mine: "초반 과열이 상대에게는 부담이 되고, 그 부담이 신호처럼 보이면 내 불안이 커져요. 내가 만든 텐션에 내가 먼저 지치는 패턴이에요.",
      fix: "첫 달엔 하루 한 번, 연락을 일부러 참아보세요. 확신은 상대 반응을 세는 게 아니라 대화로 만드는 거예요.",
      match: "평온 요새 🏰 — 내 초반 열기를 받아주고 안정으로 데려가주는 조합",
      clash: "심심 사냥꾼 🏹 — 상대는 새로움만 찾고 내 풍선은 계속 꺼져요",
      tips: [
        "연락 횟수를 세지 말고 하루 한 번은 내 일에 집중",
        "불안할 때 결론 대신 사실만 확인하기",
        "초반에 속도 이야기 한 번 나누기"
      ],
      tip: "뜨거운 마음은 좋아요. 다만 풍선은 천천히 불어야 오래가요."
    },
    "dopa-checker": {
      key: "dopa-checker", code: "평온 · 밀당 · 천천히", emoji: "🔔", name: "새벽 확인러",
      level: "확인 과몰입",
      full: "잔잔한 연애를 원하는데, 답장 하나에 새벽까지 확인하는 사람",
      tagline: "평온을 원하지만, 평온한지 확인하느라 바쁜 사람",
      chips: ["확인 욕구", "조용한 관찰", "오래 끌기"],
      summary: "원하는 건 조용하고 안정적인 연애예요. 근데 상대 반응이 조금만 달라져도 「나 뭐 잘못했나」 하고 확인하게 돼요. 초반에 확 달아오르진 않지만, 그만큼 오래 끌고 가죠.",
      scene: "다정하고 예측 가능한 사람을 좋아요. 그런데 그 사람이 하루 조용하면 머릿속에서 온갖 이유를 만들어요. 겉으론 아무 일 없는 척하죠.",
      signals: [
        "답장이 없으면 이유를 혼자 만들어요",
        "확인하고 나서 또 미안해져요",
        "좋아할수록 말보다 관찰을 해요"
      ],
      mine: "확인 욕구는 사랑이 아니라 불안이에요. 상대는 내가 자기를 신뢰하지 않는 것처럼 느껴서, 다정함이 조금씩 피로로 바뀌어요.",
      fix: "확인 대신 요청을 해보세요. 「요즘 연락이 뜸해서 궁금했어」는 확인이고, 「하루에 한 번은 안부 달라」는 요청이에요.",
      match: "첫눈 올인 🪄 — 내 불안을 확신으로 눌러주는 조합",
      clash: "설렘 불꽃 🌠 — 상대 텐션은 오락가락해서 내 불안이 최고조에 달해요",
      tips: [
        "이유를 3개 이상 상상하면 그건 상상이라고 표시하기",
        "불안할 때 혼자 결론 내리지 말고 물어보기",
        "확인한 날엔 나한테 괜찮다고 말해주기"
      ],
      tip: "평온은 확인해서 얻는 게 아니라, 믿어보면서 생겨요."
    },
    "dopa-allin": {
      key: "dopa-allin", code: "평온 · 쿨함 · 과열", emoji: "🪄", name: "첫눈 올인",
      level: "확신 올인",
      full: "첫눈에 확 꽂히면, 흔들림 없이 한길로 가는 첫눈 올인",
      tagline: "마음이 열리면 빠르게, 그리고 끝까지 가는 사람",
      chips: ["첫눈 확신", "텐션 무관심", "한길 직진"],
      summary: "첫눈에 꽂히면 마음이 확 열리고, 그 뒤로는 흔들리지 않아요. 답장 텐션에 목매지도 않고, 새로움을 쫓지도 않죠. 대신 방향이 정해지면 끝까지 가는 타입이에요.",
      scene: "첫 만남에서 확 끌리면 그 사람 하나만 봐요. 데이트도 계획해서 밀고 나가고, 상대가 흔들려도 내 마음은 잘 안 흔들려요.",
      signals: [
        "첫 만남에 끌리면 마음이 바로 정해져요",
        "답장 텐션에 별로 흔들리지 않아요",
        "한번 정하면 끝까지 가요"
      ],
      mine: "빠르게 확신하면, 상대가 아직 준비가 안 됐을 때도 밀고 나갈 수 있어요. 내 속도가 상대에게는 압박이 되는 순간이 있어요.",
      fix: "내 확신을 상대 속도와 한 번 맞춰보세요. 「나는 이렇게 느끼는데, 너는 어때?」로 확인하면 같은 직진도 훨씬 편하게 도착해요.",
      match: "새벽 확인러 🔔 — 내 확신이 상대의 불안을 달래주는 조합",
      clash: "밀당 시음가 🍸 — 나는 직진인데 상대는 해석 중이라 엇갈려요",
      tips: [
        "확신이 들 때 상대 속도를 한 번 확인하기",
        "직진 사이에 상대 의견 하나씩 넣기",
        "내 마음이 흔들릴 때도 말로 꺼내기"
      ],
      tip: "빠른 확신은 무기예요. 다만 상대의 속도도 같이 봐주세요."
    },
    "dopa-calm": {
      key: "dopa-calm", code: "평온 · 쿨함 · 천천히", emoji: "🏰", name: "평온 요새",
      level: "도파민 청정",
      full: "잔잔함이 제일 좋고, 흔들리지도 서두르지도 않는 평온 요새",
      tagline: "설렘보다 안정, 이벤트보다 루틴이 좋은 사람",
      chips: ["안정 선호", "텐션 무관심", "느린 온기"],
      summary: "짜릿한 것보다 편안한 게 좋아요. 답장 텐션에도 잘 흔들리지 않고, 초반에 확 달아오르지도 않아요. 대신 한번 자리 잡으면 오래가죠.",
      scene: "같은 카페, 같은 산책, 같은 루틴이 좋아요. 상대가 이벤트를 준비하면 고맙지만 없어도 서운하지 않아요. 다정함은 조용히 오래 보여주는 편이죠.",
      signals: [
        "잔잔한 데이트가 제일 좋아요",
        "답장이 늦어도 별로 신경 안 써요",
        "좋아한다는 말보다 행동으로 보여줘요"
      ],
      mine: "안정만 추구하면 관계가 정체될 수 있어요. 상대는 내 마음을 알기 어려워하고, 「나를 좋아하긴 하나」 싶어 조용히 서운해해요.",
      fix: "안정은 유지하되, 한 달에 한 번은 작은 새로움을 넣어보세요. 그리고 좋아한다는 걸 말로도 한 번씩 꺼내주면 요새의 문이 열려요.",
      match: "밀당 시음가 🍸 — 내 평온함이 상대의 애매함을 정리해주는 조합",
      clash: "설렘 불꽃 🌠 — 상대는 자극을 찾고 나는 조용히 지쳐요",
      tips: [
        "좋아한다는 말을 하루 한 번 말로 꺼내기",
        "한 달에 한 번은 처음 가는 곳 가보기",
        "서운함이 쌓이기 전에 짧게 말하기"
      ],
      tip: "평온함은 큰 장점이에요. 다만 가끔은 문을 열어두세요."
    }
  };

  function dopaHigh(sum, last) {
    return sum > 6 || (sum === 6 && last >= 2);
  }

  function dopaCompute(answers) {
    var axes = {
      spark: { sum: 0, last: 0 },
      shake: { sum: 0, last: 0 },
      rush: { sum: 0, last: 0 }
    };
    DOPA_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      var a = axes[q.axis];
      a.sum += o.v;
      a.last = o.v;
    });

    var sparkHigh = dopaHigh(axes.spark.sum, axes.spark.last);
    var shakeHigh = dopaHigh(axes.shake.sum, axes.shake.last);
    var rushHigh = dopaHigh(axes.rush.sum, axes.rush.last);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var sparkPct = pct(axes.spark.sum);
    var shakePct = pct(axes.shake.sum);
    var rushPct = pct(axes.rush.sum);

    var dopa = CL.clamp(R((axes.spark.sum * 0.55 + axes.shake.sum * 0.35 + axes.rush.sum * 0.1) / 12 * 100), 2, 98);

    var key = sparkHigh
      ? (shakeHigh ? (rushHigh ? "dopa-ride" : "dopa-mixer") : (rushHigh ? "dopa-spark" : "dopa-hunter"))
      : (shakeHigh ? (rushHigh ? "dopa-balloon" : "dopa-checker") : (rushHigh ? "dopa-allin" : "dopa-calm"));
    var type = DOPA_TYPES[key];

    return {
      kind: "single",
      testId: "dopa",
      hero: {
        label: "나의 연애 도파민 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(dopa),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "도파민 지수 " + dopa + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 연애 도파민 3축",
          items: [
            { label: "자극 추구", pct: sparkPct, desc: sparkHigh ? "새로움과 짜릿함을 좇는 편이에요" : "잔잔하고 예측 가능한 쪽이 좋아요" },
            { label: "흔들림", pct: shakePct, desc: shakeHigh ? "불확실한 신호에 마음이 크게 흔들려요" : "답장 텐션에 잘 흔들리지 않아요" },
            { label: "과열", pct: rushPct, desc: rushHigh ? "초반에 확 달아오르는 편이에요" : "처음부터 페이스를 조절해요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.scene },
        { type: "list", title: "내 도파민 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 도파민 중독 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["도파민 " + dopa + "%"].concat(type.chips),
        value: String(dopa),
        valueSuffix: "%",
        bars: [
          { label: "자극 추구", pct: sparkPct },
          { label: "흔들림", pct: shakePct },
          { label: "과열", pct: rushPct }
        ]
      },
      type: type,
      sparkPct: sparkPct,
      shakePct: shakePct,
      rushPct: rushPct,
      dopa: dopa
    };
  }

  var DOPA = {
    id: "dopa",
    title: "연애 도파민 중독 테스트",
    short: "도파민 테스트",
    subtitle: "평온한 연애가 심심한 이유, 내 설렘 중독 레벨",
    desc: "요즘 도는 도파민 중독 밈을 연애에 붙였어요. 12가지 상황에 답하면 자극 추구·흔들림·과열 세 축으로 롤러코스터 중독자부터 평온 요새까지 8가지 유형이 나오고, 연애 도파민 지수까지 숫자로 알려드려요.",
    emoji: "🎢",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: DOPA_QUESTIONS,
    compute: dopaCompute
  };

  /* ─────────────────────────────────────────────
     연애 능력치 테스트 (ability) — 12문항 · 설렘·표현·안정 3축 · 8유형
  ───────────────────────────────────────────── */
  var ABILITY_QUESTIONS = [
    {
      axis: "spark", q: "연인이 「오늘 데이트 어디 갈까?」라고 묻는다.",
      opts: [
        { t: "분위기 좋은 새로 생긴 곳을 이미 찜해뒀다고 한다", v: 3 },
        { t: "몇 개 추천하고 같이 고른다", v: 2 },
        { t: "아무 데나 좋다고 한다", v: 1 },
        { t: "그냥 집에서 보자고 한다", v: 0 }
      ]
    },
    {
      axis: "express", q: "연인이 오늘따라 표정이 안 좋아 보인다.",
      opts: [
        { t: "티 안 내고 기분 풀리길 조용히 기다린다", v: 1 },
        { t: "괜찮아? 하고 바로 물어보고 옆에 있어준다", v: 3 },
        { t: "피곤한가 보다 하고 넘어간다", v: 0 },
        { t: "저녁에 조심스럽게 무슨 일인지 물어본다", v: 2 }
      ]
    },
    {
      axis: "steady", q: "바쁜 한 주가 시작됐다. 연인에게 연락은?",
      opts: [
        { t: "틈날 때 몰아서 한다", v: 2 },
        { t: "거의 못 하고 주말에 몰아서 본다", v: 1 },
        { t: "바빠도 하루 한 번은 꼭 안부를 남긴다", v: 3 },
        { t: "바쁘니까 어쩔 수 없다고 생각한다", v: 0 }
      ]
    },
    {
      axis: "spark", q: "기념일이 이틀 남았다.",
      opts: [
        { t: "당일에 맞춰 생각한다", v: 1 },
        { t: "깜짝 이벤트를 미리 준비해뒀다", v: 3 },
        { t: "그날 일정 확인부터 한다", v: 0 },
        { t: "선물은 준비했고 코스는 생각 중이다", v: 2 }
      ]
    },
    {
      axis: "express", q: "연인에게 고마운 일이 있었다.",
      opts: [
        { t: "나중에 문자로라도 꼭 말한다", v: 2 },
        { t: "굳이 말 안 해도 알 거라고 생각한다", v: 0 },
        { t: "그 자리에서 말로 표현한다", v: 3 },
        { t: "마음으로만 고마워한다", v: 1 }
      ]
    },
    {
      axis: "steady", q: "연인과 사소한 걸로 다퉜다. 그다음 날은?",
      opts: [
        { t: "기분이 오래 남아 거리를 둔다", v: 0 },
        { t: "먼저 연락해서 풀고 평소처럼 지낸다", v: 3 },
        { t: "조금 있다가 내가 먼저 말을 건다", v: 2 },
        { t: "상대가 먼저 오길 기다린다", v: 1 }
      ]
    },
    {
      axis: "spark", q: "둘만의 주말이 텅 비어 있다.",
      opts: [
        { t: "가보고 싶던 곳 리스트를 꺼낸다", v: 3 },
        { t: "그때 기분 따라 정한다", v: 1 },
        { t: "한두 개 후보를 던져본다", v: 2 },
        { t: "집에서 푹 쉬는 게 좋다", v: 0 }
      ]
    },
    {
      axis: "express", q: "내가 서운한 게 있다.",
      opts: [
        { t: "한 번 참아보고 또 그러면 말한다", v: 1 },
        { t: "차분히 말로 풀어낸다", v: 3 },
        { t: "그냥 참고 쌓아둔다", v: 0 },
        { t: "좋게 돌려서 말한다", v: 2 }
      ]
    },
    {
      axis: "steady", q: "연애할 때 내 연락 패턴은?",
      opts: [
        { t: "기분 따라 달라진다", v: 1 },
        { t: "거의 매일 비슷한 시간에 한다", v: 3 },
        { t: "연락보다 만나는 게 편하다", v: 0 },
        { t: "대체로 꾸준하지만 들쭉날쭉하다", v: 2 }
      ]
    },
    {
      axis: "spark", q: "연인이 요즘 지쳐 보인다.",
      opts: [
        { t: "푹 쉬라고 하고 둔다", v: 1 },
        { t: "모르는 척 내 일을 한다", v: 0 },
        { t: "무슨 일 있냐고 물어본다", v: 2 },
        { t: "좋아하는 간식을 조용히 사 들고 간다", v: 3 }
      ]
    },
    {
      axis: "express", q: "연인이 「나 요즘 너한테 서운해」라고 한다.",
      opts: [
        { t: "미안하다고 하고 이유를 설명한다", v: 2 },
        { t: "일단 끝까지 듣고 내 마음도 말한다", v: 3 },
        { t: "억울해서 해명부터 한다", v: 1 },
        { t: "기분이 상해서 말을 아낀다", v: 0 }
      ]
    },
    {
      axis: "steady", q: "연인이 「요즘 네 반응이 예전 같지 않다」고 한다.",
      opts: [
        { t: "그럴 수 있다며 요즘 내 상태를 솔직히 말한다", v: 3 },
        { t: "그런가? 하고 넘긴다", v: 1 },
        { t: "예전과 똑같다고 말한다", v: 0 },
        { t: "노력해보겠다고 한다", v: 2 }
      ]
    }
  ];

  var ABILITY_TYPES = {
    "ability-master": {
      key: "ability-master", code: "설렘 · 표현 · 안정", emoji: "🏆", name: "만능 연애 밸런서",
      level: "연애 능력 만렙",
      full: "설렘도, 표현도, 한결같음도 놓치지 않는 만능 연애 밸런서",
      tagline: "기념일도 챙기고, 서운함도 말로 풀고, 매일이 똑같이 다정한 사람",
      chips: ["설렘 장인", "소통 달인", "한결같음"],
      summary: "상대가 말하기 전에 분위기를 읽고, 고마운 건 그 자리에서 말하고, 바쁜 날에도 안부를 잊지 않아요. 세 가지를 동시에 하는 게 쉽지 않은데, 이 사람은 그걸 자연스럽게 해내요.",
      scene: "데이트 코스는 늘 신선한데 연락은 규칙적이고, 싸워도 다음 날엔 먼저 웃으며 말을 걸어요. 상대는 「이 사람이랑 있으면 내가 사랑받고 있구나」를 자주 느껴요.",
      signals: [
        "상대 기분을 말보다 먼저 알아채요",
        "좋은 말을 아끼지 않는데 가볍지 않아요",
        "바빠도 안부는 빠지지 않아요"
      ],
      mine: "완벽하게 해내려는 마음이 상대를 조금 부담스럽게 할 수 있어요. 그리고 늘 맞춰주다 보면 정작 내가 뭘 원하는지는 아무도 모르게 돼요.",
      fix: "가끔은 내가 받고 싶은 걸 먼저 말해보세요. 「오늘은 나도 챙김받고 싶어」 한마디가 관계를 훨씬 편하게 만들어요.",
      match: "새침한 설렘 장인 🎀 — 내가 표현을 끌어내주면 속마음이 활짝 열리는 조합",
      clash: "무던한 마이웨이 🌱 — 내가 다 맞춰주다 지치고, 상대는 그게 당연해져요",
      tips: [
        "이번 주엔 내가 받고 싶은 것 하나 말해보기",
        "완벽한 데이트 대신 아무것도 안 하는 날 만들기",
        "상대가 나를 챙길 틈을 일부러 남겨두기"
      ],
      tip: "다 잘하는 사람은 가끔 다 못해도 괜찮아요."
    },
    "ability-blitz": {
      key: "ability-blitz", code: "설렘 · 표현 · 변덕", emoji: "🎆", name: "설렘 폭격기",
      level: "이벤트 만렙",
      full: "이벤트는 화려한데, 꾸준함에서 힘이 빠지는 설렘 폭격기",
      tagline: "100일엔 세상 다 주고, 101일엔 연락이 뜸한 사람",
      chips: ["이벤트 장인", "표현 폭발", "기복 있음"],
      summary: "설렘 만드는 재주와 표현하는 재주는 최고예요. 그런데 그 에너지가 한 번에 몰려 있어서, 큰 이벤트가 끝나면 잠깐 꺼지는 시간이 와요.",
      scene: "기념일 준비는 누구보다 꼼꼼한데, 평범한 화요일엔 답장이 반나절씩 늦어요. 상대는 특별한 날과 평범한 날의 온도 차이를 크게 느껴요.",
      signals: [
        "이벤트 준비는 진짜 잘해요",
        "평소엔 표현이 뚝 끊겨요",
        "기분 좋으면 연락 폭발, 아니면 조용해요"
      ],
      mine: "상대가 기억하는 건 이벤트보다 그다음 날의 조용함이에요. 큰 선물 하나보다 매일의 작은 다정이 관계를 오래 가게 해요.",
      fix: "이벤트를 작게 쪼개보세요. 한 달에 한 번 큰 것 대신 매주 작은 것 하나. 지속력이 붙으면 이 사람은 거의 만능이 돼요.",
      match: "든든한 무뚝뚝이 🧱 — 내가 띄운 불꽃을 조용히 지켜주는 조합",
      clash: "무던한 마이웨이 🌱 — 나는 표현하고 싶은데 상대는 반응이 없어 금방 지쳐요",
      tips: [
        "큰 이벤트 하나를 작은 다정 세 개로 쪼개기",
        "연락은 기분이 아니라 시간을 정해두기",
        "이벤트 다음 날 안부를 꼭 남기기"
      ],
      tip: "폭죽보다 밤새 켜두는 작은 전등이 오래 기억돼요."
    },
    "ability-coquette": {
      key: "ability-coquette", code: "설렘 · 아껴둠 · 안정", emoji: "🎀", name: "새침한 설렘 장인",
      level: "속마음 부자",
      full: "마음속엔 설렘이 가득한데 입 밖으로 잘 안 나오는 새침한 설렘 장인",
      tagline: "좋아하는 마음은 큰데, 말로는 3분의 1만 보이는 사람",
      chips: ["속마음 부자", "표현 아껴둠", "한결같음"],
      summary: "분위기를 만들고 상대를 챙기는 센스는 좋아요. 그리고 한번 마음먹으면 오래 곁에 있어요. 다만 그 마음을 말로 꺼내는 데 시간이 오래 걸려요.",
      scene: "상대가 좋아하는 간식을 기억해뒀다가 조용히 사다 주지만, 「좋아해」라는 말은 몇 달에 한 번이에요. 상대는 다정함은 느끼는데 확신은 잘 못 얻어요.",
      signals: [
        "챙길 건 다 챙기면서 말은 아껴요",
        "좋아한다는 말이 몇 달에 한 번이에요",
        "한번 정하면 오래 곁에 있어요"
      ],
      mine: "표현을 아끼면 상대는 「나를 좋아하긴 하나」를 계속 확인하게 돼요. 확인이 반복되면 다정함도 조금씩 피곤해져요.",
      fix: "속마음의 3분의 1만 더 꺼내보세요. 하루 한 번 「오늘 너랑 있어서 좋았어」 같은 짧은 문장이면 충분해요.",
      match: "수다쟁이 표현러 💬 — 내가 아껴둔 말을 대신 꺼내주는 조합",
      clash: "무던한 마이웨이 🌱 — 둘 다 말이 없어서 마음이 있는지조차 모르게 돼요",
      tips: [
        "하루 한 번 짧은 다정 한마디 남기기",
        "고마운 일은 그날 안에 말하기",
        "좋아하는 것 하나를 상대에게 알려주기"
      ],
      tip: "마음은 말하지 않으면 상대에게 전달되지 않아요."
    },
    "ability-soloflame": {
      key: "ability-soloflame", code: "설렘 · 아껴둠 · 변덕", emoji: "🔥", name: "혼자 타는 불꽃",
      level: "설렘 과몰입",
      full: "머릿속에선 이미 로맨스 영화인데, 밖으로는 아무 일 없는 혼자 타는 불꽃",
      tagline: "혼자 설레고 혼자 식는, 마음속 극장의 주인공",
      chips: ["혼자 설렘", "표현 서툼", "기복 있음"],
      summary: "상대를 좋아하는 마음과 기대는 큰데, 그걸 꺼내는 통로가 좁아요. 그래서 설렘은 혼자 커지고, 서운함도 혼자 커져요.",
      scene: "상대가 다른 사람과 웃는 걸 보고 밤새 상상을 펼치지만, 정작 앞에서는 아무 일 없는 척해요. 상대는 내 마음의 크기를 전혀 몰라요.",
      signals: [
        "혼자 상상하고 혼자 설레요",
        "좋아할수록 말수가 줄어요",
        "연락 텐션에 하루가 흔들려요"
      ],
      mine: "혼자 만든 기대가 어긋나면 상대는 이유도 모른 채 서운함을 받아요. 그리고 표현이 없으니 확인할 방법도 없죠.",
      fix: "상상한 것 중 하나만 말로 꺼내보세요. 「오늘 같이 있고 싶었어」 한마디면 마음속 극장이 현실이 돼요.",
      match: "수다쟁이 표현러 💬 — 내 속마음을 대신 말해주고 확인해주는 조합",
      clash: "무던한 마이웨이 🌱 — 아무 반응이 없어 내 불꽃이 혼자 꺼져요",
      tips: [
        "상상 한 가지를 실제로 말해보기",
        "서운함은 그날 안에 한 문장으로",
        "답장 시간은 재지 않기"
      ],
      tip: "마음속 영화는 같이 봐야 재밌어요."
    },
    "ability-cuddle": {
      key: "ability-cuddle", code: "잔잔 · 표현 · 안정", emoji: "🍲", name: "묵직한 다정러",
      level: "생활 밀착형",
      full: "큰 이벤트보다 매일의 다정으로 사랑을 보여주는 묵직한 다정러",
      tagline: "설레는 장면은 적어도, 매일이 편안한 사람",
      chips: ["생활 다정", "말로 표현", "한결같음"],
      summary: "화려한 이벤트나 새로움을 만드는 재주는 크지 않아요. 대신 고마움을 말로 표현하고, 매일 같은 자리에서 같은 다정을 보여줘요.",
      scene: "데이트는 익숙한 곳 위주지만, 상대의 기분 변화는 바로 알아채고 말로 다독여요. 상대는 설렘보다 편안함을 크게 느껴요.",
      signals: [
        "매일 같은 시간에 안부를 남겨요",
        "고마움을 말로 잘 표현해요",
        "새로운 데이트보단 익숙한 곳이 좋아요"
      ],
      mine: "편안함에 익숙해지면 관계가 살짝 정체될 수 있어요. 상대는 「설레는 게 없어졌다」고 느낄 수 있죠.",
      fix: "한 달에 한 번은 처음 가는 곳, 처음 하는 걸 넣어보세요. 익숙함 위에 작은 새로움 하나면 충분해요.",
      match: "혼자 타는 불꽃 🔥 — 내 안정 위에 상대의 설렘이 얹히는 조합",
      clash: "설렘 폭격기 🎆 — 상대는 자극을 원하고 나는 그 텐션을 따라가기 버거워요",
      tips: [
        "한 달에 한 번은 처음 가는 곳 가보기",
        "좋아한다는 말을 하루 한 번",
        "상대가 좋아하는 이벤트 하나 배워두기"
      ],
      tip: "편안함은 사랑의 완성형이에요. 다만 가끔은 설렘을 얹어주세요."
    },
    "ability-chatter": {
      key: "ability-chatter", code: "잔잔 · 표현 · 변덕", emoji: "💬", name: "수다쟁이 표현러",
      level: "입담 만렙",
      full: "말은 잘 하는데 설렘을 만드는 데는 서툰, 수다쟁이 표현러",
      tagline: "좋아한다는 말은 잘 하는데, 설레게 만드는 건 잘 못하는 사람",
      chips: ["말로 표현", "설렘은 글쎄", "기복 있음"],
      summary: "마음을 말로 표현하는 건 자신 있어요. 다만 분위기를 만들거나 새로운 설렘을 만드는 건 상대에게 기대는 편이에요. 기복도 조금 있어서 어떤 날은 확 붙고 어떤 날은 조용해요.",
      scene: "카톡은 하루 종일 이어지는데 데이트는 늘 상대가 계획해요. 상대는 내 마음은 알겠는데 「설레는 순간」을 잘 못 느껴요.",
      signals: [
        "연락과 수다는 자신 있어요",
        "데이트 계획은 상대에게 맡겨요",
        "설렘보다 편안한 대화가 좋아요"
      ],
      mine: "표현만 있고 설렘이 없으면 다정한 친구와 크게 다르지 않게 보여요. 그리고 기복이 있으면 상대는 내 마음을 예측하기 어려워해요.",
      fix: "말로 하는 다정에 한 스푼의 이벤트를 더해보세요. 상대가 좋아하는 걸 미리 알아두고 한 번씩 준비하면 표현이 훨씬 진하게 닿아요.",
      match: "새침한 설렘 장인 🎀 — 상대가 설렘을 만들고 내가 말로 풀어주는 조합",
      clash: "든든한 무뚝뚝이 🧱 — 나는 말로, 상대는 행동으로만 표현해서 서로 못 알아봐요",
      tips: [
        "이번 데이트는 내가 코스 짜보기",
        "상대 취향 하나 메모해두기",
        "좋아한다는 말 옆에 이유 한 줄 붙이기"
      ],
      tip: "말로 하는 사랑에 장면 하나를 더하면 훨씬 오래 남아요."
    },
    "ability-tank": {
      key: "ability-tank", code: "잔잔 · 아껴둠 · 안정", emoji: "🧱", name: "든든한 무뚝뚝이",
      level: "행동파 안정러",
      full: "말 대신 행동으로, 이벤트 대신 곁에 있음으로 사랑하는 든든한 무뚝뚝이",
      tagline: "설레게 말하는 건 서툴러도, 떠나지 않는 사람",
      chips: ["행동파", "말수 적음", "한결같음"],
      summary: "화려한 표현이나 설렘 연출은 잘 못해요. 그런데 힘들 때 조용히 옆에 있어주고, 한 약속은 반드시 지켜요. 그게 이 사람의 사랑 방식이에요.",
      scene: "상대가 아플 때 말없이 약을 사 오고, 약속한 시간은 5분도 안 늦어요. 다만 「사랑해」는 1년에 한 번 들을까 말까죠.",
      signals: [
        "말보다 행동이 먼저 나와요",
        "약속은 반드시 지켜요",
        "좋아한다는 말은 거의 안 해요"
      ],
      mine: "행동만으로는 상대가 그게 사랑인지 확신하기 어려워요. 특히 확인이 필요한 순간엔 무뚝뚝함이 차갑게 느껴져요.",
      fix: "행동에 말 한마디를 얹어보세요. 약을 사다 주면서 「걱정돼서 왔어」 한마디면 행동이 두 배로 전달돼요.",
      match: "수다쟁이 표현러 💬 — 내 행동을 말로 번역해주는 조합",
      clash: "혼자 타는 불꽃 🔥 — 상대는 확인을 원하는데 나는 표현을 아껴 서로 답답해요",
      tips: [
        "행동 한 번에 말 한마디 붙이기",
        "좋아한다는 말 오늘 한 번 해보기",
        "상대가 서운해하면 이유를 말로 풀기"
      ],
      tip: "든든함은 큰 장점이에요. 다만 가끔은 말로도 들려주세요."
    },
    "ability-green": {
      key: "ability-green", code: "잔잔 · 아껴둠 · 변덕", emoji: "🌱", name: "무던한 마이웨이",
      level: "연애 새내기",
      full: "설렘도 표현도 아직 서툴지만, 자기 페이스는 확실한 무던한 마이웨이",
      tagline: "혼자 있는 게 편하고, 좋아해도 티가 잘 안 나는 사람",
      chips: ["마이페이스", "표현 서툼", "설렘 글쎄"],
      summary: "연애에서 설렘을 만들거나 마음을 표현하는 일이 아직 낯설어요. 대신 내 생활은 단단해서, 상대가 그 리듬에 적응하면 의외로 편안한 사람이에요.",
      scene: "좋아하는 마음이 있어도 먼저 연락하기가 어렵고, 데이트도 상대가 이끌어주면 편해요. 기분에 따라 텐션이 달라져서 상대는 가끔 헷갈려요.",
      signals: [
        "먼저 연락하는 게 어려워요",
        "데이트는 상대가 정해주면 편해요",
        "좋아해도 티가 잘 안 나요"
      ],
      mine: "표현이 없으면 상대는 「관심이 없나 보다」라고 결론 내려요. 마음이 있어도 전달되지 않으면 없는 것과 같아요.",
      fix: "작은 것부터 시작하세요. 하루 한 번 먼저 안부 보내기, 일주일에 한 번 데이트 코스 정하기. 두 가지만 3주 해보면 관계가 달라져요.",
      match: "만능 연애 밸런서 🏆 — 내가 못하는 걸 자연스럽게 채워주는 조합",
      clash: "혼자 타는 불꽃 🔥 — 둘 다 먼저 말하지 못해 아무 일도 안 일어나요",
      tips: [
        "하루 한 번 먼저 안부 보내기",
        "이번 주 데이트 하나 내가 정하기",
        "좋아하는 마음 30%만 말로 꺼내기"
      ],
      tip: "서툰 게 문제가 아니라, 시작을 안 하는 게 문제예요."
    }
  };

  function abilityHigh(sum) { return sum >= 7; }

  function abilityCompute(answers) {
    var axes = { spark: 0, express: 0, steady: 0 };
    ABILITY_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      axes[q.axis] += o.v;
    });

    var sparkHigh = abilityHigh(axes.spark);
    var expressHigh = abilityHigh(axes.express);
    var steadyHigh = abilityHigh(axes.steady);

    var total = axes.spark + axes.express + axes.steady;
    var score = CL.clamp(45 + R(total / 36 * 54), 45, 99);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var sparkPct = pct(axes.spark);
    var expressPct = pct(axes.express);
    var steadyPct = pct(axes.steady);

    var key = sparkHigh
      ? (expressHigh ? (steadyHigh ? "ability-master" : "ability-blitz") : (steadyHigh ? "ability-coquette" : "ability-soloflame"))
      : (expressHigh ? (steadyHigh ? "ability-cuddle" : "ability-chatter") : (steadyHigh ? "ability-tank" : "ability-green"));
    var type = ABILITY_TYPES[key];

    return {
      kind: "single",
      testId: "ability",
      hero: {
        label: "나의 애인 점수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "점",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "애인 점수 " + score + "점 · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 연애 능력치 3축",
          items: [
            { label: "설렘력·센스", pct: sparkPct, desc: sparkHigh ? "분위기를 읽고 설렘을 만드는 힘이 커요" : "새로움보다 익숙한 편안함이 좋아요" },
            { label: "표현력·소통", pct: expressPct, desc: expressHigh ? "마음을 말로 잘 전하고 잘 들어요" : "말보다 마음속에 담아두는 편이에요" },
            { label: "안정감·일관성", pct: steadyPct, desc: steadyHigh ? "한결같이 꾸준히 곁을 지켜요" : "기분과 상황에 따라 텐션이 달라져요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.scene },
        { type: "list", title: "내 연애 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "레벨업 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 능력치 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["애인 점수 " + score + "점"].concat(type.chips),
        value: String(score),
        valueSuffix: "점",
        bars: [
          { label: "설렘력·센스", pct: sparkPct },
          { label: "표현력·소통", pct: expressPct },
          { label: "안정감·일관성", pct: steadyPct }
        ]
      },
      type: type,
      sparkPct: sparkPct,
      expressPct: expressPct,
      steadyPct: steadyPct,
      score: score
    };
  }

  var ABILITY = {
    id: "ability",
    title: "연애 능력치 테스트",
    short: "연애 능력치",
    subtitle: "나는 몇 점짜리 애인일까, 연애 능력치 3축 진단",
    desc: "심심연구소·IDRLabs에서 도는 연애 능력 테스트를 커플랩 버전으로. 12가지 상황에 답하면 설렘력·센스, 표현력·소통, 안정감·일관성 세 축으로 내 애인 점수(45~99점)와 8가지 애인 캐릭터가 나와요. 팩폭과 레벨업 처방전까지.",
    emoji: "🧪",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: ABILITY_QUESTIONS,
    compute: abilityCompute
  };

  /* ─────────────────────────────────────────────
     연애 집착 지수 테스트 (obsession) — 12문항 · 연락·SNS·확인 3축 · 8유형
  ───────────────────────────────────────────── */
  var OBSESSION_QUESTIONS = [
    {
      axis: "contact", q: "연인이 내 메시지를 읽고도 한 시간째 답이 없다.",
      opts: [
        { t: "계속 카톡창을 열어 답이 왔는지 확인한다", v: 2 },
        { t: "바쁜가 보다 하고 내 일을 한다", v: 0 },
        { t: "읽씹인가 싶어 다른 앱까지 확인해 본다", v: 3 },
        { t: "한 시간쯤이면 그럴 수 있다고 넘긴다", v: 1 }
      ]
    },
    {
      axis: "contact", q: "연인의 답장이 평소보다 짧고 딱딱해졌다.",
      opts: [
        { t: "대화를 거슬러 올라가 어디서부터 달라졌는지 찾는다", v: 3 },
        { t: "기분이 상한 건 아닌지 살짝 신경 쓰인다", v: 1 },
        { t: "오늘 피곤한가 보다 한다", v: 0 },
        { t: "왜 그러냐고 물어본다", v: 2 }
      ]
    },
    {
      axis: "contact", q: "연인이 「오늘 좀 바빠」라고만 하고 하루 종일 조용하다.",
      opts: [
        { t: "퇴근쯤 안부를 먼저 보낸다", v: 1 },
        { t: "답이 올 때까지 퇴근 시간을 계산하며 기다린다", v: 3 },
        { t: "뭐 하는지 궁금해서 몇 번 연락해 본다", v: 2 },
        { t: "바쁘다니 나도 내 하루를 산다", v: 0 }
      ]
    },
    {
      axis: "contact", q: "연인이 답장에 늘 붙이던 이모티콘이 오늘은 없다.",
      opts: [
        { t: "기분 나쁜 일이 있나 생각해 본다", v: 2 },
        { t: "그 대화를 캡처해 두고 계속 들여다본다", v: 3 },
        { t: "못 봤나 보다 한다", v: 0 },
        { t: "어? 싶지만 금방 잊는다", v: 1 }
      ]
    },
    {
      axis: "sns", q: "연인의 인스타에 새로 팔로우한 이성이 보인다.",
      opts: [
        { t: "누군지 궁금하지 않다", v: 0 },
        { t: "누구길래 하고 기억해 둔다", v: 2 },
        { t: "팔로워 목록을 끝까지 뒤져본다", v: 3 },
        { t: "한 번 프로필을 열어본다", v: 1 }
      ]
    },
    {
      axis: "sns", q: "연인이 이성 친구와 둘이서 밥을 먹었다고 한다.",
      opts: [
        { t: "그 뒤로 그 친구 SNS를 계속 들여다본다", v: 3 },
        { t: "그럴 수 있지 하고 넘긴다", v: 0 },
        { t: "무슨 이야기를 했는지 궁금해진다", v: 2 },
        { t: "누군지 한 번 물어본다", v: 1 }
      ]
    },
    {
      axis: "sns", q: "연인이 이성도 있는 모임에 간다고 한다.",
      opts: [
        { t: "누가 오는지 슬쩍 물어본다", v: 2 },
        { t: "끝나면 연락 달라고 한다", v: 1 },
        { t: "끝날 때까지 위치와 사진을 확인한다", v: 3 },
        { t: "재밌게 놀다 오라고 한다", v: 0 }
      ]
    },
    {
      axis: "sns", q: "연인의 좋아요 목록에 낯선 계정이 자주 보인다.",
      opts: [
        { t: "한두 번 눈에 들어온다", v: 1 },
        { t: "그 계정에 남긴 댓글까지 읽는다", v: 3 },
        { t: "알고리즘일 수도 있지 하고 넘긴다", v: 0 },
        { t: "어떤 사람인지 열어본다", v: 2 }
      ]
    },
    {
      axis: "secure", q: "연인과의 약속보다 친구 약속이 먼저 잡혔다.",
      opts: [
        { t: "내가 우선인지 확인받고 싶다", v: 3 },
        { t: "나보다 친구가 우선인가 싶다", v: 2 },
        { t: "서운하지만 넘어간다", v: 1 },
        { t: "그럴 수 있다고 생각한다", v: 0 }
      ]
    },
    {
      axis: "secure", q: "연인이 친구들과 찍은 사진을 나보다 먼저 올렸다.",
      opts: [
        { t: "나와 찍은 사진은 왜 안 올리냐고 묻는다", v: 2 },
        { t: "잘 놀았네 하고 넘긴다", v: 0 },
        { t: "관계를 숨기는 건가 싶어 계속 확인한다", v: 3 },
        { t: "나도 불러줬으면 했다는 생각이 든다", v: 1 }
      ]
    },
    {
      axis: "secure", q: "연인이 요즘 「사랑해」를 잘 하지 않는다.",
      opts: [
        { t: "가끔 아쉽다", v: 1 },
        { t: "아직 사랑받는지 하루에도 몇 번 확인한다", v: 3 },
        { t: "왜 예전 같지 않은지 물어본다", v: 2 },
        { t: "말보다 행동이면 충분하다", v: 0 }
      ]
    },
    {
      axis: "secure", q: "연인이 주말에 혼자 쉬고 싶다고 한다.",
      opts: [
        { t: "충전이 필요하겠다 싶어 보내준다", v: 0 },
        { t: "나랑 있으면 힘든가 싶다", v: 2 },
        { t: "그럼 다음 주에 만나자고 한다", v: 1 },
        { t: "나를 피하는 건 아닌지 계속 확인한다", v: 3 }
      ]
    }
  ];

  var OBSESSION_TYPES = {
    "obsession-free": {
      key: "obsession-free", code: "3축 모두 낮음", emoji: "🕊️", name: "방목형 자유영혼",
      level: "집착 제로",
      full: "연애도 내 삶도 각자의 속도로 굴러가면 좋은 방목형 자유영혼",
      tagline: "사랑은 하되, 목줄은 채우지 않는 사람",
      chips: ["자유", "무던함", "신뢰 기본"],
      summary: "답장 텀도, 팔로우도, 스토리도 마음을 재는 잣대로 쓰지 않아요. 상대를 굳이 확인해야 할 이유를 느끼지 못하는 편이라 함께 있으면 편안해요. 다만 그 편안함이 가끔은 '나한테 관심 있긴 한가' 싶게 만들기도 해요.",
      scene: "연락이 반나절 비어도 내 하루는 그대로 흘러가고, 상대가 이성 친구와 밥을 먹어도 '잘 다녀왔어?' 한마디면 끝나요. 대신 상대가 서운함을 말해도 '그런 걸로?' 하고 넘겨버릴 때가 있어요.",
      signals: [
        "답장 텀이 길어도 크게 신경 쓰지 않아요",
        "SNS는 그냥 구경용이에요",
        "확인 질문을 거의 하지 않아요"
      ],
      mine: "집착이 없다는 건 장점인데, 관심이 없다는 것과 구분이 안 될 때가 있어요. 상대는 '나를 놓아둔 건지, 마음이 식은 건지' 혼자 해석하게 돼요.",
      fix: "확인 대신 표현을 늘려보세요. 하루 한 번 '보고 싶다' 한마디나 먼저 보내는 안부 하나면, 자유로움과 무관심이 확실히 갈라져요.",
      match: "확인 사살 질문러 🔁 — 내 무던함이 상대의 확인 갈증을 천천히 눅여주는 조합",
      clash: "연애 올인 제어센터 📡 — 나는 아무 일 없는 척, 상대는 계속 확인을 원해 서로 지쳐요",
      tips: [
        "하루 한 번 먼저 안부 보내기",
        "상대 기분 변화에 한 번만 더 물어보기",
        "주말 계획을 내가 먼저 제안하기"
      ],
      tip: "자유는 사랑을 놓아주는 게 아니라, 편하게 두는 거예요."
    },
    "obsession-reply": {
      key: "obsession-reply", code: "답장·연락 집중", emoji: "⏱️", name: "읽씹 실시간 추적기",
      level: "연락 시계 장착",
      full: "답장 3분과 3시간의 차이를 다 읽어내는 읽씹 실시간 추적기",
      tagline: "카톡창 하나로 하루 기분이 결정되는 사람",
      chips: ["연락 민감", "읽씹 감지", "기다림 고수"],
      summary: "연락의 시간과 온도를 정밀하게 재요. SNS나 인맥까지 뒤지진 않지만, 카톡창 하나로 하루의 기분이 결정돼요. 먼저 보내기보다 기다리는 쪽이라 속이 더 타요.",
      scene: "답장이 늦으면 이유를 백 가지로 상상하고, 답이 오면 다 잊어요. 그런데 다음 날 또 늦으면 또 상상해요. 상대는 내가 그런 줄 전혀 몰라요.",
      signals: [
        "답장 시간을 은근히 재요",
        "읽고 답이 없는 걸 바로 알아채요",
        "말투가 달라지면 하루가 흔들려요"
      ],
      mine: "상대는 나를 기다리게 한 적이 없는데, 나는 혼자 기다리며 지쳐요. 그리고 그 피로를 조용히 투덜대다가 엉뚱한 데서 터뜨려요.",
      fix: "답장 텀을 재는 대신 내가 먼저 가볍게 보내보세요. 기다리는 시간이 줄면 불안도 같이 줄어요.",
      match: "겉쿨 속집착 반전형 🎭 — 내가 먼저 안부를 보내면 상대의 쿨함도 풀리는 조합",
      clash: "방목형 자유영혼 🕊️ — 내 시계와 상대의 시계가 안 맞아 자꾸 혼자 서운해져요",
      tips: [
        "답장 기다리는 동안 폰 내려두기",
        "기다리기 전에 먼저 안부 보내기",
        "늦은 답장은 추측 대신 이유를 물어보기"
      ],
      tip: "답장 텀은 마음의 크기가 아니에요."
    },
    "obsession-sns": {
      key: "obsession-sns", code: "SNS·인맥 집중", emoji: "🔍", name: "팔로잉 변동 감시자",
      level: "팔로우 목록 감시관",
      full: "연락은 쿨한데 인스타는 정독하는 팔로잉 변동 감시자",
      tagline: "카톡은 짧게, 인스타는 끝까지 보는 사람",
      chips: ["SNS 정독", "팔로우 감시", "조용한 탐색"],
      summary: "카톡 답장엔 별로 신경 안 쓰는데, SNS만 보면 탐정이 돼요. 누가 좋아요를 눌렀는지, 누구를 팔로우했는지는 꼼꼼히 보고 그걸로 마음을 정리해요. 정작 상대에게는 잘 말하지 않아요.",
      scene: "'잘 자' 하고는 한 시간 뒤 상대 인스타를 정독해요. 다음 날 아무 일 없는 얼굴로 만나지만, 머릿속엔 그 계정이 계속 남아 있어요.",
      signals: [
        "상대 SNS를 하루에 몇 번씩 봐요",
        "새 팔로워를 금방 알아채요",
        "좋아요 목록을 유심히 봐요"
      ],
      mine: "확인은 하는데 말은 안 하니, 혼자만 아는 서운함이 쌓여요. 상대는 내가 뭘 봤는지 몰라서 영문을 모르고요.",
      fix: "본 걸 혼자 삭이지 말고 '이 사람 누구야?' 한 번만 물어보세요. 대부분은 아무 일도 아니고, 물어보면 마음이 가벼워져요.",
      match: "확인 사살 질문러 🔁 — 내가 물어보면 상대가 솔직하게 답해 안심이 빨리 풀리는 조합",
      clash: "은근 질투 스나이퍼 🎯 — 둘 다 SNS를 보면서 말을 안 해서 의심만 커져요",
      tips: [
        "SNS는 하루 한 번만 보기",
        "궁금하면 추측 대신 질문하기",
        "좋아요 하나로 마음 정리하지 않기"
      ],
      tip: "SNS는 관계의 요약본이 아니라 조각이에요."
    },
    "obsession-secure": {
      key: "obsession-secure", code: "안심 확인 집중", emoji: "🔁", name: "확인 사살 질문러",
      level: "확인 버튼 상시 누름",
      full: "연락도 SNS도 쿨한데 '나 사랑해?'는 자주 묻는 확인 사살 질문러",
      tagline: "확인받아야 마음이 놓이는 사람",
      chips: ["확인 갈증", "말로 안심", "애정 확인"],
      summary: "연락 텀이나 SNS에는 무던해요. 대신 내가 우선인지, 아직 사랑받는지를 말로 확인받아야 마음이 놓여요. 애정 표현이 줄어들면 온 세상이 흔들리는 것 같아요.",
      scene: "하루에도 몇 번 '나 좋아해?'를 묻고, 대답을 들으면 잠깐 안심하지만 금방 다시 궁금해져요. 상대는 처음엔 귀엽다가 나중엔 조금 지쳐요.",
      signals: [
        "'나 사랑해?'를 자주 물어요",
        "애정 표현이 줄면 크게 불안해요",
        "우선순위를 확인받고 싶어 해요"
      ],
      mine: "확인을 받아도 그 안심이 오래가지 않아요. 확인이 습관이 되면 상대의 진심도 점점 형식처럼 들려요.",
      fix: "확인을 묻기 전에 내가 먼저 안심을 주세요. '오늘도 고마워' 한마디를 건네면 돌아오는 말이 훨씬 진하게 느껴져요.",
      match: "읽씹 실시간 추적기 ⏱️ — 상대가 먼저 연락을 주면 내 확인 갈증이 줄어드는 조합",
      clash: "말투 분석 연구원 🧐 — 둘 다 확인을 원해서 서로에게 계속 캐물어요",
      tips: [
        "확인 질문을 하루 한 번으로 줄이기",
        "확인보다 먼저 애정 표현하기",
        "불안할 때 사실과 상상을 구분해보기"
      ],
      tip: "안심은 받는 것보다 주는 게 오래가요."
    },
    "obsession-tone": {
      key: "obsession-tone", code: "연락 + 안심 확인", emoji: "🧐", name: "말투 분석 연구원",
      level: "대화 복기 전문가",
      full: "답장 텀과 말투 변화를 논문처럼 분석하는 말투 분석 연구원",
      tagline: "'ㅋㅋ'가 'ㅋ'이 된 것도 기억하는 사람",
      chips: ["말투 분석", "대화 복기", "확인 갈증"],
      summary: "답장의 시간과 말투, 그리고 내가 사랑받는지를 함께 봐요. 'ㅋㅋ'가 'ㅋ'로 바뀐 것도, '좋아'가 '응'이 된 것도 다 기억해요. 분석은 정교한데, 그 결론이 늘 나를 불안하게 해요.",
      scene: "새벽에 대화를 처음부터 다시 읽으며 어디서부터 어긋났는지 찾아요. 다음 날 '어제 왜 그랬어?' 하고 물으면 상대는 '안 그랬는데?' 해요.",
      signals: [
        "말투 변화를 바로 알아채요",
        "대화를 자주 되돌려 읽어요",
        "확인 질문이 잦아요"
      ],
      mine: "분석할수록 확신은 줄고 피로는 늘어요. 상대는 이유를 모르는 채 '또 시작이네' 싶어 해요.",
      fix: "분석 노트를 닫고 궁금한 건 한 문장으로 물어보세요. '어제 말투가 달라서 신경 쓰였어'면 충분해요.",
      match: "겉쿨 속집착 반전형 🎭 — 내 분석을 상대가 귀여워하며 솔직하게 답해주는 조합",
      clash: "방목형 자유영혼 🕊️ — 내 정밀 분석을 상대는 '별일 아니다'로 넘겨 더 답답해요",
      tips: [
        "대화 복기는 하루 한 번만",
        "느낌을 사실처럼 단정하지 않기",
        "궁금하면 바로 한 문장으로 묻기"
      ],
      tip: "말투보다 마음을 보세요."
    },
    "obsession-sniper": {
      key: "obsession-sniper", code: "SNS + 안심 확인", emoji: "🎯", name: "은근 질투 스나이퍼",
      level: "조용한 감시자",
      full: "연락은 안 하는데 SNS와 마음 확인은 놓치지 않는 은근 질투 스나이퍼",
      tagline: "티는 안 내는데 다 보고 있는 사람",
      chips: ["은근 질투", "SNS 감시", "확인 갈증"],
      summary: "답장 텀을 재거나 연락을 조르진 않아요. 대신 SNS를 조용히 살피고, 내가 우선인지 확인받고 싶어 해요. 티를 안 내서 더 무서운 타입이에요.",
      scene: "아무 일 없는 얼굴로 '오늘 뭐 했어?'를 묻지만, 그 전에 이미 상대의 하루를 SNS로 다 봤어요. 상대가 모르는 곳에서 질투가 자라고 있어요.",
      signals: [
        "겉으론 쿨한데 속으론 서운해요",
        "SNS로 상대 하루를 확인해요",
        "우선순위를 은근히 확인해요"
      ],
      mine: "티를 안 내니 상대는 내 서운함을 눈치채지 못해요. 그러다 한 번에 터지면 상대는 '갑자기 왜?' 하게 돼요.",
      fix: "작은 서운함을 그때그때 반 정도만 말해보세요. 다 숨기지도, 다 쏟지도 말고요.",
      match: "방목형 자유영혼 🕊️ — 상대의 무던함이 내 감시를 서서히 풀어주는 조합",
      clash: "겉쿨 속집착 반전형 🎭 — 둘 다 티를 안 내서 서로 속만 끓여요",
      tips: [
        "서운함은 50%만 말로 꺼내기",
        "SNS 대신 직접 물어보기",
        "질투를 인정하는 연습하기"
      ],
      tip: "조용한 질투는 상대에게 들리지 않아요."
    },
    "obsession-cool": {
      key: "obsession-cool", code: "연락 + SNS", emoji: "🎭", name: "겉쿨 속집착 반전형",
      level: "겉바속집착",
      full: "연락도 SNS도 다 보는데 확인은 안 받는 겉쿨 속집착 반전형",
      tagline: "속으로는 다 세고, 겉으로는 'ㅇㅇ' 하는 사람",
      chips: ["겉은 쿨", "속은 정독", "자존심"],
      summary: "답장 텀도 재고 SNS도 보는데, '나 사랑해?' 같은 확인은 절대 안 해요. 티 내면 지는 것 같아서요. 그래서 겉은 쿨한데 속은 24시간 가동 중이에요.",
      scene: "상대가 늦게 답하면 속으로는 다 계산해놓고, 답이 오면 'ㅇㅇ' 하고 쿨하게 넘겨요. 내 속마음을 아는 사람은 나뿐이에요.",
      signals: [
        "속으로는 다 세고 있어요",
        "확인은 자존심 때문에 안 해요",
        "겉으론 아무렇지 않은 척해요"
      ],
      mine: "쿨한 척은 상대에게 무관심으로 보여요. 그리고 혼자 계산한 피로는 고스란히 내 몫이 돼요.",
      fix: "쿨함과 무관심은 달라요. '좀 늦어서 서운했어' 정도의 한마디는 자존심이 아니라 솔직함이에요.",
      match: "확인 사살 질문러 🔁 — 상대가 확인을 먼저 물어봐서 내가 말할 핑계가 생기는 조합",
      clash: "은근 질투 스나이퍼 🎯 — 둘 다 티를 안 내서 진실은 아무도 모른 채 끝나요",
      tips: [
        "서운함을 쿨하게 한 문장으로 말하기",
        "계산한 걸 말로 확인하기",
        "티 내는 것도 애정이라는 것 기억하기"
      ],
      tip: "쿨함은 무관심이 아니에요. 다만 설명이 필요해요."
    },
    "obsession-radar": {
      key: "obsession-radar", code: "3축 풀가동", emoji: "📡", name: "연애 올인 제어센터",
      level: "레이더 만렙",
      full: "답장도 SNS도 마음 확인도 전부 켜져 있는 연애 올인 제어센터",
      tagline: "상대의 모든 신호가 나에게 들어오는 사람",
      chips: ["풀가동", "모든 신호 감지", "확인 만렙"],
      summary: "답장 텀도, SNS도, 내가 사랑받는지도 전부 신경 써요. 상대의 모든 신호가 나에게 들어오고, 그걸로 하루가 결정돼요. 사랑이 크다는 증거이기도 해요.",
      scene: "답장이 늦으면 SNS를 보고, 새 팔로워가 보이면 마음이 불안해지고, 결국 새벽에 '나 요즘 너한테 소홀하지 않았지?'를 물어요.",
      signals: [
        "상대의 모든 신호를 감지해요",
        "확인과 탐색이 하루 종일 이어져요",
        "사랑이 큰 만큼 불안도 커요"
      ],
      mine: "레이더를 다 켜두면 지치는 건 나고, 그 피로를 받는 건 상대예요. 확인받고 싶은 마음이 커질수록 상대는 숨 쉴 틈을 찾아요.",
      fix: "하루 한 번 레이더를 끄는 시간을 정해보세요. 그 시간엔 폰을 내려두고 내 일을 해요. 불안은 줄고 사랑은 더 선명해져요.",
      match: "겉쿨 속집착 반전형 🎭 — 내가 먼저 확인을 꺼내면 상대도 조금씩 솔직해지는 조합",
      clash: "방목형 자유영혼 🕊️ — 내 레이더에 상대는 자꾸 사라지는 것처럼 보여요",
      tips: [
        "하루 한 번 레이더 끄는 시간 정하기",
        "확인 질문을 세 번에서 한 번으로 줄이기",
        "불안할 때 상대 대신 내 하루 돌보기"
      ],
      tip: "사랑이 크다는 걸 증명할 필요는 없어요."
    }
  };

  function obsessionCompute(answers) {
    var axes = { contact: 0, sns: 0, secure: 0 };
    OBSESSION_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      axes[q.axis] += o.v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var contactHigh = isHigh(axes.contact);
    var snsHigh = isHigh(axes.sns);
    var secureHigh = isHigh(axes.secure);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var contactPct = pct(axes.contact);
    var snsPct = pct(axes.sns);
    var securePct = pct(axes.secure);

    var total = axes.contact + axes.sns + axes.secure;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = contactHigh
      ? (snsHigh ? (secureHigh ? "obsession-radar" : "obsession-cool") : (secureHigh ? "obsession-tone" : "obsession-reply"))
      : (snsHigh ? (secureHigh ? "obsession-sniper" : "obsession-sns") : (secureHigh ? "obsession-secure" : "obsession-free"));
    var type = OBSESSION_TYPES[key];

    return {
      kind: "single",
      testId: "obsession",
      hero: {
        label: "나의 연애 집착 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "집착 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 집착 레이더 3축",
          items: [
            { label: "답장·연락 레이더", pct: contactPct, desc: contactHigh ? "답장 텀과 말투 변화를 민감하게 읽어요" : "연락 텀에 크게 흔들리지 않아요" },
            { label: "SNS·인맥 레이더", pct: snsPct, desc: snsHigh ? "SNS와 인맥의 흔적을 놓치지 않아요" : "SNS는 그냥 구경하는 편이에요" },
            { label: "독점·안심 확인", pct: securePct, desc: secureHigh ? "확인받아야 마음이 놓이는 편이에요" : "확인 없이도 관계를 믿어요" }
          ]
        },
        { type: "text", title: "연애할 때 이래요", body: type.scene },
        { type: "list", title: "내 집착 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "해독 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 집착 지수 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["집착 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "답장·연락", pct: contactPct },
          { label: "SNS·인맥", pct: snsPct },
          { label: "독점·안심", pct: securePct }
        ]
      },
      type: type,
      contactPct: contactPct,
      snsPct: snsPct,
      securePct: securePct,
      score: score
    };
  }

  var OBSESSION = {
    id: "obsession",
    title: "연애 집착 지수 테스트",
    short: "집착 지수 테스트",
    subtitle: "나 연애하면 얼마나 집착할까?",
    desc: "요즘 심심연구소·설레담·초코365에서 도는 연애 집착·구속 스타일 테스트를 커플랩 버전으로. 12가지 상황에 답하면 답장·연락, SNS·인맥, 독점·안심 확인 세 축으로 내 연애 집착 지수(0~99%)와 방목형 자유영혼부터 연애 올인 제어센터까지 8가지 유형이 나와요. 팩폭과 해독 처방전까지.",
    emoji: "🧿",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: OBSESSION_QUESTIONS,
    compute: obsessionCompute
  };

  /* =========================================================================
     이별 후유증 & 회복력 테스트 (breakup) — 12문항 · 미련·속앓이·충동 3축 · 8유형
     ========================================================================= */

  var BREAKUP_QUESTIONS = [
    {
      axis: "lingering",
      q: "헤어진 날 밤, 앨범 속에 쌓인 둘의 사진과 톡방은 어떻게 해?",
      opts: [
        { t: "잠깐 멈칫하다가 숨김 폴더로 옮겨 두고 당장은 못 지워", v: 2 },
        { t: "그날 밤 바로 싹 정리하고 톡방도 나간다", v: 0 },
        { t: "한 장씩 넘겨 보면서 그날 있었던 일까지 다 복기함", v: 3 },
        { t: "귀찮아서 그냥 두는데 굳이 열어 보진 않아", v: 1 }
      ]
    },
    {
      axis: "mask",
      q: "다음 날 아침, 친한 친구가 '너 괜찮아? 밥은 먹었어?' 하고 물으면",
      opts: [
        { t: "'어 나 완전 멀쩡해ㅋㅋ' 하고 평소보다 더 하이텐션으로 답장", v: 2 },
        { t: "'오늘 시간 돼? 나랑 밥 먹으면서 얘기 좀 해줘' 바로 호출", v: 0 },
        { t: "헤어진 얘기 자체를 꺼내기 싫어서 '응 바빠서' 하고 넘김", v: 3 },
        { t: "'좀 싱숭생숭하긴 한데 살 만해' 정도로 솔직히 말함", v: 1 }
      ]
    },
    {
      axis: "impulse",
      q: "이별 3일째 밤, 문득 상대의 카톡 프사나 인스타가 떠오르면",
      opts: [
        { t: "이미 차단·언팔해서 볼 수도 없고 보기도 싫어", v: 0 },
        { t: "하루에도 몇 번씩 프사·상태메시지 바뀌었나 확인함", v: 3 },
        { t: "참다가 새벽에 딱 한 번 눌러 보고 바로 창 닫아", v: 2 },
        { t: "우연히 피드에 뜨면 볼 뿐 일부러 검색하진 않아", v: 1 }
      ]
    },
    {
      axis: "lingering",
      q: "길 가다가 둘이 자주 가던 카페나 같이 듣던 노래가 나오면",
      opts: [
        { t: "그 자리에서 발이 멈추고 한참 동안 기분이 가라앉아", v: 3 },
        { t: "'여기 맛있었지' 잠깐 스치고 내 갈 길 감", v: 1 },
        { t: "아무 감흥 없음. 그냥 흔한 카페·노래 중 하나일 뿐", v: 0 },
        { t: "일부러 그 거리와 플레이리스트를 당분간 피해 다님", v: 2 }
      ]
    },
    {
      axis: "mask",
      q: "이별 직후 출근길이나 학교·모임에서 내 모습은?",
      opts: [
        { t: "눈 부은 티 나도 숨길 생각 없이 그냥 멍하게 다님", v: 0 },
        { t: "아무 일 없는 듯 일·공부에 파묻혀서 빈틈을 아예 안 줌", v: 3 },
        { t: "낮엔 잘 웃고 떠들다가 집 현관문 닫자마자 기운이 쫙 빠짐", v: 2 },
        { t: "가까운 사람한테만 '나 사실 어제 헤어졌어' 살짝 털어놓음", v: 1 }
      ]
    },
    {
      axis: "impulse",
      q: "술 한잔 들어가거나 외로운 새벽이 왔을 때, 내 손가락은?",
      opts: [
        { t: "전혀 안 흔들림. 연락할 이유가 하나도 없어", v: 0 },
        { t: "'자니?' 대신 핑계 댈 만한 물건·안부 톡을 썼다 지웠다 함", v: 2 },
        { t: "일단 톡방 열어서 마지막 대화 읽고 전화 버튼까지 손이 감", v: 3 },
        { t: "잠깐 생각나긴 하는데 친구 단톡방에 딴소리하며 넘김", v: 1 }
      ]
    },
    {
      axis: "lingering",
      q: "상대에게 받았던 선물이나 집에 남은 물건들을 마주하면",
      opts: [
        { t: "당장 버리긴 아까워서 안 보이는 서랍 깊숙이 넣어 둠", v: 2 },
        { t: "실용적인 건 그냥 쓰고, 감성적인 것만 버림", v: 1 },
        { t: "볼 때마다 마음 아파서 박스째 묶어 두고도 한참 못 버림", v: 3 },
        { t: "헤어진 주 주말에 당근·분리수거로 깔끔하게 처분함", v: 0 }
      ]
    },
    {
      axis: "mask",
      q: "주변 사람들이 '너 진짜 금방 잊은 것 같다'라고 말하면 속마음은?",
      opts: [
        { t: "'티 안 내려고 얼마나 애쓰는데…' 속으로 씁쓸하게 웃음", v: 3 },
        { t: "'그래 보여? 사실 나도 좀 편해졌어' 하고 넘김", v: 1 },
        { t: "'내가 어제 얼마나 울었는데 무슨 소리야' 바로 정정함", v: 0 },
        { t: "'그렇게 보이면 다행이지' 하고 굳이 내 속을 안 보여 줌", v: 2 }
      ]
    },
    {
      axis: "impulse",
      q: "우연히 상대의 인스타 스토리나 근황이 내 화면에 떴을 때",
      opts: [
        { t: "잘 사나 보다 하고 1초 만에 넘김", v: 0 },
        { t: "누구랑 있는지, 배경이 어딘지 확대해서 단서까지 찾음", v: 3 },
        { t: "기록 남을까 봐 부계정이나 눈팅 생각부터 잠깐 스침", v: 2 },
        { t: "읽고 나서 괜히 내 스토리도 하나 올릴까 잠깐 고민함", v: 1 }
      ]
    },
    {
      axis: "lingering",
      q: "헤어진 지 한 달쯤 지났을 때, 내 머릿속에서 그 사람은?",
      opts: [
        { t: "가끔 좋은 기억만 미화돼서 문득 그리워질 때가 있음", v: 2 },
        { t: "이미 지난 연애. 이름 들어도 별 타격 없음", v: 0 },
        { t: "여전히 '그때 내가 다르게 했으면' 하고 가정법을 돌림", v: 3 },
        { t: "새 일상으로 바빠져서 일주일에 한 번 생각날까 말까", v: 1 }
      ]
    },
    {
      axis: "mask",
      q: "이별 후 감정이 제일 크게 터지는 순간은 언제야?",
      opts: [
        { t: "친구나 가족 앞에서 얘기 꺼내자마자 그 자리에서 왈칵", v: 0 },
        { t: "남들 앞엔 절대 안 울고, 혼자 샤워하거나 잠들기 직전", v: 2 },
        { t: "그 순간엔 꾹 참았다가 몇 주 뒤 아무 상관없는 일에 터짐", v: 3 },
        { t: "그냥 집에서 슬픈 영화나 영상 보면서 잠깐 눈물 빼는 정도", v: 1 }
      ]
    },
    {
      axis: "impulse",
      q: "만약 지금 상대에게 '잘 지내?' 하고 톡이 온다면 나는?",
      opts: [
        { t: "'응 잘 지내' 한 줄 보내고 더 안 이어 감", v: 1 },
        { t: "심장부터 덜컥 내려앉고 왜 보냈는지 답장 텀부터 재봄", v: 3 },
        { t: "읽씹하거나 '무슨 일인데' 하고 용건만 딱 끊음", v: 0 },
        { t: "답장할까 말까 30분 고민하다가 결국 받아 주게 됨", v: 2 }
      ]
    }
  ];

  var BREAKUP_TYPES = {
    "breakup-clean": {
      key: "breakup-clean", code: "3축 모두 낮음", emoji: "🧊", name: "깔끔 마침표 쿨다운형", full: "깔끔 마침표 쿨다운형 (3축 모두 낮음)",
      level: "후유증 최소 · 마침표 모드",
      tagline: "울 건 짧게 울고, 끝난 관계엔 미련 없이 문을 닫는 타입",
      summary: "관계가 끝났다는 사실을 누구보다 빠르게 받아들여요. 사진과 물건도 미루지 않고 정리하고, SNS 염탐이나 새벽 연락 충동에도 잘 흔들리지 않아요.",
      chips: ["초고속 정리", "염탐 제로", "현실 감각"],
      scene: "헤어진 주말에 앨범 정리와 짐 정리를 한 번에 끝내요. 친구가 안부를 물어도 있는 그대로 털어놓고, 다음 주부턴 평소 리듬으로 돌아와요.",
      signals: [
        "차단·정리 기준이 명확해서 뒤끝이 안 남음",
        "기억 미화보다 '안 맞았던 이유'를 정확히 기억함",
        "주변에 내 감정을 솔직히 말해서 속앓이가 적음"
      ],
      mine: "정리가 너무 빨라서 상대나 주변에선 '애초에 덜 좋아했나?' 하고 오해할 수 있어요. 정이 식기까지 혼자 이미 결론을 내린 편이라 그렇거든요.",
      fix: "빠르게 털어내는 건 큰 장점이지만, 이번 연애에서 내가 반복했던 패턴 한 가지만 짧게 메모해 두면 다음 연애가 훨씬 단단해져요.",
      match: "새벽 플리 정주행형(감정을 솔직히 나누며 서로 템포를 맞출 수 있음)",
      clash: "추억 소환 레이더형(정리 속도가 달라 답답함과 서운함이 크게 엇갈림)",
      tips: [
        "다음 연애 전 이번 관계에서 좋았던 점 하나만 적어 두기",
        "너무 쿨한 척만 하지 말고 지친 날엔 하루쯤 쉬어가기",
        "내 기준과 달랐던 상대의 신호 한 가지 기억해 두기"
      ],
      tip: "끝을 잘 맺는 사람일수록 다음 시작도 가볍고 건강해요."
    },
    "breakup-impulse": {
      key: "breakup-impulse", code: "충동만 높음", emoji: "📱", name: "순간 손가락 위험주의형", full: "순간 손가락 위험주의형 (충동만 높음)",
      level: "후유증 낮음 · 기습 충동형",
      tagline: "평소엔 멀쩡한데, 밤이나 술자리만 오면 연락 버튼이 아슬아슬한 타입",
      summary: "미련에 잠겨 있거나 혼자 오래 앓는 편은 아닌데, 심심하거나 기분이 훅 가라앉는 순간 '지금 뭐 하나?' 하는 충동이 올라와요.",
      chips: ["기습 연락 주의", "프사 확인러", "단기 후폭풍"],
      scene: "낮에는 할 일 다 하고 잘 지내다가, 금요일 밤 택시 안이나 잠들기 전 10분 사이에 갑자기 옛 톡방을 열어보곤 해요.",
      signals: [
        "헤어진 이유도 아는데 순간의 호기심을 못 참음",
        "프사나 상태 변화에 생각보다 반응이 빠름",
        "연락이 먼저 오면 거절하기보다 일단 받아 봄"
      ],
      mine: "외로움이나 지루함을 '그 사람 생각'으로 착각하기 쉬워요. 막상 만나거나 다시 연락하면 금방 '아, 이래서 헤어졌지' 하고 식을 수 있어요.",
      fix: "충동이 올라오는 밤 시간대만 넘기면 다음 날 아침엔 80% 가라앉아요. 충동이 올 때 연락할 친구 1명이나 대체 루틴을 정해 두세요.",
      match: "무표정 포커페이스형(감정 기복을 차분하게 잡아 줄 수 있음)",
      clash: "추억 소환 레이더형(서로 미련과 충동을 키워 끊어내질 못함)",
      tips: [
        "밤 11시 이후엔 연락처·SNS 숨김 폴더로 빼두기",
        "연락하고 싶어지면 24시간만 미루고 내일 다시 결정하기",
        "심심할 때 바로 부를 수 있는 동네 친구 1명 확보하기"
      ],
      tip: "보고 싶은 게 아니라 그냥 오늘 밤이 조금 허전한 걸 수도 있어요."
    },
    "breakup-mask": {
      key: "breakup-mask", code: "속앓이만 높음", emoji: "🎭", name: "무표정 포커페이스형", full: "무표정 포커페이스형 (속앓이만 높음)",
      level: "후유증 중간 · 속으로 삼킴",
      tagline: "남들 앞에선 1도 티 안 내고, 혼자만의 시간에만 감정을 꺼내는 타입",
      summary: "헤어진 뒤에도 일상 루틴은 완벽하게 지켜 내요. 하지만 아픈 마음을 주변에 꺼내지 않고 혼자 정리하려다 보니 겉과 속의 온도 차가 커요.",
      chips: ["티 안 냄", "혼자 정리", "뒤늦은 여운"],
      scene: "회사나 모임에선 아무 일 없는 듯 농담도 잘 해요. 그러다 아무도 없는 집에 들어와 불을 끄는 순간에야 비로소 한숨이 나와요.",
      signals: [
        "'괜찮아'가 입버릇처럼 나옴",
        "내 약한 모습을 보여 주는 걸 유독 어색해함",
        "전혀 엉뚱한 날, 사소한 일에 갑자기 울컥함"
      ],
      mine: "감정을 제때 꺼내지 않으면 나중에 엉뚱한 타이밍에 한꺼번에 밀려와요. 주변 사람들도 네가 괜찮은 줄 알고 더 못 챙겨 줄 수 있어요.",
      fix: "모든 사람에게 다 말할 필요는 없어요. 딱 한 명 믿을 수 있는 사람에게만 '나 사실 요즘 좀 힘들어' 한 마디를 꺼내 보세요.",
      match: "깔끔 마침표 쿨다운형(부담 주지 않으면서 담백하게 곁을 지켜 줌)",
      clash: "이별 풀코스 장기전형(둘 다 속마음을 숨겨서 서로 감정이 곪음)",
      tips: [
        "가장 편한 친구 1명에게만 솔직한 근황 톡 보내기",
        "바쁜 일정으로 감정을 덮기보다 30분만 멍때리기",
        "혼자 있는 시간에 메모장에라도 속마음 적어 버리기"
      ],
      tip: "안 우는 게 강한 게 아니라, 내 감정을 제때 돌봐 주는 게 강한 거예요."
    },
    "breakup-work": {
      key: "breakup-work", code: "속앓이 + 충동", emoji: "⚡", name: "낮엔 갓생 밤엔 기습타격형", full: "낮엔 갓생 밤엔 기습타격형 (속앓이 + 충동)",
      level: "후유증 중상 · 낮밤 반전 모드",
      tagline: "낮에는 스케줄 꽉 채워 완벽하게 버티다 밤에 무너지는 타입",
      summary: "생각할 틈을 주지 않으려고 운동·일·약속을 몰아쳐요. 겉으론 제일 잘 극복한 것처럼 보이지만, 밤이 오면 억제했던 충동이 한 번에 튀어나와요.",
      chips: ["낮갓생 밤유리", "과부하 주의", "기습 염탐"],
      scene: "퇴근 후 헬스장까지 다녀와서 개운한 줄 알았는데, 씻고 누워 폰을 잡는 순간 상대 인스타 검색창에 손이 가 있어요.",
      signals: [
        "이별 직후 갑자기 운동·공부·일정이 두 배로 늘어남",
        "누가 안부 물으면 무조건 잘 지낸다고 대답함",
        "체력이 떨어지는 밤 12시 이후 급격히 약해짐"
      ],
      mine: "이별의 슬픔을 행동으로 덮어 누르면 몸은 지치고 마음은 아직 출발선 그대로 남아요. 번아웃과 후폭풍이 같이 올 수 있어요.",
      fix: "일정을 채우는 건 좋지만, 최소 일주일 중 하루는 아무 계획 없이 감정을 소화할 시간을 비워 두세요.",
      match: "새벽 플리 정주행형(낮의 에너지를 나누고 밤의 감정도 같이 풀어 줌)",
      clash: "조용한 장기 후폭풍형(서로 말 안 하고 버티다 타이밍이 계속 어긋남)",
      tips: [
        "잠들기 1시간 전엔 폰을 침대 밖에 두고 책이나 영상 보기",
        "무작정 약속 잡기보다 하루는 집에서 푹 쉬기",
        "친한 사람에게 '나 사실 요즘 밤마다 좀 흔들려' 털어놓기"
      ],
      tip: "바쁘게 도망치는 것보다 잠깐 멈춰서 숨 고르는 게 회복이 더 빨라요."
    },
    "breakup-lingering": {
      key: "breakup-lingering", code: "미련만 높음", emoji: "🌧️", name: "새벽 플리 정주행형", full: "새벽 플리 정주행형 (미련만 높음)",
      level: "후유증 중상 · 정직한 애도 모드",
      tagline: "추억을 오래 품는 대신, 울고 털어내며 정직하게 이별을 앓는 타입",
      summary: "같이 갔던 곳, 들었던 노래, 사소한 기억이 오래 남아요. 하지만 감정을 숨기지 않고 친구에게 털어놓고 충분히 슬퍼할 줄 알아서 건강하게 아물어요.",
      chips: ["감성 복기", "추억 부자", "정직한 이별"],
      scene: "헤어진 주엔 친한 친구를 불러 이별 플레이리스트를 틀고 밤새 이야기를 나눠요. 마음은 무거워도 연락하거나 염탐하는 선은 잘 넘지 않아요.",
      signals: [
        "사진·선물 정리에 시간이 꽤 오래 걸림",
        "이별 노래 가사가 전부 내 얘기처럼 들림",
        "한번 정을 주면 마음에서 비우는 데 시간이 필요함"
      ],
      mine: "추억이 자꾸 미화돼서 상대의 단점까지 좋은 기억으로 덮일 수 있어요. 지나간 시간을 너무 아름답게만 포장하지 않는 게 좋아요.",
      fix: "충분히 슬퍼하는 건 아주 건강한 회복 과정이에요. 다만 한 달이 지났을 땐 안 보던 사진과 물건을 하나씩 정리해 보세요.",
      match: "깔끔 마침표 쿨다운형(현실적인 시선으로 미화된 기억을 정리해 줌)",
      clash: "순간 손가락 위험주의형(나는 진심으로 아픈데 상대가 가벼워 보일 수 있음)",
      tips: [
        "기억이 미화될 때마다 '헤어졌던 결정적 이유' 1줄 읽기",
        "이별 플레이리스트 대신 신나는 예능·새 취미 하나 끼워 넣기",
        "물건 정리는 한 번에 다 말고 하루에 2개씩만 비우기"
      ],
      tip: "충분히 아파해 본 사람만이 다음 사랑도 가볍지 않게 시작할 수 있어요."
    },
    "breakup-nostalgia": {
      key: "breakup-nostalgia", code: "미련 + 충동", emoji: "👀", name: "추억 소환 레이더형", full: "추억 소환 레이더형 (미련 + 충동)",
      level: "후유증 높음 · 재회·눈팅 갈등",
      tagline: "추억도 못 놓겠고, 상대의 지금 모습도 계속 궁금해지는 타입",
      summary: "지나간 기억의 잔상이 짙은 데다 SNS 확인·연락 충동까지 겹쳐서, 몸은 헤어졌는데 마음은 아직 상대 주위를 맴돌기 쉬워요.",
      chips: ["프사 눈팅", "가정법 반복", "재회 고민"],
      scene: "친구들한테도 얘기하고 혼자 노래도 들으면서, 틈만 나면 상대의 스토리와 팔로잉 변화를 체크하고 '내가 그때 그랬다면'을 되감아요.",
      signals: [
        "차단·삭제를 끝내 못 하고 미련을 남겨 둠",
        "상대 근황 하나에 그날 기분이 통째로 좌우됨",
        "'혹시 다시 연락 오지 않을까' 기대가 남아 있음"
      ],
      mine: "상대의 작은 흔적 하나에도 혼자 의미를 부여하느라 회복 시간이 두 배로 길어져요. 확인하는 순간마다 이별 첫날로 다시 돌아가게 돼요.",
      fix: "지금 가장 필요한 건 '정보 차단'이에요. 차단까지 부담스럽다면 최소 2주간 뮤트(숨김)만 해 둬도 숨통이 트여요.",
      match: "깔끔 마침표 쿨다운형(흔들리는 기준을 단단하게 잡아 줌)",
      clash: "순간 손가락 위험주의형(둘이 만나면 헤어졌다 만났다 무한 루프 위험)",
      tips: [
        "인스타·카톡에서 상대 계정 2주간만 '숨김/뮤트' 설정하기",
        "과거 대화창·사진첩은 클라우드에 백업만 하고 폰에서 내리기",
        "상대 근황이 궁금해질 때마다 10분 산책 다녀오기"
      ],
      tip: "상대의 오늘을 계속 들여다보면 내 내일이 시작될 자리가 없어요."
    },
    "breakup-deep": {
      key: "breakup-deep", code: "미련 + 속앓이", emoji: "🕯️", name: "조용한 장기 후폭풍형", full: "조용한 장기 후폭풍형 (미련 + 속앓이)",
      level: "후유증 높음 · 조용한 장기전",
      tagline: "연락도 눈팅도 안 하지만, 속으로는 계절이 바뀔 때까지 오래 앓는 타입",
      summary: "자존심과 배려 때문에 상대에게 티 내거나 연락하지는 않아요. 대신 그 모든 기억과 아쉬움을 혼자 속으로 삭히느라 마음속 잔상이 꽤 오래 남아요.",
      chips: ["장기 여운", "무연락 인내", "속앓이 주의"],
      scene: "겉으론 조용히 일상을 살고 연락도 끊었지만, 몇 달 뒤 문득 같은 계절 바람이 불면 혼자 가슴이 먹먹해져요.",
      signals: [
        "헤어진 뒤 오히려 더 말수가 줄고 조용해짐",
        "자존심 상해서라도 먼저 연락은 절대 안 함",
        "혼자 과거의 내 말·행동을 자책하는 버릇이 있음"
      ],
      mine: "누구에게도 말하지 않고 혼자 자책까지 떠안으면 마음의 짐이 너무 커져요. 이별은 한 사람의 잘못만으로 생기지 않아요.",
      fix: "내 탓으로만 돌리는 생각을 멈추고, 믿을 만한 사람과 대화하거나 새로운 환경(여행·모임·취미)으로 시선을 옮겨 주세요.",
      match: "새벽 플리 정주행형(속마음을 부담 없이 끌어내 같이 풀어 줌)",
      clash: "낮엔 갓생 밤엔 기습타격형(서로 아픈 티를 안 내서 거리가 안 좁혀짐)",
      tips: [
        "'내가 더 잘했으면' 대신 '그때는 그게 최선이었다'고 말해 주기",
        "평소 안 가던 동네 카페나 전시회로 공간 환기하기",
        "오래 품었던 물건 하나쯤은 이제 놓아주기"
      ],
      tip: "혼자 오래 버티느라 애썼어요. 이제 네 편이 되어 줄 시간이에요."
    },
    "breakup-storm": {
      key: "breakup-storm", code: "3축 풀가동", emoji: "🌪️", name: "이별 풀코스 장기전형", full: "이별 풀코스 장기전형 (3축 풀가동)",
      level: "후유증 최고 · 3중 압박 모드",
      tagline: "겉으론 버티면서 속으론 미련 + 밤마다 염탐 충동까지 한 번에 몰리는 타입",
      summary: "사람을 진심으로 깊게 사랑했던 만큼 이별의 파도도 온몸으로 맞아요. 주변엔 괜찮은 척하면서 혼자 있을 땐 기억 복기와 연락 충동이 겹쳐 제일 지치기 쉬워요.",
      chips: ["진심 과몰입", "밤마다 흔들림", "회복 케어 필수"],
      scene: "낮에는 평소처럼 지내려 애쓰지만 밤이 되면 사진첩·플레이리스트·상대 프사를 오가며 잠을 설쳐요. 마음 에너지를 제일 많이 쓰는 상태예요.",
      signals: [
        "낮과 밤의 감정 기복이 극심함",
        "추억 회상과 상대 근황 확인이 동시에 돌아감",
        "체력·수면 리듬까지 이별에 영향을 받음"
      ],
      mine: "지금은 이별 자체가 힘든 것도 있지만, 스스로를 너무 혹사시키고 있어서 더 힘들어요. '빨리 괜찮아져야 해'라는 압박이 독이 돼요.",
      fix: "당장 잊으려 애쓰지 말고 '오늘 하루 잘 자고 잘 먹기'부터 챙기세요. 감정이 너무 무거울 땐 친한 사람에게 도움을 청하는 게 가장 빠른 회복이에요.",
      match: "깔끔 마침표 쿨다운형(흔들리는 밤에 현실적인 닻이 되어 줌)",
      clash: "이별 풀코스 장기전형(둘 다 감정이 깊어 헤어짐과 만남을 반복하기 쉬움)",
      tips: [
        "가장 먼저 수면 시간과 식사 리듬부터 챙기기",
        "상대 SNS·톡방은 당분간 눈에 안 띄게 뮤트해 두기",
        "혼자 끙끙대지 말고 믿는 친구에게 오늘 기분 그대로 말하기"
      ],
      tip: "깊이 사랑했던 만큼 회복에도 시간이 걸리는 게 당연해요. 조급해하지 마세요."
    }
  };

  function breakupCompute(answers) {
    var axes = { lingering: 0, mask: 0, impulse: 0 };
    BREAKUP_QUESTIONS.forEach(function (q, i) {
      var o = q.opts[answers[i]];
      axes[q.axis] += o.v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var lingeringHigh = isHigh(axes.lingering);
    var maskHigh = isHigh(axes.mask);
    var impulseHigh = isHigh(axes.impulse);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var lingeringPct = pct(axes.lingering);
    var maskPct = pct(axes.mask);
    var impulsePct = pct(axes.impulse);

    var total = axes.lingering + axes.mask + axes.impulse;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = lingeringHigh
      ? (maskHigh ? (impulseHigh ? "breakup-storm" : "breakup-deep") : (impulseHigh ? "breakup-nostalgia" : "breakup-lingering"))
      : (maskHigh ? (impulseHigh ? "breakup-work" : "breakup-mask") : (impulseHigh ? "breakup-impulse" : "breakup-clean"));
    var type = BREAKUP_TYPES[key];

    return {
      kind: "single",
      testId: "breakup",
      hero: {
        label: "나의 이별 후유증 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "후유증 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 이별 후 모드 3축",
          items: [
            { label: "미련·추억 잔상", pct: lingeringPct, desc: lingeringHigh ? "추억과 물건이 마음속에 오래 남아요" : "지난 기억을 비교적 담백하게 정리해요" },
            { label: "혼자 속앓이", pct: maskPct, desc: maskHigh ? "티 안 내고 혼자 삼키는 편이에요" : "감정을 주변에 털어놓으며 풀어요" },
            { label: "연락·염탐 충동", pct: impulsePct, desc: impulseHigh ? "프사 확인이나 연락 충동이 올라와요" : "선을 긋고 흔들리지 않으려 해요" }
          ]
        },
        { type: "text", title: "이별하면 이래요", body: type.scene },
        { type: "list", title: "내 이별 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "회복 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "이별 후유증 & 회복력 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["후유증 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "미련 잔상", pct: lingeringPct },
          { label: "혼자 속앓이", pct: maskPct },
          { label: "염탐·연락 충동", pct: impulsePct }
        ]
      },
      type: type,
      lingeringPct: lingeringPct,
      maskPct: maskPct,
      impulsePct: impulsePct,
      score: score
    };
  }

  var BREAKUP = {
    id: "breakup",
    title: "이별 후유증 & 회복력 테스트",
    short: "이별 후유증 테스트",
    subtitle: "헤어지고 나면 나는 어떤 모드일까?",
    desc: "헤어진 날 밤부터 한 달 뒤까지, 12가지 이별 장면에 답하면 미련·추억 잔상, 혼자 속앓이, 연락·염탐 충동 세 축으로 내 이별 후유증 지수(0~99%)와 깔끔 마침표 쿨다운형부터 이별 풀코스 장기전형까지 8가지 이별 모드가 나와요. 팩폭과 회복 처방전까지.",
    emoji: "💔",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: BREAKUP_QUESTIONS,
    compute: breakupCompute
  };

  /* =========================================================================
     사랑의 언어 & 애정 수신기 테스트 (lovelang) — 12문항 · 말·시간·케어 3축 · 8유형
     ========================================================================= */

  var LOVELANG_QUESTIONS = [
    {
      axis: "words",
      q: "힘든 일이 있던 날, 연인이 '오늘 진짜 수고했어. 네가 자랑스러워'라고 말해 주면",
      opts: [
        { t: "기분이 확 풀리고 그 말을 몇 번이고 다시 떠올린다", v: 2 },
        { t: "하루 종일 무거웠던 마음이 그 한마디로 다 녹는다", v: 3 },
        { t: "'갑자기 왜 이러지?' 싶고 크게 와닿지는 않는다", v: 0 },
        { t: "고맙긴 한데 금방 잊고 평소처럼 돌아간다", v: 1 }
      ]
    },
    {
      axis: "time",
      q: "연인이 '이번 주말엔 다른 약속 다 미뤘어. 너랑만 있으려고'라고 하면",
      opts: [
        { t: "같이 있으면 되지, 굳이 다른 약속까지 미룰 필요는 없어 보인다", v: 1 },
        { t: "오히려 부담스러워서 '그 시간에 네 일 하지' 싶다", v: 0 },
        { t: "그렇게까지 시간을 비워 줬다는 게 제일 큰 사랑으로 느껴진다", v: 3 },
        { t: "반갑긴 한데, 나는 미룰 정도까지는 아니어도 된다고 말한다", v: 2 }
      ]
    },
    {
      axis: "care",
      q: "내가 몸이 안 좋다고 했을 때, 연인이 죽을 끓여 놓고 약까지 사다 주면",
      opts: [
        { t: "그냥 혼자 푹 쉬게 해 주는 게 더 좋다", v: 0 },
        { t: "고맙고 든든하다. 말로 백 번보다 이게 낫다", v: 2 },
        { t: "고맙긴 한데 괜히 미안하고 혼자 있고 싶은 마음이 반이다", v: 1 },
        { t: "그 손길이 제일 크게 와닿아서 코끝이 찡해진다", v: 3 }
      ]
    },
    {
      axis: "words",
      q: "연인이 갑자기 '너는 내가 만난 사람 중에 제일 다정해'라고 하면",
      opts: [
        { t: "그 말이 일주일 내내 남아서 혼자 웃는다", v: 3 },
        { t: "고맙다고 웃어 넘기고 특별히 오래 남지는 않는다", v: 1 },
        { t: "칭찬은 언제 들어도 기분 좋다. 하루가 가벼워진다", v: 2 },
        { t: "부담스러워서 '그런 말은 좀…' 하고 화제를 돌린다", v: 0 }
      ]
    },
    {
      axis: "time",
      q: "연인이 저녁 내내 폰을 내려놓고 내 얘기만 들어 주면",
      opts: [
        { t: "좋다. 얘기가 길어질수록 더 가깝게 느껴진다", v: 2 },
        { t: "오래 얘기하는 것보다 각자 할 일 하는 게 편하다", v: 0 },
        { t: "그 시간이 하루 중 제일 큰 충전이다", v: 3 },
        { t: "얘기하다 보면 자연스럽게 둘 다 폰을 보게 된다", v: 1 }
      ]
    },
    {
      axis: "care",
      q: "연인이 내 가방에 내가 좋아하는 간식과 짧은 손편지를 몰래 넣어 두고 갔을 때",
      opts: [
        { t: "고맙지만 괜히 미안하고 부담스러운 마음이 반이다", v: 1 },
        { t: "그 작은 걸 기억했다는 게 사랑의 증거 같아서 뭉클하다", v: 3 },
        { t: "그런 건 굳이 안 해도 된다. 오히려 난처하다", v: 0 },
        { t: "기분 좋다. '이 사람이 날 이렇게 챙기네' 싶다", v: 2 }
      ]
    },
    {
      axis: "words",
      q: "싸우고 나서 연인이 '아까는 내가 말이 심했어. 네 마음 알 것 같아'라고 정리해 주면",
      opts: [
        { t: "그런 말보다 아무 일 없던 듯 행동으로 풀어 주면 좋겠다", v: 0 },
        { t: "말로 정리해 주니까 마음이 조금씩 풀린다", v: 2 },
        { t: "그 한마디로 서운함이 거의 다 녹는다", v: 3 },
        { t: "말보다 시간이 지나야 풀리는 편이다", v: 1 }
      ]
    },
    {
      axis: "time",
      q: "연인이 하루 일과를 틈틈이 공유하고 내 하루도 물어봐 줄 때",
      opts: [
        { t: "내 하루를 같이 살고 있다는 느낌이 들어서 좋다", v: 3 },
        { t: "굳이 하루 일과를 다 공유할 필요는 없다고 생각한다", v: 0 },
        { t: "바쁘면 나중에 몰아서 얘기하면 되지 싶다", v: 1 },
        { t: "사소한 톡들이 쌓이는 게 좋다", v: 2 }
      ]
    },
    {
      axis: "care",
      q: "지나가다 연인이 손을 잡거나 머리를 쓰다듬어 줄 때",
      opts: [
        { t: "좋다. 스킨십은 말보다 빨리 마음이 전해진다", v: 2 },
        { t: "그런가 보다 하고 별생각 없이 넘긴다", v: 1 },
        { t: "사람 많은 곳에서는 좀 피하게 된다", v: 0 },
        { t: "그 손길 하나에 마음이 확 내려앉고 안심된다", v: 3 }
      ]
    },
    {
      axis: "time",
      q: "둘이 카페에서 두 시간 넘게 별말 없이 각자 책을 보다가 나왔을 때",
      opts: [
        { t: "따로 있는 것과 다를 게 없다고 느낀다", v: 1 },
        { t: "말 없이도 같이 있는 게 좋다. 그런 시간이 제일 좋다", v: 3 },
        { t: "편안하고 좋다. 옆에 있다는 것 자체가 좋다", v: 2 },
        { t: "같이 있는데 각자 딴짓이면 혼자 있는 게 낫다", v: 0 }
      ]
    },
    {
      axis: "words",
      q: "연인이 친구들 앞에서 '우리 OO가 진짜 잘해' 하고 자랑할 때",
      opts: [
        { t: "쑥스러워서 다음엔 하지 말라고 하고 싶다", v: 0 },
        { t: "좋긴 한데 굳이 남들 앞에서 그럴 필요 있나 싶다", v: 1 },
        { t: "그 자리에서 세상에서 제일 사랑받는 사람이 된 기분이다", v: 3 },
        { t: "쑥스럽지만 기분 좋다. 집에 와서도 그 말이 생각난다", v: 2 }
      ]
    },
    {
      axis: "care",
      q: "연인이 집안일을 말없이 다 해 두고 '오늘은 너는 쉬어'라고 할 때",
      opts: [
        { t: "고맙고 든든하다. 대신 내 몫을 못 해서 미안해진다", v: 2 },
        { t: "내 공간은 내가 정리하는 게 편하다", v: 0 },
        { t: "고맙긴 한데 물건 위치가 바뀌어서 살짝 답답하다", v: 1 },
        { t: "말보다 그 행동이 제일 큰 '사랑해' 같다", v: 3 }
      ]
    }
  ];

  var LOVELANG_TYPES = {
    "lovelang-full": {
      key: "lovelang-full", code: "3축 풀가동", emoji: "💌", name: "애정 풀옵션 수신기", full: "애정 풀옵션 수신기 (3축 풀가동)",
      level: "애정 감도 최고 · 전 채널 수신",
      tagline: "칭찬도, 같이 있는 시간도, 말없는 손길도 다 사랑으로 읽히는 타입",
      summary: "세 채널이 전부 열려 있어요. 상대가 애정을 표현하는 방식이 무엇이든 그걸 사랑으로 받아들이고, 받은 만큼 다시 돌려주려 해요. 사랑이 오가는 게 눈에 보이는 사람이에요.",
      scene: "데이트에서 상대가 내 얘기를 끝까지 들어 주고, 헤어지기 전 따뜻한 말 한마디를 건네면 그날 하루가 통째로 좋아져요. 손을 잡아 주는 것만으로도 마음이 풀려요.",
      signals: [
        "애정 표현을 받으면 표정에 바로 다 드러남",
        "받은 걸 그대로 돌려주려고 머리를 씀",
        "상대의 사소한 말과 행동을 오래 기억함"
      ],
      mine: "세 채널이 다 열려 있다 보니, 상대가 조금만 무심해도 '오늘 나 싫어졌나?' 하고 크게 흔들려요. 애정을 확인하는 빈도가 상대보다 잦아서, 나도 모르게 확인을 요구하게 돼요.",
      fix: "받는 것만큼 내가 먼저 표현해 보세요. 상대가 어떤 방식으로 사랑을 주는지 관찰하고 그 방식으로 돌려주면, 내가 원하는 만큼 돌아오는 일이 많아져요.",
      match: "손길 감지 수신기(표현이 적어도 행동으로 꾸준히 챙겨 세 채널을 다 채워 줌)",
      clash: "저전력 평정 수신기(내 애정 표현이 과하게 느껴질 수 있어 온도차가 큼)",
      tips: [
        "하루 한 번, 오늘 고마웠던 점을 말로 전하기",
        "상대가 좋아하는 표현 방식을 하나 물어보기",
        "애정이 부족하다고 느낄 때 바로 서운해하기보다 한 번 더 지켜보기"
      ],
      tip: "사랑을 잘 받는 사람은 사랑을 잘 보내는 사람이에요.",
      chips: ["전 채널 수신", "표정에 다 씀", "애정 과몰입"]
    },
    "lovelang-talk": {
      key: "lovelang-talk", code: "말·시간 높음", emoji: "🗣️", name: "말과 시간 풀충전 수신기", full: "말과 시간 풀충전 수신기 (말·시간 높음)",
      level: "애정 감도 높음 · 대화 충전형",
      tagline: "다정한 말과 온전한 시간이 있으면 손길이 조금 부족해도 충분한 타입",
      summary: "말로 확인받고, 같이 보낸 시간으로 채워지는 사람이에요. 스킨십이나 물질적인 챙김보다 '나한테 집중해 주는 시간'과 '말로 표현해 주는 진심'에서 사랑을 크게 느껴요.",
      scene: "주말에 폰 내려놓고 두 시간 수다 떨고 나면 그 한 주가 든든해요. 반대로 같이 있는데 상대가 계속 화면만 보면 아무 말 없어도 서운함이 확 올라와요.",
      signals: [
        "대화가 길어지면 관계가 깊어진다고 느낌",
        "'고마워' '사랑해' 한마디에 하루가 달라짐",
        "같이 있는데 딴짓하면 혼자인 것 같아 서운함"
      ],
      mine: "말과 시간으로 사랑을 확인하는 만큼, 상대가 조용하고 무뚝뚝하면 '마음이 식었나' 하고 혼자 해석해요. 표현이 적은 사람을 만나면 사랑받고 있다는 느낌을 놓치기 쉬워요.",
      fix: "상대의 조용한 표현(밥 챙겨 주기, 시간 맞춰 오기)도 사랑의 언어라는 걸 기억하세요. 그리고 내가 원하는 말과 시간을 구체적으로 부탁해 보세요.",
      match: "애정 풀옵션 수신기(말과 시간을 아끼지 않아 내 채널을 정확히 채워 줌)",
      clash: "손길 감지 수신기(말보다 행동인 상대라 표현이 자꾸 엇갈림)",
      tips: [
        "상대에게 '이런 말 해주면 좋아' 한 가지만 알려주기",
        "데이트 중 30분은 폰을 뒤집어 두기",
        "같이 할 수 있는 취미 하나 정해 보기"
      ],
      tip: "같이 보낸 시간은 말이 되어 남아요.",
      chips: ["수다 충전", "폰 내려놓기", "말에 약함"]
    },
    "lovelang-hug": {
      key: "lovelang-hug", code: "말·케어 높음", emoji: "🫂", name: "말과 손길 밀착 수신기", full: "말과 손길 밀착 수신기 (말·케어 높음)",
      level: "애정 감도 높음 · 밀착 확인형",
      tagline: "다정한 말과 말없는 손길이 같이 있을 때 제일 안심되는 타입",
      summary: "칭찬과 진심 어린 말에 마음이 열리고, 동시에 손잡기·포옹 같은 스킨십과 작은 챙김에서 안심해요. 시간을 길게 쓰는 것보다 짧아도 밀도 있는 애정을 원해요.",
      scene: "바쁜 날에도 잠깐 만나서 안아 주고 '오늘 고생했어' 한마디만 들으면 충전이 돼요. 오래 붙어 있는 것보다 그 순간의 온도가 중요해요.",
      signals: [
        "스킨십과 말이 함께 있을 때 제일 안정됨",
        "오래 못 만나도 짧은 만남의 밀도로 버팀",
        "'보고 싶었어' 한마디에 하루가 풀림"
      ],
      mine: "밀도가 없으면 길게 만나도 허전해요. 그래서 상대가 편하게만 대하면 '나한테 관심이 줄었나' 하고 서운해지기 쉬워요.",
      fix: "만나는 시간이 짧아도 괜찮다고 말해 주고, 대신 만날 때 확실히 애정을 표현하는 루틴(인사 포옹, 한 줄 칭찬)을 만들어 보세요.",
      match: "애정 풀옵션 수신기(말과 손길을 둘 다 주는 상대라 가장 편안함)",
      clash: "몰입 대기 수신기(시간을 길게 쓰는 쪽과 밀도를 중시하는 쪽이라 엇갈림)",
      tips: [
        "헤어질 때 한 번 꼭 안아 주기로 약속하기",
        "하루 한 줄 다정한 톡 보내기",
        "오랜만에 만나면 짧아도 온전히 집중하기"
      ],
      tip: "짧아도 진한 사랑이 오래 남아요.",
      chips: ["말+스킨십", "밀도 중시", "짧고 진하게"]
    },
    "lovelang-praise": {
      key: "lovelang-praise", code: "말만 높음", emoji: "✨", name: "칭찬 한마디 충전 수신기", full: "칭찬 한마디 충전 수신기 (말만 높음)",
      level: "애정 감도 중간 · 말 충전형",
      tagline: "시간과 손길보다 말 한마디에 마음이 크게 움직이는 타입",
      summary: "사랑은 말로 들어야 실감 나는 사람이에요. 칭찬, 고마움, 진심 어린 한마디가 하루의 온도를 바꿔요. 반대로 애써도 말이 없으면 사랑을 못 느껴요.",
      scene: "'너 덕분에 좋았어' 한마디면 다음 날도 기분이 좋아요. 같이 오래 있어도 무뚝뚝하기만 하면 마음이 허해져요.",
      signals: [
        "칭찬과 감사 표현을 오래 기억함",
        "말로 정리해 주면 서운함이 빨리 풀림",
        "행동보다 말의 온도에 민감함"
      ],
      mine: "마음은 말로 해 줘야 아는데, 상대는 행동으로 이미 다 하고 있다고 생각할 수 있어요. 그래서 '해 주는 건 많은데 사랑받는 느낌이 없다'는 서운함이 반복돼요.",
      fix: "행동으로 챙겨 주는 상대라면 그 행동에 먼저 고마움을 말해 보세요. 그러면 상대도 말로 표현하는 법을 배우게 돼요.",
      match: "애정 풀옵션 수신기(말을 아끼지 않아 내가 원하는 방식으로 채워 줌)",
      clash: "손길 감지 수신기(무뚝뚝한 행동파라 말이 부족하게 느껴짐)",
      tips: [
        "상대에게 '칭찬 한마디만 더 해 주면 좋아' 말해 두기",
        "나도 하루 한 번 구체적으로 칭찬하기",
        "말이 없으면 서운해하기보다 먼저 물어보기"
      ],
      tip: "들어야 아는 사랑도 있어요. 부탁하는 게 부끄러운 일은 아니에요.",
      chips: ["말에 약함", "칭찬 저장", "무뚝뚝함 주의"]
    },
    "lovelang-together": {
      key: "lovelang-together", code: "시간·케어 높음", emoji: "🧸", name: "동행 충전 수신기", full: "동행 충전 수신기 (시간·케어 높음)",
      level: "애정 감도 높음 · 함께하는 행동형",
      tagline: "같이 있어 주고 같이 해 주는 것에서 사랑을 확실히 느끼는 타입",
      summary: "말보다 함께 쌓는 시간과 실제로 챙겨 주는 행동이 큰 사랑이에요. 같이 밥 먹고, 같이 다녀오고, 필요한 걸 미리 준비해 두는 것에서 애정을 느껴요.",
      scene: "말 한마디 없어도 내가 좋아하는 간식을 사다 주고 주말 계획을 같이 짜 주면, 그게 제일 큰 사랑 같아요.",
      signals: [
        "같이 하는 일이 쌓일수록 관계가 깊다고 느낌",
        "말보다 행동과 시간을 먼저 봄",
        "함께한 경험을 오래 기억함"
      ],
      mine: "말로 표현하는 걸 잘 못 하는 쪽이라, 상대가 '사랑한다는 말을 안 한다'고 서운해할 수 있어요. 행동만으로는 다 전달되지 않아요.",
      fix: "행동으로 충분하다고 생각하지 말고 하루 한 번은 말로도 표현해 보세요. 함께한 시간에 이름을 붙여 주는 것도 좋아요.",
      match: "말과 시간 풀충전 수신기(내가 쌓는 시간을 함께 좋아해 줌)",
      clash: "칭찬 한마디 충전 수신기(말을 원하는 쪽과 행동으로 보여 주는 쪽이 어긋남)",
      tips: [
        "데이트 후 '오늘 어땠어?' 물어보기",
        "함께할 일을 미리 계획해 두기",
        "하루 한 번은 말로도 애정 표현하기"
      ],
      tip: "같이 걸은 길이 곧 사랑의 기록이에요.",
      chips: ["함께가 답", "말보다 행동", "무뚝뚝 주의"]
    },
    "lovelang-time": {
      key: "lovelang-time", code: "시간만 높음", emoji: "⏳", name: "몰입 대기 수신기", full: "몰입 대기 수신기 (시간만 높음)",
      level: "애정 감도 중간 · 시간 충전형",
      tagline: "온전히 집중해 주는 시간이 사랑의 증거라고 느끼는 타입",
      summary: "같이 있는데도 딴 데 정신이 팔려 있으면 혼자인 것 같아요. 말이나 스킨십이 적어도, 상대가 시간을 내서 집중해 주면 사랑받는다고 느껴요.",
      scene: "주말 하루를 나에게 비워 주고 폰을 내려놓으면 그게 최고의 데이트예요. 반대로 같이 있는데 계속 화면만 보면 서운해서 말수가 줄어요.",
      signals: [
        "'같이 있는데 딴짓'에 예민함",
        "시간을 내 주는 걸 사랑의 크기로 봄",
        "짧은 만남보다 온전한 하루를 선호함"
      ],
      mine: "시간을 빼앗기는 느낌에 예민해서, 상대가 바쁜 시기에 '나한테 관심이 없어졌다'고 오해하기 쉬워요. 상대의 사정을 살피기보다 시간의 양을 재게 돼요.",
      fix: "상대가 바쁠 때는 시간의 양 대신 집중의 질을 봐 주세요. 그리고 내가 원하는 시간을 미리 약속해 두면 서운함이 줄어요.",
      match: "말과 시간 풀충전 수신기(온전한 시간을 함께 채워 줌)",
      clash: "말과 손길 밀착 수신기(짧고 진한 쪽과 길게 함께하는 쪽이 엇갈림)",
      tips: [
        "주말 중 하루는 폰 없이 보내기로 정하기",
        "만날 때 첫 10분은 서로의 하루 얘기만 하기",
        "바쁜 시기엔 짧은 약속을 미리 잡아 두기"
      ],
      tip: "시간을 내 준다는 건, 그 사람의 하루를 나눠 준다는 뜻이에요.",
      chips: ["집중이 사랑", "딴짓 예민", "온전한 하루"]
    },
    "lovelang-care": {
      key: "lovelang-care", code: "케어만 높음", emoji: "🍲", name: "손길 감지 수신기", full: "손길 감지 수신기 (케어만 높음)",
      level: "애정 감도 중간 · 행동 케어형",
      tagline: "말보다 말없이 챙겨 주는 손길에서 사랑을 확실히 느끼는 타입",
      summary: "다정한 말이나 긴 시간보다, 실제로 도와주고 챙겨 주는 행동이 사랑으로 느껴져요. 필요한 걸 미리 알아채고 준비해 두는 사람에게 마음이 열려요.",
      scene: "비 온다는 말에 우산을 챙겨 두고, 바쁜 날 밥을 사다 주는 상대에게서 사랑을 느껴요. 말은 서툴러도 행동이 정확해요.",
      signals: [
        "부탁하기 전에 챙겨 주면 크게 감동함",
        "말보다 행동을 오래 기억함",
        "스킨십보다 실질적인 도움에서 안심함"
      ],
      mine: "행동이 없으면 마음도 없다고 느끼기 쉬워서, 말로만 다정한 상대를 얕보게 돼요. 상대는 표현했다고 생각하는데 나는 못 받은 셈이 되죠.",
      fix: "상대가 말로 하는 애정 표현도 언어라는 걸 인정해 주세요. 그리고 내가 알아채는 행동을 하나 콕 집어 고마움을 전해 보세요.",
      match: "동행 충전 수신기(행동과 시간으로 꾸준히 챙겨 줌)",
      clash: "칭찬 한마디 충전 수신기(말만 하는 상대에게 마음이 잘 안 열림)",
      tips: [
        "상대가 해 준 챙김을 그날 바로 말로 고마워하기",
        "알아채 줬으면 하는 걸 한 가지 알려주기",
        "나도 말로 표현하는 연습을 조금씩 해 보기"
      ],
      tip: "말없이 챙겨 주는 사람일수록, 고마움은 말로 남겨 주세요.",
      chips: ["행동이 사랑", "챙김 감지", "말은 서툼"]
    },
    "lovelang-calm": {
      key: "lovelang-calm", code: "3축 모두 낮음", emoji: "🔋", name: "저전력 평정 수신기", full: "저전력 평정 수신기 (3축 모두 낮음)",
      level: "애정 감도 낮음 · 자기 리듬형",
      tagline: "애정 표현에 크게 흔들리지 않고 자기 리듬대로 사랑하는 타입",
      summary: "칭찬도, 붙어 있는 시간도, 손길도 없으면 아쉽긴 하지만 일상이 흔들릴 정도는 아니에요. 사랑을 확인하는 방식이 표현보다 신뢰와 꾸준함에 가까워요.",
      scene: "연락이 뜸해도 '바쁜가 보다' 하고 넘어가고, 각자 할 일을 하면서도 관계는 편안해요. 대신 애정 표현을 요구받으면 조금 부담스러워해요.",
      signals: [
        "애정 표현이 적어도 크게 서운해하지 않음",
        "혼자만의 시간이 있어야 편함",
        "말보다 행동의 일관성으로 신뢰를 쌓음"
      ],
      mine: "표현이 적으니 상대는 '나를 좋아하긴 하나' 하고 확신을 못 가질 수 있어요. 무던함이 무관심으로 보이는 순간이 있어요.",
      fix: "마음이 없다는 게 아니라 표현이 적은 것뿐이에요. 하루 한 번, 짧아도 확실한 애정 표현을 습관으로 만들어 보세요.",
      match: "손길 감지 수신기(말을 요구하지 않고 행동으로 신뢰를 쌓는 상대)",
      clash: "애정 풀옵션 수신기(표현을 많이 원하는 상대와 온도차가 큼)",
      tips: [
        "하루 한 번 '오늘 어땠어' 물어보기",
        "고마울 때는 짧게라도 말로 표현하기",
        "혼자만의 시간이 필요하다고 미리 말해 두기"
      ],
      tip: "조용한 사랑도 사랑이에요. 다만 가끔은 말해 주세요.",
      chips: ["저전력", "자기 리듬", "표현 연습"]
    }
  };

  function lovelangCompute(answers) {
    var axes = { words: 0, time: 0, care: 0 };
    LOVELANG_QUESTIONS.forEach(function (q, i) {
      axes[q.axis] += q.opts[answers[i]].v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var wordsHigh = isHigh(axes.words);
    var timeHigh = isHigh(axes.time);
    var careHigh = isHigh(axes.care);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var wordsPct = pct(axes.words);
    var timePct = pct(axes.time);
    var carePct = pct(axes.care);

    var total = axes.words + axes.time + axes.care;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = wordsHigh
      ? (timeHigh ? (careHigh ? "lovelang-full" : "lovelang-talk") : (careHigh ? "lovelang-hug" : "lovelang-praise"))
      : (timeHigh ? (careHigh ? "lovelang-together" : "lovelang-time") : (careHigh ? "lovelang-care" : "lovelang-calm"));
    var type = LOVELANG_TYPES[key];

    return {
      kind: "single",
      testId: "lovelang",
      hero: {
        label: "나의 애정 감도 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "애정 감도 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 애정 수신 3채널",
          items: [
            { label: "말·감정 표현", pct: wordsPct, desc: wordsHigh ? "칭찬과 진심 어린 말에 크게 반응해요" : "말보다 다른 표현에서 사랑을 확인해요" },
            { label: "함께·시간 몰입", pct: timePct, desc: timeHigh ? "온전히 집중해 주는 시간이 곧 사랑이에요" : "시간의 양보다 다른 신호를 더 봐요" },
            { label: "행동·스킨십 케어", pct: carePct, desc: careHigh ? "챙겨 주는 행동과 손길에 마음이 풀려요" : "말없는 챙김보다 직접 확인하는 편이에요" }
          ]
        },
        { type: "text", title: "사랑받는다고 느끼는 순간", body: type.scene },
        { type: "list", title: "내 애정 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "애정 충전 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "사랑의 언어 & 애정 수신기 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["감도 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "말·표현", pct: wordsPct },
          { label: "함께·시간", pct: timePct },
          { label: "행동·케어", pct: carePct }
        ]
      },
      type: type,
      wordsPct: wordsPct,
      timePct: timePct,
      carePct: carePct,
      score: score
    };
  }

  var LOVELANG = {
    id: "lovelang",
    title: "사랑의 언어 & 애정 수신기 테스트",
    short: "사랑의 언어 테스트",
    subtitle: "내가 진짜 사랑받는다고 느끼는 순간은?",
    desc: "요즘 도는 사랑의 언어 테스트를 3채널로 다시 짠 커플랩 버전. 12가지 장면에 답하면 다정한 말(말·감정 표현), 온전히 함께하는 시간(함께·시간 몰입), 말없이 챙겨 주는 손길(행동·스킨십 케어) 세 축으로 내 애정 감도 지수(0~99%)와 애정 풀옵션 수신기부터 저전력 평정 수신기까지 8가지 유형이 나와요. 팩폭과 애정 충전 처방전까지.",
    emoji: "💌",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: LOVELANG_QUESTIONS,
    compute: lovelangCompute
  };

  var VALUES_QUESTIONS = [
    {
      axis: "space",
      q: "주말에 둘 다 특별한 약속이 없을 때, 가장 이상적인 하루는?",
      opts: [
        { t: "하루 종일 같이 붙어서 밥 먹고 산책하고 같은 거 보는 날", v: 3 },
        { t: "각자 집에서 충분히 쉬다가 저녁에만 잠깐 보는 편", v: 1 },
        { t: "그주 컨디션 따라 보고 싶으면 보고, 아니면 각자 보낸다", v: 0 },
        { t: "낮부터 만나서 저녁까지 같이 보내면 딱 적당하다", v: 2 }
      ]
    },
    {
      axis: "money",
      q: "연인과 2박 3일 여행을 가기로 했을 때, 숙소와 예산 기준은?",
      opts: [
        { t: "예산 상한선을 먼저 정하고 가성비 좋은 숙소를 찾는다", v: 2 },
        { t: "조금 비싸도 마음에 드는 숙소면 기분 좋게 결제한다", v: 0 },
        { t: "교통·숙소·식비 예산을 항목별로 나눠 미리 합의한다", v: 3 },
        { t: "큰 틀만 맞추고 현지에서 먹고 싶은 거 있으면 더 쓴다", v: 1 }
      ]
    },
    {
      axis: "talk",
      q: "연인의 말에 서운한 점이 생겼을 때, 내 첫 반응은?",
      opts: [
        { t: "그 자리에서 바로 '방금 그 말은 좀 서운해' 하고 꺼낸다", v: 3 },
        { t: "일단 넘기고 혼자 며칠 생각해 본 뒤 괜찮으면 안 꺼낸다", v: 0 },
        { t: "감정만 살짝 가라앉힌 뒤 그날 밤 안에는 꼭 말한다", v: 2 },
        { t: "며칠 두고 보다가 같은 일이 또 생기면 그때 얘기한다", v: 1 }
      ]
    },
    {
      axis: "space",
      q: "바쁜 평일, 연인과의 연락 빈도는 어느 정도가 편할까?",
      opts: [
        { t: "일 끝나고 저녁에 한두 번 생존신고 정도면 충분하다", v: 0 },
        { t: "틈날 때마다 뭐 하는지 톡을 주고받아야 연결된 느낌이다", v: 3 },
        { t: "점심·퇴근 때 안부 묻고 자기 전에 통화 잠깐이면 좋다", v: 2 },
        { t: "바쁘면 톡 늦어도 상관없고 밤에 몰아서 얘기하면 된다", v: 1 }
      ]
    },
    {
      axis: "money",
      q: "만약 함께 살거나 미래를 구체적으로 계획한다면, 돈 관리는?",
      opts: [
        { t: "공동 통장에 생활비만 넣고 나머지는 각자 알아서 쓴다", v: 1 },
        { t: "수입·지출·저축 목표를 전부 공유하고 한 팀처럼 굴린다", v: 3 },
        { t: "고정비랑 데이트 통장만 같이 쓰고 각자 저축은 따로 한다", v: 2 },
        { t: "돈 얘기는 괜히 예민해지니 각자 내고 싶은 만큼 낸다", v: 0 }
      ]
    },
    {
      axis: "talk",
      q: "둘이 크게 다투고 분위기가 얼어붙었을 때, 화해 방식은?",
      opts: [
        { t: "시간이 약이라 하루 이틀 각자 식히고 자연스럽게 푼다", v: 0 },
        { t: "서로 감정이 격해지면 잠시 쉬었다가 그날 안에 다시 마주 앉는다", v: 2 },
        { t: "잘잘못이나 오해가 남지 않게 끝까지 대화를 마치고 잔다", v: 3 },
        { t: "다음 날 가벼운 안부 톡으로 슬쩍 분위기를 녹인다", v: 1 }
      ]
    },
    {
      axis: "space",
      q: "연인이 동성·이성 친구들과 1박 2일 여행을 간다고 하면?",
      opts: [
        { t: "미리 일정만 공유해 주면 갔다 와서 재미있게 얘기 듣는다", v: 1 },
        { t: "동성 친구여도 1박은 신경 쓰여서 웬만하면 안 갔으면 한다", v: 3 },
        { t: "연애 전부터 있던 모임이면 별다른 조건 없이 다녀오라 한다", v: 0 },
        { t: "누구랑 가는지, 숙소는 어떤지 미리 다 알고 있어야 안심된다", v: 2 }
      ]
    },
    {
      axis: "money",
      q: "평소 데이트 비용이나 기념일 선물에 대한 내 생각은?",
      opts: [
        { t: "쓸 때는 확 쓰고 평소엔 알뜰하게 챙기는 편이다", v: 2 },
        { t: "기념일엔 분위기 값으로 아끼지 않고 크게 쓰는 편이다", v: 0 },
        { t: "그때그때 여유 있는 사람이 내고 크게 계산하지 않는다", v: 1 },
        { t: "데이트 통장이나 번갈아 내기로 늘 비슷한 비율을 맞춘다", v: 3 }
      ]
    },
    {
      axis: "talk",
      q: "내가 지금 제일 힘든 고민을 안고 있을 때, 연인에게 바라는 건?",
      opts: [
        { t: "내가 먼저 말 꺼내기 전까진 조용히 평소처럼 대해 주면 좋다", v: 0 },
        { t: "내 편이 돼서 같이 고민해 주고 현실적인 해결책도 같이 찾는다", v: 3 },
        { t: "해결책보다는 맛있는 거 사 주면서 기분 전환시켜 주면 좋다", v: 1 },
        { t: "먼저 물어봐 주면 고맙고, 짧게라도 내 편 들어 주면 풀린다", v: 2 }
      ]
    },
    {
      axis: "space",
      q: "연애 중에도 나만의 취미나 혼자 있는 시간이 꼭 필요할까?",
      opts: [
        { t: "취미도 웬만하면 연인과 같이 배우고 즐기는 게 제일 좋다", v: 3 },
        { t: "혼자만의 루틴이 무너지면 연애도 지쳐서 꼭 지켜야 한다", v: 0 },
        { t: "일주일에 하루 이틀은 완전히 혼자 쉬는 시간이 있어야 한다", v: 1 },
        { t: "혼자 시간도 좋지만 연인이 부르면 언제든 내어 줄 수 있다", v: 2 }
      ]
    },
    {
      axis: "money",
      q: "연인이 갑자기 30만 원짜리 취미 물건을 충동구매하려 할 때?",
      opts: [
        { t: "본인이 행복하면 괜찮다고 생각하고 따로 말리지 않는다", v: 1 },
        { t: "자기 돈인데 뭐 어때, 사고 싶으면 사는 거지 싶다", v: 0 },
        { t: "필요한 건지, 다음 달 카드값은 괜찮은지 현실적으로 물어본다", v: 3 },
        { t: "'이번 달만 쓰자' 하고 웃고 넘기지만 내심 조금 걸린다", v: 2 }
      ]
    },
    {
      axis: "talk",
      q: "미래 계획(결혼·이직·이사 등) 이야기가 나왔을 때 내 태도는?",
      opts: [
        { t: "대략적인 시기랑 방향 정도는 맞춰 두는 게 마음 편하다", v: 2 },
        { t: "서로 생각하는 시기와 조건을 구체적으로 맞춰 보고 싶다", v: 3 },
        { t: "그때 가봐야 아는 일이라 지금부터 굳이 정해 두진 않는다", v: 0 },
        { t: "분위기 좋을 때 가볍게 '우리 나중엔 어떨까?' 정도만 나눈다", v: 1 }
      ]
    }
  ];

  var VALUES_TYPES = {
    "values-anchor": {
      key: "values-anchor", code: "3축 풀밀착", emoji: "⚓", name: "한 팀 올인 설계자", full: "한 팀 올인 설계자 (3축 풀밀착)",
      level: "현실 밀착도 최고 · 한 팀 지향",
      tagline: "시간도, 돈 계획도, 갈등 대화도 '우리' 기준으로 맞추고 싶은 타입",
      summary: "연애를 따로 노는 두 사람이 아니라 하나의 팀으로 봐요. 주말 시간부터 미래 계획, 서운한 감정까지 숨기지 않고 맞춰 가야 마음이 놓이는 사람이에요.",
      scene: "주말 일정을 같이 짜고, 데이트 통장이나 예산도 투명하게 맞추며, 서운한 게 생기면 그날 밤 안으로 풀고 자야 다음 날이 개운해요.",
      signals: [
        "연락·주말·미래 이야기가 자연스럽게 하나로 이어짐",
        "돈과 시간 계획을 맞춰 두면 불안이 확 줄어듦",
        "싸워도 피하지 않고 끝까지 대화로 매듭지으려 함"
      ],
      mine: "나는 진지하게 '우리'를 맞추려는 건데, 상대 눈에는 숨 쉴 틈 없이 체크하는 것처럼 보일 수 있어요. 혼자 속도를 먼저 올리면 상대가 버거워해요.",
      fix: "기준을 한 번에 다 맞추려 하지 말고, 이번 달엔 연락·다음 달엔 소비처럼 하나씩만 합의해 보세요. 여유 공간이 있어야 팀워크도 오래가요.",
      match: "깔끔한 어른 파트너(돈·대화 기준이 맞아 미래 얘기할 때 제일 든든함)",
      clash: "바람결 미니멀 연애가(규칙도 계획도 없이 흘러가는 태도에 답답함이 폭발함)",
      tips: [
        "이번 주에 꼭 지키고 싶은 내 기준 딱 1가지만 말하기",
        "상대의 혼자 시간 하루는 미리 비워 두고 건드리지 않기",
        "미래 얘기할 때 '언제까지'보다 '어떤 느낌이 좋을지'부터 묻기"
      ],
      tip: "같이 잘 지내려면 속도보다 방향을 먼저 맞추는 게 빨라요.",
      chips: ["한 팀 설계", "투명 소통", "현실 밀착"]
    },
    "values-quiet": {
      key: "values-quiet", code: "밀착·계획·신중", emoji: "🏡", name: "조용한 동행 건축가", full: "조용한 동행 건축가 (밀착·계획·신중)",
      level: "현실 밀착 · 차분한 조율",
      tagline: "늘 곁에 있고 미래도 착실히 그리지만, 감정 충돌은 혼자 식힌 뒤 꺼내는 타입",
      summary: "같이 보내는 시간과 현실적인 계획을 소중히 여겨요. 다만 다툼이 생기면 즉흥적으로 맞붙기보다 혼자 정리한 뒤에야 차분히 입을 여는 편이에요.",
      scene: "주말마다 붙어 지내며 알뜰하게 데이트하지만, 서운한 일이 생기면 표정이 굳은 채 '나중에 얘기하자'고 하루를 넘겨요.",
      signals: [
        "계획적인 데이트와 안정적인 일상을 선호함",
        "감정이 올라오면 말수가 줄어들고 정리 시간을 가짐",
        "말은 적어도 행동과 약속으로 신뢰를 쌓음"
      ],
      mine: "혼자 생각 정리하는 시간이 길어질수록, 상대는 '내가 뭘 잘못했나' 하며 불안해져요. 착실하게 맞춰 가다가 침묵 한 번에 오해가 커져요.",
      fix: "생각할 시간이 필요할 땐 '화난 거 아니고 내일 저녁에 얘기하자'라고 돌아올 시간표를 먼저 못 박아 두세요.",
      match: "한 팀 올인 설계자(현실 감각이 같아 대화 타이밍만 맞추면 안정감 최고)",
      clash: "솔직한 자유 비행가(즉시 대화 요구와 즉흥 소비 패턴에 스트레스를 받음)",
      tips: [
        "침묵이 길어질 땐 '내일 몇 시에 말할게' 먼저 알리기",
        "서운한 점은 3줄 메모로 정리해서 보여 주기",
        "계획표 밖의 소소한 즉흥 데이트도 가끔 허용하기"
      ],
      tip: "생각 정리 시간에도 마감 기한을 붙이면 상대가 안심해요.",
      chips: ["조용한 동행", "계획 저축", "신중 대화"]
    },
    "values-warm": {
      key: "values-warm", code: "밀착·현재·직진", emoji: "🔥", name: "오늘이 축제 직진러", full: "오늘이 축제 직진러 (밀착·현재·직진)",
      level: "감정 밀착 · 현재 집중형",
      tagline: "좋으면 붙어 있고, 쓰고 싶으면 쓰고, 서운하면 바로 말하는 솔직한 타입",
      summary: "지금 이 순간의 온도를 제일 중요하게 봐요. 계산기 두드리기보다 함께 웃는 경험을 우선하고, 갈등도 그 자리에서 풀어야 직성이 풀려요.",
      scene: "갑자기 맛있는 거 먹으러 훌쩍 떠나고, 기분 좋으면 선물도 과감히 쏘지만, 서운한 말 한마디엔 바로 눈빛이 바뀌어 대화를 청해요.",
      signals: [
        "좋고 싫음이 표정과 말에 바로바로 드러남",
        "기념일·여행 같은 경험 소비에 아낌이 없음",
        "뒤끝은 없지만 그날 안에 풀지 못하면 잠을 못 잠"
      ],
      mine: "현재 감정에 충실하다 보니, 현실적인 돈·미래 이야기가 나오면 '왜 벌써 김을 빼지?' 싶어 회피하거나 부딪히기 쉬워요.",
      fix: "하고 싶은 걸 다 하되, 한 달 데이트 상한선만 정해 두면 죄책감 없이 즐겁게 쓸 수 있어요.",
      match: "포근한 룸메이트 연인(감정 기복을 부드럽게 받아 주며 같은 온도로 함께 있음)",
      clash: "독립형 리얼리스트(연락·소비·대화 템포 세 박자가 전부 달라 지치기 쉬움)",
      tips: [
        "큰 지출 전엔 하루만 자고 나서 다시 결제 버튼 누르기",
        "서운함이 터질 땐 10분만 숨 고르고 첫 문장 꺼내기",
        "한 달 고정 데이트 예산만 따로 떼어 두고 마음껏 쓰기"
      ],
      tip: "뜨거운 직진에 브레이크 하나만 달면 오래 달릴 수 있어요.",
      chips: ["현재 집중", "솔직 직진", "경험 소비"]
    },
    "values-cozy": {
      key: "values-cozy", code: "밀착·현재·유연", emoji: "🛋️", name: "포근한 룸메이트 연인", full: "포근한 룸메이트 연인 (밀착·현재·유연)",
      level: "일상 밀착 · 무던한 편안함",
      tagline: "자주 붙어 있어도 잔소리 없이 둥글둥글하게 흘러가는 편안한 타입",
      summary: "같은 공간에 있는 건 좋아하지만, 돈이나 미래 규칙으로 서로를 옭아매지는 않아요. 큰 다툼 없이 무던하게 옆에 있어 주는 따뜻함이 강점이에요.",
      scene: "주말에 만나 소파에 나란히 누워 배달 시켜 먹으며 쉬고, 사소한 서운함은 '그럴 수도 있지' 하고 넘기는 편이에요.",
      signals: [
        "같이 있어도 억지 이벤트 없이 편안한 분위기",
        "상대의 소비나 습관에 웬만해선 간섭하지 않음",
        "싸움 자체를 피하고 좋은 게 좋은 거로 넘어감"
      ],
      mine: "갈등도 계획도 계속 미루다 보면, 어느 날 '우리 앞으로 어떻게 되는 거지?' 하는 현실 질문 앞에서 둘 다 당황할 수 있어요.",
      fix: "편안함은 그대로 지키되, 석 달에 한 번쯤은 '우리 다음 계절엔 뭐 할까?' 같은 가벼운 방향 대화를 꺼내 보세요.",
      match: "오늘이 축제 직진러(상대의 에너지를 편안하게 받아 주며 즐겁게 지냄)",
      clash: "깔끔한 어른 파트너(명확한 계획과 즉각적인 피드백을 원해 답답해할 수 있음)",
      tips: [
        "괜찮은 척 삼킨 서운함 중 하나만 웃으며 말하기",
        "계절 바뀔 때마다 둘만의 작은 목표 한 줄 세우기",
        "편안함에 익숙해져 고마움 표현 잊지 않기"
      ],
      tip: "좋은 게 좋은 거로 넘긴 일도 가끔은 이름을 붙여 줘야 해요.",
      chips: ["포근 밀착", "둥근 유연함", "편안한 곁"]
    },
    "values-pro": {
      key: "values-pro", code: "독립·계획·투명", emoji: "🧭", name: "깔끔한 어른 파트너", full: "깔끔한 어른 파트너 (독립·계획·투명)",
      level: "자율 존중 · 합리적 조율",
      tagline: "혼자 시간은 확실히 지키되, 돈과 갈등은 투명하게 맞춰 가는 타입",
      summary: "각자의 일과 루틴이 건강해야 연애도 오래간다고 믿어요. 구속은 싫지만 책임감은 강해서, 중요한 현실 문제와 서운한 점은 깔끔하게 대화로 풀어요.",
      scene: "평일엔 각자 할 일에 집중하고 주말에 알차게 만나며, 여행 예산이나 서운한 점은 군더더기 없이 솔직하게 조율해요.",
      signals: [
        "연락 빈도보다 만났을 때의 집중도를 중시함",
        "소비·저축 기준이 분명하고 무리한 지출을 싫어함",
        "감정싸움 대신 원인·해결 중심으로 대화하려 함"
      ],
      mine: "너무 합리적이고 깔끔하다 보니, 상대가 감정적으로 기대고 싶을 때 '면접 보거나 회의하는 것 같다'는 서운함을 느낄 수 있어요.",
      fix: "해결책을 꺼내기 전에 '그건 진짜 속상했겠다' 한 문장만 먼저 붙여 보세요. 온기가 확 달라져요.",
      match: "한 팀 올인 설계자(현실 감각과 소통 의지가 맞아 신뢰가 빠르게 쌓임)",
      clash: "포근한 룸메이트 연인(계획과 대화가 흐지부지 넘어가는 걸 답답해함)",
      tips: [
        "상대가 고민 말할 때 조언 대신 공감 2문장 먼저 하기",
        "이유 없는 가벼운 안부 톡 하루 1번만 먼저 보내기",
        "계획에 없던 소소한 서프라이즈로 의외성 주기"
      ],
      tip: "정확한 말에 다정한 온도를 한 스푼 얹으면 완벽해요.",
      chips: ["자율 존중", "투명 대화", "현실 균형"]
    },
    "values-solo": {
      key: "values-solo", code: "독립·계획·신중", emoji: "📐", name: "독립형 리얼리스트", full: "독립형 리얼리스트 (독립·계획·신중)",
      level: "독립 리듬 · 현실 기준 확고",
      tagline: "내 시간·내 돈·내 감정 정리까지 스스로 컨트롤해야 편한 타입",
      summary: "연애를 해도 자기 삶의 궤도를 흔들지 않아요. 혼자만의 루틴과 재정 계획이 뚜렷하고, 갈등도 감정이 식은 뒤 냉정하게 판단하는 편이에요.",
      scene: "주 1~2회 계획된 데이트를 즐기고, 나머지 날엔 운동·공부·재테크에 집중해요. 서운한 일도 며칠 지켜보다가 기준을 넘으면 조용히 선을 그어요.",
      signals: [
        "연애와 개인 생활의 경계가 매우 뚜렷함",
        "충동구매·무계획 일정에 스트레스를 크게 받음",
        "서운함을 바로 말하기보다 혼자 점수 매기듯 정리함"
      ],
      mine: "상대 입장에서는 '내가 이 사람 인생에 진짜 들어가 있나?' 하는 거리감을 느끼기 쉬워요. 말없이 선을 긋다가 갑자기 식었다고 통보할 위험이 있어요.",
      fix: "내 기준을 지키는 건 좋지만, 상대에게 '나는 이런 리듬이 편해'라고 미리 설명해 주어야 거리감이 거절로 오해받지 않아요.",
      match: "깔끔한 어른 파트너(서로의 영역을 침범하지 않으면서 안정적인 신뢰를 유지함)",
      clash: "오늘이 축제 직진러(밀착·즉흥·즉시 대화 모두 부담스럽게 느껴짐)",
      tips: [
        "바쁜 주간엔 먼저 '이번 주 일정표'를 짧게 공유하기",
        "혼자 정리하다가 3일이 넘기 전에 한 줄이라도 꺼내기",
        "상대가 표현한 애정에 고맙다는 답은 꼭 말로 돌려주기"
      ],
      tip: "내 안의 기준표가 있다면 상대에게도 미리 열어 보여 주세요.",
      chips: ["독립 루틴", "현실 저축", "자기 조절"]
    },
    "values-free": {
      key: "values-free", code: "독립·현재·직진", emoji: "🪁", name: "솔직한 자유 비행가", full: "솔직한 자유 비행가 (독립·현재·직진)",
      level: "자유 리듬 · 솔직한 소통",
      tagline: "서로 구속하지 않고 가볍게 즐기되, 불편한 건 바로 말해서 푸는 타입",
      summary: "각자 시간과 취향을 존중하는 쿨한 연애를 원하지만, 속으로 앓지는 않아요. 돈이나 미래에 얽매이기보다 지금 즐거운지, 마음이 솔직한지를 가장 중시해요.",
      scene: "각자 바쁘게 살다가 만나면 아낌없이 즐겁게 놀고, 신경 쓰이는 부분이 있으면 그 자리에서 쿨하게 얘기하고 털어내요.",
      signals: [
        "연락·만남 횟수 강박 없이 각자 생활을 존중함",
        "마음에 들면 계산 없이 기분 좋게 베푸는 편",
        "뒷담화나 눈치 싸움 없이 직설적으로 말하는 편"
      ],
      mine: "가볍고 솔직한 건 좋지만, 관계가 깊어질수록 '그래서 우리는 어디로 가고 있지?' 같은 현실 계획 대화에서 자꾸 발을 뺄 수 있어요.",
      fix: "진지한 대화가 구속은 아니에요. 가끔은 미래 이야기를 농담처럼이라도 꺼내 두면 상대의 불안이 크게 줄어요.",
      match: "바람결 미니멀 연애가(서로 자유를 보장하면서 무겁지 않게 오래 만남)",
      clash: "조용한 동행 건축가(계획성 부족과 즉각 직진 화법에 서로 피곤해짐)",
      tips: [
        "직설적으로 말할 때 톤만 한 단계 부드럽게 낮추기",
        "다음 달 같이 하고 싶은 일 1가지만 미리 약속 잡기",
        "큰돈 쓸 일 생길 땐 연인과 가볍게라도 상의하기"
      ],
      tip: "자유로움과 무책임 사이를 가르는 건 작은 약속 하나예요.",
      chips: ["자유 존중", "쿨한 직진", "현재 지향"]
    },
    "values-breeze": {
      key: "values-breeze", code: "저규칙·자율", emoji: "🌿", name: "바람결 미니멀 연애가", full: "바람결 미니멀 연애가 (저규칙·자율)",
      level: "저규칙 · 자유로운 흐름",
      tagline: "연락·돈·갈등 모두 정해진 틀 없이 자연스럽게 흘러가길 바라는 타입",
      summary: "연애에 규칙이 많아질수록 숨이 막혀요. 서로 편할 때 만나고, 쓸 수 있을 때 쓰고, 작은 감정은 시간이 해결해 준다고 믿는 가장 가벼운 리듬의 소유자예요.",
      scene: "특별한 일정표 없이 '오늘 시간 돼?' 하고 만나고, 싸울 만한 일도 '굳이?' 하며 넘기는 편이라 겉으로는 가장 평화로워 보여요.",
      signals: [
        "연애 때문에 내 일상이나 소비가 크게 바뀌지 않음",
        "상대에게 요구하는 조건이나 규칙이 거의 없음",
        "무거운 대화보다 가볍고 편한 분위기를 선호함"
      ],
      mine: "내 쪽에선 평화롭지만, 상대는 '나한테 관심이 없나? 진심이 있긴 한가?' 하고 외로워질 수 있어요. 중요한 기준을 한 번도 안 맞췄다가 크게 어긋나요.",
      fix: "규칙을 세우기 싫다면, 적어도 상대가 중요하게 여기는 딱 한 가지(연락이나 기념일 등)만큼은 챙겨 주겠다고 약속해 보세요.",
      match: "솔직한 자유 비행가(서로 간섭 없이 각자의 속도를 존중해 줌)",
      clash: "한 팀 올인 설계자(모든 기준을 맞추려는 상대와 전혀 안 맞는 온도차)",
      tips: [
        "상대가 중요하게 여기는 기준 1가지만 기억하고 지켜 주기",
        "괜찮다는 말 뒤에 진짜 속마음을 숨기지 않기",
        "먼저 '이번 주말에 잠깐 볼래?' 하고 가볍게 손 내밀기"
      ],
      tip: "규칙 없는 자유도, 가끔은 먼저 건네는 다정함이 있어야 이어져요.",
      chips: ["미니멀 규칙", "자연스러운 흐름", "자유 리듬"]
    }
  };

  function valuesCompute(answers) {
    var axes = { space: 0, money: 0, talk: 0 };
    VALUES_QUESTIONS.forEach(function (q, i) {
      axes[q.axis] += q.opts[answers[i]].v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var spaceHigh = isHigh(axes.space);
    var moneyHigh = isHigh(axes.money);
    var talkHigh = isHigh(axes.talk);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var spacePct = pct(axes.space);
    var moneyPct = pct(axes.money);
    var talkPct = pct(axes.talk);

    var total = axes.space + axes.money + axes.talk;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = spaceHigh
      ? (moneyHigh ? (talkHigh ? "values-anchor" : "values-quiet") : (talkHigh ? "values-warm" : "values-cozy"))
      : (moneyHigh ? (talkHigh ? "values-pro" : "values-solo") : (talkHigh ? "values-free" : "values-breeze"));
    var type = VALUES_TYPES[key];

    return {
      kind: "single",
      testId: "values",
      hero: {
        label: "나의 현실 밀착 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "현실 밀착 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 연애 가치관 3축",
          items: [
            { label: "시간·거리감 밀도", pct: spacePct, desc: spaceHigh ? "자주 붙어 있고 일상을 공유해야 안심해요" : "각자의 시간과 독립 리듬이 꼭 필요해요" },
            { label: "소비·현실 계획", pct: moneyPct, desc: moneyHigh ? "예산과 미래 계획을 맞춰야 마음이 놓여요" : "계획보다 지금의 경험과 기분이 더 중요해요" },
            { label: "갈등·소통 방식", pct: talkPct, desc: talkHigh ? "서운한 건 그날 바로 대화로 풀어야 해요" : "혼자 정리한 뒤 차분히 꺼내는 편이에요" }
          ]
        },
        { type: "text", title: "오래 만날수록 드러나는 모습", body: type.scene },
        { type: "list", title: "내 가치관 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "가치관 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 가치관 & 현실 궁합 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["밀착 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "시간·밀착", pct: spacePct },
          { label: "소비·계획", pct: moneyPct },
          { label: "갈등·소통", pct: talkPct }
        ]
      },
      type: type,
      spacePct: spacePct,
      moneyPct: moneyPct,
      talkPct: talkPct,
      score: score
    };
  }

  var VALUES = {
    id: "values",
    title: "연애 가치관 & 현실 궁합 테스트",
    short: "연애 가치관 테스트",
    subtitle: "오래 만날수록 진짜 부딪히는 기준은 어디일까?",
    desc: "요즘 소개팅·커플 사이에서 꼭 해보는 연애 가치관 테스트. 12가지 현실 장면에 답하면 시간·거리감, 소비·현실 계획, 갈등·소통 방식 세 축으로 내 현실 밀착 지수(0~99%)와 한 팀 올인 설계자부터 바람결 미니멀 연애가까지 8가지 유형이 나와요. 팩폭과 조율 처방전까지.",
    emoji: "🧭",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: VALUES_QUESTIONS,
    compute: valuesCompute
  };

  /* ── 그린·레드플래그: 안심 신호 감도(green) · 경고등 민감도(red) · 기준·선 긋기(line) ── */
  var FLAG_QUESTIONS = [
    {
      axis: "green",
      q: "연인이 내 얘기를 끝까지 듣고 '그건 네 판단이 맞아'라고 편을 들어 줄 때",
      opts: [
        { t: "괜히 마음이 놓이고 이 사람 앞에서는 실수해도 괜찮겠다 싶다", v: 2 },
        { t: "그 순간보다 나중에 행동으로 보여 주는지가 더 중요하다", v: 0 },
        { t: "그 한마디에 긴장이 확 풀리고, 이 사람은 안전하다는 확신이 든다", v: 3 },
        { t: "고맙긴 한데 '말은 쉽지' 하는 생각이 먼저 든다", v: 1 }
      ]
    },
    {
      axis: "red",
      q: "연인이 내 앞에서 전 연인 이야기를 자주 꺼낼 때",
      opts: [
        { t: "좀 걸리지만 한두 번은 넘긴다", v: 2 },
        { t: "바로 빨간불. 왜 자꾸 꺼내는지 그 자리에서 묻는다", v: 3 },
        { t: "기분은 별로지만 '원래 그런 사람인가 보다' 한다", v: 1 },
        { t: "별생각 없이 듣고 넘긴다", v: 0 }
      ]
    },
    {
      axis: "line",
      q: "상대의 태도에서 불편한 신호를 느꼈을 때, 나는",
      opts: [
        { t: "일단 더 지켜보고, 확실해지면 말한다", v: 1 },
        { t: "그날 안에는 돌려 말하더라도 꺼낸다", v: 2 },
        { t: "그 자리에서 '지금 이게 불편해'라고 정확히 말한다", v: 3 },
        { t: "말하면 분위기가 상할 것 같아 그냥 넘긴다", v: 0 }
      ]
    },
    {
      axis: "green",
      q: "내가 좋아하는 간식이나 취향을 기억했다가 아무 말 없이 챙겨 줄 때",
      opts: [
        { t: "알아채긴 하는데 크게 감동까지는 아니다", v: 1 },
        { t: "이 사람은 나를 진짜 보고 있구나 싶어서 마음이 단단해진다", v: 3 },
        { t: "챙겨 주는 것보다 내가 부탁했을 때 해 주는 게 낫다", v: 0 },
        { t: "기분 좋다. 이런 게 쌓이면 믿음이 생기는 것 같다", v: 2 }
      ]
    },
    {
      axis: "red",
      q: "약속 시간을 자주 어기고 변명이 늘어날 때",
      opts: [
        { t: "한두 번은 이해하지만 조금씩 마음에 쌓인다", v: 1 },
        { t: "바쁠 수 있지, 하고 크게 신경 쓰지 않는다", v: 0 },
        { t: "세 번째쯤엔 슬슬 경고등이 켜진다", v: 2 },
        { t: "첫 번째부터 빨간불. 다음 약속은 안 잡는다", v: 3 }
      ]
    },
    {
      axis: "line",
      q: "상대가 내가 미리 말해 둔 선을 넘었을 때",
      opts: [
        { t: "같은 말을 두 번 하지 않는다. 안 지켜지면 관계를 다시 본다", v: 3 },
        { t: "결국 또 넘길 것 같아서 말해도 소용없다고 느낀다", v: 0 },
        { t: "왜 그게 어려운지 다시 한 번 설명하고 기회를 준다", v: 2 },
        { t: "서운하다고 말은 하지만 결국 내가 맞춰 준다", v: 1 }
      ]
    },
    {
      axis: "green",
      q: "다투고 난 다음 날, 연인이 먼저 '어제 내가 세게 말했어. 미안해'라고 정리해 줄 때",
      opts: [
        { t: "그 한마디로 서운함이 거의 다 풀리고 이 사람은 괜찮다고 느낀다", v: 3 },
        { t: "고맙긴 한데 풀리려면 시간이 좀 더 필요하다", v: 1 },
        { t: "마음이 조금 누그러지고 대화를 이어 갈 힘이 생긴다", v: 2 },
        { t: "사과보다 그냥 아무 일 없던 것처럼 행동해 주면 좋겠다", v: 0 }
      ]
    },
    {
      axis: "red",
      q: "연인이 내 폰이나 SNS를 확인하려 할 때",
      opts: [
        { t: "그 순간 확 식는다. 이건 선 넘었다고 바로 말한다", v: 3 },
        { t: "꽤 불편해서 그 자리에서 표정이 굳는다", v: 2 },
        { t: "보고 싶으면 보라고 한다. 숨길 게 없다", v: 0 },
        { t: "기분은 나쁘지만 크게 싸우고 싶지는 않다", v: 1 }
      ]
    },
    {
      axis: "line",
      q: "친구가 '걔 좀 이상하지 않아?'라고 할 때",
      opts: [
        { t: "내가 느낀 것도 있어서 같이 정리해 본다", v: 2 },
        { t: "웃어 넘기지만 머릿속에 남긴다", v: 1 },
        { t: "친구 말은 흘려 듣고 내 눈으로만 판단한다", v: 0 },
        { t: "그 말이 결정타가 되기도 한다. 이미 본 게 있으면 그때 정한다", v: 3 }
      ]
    },
    {
      axis: "green",
      q: "연인이 내 컨디션이나 일정을 먼저 물어보고 '오늘은 좀 쉬어'라고 할 때",
      opts: [
        { t: "잔소리처럼 들려서 '내가 알아서 해'라고 말하게 된다", v: 0 },
        { t: "챙겨 준다는 게 느껴져서 하루가 조금 가벼워진다", v: 2 },
        { t: "고맙지만 굳이 물어보지 않아도 된다고 생각한다", v: 1 },
        { t: "내 상태를 기억하고 있다는 게 안심이 돼서 마음이 편해진다", v: 3 }
      ]
    },
    {
      axis: "red",
      q: "연인이 '너만 있으면 돼'라며 친구·가족과의 시간을 줄이라고 할 때",
      opts: [
        { t: "그 정도 애정 표현으로 받아들이고 웃어 넘긴다", v: 0 },
        { t: "바로 빨간불. 그 말이 사랑이 아니라 통제라는 걸 안다", v: 3 },
        { t: "기분은 좋지 않지만 부드럽게 넘어간다", v: 1 },
        { t: "좋게 말하지만 '그건 좀 곤란하다'고 짚는다", v: 2 }
      ]
    },
    {
      axis: "line",
      q: "관계가 계속 불편한데도 미루고 있을 때, 나는",
      opts: [
        { t: "그냥 계속 견딘다. 결론은 상대가 내려 줄 거라고 생각한다", v: 0 },
        { t: "마음속으로 기한을 정해 두고 기다린다", v: 1 },
        { t: "정리할 시점을 정하고 그날이 되면 말한다", v: 3 },
        { t: "정리하는 대화를 몇 번 시도하지만 잘 안 된다", v: 2 }
      ]
    }
  ];

  var FLAG_TYPES = {
    "flag-master": {
      key: "flag-master", code: "그린·레드·직진", emoji: "🚦", name: "삼색 신호 판독기", full: "삼색 신호 판독기 (그린·레드·직진)",
      level: "그린·레드·행동 3박자 · 판독 만렙",
      tagline: "좋은 신호는 안심으로 받고, 이상한 신호엔 바로 빨간불, 결론은 내가 낸다",
      summary: "상대의 말과 태도에서 좋은 신호와 위험 신호를 둘 다 잘 읽어요. 읽고 끝내지 않고, 불편하면 그 자리에서 말하고 관계의 방향도 스스로 정해요. 읽는 힘과 움직이는 힘이 같이 있는, 꽤 드문 조합이에요.",
      scene: "상대가 내 얘기를 끝까지 듣고 편을 들어 주면 마음이 풀리고, 약속을 자꾸 어기면 세 번째 전에 '이건 좀 힘들어'라고 말해요. 좋아하는 마음과 내 기준이 따로 놀지 않아요.",
      signals: [
        "좋은 신호를 알아보고 그 자리에서 표현함",
        "이상한 신호는 오래 참지 않고 짚음",
        "선이 반복해서 넘어지면 미련 없이 정리함"
      ],
      mine: "판독이 빠르다 보니 상대는 '나 계속 채점당하는 기분'이 들 수 있어요. 좋은 신호 열 개는 넘기고 빨간불 하나만 크게 말하는 습관이 관계를 팽팽하게 만들어요.",
      fix: "빨간불을 켜기 전에 이번 주 좋았던 신호 하나를 먼저 말해 보세요. 지적과 칭찬이 1:1로 섞이면 같은 말도 훨씬 잘 들어와요.",
      match: "초록불 낙관 신호수(내가 놓치는 좋은 신호를 대신 환하게 켜 주는 상대)",
      clash: "그린 올패스 낙천가(빨간불을 계속 '그럴 수도 있지'로 넘겨서 결국 내가 다 말하게 됨)",
      tips: [
        "오늘 상대가 보여 준 그린 신호 하나를 소리 내어 말하기",
        "빨간불을 켤 땐 행동 하나만 콕 집어 말하기",
        "한 달에 한 번은 판독 끄고 그냥 같이 놀기"
      ],
      tip: "잘 읽는 사람일수록, 다 읽고도 한 번 더 웃어 주는 게 오래가요.",
      chips: ["판독 만렙", "직진 정리", "안심 표현"]
    },
    "flag-watch": {
      key: "flag-watch", code: "그린·레드·브레이크", emoji: "🔎", name: "못 떠나는 신호 감별사", full: "못 떠나는 신호 감별사 (그린·레드·브레이크)",
      level: "그린·레드 다 읽음 · 마지막 한 걸음 정지",
      tagline: "이상한 신호는 다 보이는데, 그걸 이유로 떠나지는 못하는",
      summary: "상대의 좋은 점도, 걸리는 점도 정확하게 읽어요. 문제는 읽은 뒤예요. '저건 좀 아닌데' 하면서도 그 자리에서 말하지 못하고, 결국 마음속에만 쌓아 둬요.",
      scene: "친구에게는 상대의 레드플래그를 조목조목 설명하면서, 정작 본인 앞에서는 '오늘은 좀 피곤했나 보다' 하고 넘겨요.",
      signals: [
        "상대의 말과 행동을 세세하게 기억함",
        "불편한 지점을 정확히 짚을 수 있음",
        "그런데 그걸 상대에게는 잘 말하지 않음"
      ],
      mine: "판독 능력이 아까운 타입이에요. 속으로만 쌓아 두면 어느 날 갑자기 '너는 원래 이래' 하고 몇 달 치를 한 번에 쏟게 돼요. 상대는 그때 처음 듣죠.",
      fix: "읽은 신호를 하나만 꺼내 보세요. '아까 그 말은 좀 서운했어' 정도면 충분해요. 말하지 않은 채 쌓인 신호가 나중에 제일 큰 상처가 돼요.",
      match: "레드 온리 철벽 경보기(내가 못 하는 마지막 말을 대신 해 주는 상대)",
      clash: "삼색 신호 판독기(나보다 먼저 결론을 내버려서 내 속도가 무시당하는 기분)",
      tips: [
        "오늘 걸린 것 하나를 '나' 문장으로 말해 보기",
        "속으로 센 불만은 3개 넘기기 전에 꺼내기",
        "떠날지 말지 대신 '이게 반복되면 힘들어'라고 알려 주기"
      ],
      tip: "읽어 놓고 말 안 하면, 그 신호는 나만 아는 벌점이 돼요.",
      chips: ["정밀 판독", "속앓이", "말하기 연습"]
    },
    "flag-green": {
      key: "flag-green", code: "그린·직진·레드 늦음", emoji: "🟢", name: "초록불 낙관 신호수", full: "초록불 낙관 신호수 (그린·직진·레드 늦음)",
      level: "그린 만렙 · 레드 둔감 · 그래도 선은 긋는",
      tagline: "좋은 신호는 크게 느끼고, 이상한 신호는 좀 늦게 보지만 말은 하는",
      summary: "상대가 잘해 주는 걸 잘 알아채고 그걸로 오래 힘을 내요. 레드플래그를 알아차리는 데는 조금 느리지만, 일단 불편하다고 느끼면 그건 말해요.",
      scene: "칭찬 한마디, 작은 챙김에 하루가 좋아지고, 아무리 좋아도 반복되는 약속 위반은 참지 않고 짚어요. 늦게 켜지지만 켜지면 진짜예요.",
      signals: [
        "좋았던 순간을 오래 기억하고 다시 꺼냄",
        "사과보다 앞으로를 더 봄",
        "빨간불은 늦게 켜지지만 한 번 켜면 확실함"
      ],
      mine: "레드플래그가 늦게 보이는 게 문제예요. '이 정도는 넘어가지' 하는 동안 이미 상대는 그게 허용된다고 배웠을 수 있어요.",
      fix: "넘어가기 전에 한 번씩만 짚어 보세요. 같은 행동이 세 번째 나오면 그건 성격이 아니라 내가 허락한 패턴일 수 있어요.",
      match: "삼색 신호 판독기(내가 늦게 켜는 빨간불을 미리 알려 주는 상대)",
      clash: "그린 올패스 낙천가(둘이 같이 넘어가다가 나중에 한꺼번에 터짐)",
      tips: [
        "오늘 고마웠던 걸 한 번 말로 표현하기",
        "불편한 일이 두 번 반복되면 바로 말하기",
        "'지금은 괜찮아'와 '원래 괜찮아'를 구분해서 말하기"
      ],
      tip: "좋은 걸 잘 보는 눈에, 딱 한 번 더 짚는 입을 달아 보세요.",
      chips: ["그린 만렙", "낙관 신호", "느린 빨간불"]
    },
    "flag-allpass": {
      key: "flag-allpass", code: "그린 만렙·기준 없음", emoji: "🌼", name: "그린 올패스 낙천가", full: "그린 올패스 낙천가 (그린 만렙·기준 없음)",
      level: "그린 만렙 · 레드 저전력 · 기준은 상대에게",
      tagline: "다 좋게 보여서, 상대가 하는 건 거의 다 이유가 있어 보이는",
      summary: "사람을 좋게 보는 힘이 커서 상대의 말과 행동을 대부분 선한 쪽으로 해석해요. 덕분에 관계가 편안하지만, 이상한 신호를 신호로 보지 못해 마음이 상해도 이유를 못 짚을 때가 많아요.",
      scene: "약속이 밀려도 '일이 바빴나 보다', 연락이 뜸해도 '요즘 힘든 게 있나 보다' 하고 먼저 이해해요. 그리고 내가 서운한 건 한참 뒤에야 꺼내요.",
      signals: [
        "상대의 말과 행동을 좋은 쪽으로 해석함",
        "기분이 상해도 이유를 잘 설명하지 못함",
        "관계에서 기준을 묻는 일이 드묾"
      ],
      mine: "좋은 쪽으로 해석하는 능력이 너무 세면, 상대 입장에서는 '뭘 해도 되는 사람'이 돼요. 다정함과 허용은 다르다는 걸 아직 배우는 중이에요.",
      fix: "다음 데이트 전에 '이건 나한테 중요해' 한 줄만 미리 말해 두세요. 기준을 늦게 세울수록 상대도 나도 힘들어져요.",
      match: "신호 없는 원칙주의자(내가 흘려보내는 부분을 딱 짚어 주는 상대)",
      clash: "레드만 켜지는 야간 경보기(상대는 계속 경고를 보내는데 나는 신호음을 못 들어 서로 답답해짐)",
      tips: [
        "이번 주에 '이건 싫어' 한 번 말해 보기",
        "상대 행동을 해석하기 전에 사실만 적어 보기",
        "약속이 밀리면 이유를 물어보기(혼자 이해하지 말고)"
      ],
      tip: "좋게 보는 마음은 그대로, 기준 하나만 옆에 세워 두세요.",
      chips: ["낙천 해석", "기준 미설정", "다정 허용"]
    },
    "flag-redfirst": {
      key: "flag-redfirst", code: "레드 과민·철벽", emoji: "🚨", name: "레드 온리 철벽 경보기", full: "레드 온리 철벽 경보기 (레드 과민·철벽)",
      level: "레드 과민 · 그린 둔감 · 행동까지",
      tagline: "이상한 신호엔 1초 만에 빨간불, 좋은 신호엔 아직 반신반의",
      summary: "위험 신호를 남들보다 빠르게 잡아요. 문제를 빨리 알아채고 선을 긋는 힘도 있어서 크게 다칠 일은 적어요. 다만 상대의 좋은 신호는 그만큼 잘 안 믿어요.",
      scene: "약속이 한 번 밀리면 다음 약속은 안 잡고, 반대로 상대가 매일 챙겨 줘도 '언젠가는 바뀌겠지' 하고 거리를 둬요.",
      signals: [
        "말보다 행동의 반복을 봄",
        "한 번 넘은 선은 기억하고 다시 안 열어 줌",
        "칭찬을 받아도 쉽게 마음이 풀리지 않음"
      ],
      mine: "경보기가 예민하다 보니, 상대는 '이 사람 마음을 못 얻겠다'고 지칠 수 있어요. 정작 많이 노력한 사람이 떠나고 나서야 그게 그린이었다는 걸 알기도 해요.",
      fix: "빨간불만 세지 말고, 이번 주에 좋았던 행동 한 가지를 찾아 말로 남겨 보세요. 상대는 '내가 지금 잘하고 있다'는 신호가 필요해요.",
      match: "못 떠나는 신호 감별사(내가 못 하는 말을 아껴 두고 있다가 맞춰 주는 상대)",
      clash: "그린 올패스 낙천가(나의 경고와 상대의 낙관이 계속 엇갈려 둘 다 지침)",
      tips: [
        "좋았던 행동 하나를 오늘 바로 말해 주기",
        "빨간불을 켤 때 '다음엔 이렇게 해 줘'까지 붙이기",
        "한 번은 상대의 말을 의심 없이 믿어 보기"
      ],
      tip: "경보기만 있으면 관계가 늘 긴장돼요. 안심 버튼도 하나 달아 두세요.",
      chips: ["레드 과민", "철벽 선긋기", "그린 미탑재"]
    },
    "flag-night": {
      key: "flag-night", code: "레드 과민·실행 정지", emoji: "🌙", name: "레드만 켜지는 야간 경보기", full: "레드만 켜지는 야간 경보기 (레드 과민·실행 정지)",
      level: "레드 과민 · 그린 둔감 · 결론은 보류",
      tagline: "이상한 신호는 다 잡아내는데, 잡아 놓고 아무것도 못 하는",
      summary: "빨간불이 켜지는 건 빠른데, 그 불을 어떻게 다뤄야 할지 몰라서 그냥 켜 둬요. 불안이 오래 남고, 좋은 신호는 잘 안 보여서 관계가 늘 '뭔가 찜찜한' 상태로 흘러가요.",
      scene: "답장이 늦거나 말투가 달라지면 밤에 혼자 다 분석해 놓고, 정작 다음 날 만나면 아무 말 없이 평소처럼 행동해요.",
      signals: [
        "작은 변화도 오래 기억하고 혼자 분석함",
        "불편한 걸 말하기보다 '왜 그랬을까'를 먼저 생각함",
        "좋은 신호를 받아도 어딘가 미심쩍어함"
      ],
      mine: "혼자 분석하는 시간이 길어질수록 상대는 아무것도 모른 채 지나가고, 나만 피곤해져요. 빨간불은 켜 놓고 말은 안 하는 게 제일 손해예요.",
      fix: "분석을 세 번 반복하고 있으면 그건 상대에게 물어볼 때예요. '어제 말투가 좀 달라서 신경 쓰였어' 한 문장이면 밤샘 분석이 끝나요.",
      match: "삼색 신호 판독기(질문을 대신 던져서 분석을 사실로 바꿔 주는 상대)",
      clash: "초록불 낙관 신호수(내 경고에 늘 '괜찮아'라고 답해서 확인이 안 됨)",
      tips: [
        "궁금한 건 추측 대신 질문으로 바꾸기",
        "분석한 내용을 한 줄로 적어 말해 보기",
        "하루 한 번은 상대의 좋은 신호를 찾아 말하기"
      ],
      tip: "혼자 켜 둔 빨간불은 나를 제일 오래 비춰요.",
      chips: ["야간 분석", "혼자 경보", "말 대신 추측"]
    },
    "flag-rule": {
      key: "flag-rule", code: "신호 둔감·원칙", emoji: "📏", name: "신호 없는 원칙주의자", full: "신호 없는 원칙주의자 (신호 둔감·원칙)",
      level: "신호 둔감 · 기준 확실 · 행동까지",
      tagline: "그린도 레드도 잘 안 켜지지만, 내 기준은 아주 분명한",
      summary: "사람을 신호로 판단하기보다 내 원칙으로 판단해요. 좋은 말에 크게 흔들리지 않고, 이상한 신호에도 즉흥적으로 반응하지 않아요. 대신 선을 넘으면 조용히, 확실히 정리해요.",
      scene: "칭찬을 들어도 담담하고, 사소한 실수도 '됐고, 규칙만 지켜' 하고 넘겨요. 그러다 같은 선이 반복되면 말없이 마음을 접어요.",
      signals: [
        "감정보다 기준으로 판단함",
        "좋거나 나쁜 신호에 크게 흔들리지 않음",
        "선을 넘으면 조용하고 단호하게 정리함"
      ],
      mine: "신호를 놓치다 보니 상대가 보내는 작은 호의도 '그냥 그런가 보다'로 넘겨요. 정작 마음이 식은 뒤에 '왜 몰랐지' 하는 건 상대 쪽이에요.",
      fix: "기준은 좋으니, 그 기준을 상대에게 미리 알려 주세요. 말해 두지 않은 규칙으로 채점하면 상대는 이유를 모른 채 탈락해요.",
      match: "그린 올패스 낙천가(내 기준을 상처 없이 받아 주고 다정함으로 채워 주는 상대)",
      clash: "초록불 낙관 신호수(표현이 많은 상대를 '가볍다'고 느끼기 쉬움)",
      tips: [
        "내 기준 1가지를 말로 공개하기",
        "칭찬 들었을 때 '고맙다'까지 붙이기",
        "접기 전에 이유를 한 번 설명하기"
      ],
      tip: "규칙을 지키는 사람보다, 규칙을 같이 정하는 사람이 오래가요.",
      chips: ["원칙 판단", "담담한 태도", "조용한 정리"]
    },
    "flag-drift": {
      key: "flag-drift", code: "신호 저전력", emoji: "🚶", name: "신호등 없는 골목길 산책자", full: "신호등 없는 골목길 산책자 (신호 저전력)",
      level: "신호 저전력 · 흐름 따라",
      tagline: "신호를 잘 안 보니, 관계도 그냥 흘러가는 대로",
      summary: "좋은 신호에도 크게 설레지 않고, 이상한 신호에도 크게 상처받지 않아요. 편하다는 장점이 있지만, 어디서 불편했는지 말하지 않으면 같은 일이 계속 반복돼요.",
      scene: "상대가 뭘 해도 '그럴 수 있지' 하고, 내가 뭘 원하는지도 잘 말하지 않아요. 그러다 문득 '우리 지금 잘 지내는 건가?' 하고 혼자 의문이 들어요.",
      signals: [
        "좋고 나쁨을 크게 구분하지 않음",
        "관계에서 원하는 걸 말로 잘 안 꺼냄",
        "불편이 쌓여도 이유를 특정하기 어려움"
      ],
      mine: "신호를 안 보는 게 편해서 그런데, 상대는 '나한테 관심이 없나' 하고 느껴요. 신호등이 꺼져 있으면 관계도 같이 꺼진 것처럼 보여요.",
      fix: "오늘 한 가지는 신호를 켜 보세요. '이건 좋았어' 하나만 말해도 상대는 내가 어디에 있는지 알게 돼요.",
      match: "초록불 낙관 신호수(내 무덤덤함을 신호로 바꿔 주는 상대)",
      clash: "레드만 켜지는 야간 경보기(상대는 계속 신호를 보내는데 나는 아무 반응이 없어 지침)",
      tips: [
        "오늘 좋았던 것 하나를 말로 표현하기",
        "이번 주에 원하는 것 하나 부탁해 보기",
        "불편하면 '왜 불편한지' 한 번만 생각해 보기"
      ],
      tip: "신호등이 없어도 길은 건너요. 다만 손은 잡아야 안전하죠.",
      chips: ["무덤덤 신호", "흘러가는 흐름", "표현 연습"]
    }
  };

  function flagCompute(answers) {
    var axes = { green: 0, red: 0, line: 0 };
    FLAG_QUESTIONS.forEach(function (q, i) {
      axes[q.axis] += q.opts[answers[i]].v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var greenHigh = isHigh(axes.green);
    var redHigh = isHigh(axes.red);
    var lineHigh = isHigh(axes.line);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var greenPct = pct(axes.green);
    var redPct = pct(axes.red);
    var linePct = pct(axes.line);

    var total = axes.green + axes.red + axes.line;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = greenHigh
      ? (redHigh ? (lineHigh ? "flag-master" : "flag-watch") : (lineHigh ? "flag-green" : "flag-allpass"))
      : (redHigh ? (lineHigh ? "flag-redfirst" : "flag-night") : (lineHigh ? "flag-rule" : "flag-drift"));
    var type = FLAG_TYPES[key];

    return {
      kind: "single",
      testId: "flag",
      hero: {
        label: "나의 연애 신호등 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "신호등 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 연애 신호등 3축",
          items: [
            { label: "안심 신호 감도", pct: greenPct, desc: greenHigh ? "상대의 좋은 신호를 알아채고 안심으로 받아요" : "좋은 신호보다 행동의 반복을 봐요" },
            { label: "경고등 민감도", pct: redPct, desc: redHigh ? "이상한 신호에 빨간불이 빨리 켜져요" : "사소한 신호는 웬만해선 넘겨요" },
            { label: "기준·선 긋기", pct: linePct, desc: lineHigh ? "불편하면 말하고, 선이 반복되면 정리해요" : "알아도 말로 꺼내는 데 시간이 걸려요" }
          ]
        },
        { type: "text", title: "신호가 켜지는 순간", body: type.scene },
        { type: "list", title: "내 신호등 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "신호등 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "그린·레드플래그 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["신호 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "안심 신호", pct: greenPct },
          { label: "경고등", pct: redPct },
          { label: "선 긋기", pct: linePct }
        ]
      },
      type: type,
      greenPct: greenPct,
      redPct: redPct,
      linePct: linePct,
      score: score
    };
  }

  var FLAG = {
    id: "flag",
    title: "그린·레드플래그 테스트",
    short: "그린·레드플래그 테스트",
    subtitle: "내 연애 신호등 & 지뢰 판독기",
    desc: "요즘 SNS에서 도는 그린플래그·레드플래그 밈을 연애 신호등으로 다시 짠 커플랩 버전. 12가지 장면에 답하면 안심 신호 감도(그린), 경고등 민감도(레드), 기준·선 긋기(행동) 세 축으로 내 연애 신호등 지수(0~99%)와 삼색 신호 판독기부터 신호등 없는 골목길 산책자까지 8가지 유형이 나와요. 팩폭과 신호등 조율 처방전까지.",
    emoji: "🚦",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: FLAG_QUESTIONS,
    compute: flagCompute
  };

  /* ─────────────────────────────────────────────
     17) 연애 싸움·화해 유형 테스트 (fight) — 즉각 직진력·논리/팩트·화해 주도력
  ───────────────────────────────────────────── */
  var FIGHT_QUESTIONS = [
    {
      axis: "heat", q: "데이트 중 상대의 한마디가 확 거슬렸다. 바로 그 자리에서 나는?",
      opts: [
        { t: "표정이 굳긴 하지만 일단 넘기고 집에 가서 얘기할지 본다", v: 2 },
        { t: "그냥 못 들은 척 웃고 넘긴다. 분위기 깨기 싫다", v: 0 },
        { t: "\"방금 그 말 좀 서운해\" 하고 바로 그 자리에서 말한다", v: 3 },
        { t: "잠깐 어색해지지만 할 말의 절반만 돌려서 꺼낸다", v: 1 }
      ]
    },
    {
      axis: "logic", q: "말다툼이 시작됐을 때 내가 제일 먼저 꺼내는 카드는?",
      opts: [
        { t: "\"그때 네가 먼저 이렇게 말했잖아\" 시간·상황 순서대로 짚는다", v: 3 },
        { t: "서로 감정이 상한 이유부터 풀려고 목소리 톤을 낮춘다", v: 1 },
        { t: "\"왜 그런 식으로 말해?\" 말투에서 느낀 서운함부터 말한다", v: 0 },
        { t: "\"그래서 핵심이 뭔데?\" 문제 원인과 결론을 찾으려 든다", v: 2 }
      ]
    },
    {
      axis: "mend", q: "어색한 정적이 1시간째 이어질 때 내 손가락은?",
      opts: [
        { t: "자존심 때문에 톡 창만 열었다 닫았다 하며 상대 톡을 기다린다", v: 1 },
        { t: "\"아까 내가 좀 예민했어\" 하고 먼저 톡을 보낸다", v: 3 },
        { t: "\"우리 아까 얘기 마저 할까?\" 하고 먼저 대화 문을 연다", v: 2 },
        { t: "상대가 먼저 사과하거나 풀 때까지 절대 먼저 연락 안 한다", v: 0 }
      ]
    },
    {
      axis: "heat", q: "카톡으로 다투다 상대가 \"나중에 얘기해\" 하고 답이 느려졌다",
      opts: [
        { t: "그대로 폰 덮어두고 나도 내 할 일 하며 잠수 모드에 들어간다", v: 0 },
        { t: "\"지금 바로 풀고 자자\"며 답장 올 때까지 톡을 더 보낸다", v: 3 },
        { t: "일단 알겠다고 하고 다음 날까지 혼자 생각을 정리한다", v: 1 },
        { t: "\"알겠는데 이 부분만 확인해 줘\" 하고 핵심만 짚고 기다린다", v: 2 }
      ]
    },
    {
      axis: "logic", q: "상대가 \"내가 잘못한 건 아는데 네 말투가 너무 차가웠어\"라고 한다면?",
      opts: [
        { t: "\"그럼 잘못한 부분부터 인정하고 말투 얘기하자\"고 선을 긋는다", v: 3 },
        { t: "\"그건 미안해, 근데 내가 왜 화났는지도 알아줬으면 해\"", v: 2 },
        { t: "내가 차가웠다는 말에 오히려 더 서운해서 눈물부터 난다", v: 0 },
        { t: "\"말투 세게 나간 건 미안해\" 하고 바로 안아주며 푼다", v: 1 }
      ]
    },
    {
      axis: "mend", q: "다음 날 아침, 어제 다툰 기운이 아직 남아 있을 때 나는?",
      opts: [
        { t: "\"잘 잤어? 어젠 우리 둘 다 피곤했나 봐\" 가볍게 먼저 말을 건다", v: 2 },
        { t: "어제 일이 해결된 거 아니면 먼저 아무 말도 못 꺼낸다", v: 1 },
        { t: "모닝커피나 밥부터 챙겨주며 슬쩍 분위기부터 녹인다", v: 3 },
        { t: "상대가 어제 일에 대해 먼저 짚고 넘어올 때까지 거리를 둔다", v: 0 }
      ]
    },
    {
      axis: "heat", q: "약속 시간에 30분 늦은 연인, 미안하다고는 하는데 사유가 애매하다",
      opts: [
        { t: "인사만 대충 받고 데이트 내내 말수가 눈에 띄게 줄어든다", v: 1 },
        { t: "만나자마자 \"늦을 거면 미리 말했어야지\" 바로 짚는다", v: 3 },
        { t: "일단 넘어가는데 집에 가는 길에 서운함이 한꺼번에 터진다", v: 0 },
        { t: "\"다음부턴 출발 전에 톡 하나만 줘\" 하고 딱 한 번 짚고 넘어간다", v: 2 }
      ]
    },
    {
      axis: "logic", q: "화해할 때 내가 진짜 듣고 싶은 한마디는?",
      opts: [
        { t: "\"서운했지, 내가 네 마음 몰라줘서 미안해\"", v: 0 },
        { t: "\"내가 이 부분 놓쳤네. 다음엔 이렇게 바꿀게\"", v: 2 },
        { t: "\"그 상황에선 내가 잘못한 게 맞아\"", v: 3 },
        { t: "\"우리 그만 싸우자, 네가 힘들었을 거 알아\"", v: 1 }
      ]
    },
    {
      axis: "mend", q: "내가 분명히 잘못한 걸 알았을 때 사과까지 걸리는 시간은?",
      opts: [
        { t: "미안한 건 아는데 입이 안 떨어져서 상대 눈치만 본다", v: 0 },
        { t: "잘못을 인지하는 순간 1분 안에 바로 \"미안해\" 말한다", v: 3 },
        { t: "일단 분위기 식은 뒤에 카톡으로 길게 사과를 보낸다", v: 2 },
        { t: "민망해서 장난이나 스킨십으로 슬쩍 넘기려 한다", v: 1 }
      ]
    },
    {
      axis: "heat", q: "연인의 이성 친구나 회식 문제로 찝찝함이 올라올 때",
      opts: [
        { t: "말은 안 하고 SNS나 답장 텀만 혼자 예민하게 살핀다", v: 1 },
        { t: "\"난 이 부분이 좀 신경 쓰여\" 하고 바로 솔직하게 말한다", v: 2 },
        { t: "참다 참다 며칠 뒤 다른 일로 싸울 때 한꺼번에 꺼낸다", v: 0 },
        { t: "찝찝한 게 올라오는 즉시 바로 전화나 톡으로 물어본다", v: 3 }
      ]
    },
    {
      axis: "logic", q: "둘 다 자존심 세우며 팽팽할 때, 내 머릿속은?",
      opts: [
        { t: "'다음에 같은 일 안 생기려면 규칙을 정해둬야겠다'", v: 2 },
        { t: "'누가 맞고 틀렸는지는 분명히 짚고 넘어가야 또 안 싸운다'", v: 3 },
        { t: "'내 편을 안 들어주고 왜 저렇게 차갑게 굴지' 서러움이 커진다", v: 0 },
        { t: "'그래도 우리가 지금 싸울 일인가, 빨리 안고 풀고 싶다'", v: 1 }
      ]
    },
    {
      axis: "mend", q: "싸움이 길어져서 밤늦게까지 연락이 안 될 때 내 선택은?",
      opts: [
        { t: "먼저 연락하면 지는 기분이라 이불 뒤집어쓰고 버틴다", v: 0 },
        { t: "불 꺼진 방에서 폰만 보다가 \"오늘 안 풀고 자면 둘 다 힘들잖아\" 보낸다", v: 2 },
        { t: "자고 일어나면 좀 나아지겠지 하고 알림 꺼두고 잔다", v: 1 },
        { t: "잠깐 집 앞이나 전화로라도 목소리 듣고 풀자고 먼저 움직인다", v: 3 }
      ]
    }
  ];

  var FIGHT_TYPES = {
    "fight-pro": {
      key: "fight-pro",
      emoji: "🛠️",
      name: "현장 즉결 풀기 프로",
      full: "현장 즉결 풀기 프로 (직진 + 팩트 + 선제 화해)",
      tagline: "서운한 건 바로 꺼내고, 원인을 짚은 뒤 내가 먼저 손 내미는 깔끔 해결사",
      level: "직진·팩트·화해 삼박자 풀가동",
      chips: ["즉각 소통", "원인 정리", "선제 화해"],
      summary: "문제가 생기면 묵히지 않고 그 자리에서 꺼내며, 감정에만 휩쓸리지 않고 핵심을 짚은 뒤 분위기가 어색해지면 먼저 화해를 건네는 타입이에요. 싸움을 오래 끌지 않고 관계의 다음 단계로 넘기는 힘이 가장 큽니다.",
      scene: "다투고 30분도 안 돼서 '그래서 우리가 다음엔 어떻게 맞추면 될까?'를 정리하고, '아까 내 말투 셌지? 미안'까지 먼저 꺼내는 순간이에요.",
      signals: [
        "서운한 점을 뒤끝 없이 바로 말해서 오해가 쌓일 틈이 적어요",
        "감정 싸움 중에도 '우리가 고칠 점'을 정확히 짚어내요",
        "누가 이겼는지보다 '우리 관계가 편해지는 것'을 우선해 먼저 손을 내밀어요"
      ],
      mine: "나는 빨리 정리하고 넘어가고 싶은데, 상대는 아직 감정을 소화할 시간이 필요할 수 있어요. 해답을 너무 빨리 내밀면 상대가 '내 서운함은 다 듣지도 않았잖아'라고 느낄 수 있어요.",
      fix: "팩트를 정리하기 전에 딱 3분만 상대의 속상한 마음부터 먼저 받아 주세요. '네가 그렇게 느꼈구나' 한 마디가 해결 속도를 두 배로 빠르게 만듭니다.",
      match: "냉각 후 정리 브리퍼 · 혼자 삭힘 천사표 — 당신의 솔직한 직진과 선제 화해가 속으로 삼키는 상대를 편하게 열어 줘요.",
      clash: "심해 잠수 시그널러 — 바로 풀고 싶은 당신과 동굴에 들어가는 상대는 템포 차이로 답답해질 수 있어요.",
      tips: [
        "해결책을 꺼내기 전 '지금 화난 마음부터 들을게' 먼저 말하기",
        "상대가 생각할 시간을 달라고 하면 30분 타이머 주고 기다려 주기",
        "화해 후엔 같은 주제로 다시 잔소리하지 않고 깔끔하게 덮기"
      ],
      tip: "정답을 맞히는 것보다, 상대가 마음을 내려놓을 시간을 3분만 더 주는 쪽이 진짜 고수예요."
    },
    "fight-judge": {
      key: "fight-judge",
      emoji: "⚖️",
      name: "즉석 팩트 판결관",
      full: "즉석 팩트 판결관 (직진 + 팩트 + 대기)",
      tagline: "잘잘못은 그 자리에서 가려야 직성이 풀리는 냉철한 승부사",
      level: "즉시 직진 · 논리 판결형",
      chips: ["팩트 체크", "논리 대결", "사과 대기"],
      summary: "서운한 게 생기면 참지 않고 바로 말로 꺼내며, 감정보다 사실관계와 논리의 앞뒤를 정확히 따지는 편이에요. 내가 틀리지 않았다는 확신이 서면 상대가 먼저 인정하고 사과할 때까지 물러서지 않는 힘도 셉니다.",
      scene: "상대가 '말투가 서운해'라고 할 때 '말투 전에 네가 약속을 먼저 어겼잖아'라며 쟁점을 정확히 되돌려 놓는 순간이에요.",
      signals: [
        "대화 중 논리가 어긋나거나 말 바꾸는 걸 절대 그냥 못 넘겨요",
        "싸움의 원인을 정확히 짚어야 같은 실수가 반복 안 된다고 믿어요",
        "내가 잘못했으면 인정하지만, 상대 잘못일 땐 먼저 손 내밀기 싫어요"
      ],
      mine: "연애는 법정이 아니라서, 논리에서 100% 이겨도 상대 마음이 다치면 결국 둘 다 지는 싸움이 돼요. 팩트 폭격이 잦아지면 상대가 아예 입을 닫을 수 있어요.",
      fix: "이긴 판결문 대신 '나도 방금 말이 날카로웠네' 한 줄을 먼저 얹어 보세요. 자존심을 꺾는 게 아니라, 대화를 이어가기 위한 윤활유예요.",
      match: "불꽃 직진 화해러 · 냉각 후 정리 브리퍼 — 감정을 풀어주거나 논리를 맞춰줄 수 있는 상대와 균형이 맞아요.",
      clash: "무표정 얼음 재판관 — 둘 다 먼저 굽히지 않고 팩트만 재면 며칠씩 냉전이 길어져요.",
      tips: [
        "잘잘못 따지기 전에 '일단 화부터 가라앉히고 얘기하자' 한 번 숨 고르기",
        "'네가 틀렸다' 대신 '나는 이 부분이 힘들었다'로 주어 바꾸기",
        "상대가 사과했으면 추가 지적 없이 그 자리에서 받아주기"
      ],
      tip: "논리에서 이기는 것보다 내 사람 마음을 지키는 쪽이 연애에선 훨씬 큰 승리예요."
    },
    "fight-spark": {
      key: "fight-spark",
      emoji: "🔥",
      name: "불꽃 직진 화해러",
      full: "불꽃 직진 화해러 (직진 + 감정 + 선제 화해)",
      tagline: "속에 담아두지 못하고 바로 터뜨리지만, 10분 뒤 제일 먼저 안아주는 타입",
      level: "감정 직진 · 쿨한 뒤끝 제로형",
      chips: ["즉석 감정표현", "뒤끝 없음", "먼저 안아주기"],
      summary: "서운하면 그 자리에서 얼굴과 말투에 다 티가 나고 바로 쏟아내지만, 한 번 털어내고 나면 금방 마음이 풀리는 솔직한 타입이에요. 어색한 공기를 못 견뎌서 내가 먼저 장난을 치거나 '미안해, 안아줘'를 꺼내는 쪽입니다.",
      scene: "방금 전까지 씩씩대며 서운함을 다 말해 놓고, 15분 뒤에 '배고프지 않아? 맛있는 거 먹으러 가자'며 먼저 팔짱 끼는 순간이에요.",
      signals: [
        "감정이 솔직해서 뭘로 서운한지 상대가 추측할 필요가 없어요",
        "하루를 넘기는 냉전을 싫어해 그날 안에 풀려고 움직여요",
        "말은 세게 나와도 마음은 금방 녹아 먼저 다가가는 편이에요"
      ],
      mine: "내 감정이 다 풀렸다고 해서 상대의 상처도 동시에 지워지는 건 아니에요. '아까 그건 홧김에 한 말이야'로 넘기면 상대 마음엔 말의 가시가 남을 수 있어요.",
      fix: "화가 치밀 때 딱 10초만 입을 다물고 숨을 고른 뒤 말하면, 같은 서운함을 전해도 상처가 훨씬 덜 남아요. 화해할 땐 '아까 내 말 너무 셌지'를 꼭 짚어 주세요.",
      match: "혼자 삭힘 천사표 · 냉각 후 정리 브리퍼 — 당신의 솔직함과 빠른 화해 시그널이 관계를 다시 따뜻하게 데워 줘요.",
      clash: "즉석 팩트 판결관 — 당신은 감정을 공감받고 싶은데 상대가 논리로 따지면 서러움이 두 배가 돼요.",
      tips: [
        "감정 올라올 때 '나 지금 좀 서운해서 5분만 숨 돌릴게' 쓰기",
        "홧김에 내뱉은 센 말은 화해할 때 꼭 한 번 더 사과하기",
        "상대가 아직 안 풀렸다면 재촉하지 말고 옆에서 기다려 주기"
      ],
      tip: "뒤끝이 없는 건 큰 장점이지만, 말의 온도를 조금만 낮추면 화해도 훨씬 쉬워져요."
    },
    "fight-volcano": {
      key: "fight-volcano",
      emoji: "🌋",
      name: "화산 폭발 대기조",
      full: "화산 폭발 대기조 (직진 + 감정 + 대기)",
      tagline: "감정이 올라오면 바로 쏟아내지만, 풀릴 때까지 먼저 손 내밀긴 자존심 상하는 타입",
      level: "즉각 분출 · 자존심 수비형",
      chips: ["감정 직진", "서운함 폭주", "자존심 대기"],
      summary: "서운함이나 섭섭함이 생기면 그 자리에서 바로 표현하고 감정 열기가 확 올라오는 편이에요. 그런데 한 번 마음이 상하면 '네가 내 기분 먼저 풀어줘야지' 하는 마음이 커서 먼저 화해의 손을 내밀기는 어렵습니다.",
      scene: "서운한 말을 다 쏟아낸 뒤 폰을 덮어두고 '진짜 미안하면 먼저 연락하겠지' 하며 톡 알림만 기다리는 순간이에요.",
      signals: [
        "상대의 말투·표정 변화에 감정이 빠르게 반응해요",
        "서운할 때 논리적인 설명보다 '내 마음 좀 알아달라'는 쪽이 강해요",
        "내가 먼저 연락하면 지는 기분이 들어 자존심이 쉽게 안 꺾여요"
      ],
      mine: "상대 입장에선 갑자기 불꽃이 튀었는데 문까지 닫힌 느낌이라, 어디서부터 달래야 할지 막막해질 수 있어요.",
      fix: "자존심 싸움에서 버티는 시간만큼 둘 사이의 거리만 멀어져요. '나 아직 화 풀린 건 아닌데, 네 목소리는 듣고 싶어' 한 줄만 보내도 분위기가 확 풀립니다.",
      match: "현장 즉결 풀기 프로 · 불꽃 직진 화해러 — 먼저 다가와 마음을 다독여 줄 수 있는 상대와 잘 맞아요.",
      clash: "심해 잠수 시그널러 — 둘 다 먼저 연락을 안 하면 사소한 다툼이 며칠짜리 단절로 번지기 쉬워요.",
      tips: [
        "화났을 때 '지금 어떻게 달래주면 풀리는지' 힌트 하나 남기기",
        "자존심이 발동할 때 '우리가 이기려는 게 아니라 사랑하려는 거지' 떠올리기",
        "감정 100%일 때 결론 내리지 말고 최소 1시간 뒤로 미루기"
      ],
      tip: "먼저 연락하는 건 지는 게 아니라, 이 관계를 더 아끼는 쪽이 내는 용기예요."
    },
    "fight-brief": {
      key: "fight-brief",
      emoji: "📋",
      name: "냉각 후 정리 브리퍼",
      full: "냉각 후 정리 브리퍼 (냉각 + 팩트 + 선제 화해)",
      tagline: "일단 한숨 돌리고 팩트로 정리한 뒤, 먼저 '우리 얘기 좀 해' 꺼내는 타입",
      level: "숙고 정리 · 성숙한 조율형",
      chips: ["감정 냉각", "핵심 정리", "먼저 대화 제안"],
      summary: "다툼 직후에는 감정이 섞여 험한 말이 나올까 봐 한 걸음 물러나 생각을 정리해요. 머리가 식고 나면 무엇이 문제였는지 차분하게 정리해서 내가 먼저 '아까 일 우리 편하게 얘기하자'고 대화를 여는 타입입니다.",
      scene: "잠깐 혼자 산책하거나 메모장에 할 말을 정리한 뒤, 차분한 톤으로 '내가 서운했던 건 이 한 가지야'라며 먼저 톡을 보내는 순간이에요.",
      signals: [
        "홧김에 내뱉어 후회할 말을 거의 하지 않아요",
        "시간이 조금 지나면 감정보다 문제 해결 쪽으로 생각이 정리돼요",
        "어색함이 길어지기 전에 먼저 대화의 문을 열 줄 알아요"
      ],
      mine: "혼자 생각을 다 정리하고 나면 나는 이미 결론이 났는데, 상대는 '왜 그땐 아무 말 안 하다가 이제 와서 다 정리된 말만 해?' 하고 벽을 느낄 수 있어요.",
      fix: "잠깐 물러날 때 아무 말 없이 입을 닫지 말고 '나 20분만 생각 정리하고 다시 얘기할게'라고 예고편을 꼭 남겨 주세요.",
      match: "현장 즉결 풀기 프로 · 불꽃 직진 화해러 — 감정이 앞서는 상대도 당신의 차분한 정리 앞에서 금방 안정돼요.",
      clash: "즉석 팩트 판결관 — 바로 답을 듣고 싶은 상대가 당신의 냉각 시간을 '회피'로 오해할 수 있어요.",
      tips: [
        "물러날 때 '화난 게 아니라 정리할 시간이 필요해' 한 마디 남기기",
        "정리한 내용을 장문 카톡으로 한꺼번에 보내기보다 대화로 나누기",
        "상대의 감정적인 반응도 '저 사람 방식'으로 먼저 수용해 주기"
      ],
      tip: "생각을 정리하는 시간만 상대에게 미리 알려주면, 가장 싸움 없이 오래 가는 스타일이에요."
    },
    "fight-ice": {
      key: "fight-ice",
      emoji: "🧊",
      name: "무표정 얼음 재판관",
      full: "무표정 얼음 재판관 (냉각 + 팩트 + 대기)",
      tagline: "말은 아끼고 속으로 논리 채점하다가, 상대가 먼저 알아채길 기다리는 타입",
      level: "차분한 냉각 · 내면 채점형",
      chips: ["말수 감소", "속으로 분석", "먼저 사과 대기"],
      summary: "기분이 상해도 그 자리에서 소리를 높이거나 따지기보다 입을 다물고 거리를 두는 편이에요. 속으로는 상대의 말과 행동이 왜 잘못됐는지 조목조목 짚고 있지만, 먼저 말을 꺼내기보다 상대가 눈치채고 다가오길 기다립니다.",
      scene: "아무 일 없는 척 평소처럼 답장하면서도 말투에서 이모지와 온도가 싹 빠져 버린 순간이에요.",
      signals: [
        "화가 날수록 오히려 목소리가 차분해지거나 말이 줄어들어요",
        "상대가 뭘 잘못했는지 머릿속에 선명하게 기록해 두는 편이에요",
        "말로 설명하기 전에 스스로 깨닫고 사과하길 기대할 때가 많아요"
      ],
      mine: "겉으로는 티를 안 내고 속으로만 감점을 쌓다가, 어느 날 갑자기 '나 더는 못 만나겠어' 하고 선을 그어버릴 위험이 있어요.",
      fix: "상대는 독심술사가 아니어서, 말하지 않으면 왜 얼음이 됐는지 모를 수 있어요. 서운함이 생겼을 때 10점 중 3점일 때 미리 한 줄만 말해 주세요.",
      match: "현장 즉결 풀기 프로 · 냉각 후 정리 브리퍼 — 먼저 다가와 차분하게 이유를 물어봐 주는 상대와 맞아요.",
      clash: "화산 폭발 대기조 · 심해 잠수 시그널러 — 둘 다 입을 닫고 기다리면 관계가 그대로 식어버릴 수 있어요.",
      tips: [
        "말투가 차가워지기 전에 '나 지금 좀 기분 상했어' 신호 주기",
        "상대가 눈치채길 기다리기보다 원하는 행동을 한 줄로 말하기",
        "속으로 세운 기준이 100% 완벽하지 않을 수도 있다고 열어두기"
      ],
      tip: "얼음 벽을 세우기 전에 작은 균열을 말로 보여줘야 상대도 다가올 틈이 생겨요."
    },
    "fight-angel": {
      key: "fight-angel",
      emoji: "🕊️",
      name: "혼자 삭힘 천사표",
      full: "혼자 삭힘 천사표 (냉각 + 감정 + 선제 화해)",
      tagline: "서운해도 일단 삼키고 혼자 끙끙 앓다가, 분위기 어색해지면 내가 먼저 웃어주는 타입",
      level: "속앓이 배려 · 평화주의형",
      chips: ["서운함 삼킴", "분위기 수습", "먼저 미소 짓기"],
      summary: "분위기가 깨지거나 상대가 불편해질까 봐 서운한 감정을 그 자리에서 꺼내지 못하고 혼자 삼키는 편이에요. 그런데 상대 표정이 조금만 어두워져도 신경이 쓰여서 결국 내가 먼저 다가가 분위기를 풀어주는 다정한 타입입니다.",
      scene: "내가 서운해서 시작한 분위기인데도 어느새 '아니야, 내가 괜히 예민했어~' 하며 먼저 웃고 있는 순간이에요.",
      signals: [
        "싸움 자체가 싫어서 내 서운함을 '별일 아닌 것'으로 덮으려 해요",
        "내가 잘못하지 않았어도 어색함을 못 견뎌 먼저 사과할 때가 있어요",
        "겉으로는 다 풀린 것 같아도 밤에 혼자 곱씹으며 서러워해요"
      ],
      mine: "당장은 평화로워 보이지만, 내가 삼킨 서운함이 사라지는 게 아니라 마음속에 차곡차곡 쌓여요. 나중엔 작은 일에도 갑자기 눈물이 터지거나 지쳐버릴 수 있어요.",
      fix: "배려는 좋은데 내 마음까지 지우면서 양보하진 마세요. '화낸 건 아닌데 이 말은 좀 서운했어'를 웃으면서라도 꼭 한 번은 입 밖으로 꺼내야 합니다.",
      match: "현장 즉결 풀기 프로 · 불꽃 직진 화해러 — 당신의 속마음을 먼저 물어봐 주고 다독여 주는 상대와 잘 맞아요.",
      clash: "즉석 팩트 판결관 — 논리로 밀어붙이는 상대 앞에서는 말문이 막혀 더 많이 참게 돼요.",
      tips: [
        "내 잘못이 아닐 땐 습관적으로 '미안해' 먼저 하지 않기",
        "서운한 순간 메모장에 3줄 적어보고 1줄은 꼭 상대에게 말하기",
        "'괜찮아' 대신 '조금 서운했는데 풀고 싶어' 연습하기"
      ],
      tip: "진짜 평화는 나만 참아서 만드는 게 아니라, 내 서운함도 테이블 위에 올려둘 때 지켜져요."
    },
    "fight-cave": {
      key: "fight-cave",
      emoji: "🐚",
      name: "심해 잠수 시그널러",
      full: "심해 잠수 시그널러 (냉각 + 감정 + 대기)",
      tagline: "마음 상하면 동굴로 들어가 연락 줄이고, 상대가 문 두드릴 때까지 못 나오는 타입",
      level: "동굴 잠수 · 감정 보호형",
      chips: ["연락 축소", "혼자 삭히기", "문 두드림 대기"],
      summary: "마음이 상하거나 감정이 벅차면 말로 싸우기보다 일단 동굴로 들어가 숨을 고르는 편이에요. 상처받고 싶지 않아서 방어막을 치고 연락이 줄어드는데, 속으로는 상대가 먼저 따뜻하게 문을 두드려 주길 기다리는 경우가 많습니다.",
      scene: "할 말은 산더미인데 입이 안 떨어져서 톡 답장만 두 시간씩 늦어지고, 이불 속에서 폰만 내려다보는 순간이에요.",
      signals: [
        "갈등이 생기면 말싸움 자체가 에너지를 너무 많이 뺏어가는 느낌이에요",
        "서운한 감정을 말로 정리해 꺼내는 데 시간이 오래 걸려요",
        "먼저 다가가면 또 상처받을까 봐 상대의 신호를 기다리게 돼요"
      ],
      mine: "당신은 감정을 추스르려고 조용히 있는 건데, 상대 눈에는 '날 차단했나? 헤어지자는 건가?'로 보여서 불필요한 큰 싸움으로 번지기 쉬워요.",
      fix: "동굴에 들어가더라도 문 앞에 작은 팻말 하나만 걸어두세요. '나 지금 마음이 좀 복잡해서 내일 얘기해도 될까?' 한 줄이면 상대도 안심하고 기다릴 수 있어요.",
      match: "현장 즉결 풀기 프로 · 냉각 후 정리 브리퍼 — 재촉하지 않고 차분하게 문을 두드려 줄 수 있는 상대가 좋아요.",
      clash: "화산 폭발 대기조 — 기다리는 당신과 바로 부딪히려는 상대는 서로 정반대 방향으로 엇갈리기 쉬워요.",
      tips: [
        "잠수 타기 전 '화난 거고, 정리되면 내가 연락할게' 한 줄 남기기",
        "24시간 이상 무소식은 상대에게 큰 불안이 된다는 점 기억하기",
        "직접 말하기 어려우면 톡으로 짧은 메모부터 보내며 문 열기"
      ],
      tip: "혼자 숨 고를 시간은 꼭 필요하지만, '어디 안 가고 잠깐 쉬는 중'이라는 신호는 남겨 주세요."
    }
  };

  function fightCompute(answers) {
    var axes = { heat: 0, logic: 0, mend: 0 };
    FIGHT_QUESTIONS.forEach(function (q, i) {
      var opt = q.opts[answers[i]];
      axes[q.axis] += opt ? opt.v : 0;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var heatHigh = isHigh(axes.heat);
    var logicHigh = isHigh(axes.logic);
    var mendHigh = isHigh(axes.mend);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var heatPct = pct(axes.heat);
    var logicPct = pct(axes.logic);
    var mendPct = pct(axes.mend);

    var total = axes.heat + axes.logic + axes.mend;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = heatHigh
      ? (logicHigh ? (mendHigh ? "fight-pro" : "fight-judge") : (mendHigh ? "fight-spark" : "fight-volcano"))
      : (logicHigh ? (mendHigh ? "fight-brief" : "fight-ice") : (mendHigh ? "fight-angel" : "fight-cave"));
    var type = FIGHT_TYPES[key];

    return {
      kind: "single",
      testId: "fight",
      hero: {
        label: "나의 싸움·화해 에너지 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "싸움·화해 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 싸움·화해 패턴 3축",
          items: [
            { label: "즉각 직진력", pct: heatPct, desc: heatHigh ? "서운하면 그 자리에서 바로 꺼내는 편이에요" : "일단 한숨 돌리고 혼자 식히는 편이에요" },
            { label: "논리·팩트 비중", pct: logicPct, desc: logicHigh ? "원인과 잘잘못을 분명히 짚어야 풀려요" : "사실보다 서운한 마음·말투부터 풀려야 해요" },
            { label: "화해 주도력", pct: mendPct, desc: mendHigh ? "어색함을 못 견뎌 내가 먼저 손을 내밀어요" : "마음이 풀리거나 상대가 다가올 때까지 기다려요" }
          ]
        },
        { type: "text", title: "내가 티 나는 순간", body: type.scene },
        { type: "list", title: "내 싸움·화해 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "싸움·화해 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 싸움·화해 유형 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["지수 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "즉각 직진", pct: heatPct },
          { label: "논리·팩트", pct: logicPct },
          { label: "화해 주도", pct: mendPct }
        ]
      },
      type: type,
      heatPct: heatPct,
      logicPct: logicPct,
      mendPct: mendPct,
      score: score
    };
  }

  var FIGHT = {
    id: "fight",
    title: "연애 싸움·화해 유형 테스트",
    short: "연애 싸움·화해 유형 테스트",
    subtitle: "다투고 나면 나는 어떤 모드일까?",
    desc: "요즘 커플들 사이에서 많이 비교하는 싸움·화해 스타일 테스트. 카톡 읽씹부터 약속 지각, 자존심 대결까지 12가지 다툼 장면에 답하면 즉각 직진력, 논리·팩트 비중, 화해 주도력 세 축으로 내 싸움·화해 에너지 지수(0~99%)와 현장 즉결 풀기 프로부터 심해 잠수 시그널러까지 8가지 유형이 나와요. 팩폭과 조율 처방전까지.",
    emoji: "🌩️",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: FIGHT_QUESTIONS,
    compute: fightCompute
  };

  /* ─────────────────────────────────────────────
     18) 연애 질투 유형 테스트 — 이성 친구·전 연인·SNS… 내 질투 스위치는?
  ───────────────────────────────────────────── */
  var JEALOUSY_QUESTIONS = [
    {
      axis: "spark", q: "연인이 '그냥 오래된 친한 친구야'라며 이성 친구와 단둘이 저녁을 먹는다고 한다.",
      opts: [
        { t: "단둘이 저녁에 술까지? 듣는 순간 기분이 확 상한다", v: 2 },
        { t: "누구냐고 물어는 보지만 믿는 편이라 크게 신경 안 쓴다", v: 0 },
        { t: "단둘이 만나는 것 자체가 싫다. 이름 듣자마자 질투 버튼이 눌린다", v: 3 },
        { t: "낮에 밥 먹는 건 괜찮은데 밤늦게까지 이어지면 슬슬 신경 쓰인다", v: 1 }
      ]
    },
    {
      axis: "spark", q: "연인의 SNS 피드에 전 연인 흔적이나 예전 커플 사진이 하나 남아 있는 걸 봤다.",
      opts: [
        { t: "보관함으로라도 안 치웠나 싶어서 하루 종일 머릿속에 맴돈다", v: 1 },
        { t: "예전 기억을 못 놓은 건가 싶어 속이 부글부글 끓는다", v: 3 },
        { t: "과거는 과거지, 지금 내 옆에 있는 게 중요해서 별로 안 거슬린다", v: 0 },
        { t: "괜히 그 게시물 날짜랑 댓글까지 다 눌러보며 신경이 곤두선다", v: 2 }
      ]
    },
    {
      axis: "spark", q: "연인이 내 앞에서 다른 이성 외모나 센스를 자연스럽게 칭찬했다.",
      opts: [
        { t: "내가 바로 옆에 있는데 굳이 그 말을 해야 하나 싶어 뾰로통해진다", v: 3 },
        { t: "한두 번은 넘어가는데 자꾸 언급하면 슬쩍 비교되는 기분이 든다", v: 1 },
        { t: "별생각 없이 '아 그래? 멋지네' 하고 같이 맞장구쳐 준다", v: 0 },
        { t: "괜히 내 표정이 굳어지고 그 사람 이야기가 계속 귀에 밟힌다", v: 2 }
      ]
    },
    {
      axis: "spark", q: "회식이나 모임에서 연인 옆자리에 유독 다정한 이성 동료가 계속 붙어 있는 얘기를 들었다.",
      opts: [
        { t: "사회생활이겠거니 하고 넘긴다. 연인이 알아서 선 긋겠지 믿는다", v: 0 },
        { t: "연인보다 그 동료 의도가 거슬려서 자꾸 상황을 캐묻고 싶어진다", v: 2 },
        { t: "듣자마자 상상력이 풀가동돼서 당장 데리러 가고 싶어진다", v: 3 },
        { t: "잠깐 찝찝하긴 한데 집에 잘 들어가면 금방 잊어버린다", v: 1 }
      ]
    },
    {
      axis: "show", q: "연인이 다른 이성 사진에 하트나 친근한 댓글을 단 걸 봤을 때, 내 반응은?",
      opts: [
        { t: "'이거 누구야? 왜 이렇게 친해?' 하고 바로 캡처해서 물어본다", v: 2 },
        { t: "기분 나쁜 티가 1초 만에 표정·말투에 다 나와서 숨기질 못한다", v: 3 },
        { t: "일부러 아무렇지 않은 척 평소처럼 톡하지만 속으론 계속 맴돈다", v: 1 },
        { t: "아예 말 안 꺼내고 혼자 넘기거나 '나 쿨하지?' 하며 속으로 삼킨다", v: 0 }
      ]
    },
    {
      axis: "show", q: "질투가 스멀스멀 올라오는 순간, 나는 보통 어떻게 표현할까?",
      opts: [
        { t: "'나 지금 질투 나니까 내 편 들어줘' 하고 대놓고 투정이나 말로 꺼낸다", v: 1 },
        { t: "티 내면 쪼잔해 보일까 봐 괜찮은 척 웃고 집 와서 혼자 끙끙 앓는다", v: 0 },
        { t: "답장이 평소보다 딱딱해지거나 '응 알겠어' 단답으로 확실히 티 낸다", v: 3 },
        { t: "'오~ 인기 많은데?' 하면서 장난 반 진심 반으로 슬쩍 찔러본다", v: 2 }
      ]
    },
    {
      axis: "show", q: "연인이 '혹시 지금 질투하는 거야?'라고 웃으며 물었을 때 내 대답은?",
      opts: [
        { t: "'응 질투 나는데 왜?' 하고 쿨하게 인정하거나 안아달라고 한다", v: 3 },
        { t: "'조금은?' 하고 반쯤 인정한 뒤 왜 신경 쓰였는지 얘기한다", v: 2 },
        { t: "'내가 왜? 전혀 아닌데~' 하고 끝까지 시치미를 뗀다", v: 0 },
        { t: "'질투는 무슨, 그냥 물어본 거지' 하고 한 발 빼며 둘러댄다", v: 1 }
      ]
    },
    {
      axis: "show", q: "질투 때문에 서운한 마음이 들었을 때, 그날 밤 내 행동은?",
      opts: [
        { t: "자기 전 통화나 카톡으로 '아까 그건 좀 서운했어' 하고 그날 바로 말한다", v: 3 },
        { t: "아무 일 없던 척 '잘 자' 보내고 혼자 누워서 새벽까지 곱씹는다", v: 0 },
        { t: "몇 번 망설이다가 다음 날 분위기 보고 슬쩍 얘기를 꺼낸다", v: 1 },
        { t: "직접 말 대신 '나 오늘 좀 삐졌어 달래줘' 시그널을 보낸다", v: 2 }
      ]
    },
    {
      axis: "guard", q: "연인의 이성 친구 문제, 내가 생각하는 '선'은 어디일까?",
      opts: [
        { t: "밤늦게 단둘이 술자리는 절대 불가. 미리 얘기하고 선을 지켜야 한다", v: 2 },
        { t: "사적인 단둘 만남이나 잦은 1:1 연락 자체를 안 하는 게 기본 매너다", v: 3 },
        { t: "서로 솔직하게 공유만 되면 만남이나 연락은 크게 제한하지 않는다", v: 0 },
        { t: "상대가 불편해할 만한 단둘 만남·스킨십만 피하면 나머지는 자유다", v: 1 }
      ]
    },
    {
      axis: "guard", q: "내가 불편하다고 말했던 이성 관련 행동을 연인이 또 반복했다.",
      opts: [
        { t: "한두 번은 실수겠지 하며 넘어가지만 속으로는 실망감이 쌓인다", v: 1 },
        { t: "기준을 어긴 게 크다고 느껴 신뢰 점수에서 바로 크게 깎인다", v: 2 },
        { t: "'내가 싫다 했잖아' 바로 정색하고 재발 방지 약속까지 확실히 받는다", v: 3 },
        { t: "그 사람 성향인가 보다 하고 포기하거나 크게 문제 삼지 않는다", v: 0 }
      ]
    },
    {
      axis: "guard", q: "연인이 전 연인에게 '잘 지내?' 같은 안부 톡을 받았다고 솔직히 말했다.",
      opts: [
        { t: "칼같이 차단·무시하길 원하고, 답장이라도 하면 그날은 큰일 난다", v: 3 },
        { t: "말해줘서 고맙긴 한데 바로 정리하고 나한테 확인시켜 줬으면 한다", v: 2 },
        { t: "예의상 짧게 끊고 넘기면 크게 신경 안 쓴다", v: 1 },
        { t: "알아서 잘 처리하겠지 싶어서 '그렇구나' 하고 믿고 맡긴다", v: 0 }
      ]
    },
    {
      axis: "guard", q: "연인의 폰·SNS 공개 범위, 내가 바라는 기준은?",
      opts: [
        { t: "서로 사생활은 존중하되 떳떳하면 폰 정도는 자연스럽게 볼 수 있어야 한다", v: 2 },
        { t: "각자 폰은 철저히 개인 영역. 궁금해도 먼저 보자고 하지 않는다", v: 0 },
        { t: "굳이 비밀번호 공유까진 아니어도 수상한 DM이나 숨기는 건 없어야 한다", v: 1 },
        { t: "연인이라면 이성 DM·팔로잉·일정 정도는 숨김없이 투명한 게 맞다", v: 3 }
      ]
    }
  ];

  var JEALOUSY_TYPES = {
    "jealousy-flare": {
      key: "jealousy-flare",
      emoji: "🚨",
      name: "불꽃 경보 직진러",
      full: "불꽃 경보 직진러 · 질투 스위치·표출·선 긋기 3박자 풀가동",
      tagline: "질투 나면 1초 만에 얼굴에 다 쓰이고, 선 넘으면 바로 브레이크 거는 솔직 경보기",
      level: "직진 불꽃 모드",
      chips: ["질투 감지 1초", "표정 숨김 불가", "단호한 매너선"],
      summary: "이성 친구, 전 연인, SNS 좋아요 같은 자극에 질투 스위치가 빠르게 켜지고, 그 마음을 꽁꽁 숨기기보다 표정과 말로 바로 꺼내는 편이에요. 연인 관계에서 지켜야 할 매너 선도 분명해서, 애매하게 여지를 남기는 상황을 가장 답답해해요. 그만큼 내 사람에 대한 애정과 집중도가 높다는 뜻이기도 해요.",
      scene: "연인이 '그냥 친한 동료야'라며 다른 이성 얘기를 길게 할 때, 미간이 0.5초 만에 굳으면서 '근데 왜 그렇게 자주 연락해?'가 바로 튀어나오는 순간.",
      signals: [
        "서운하거나 질투 나면 뒤끝 남기기보다 그 자리에서 바로 물어보고 확인함",
        "밤늦은 1:1 만남이나 전 연인 연락처럼 선을 넘는 행동은 확실하게 짚고 넘어감",
        "내 사람에게 집중하는 만큼 상대도 나에게 같은 투명함과 매너를 보여주길 바람"
      ],
      mine: "감정이 올라온 상태 그대로 즉각 몰아붙이면, 상대는 '내가 잘못했나'보다 '왜 이렇게 날 의심하지'로 방어막부터 치기 쉬워요.",
      fix: "질투 버튼이 눌렸을 때 '너 왜 그래?' 추궁 대신 '내가 이런 상황엔 유독 마음이 쓰여'처럼 내 기분부터 먼저 말하면 상대가 훨씬 빨리 안심시켜 줍니다.",
      match: "숨김없이 일정을 공유해 주고, 질투할 때 귀엽게 달래줄 줄 아는 다정한 안정형",
      clash: "기준을 말해도 '왜 예민하게 굴어?'라며 회피하거나 쿨함만 강요하는 자유 방목형",
      tips: [
        "질투 올라올 때 심호흡 3번 하고 '화' 대신 '서운함' 단어로 말하기",
        "연인이 먼저 공유해 준 날엔 의심 대신 '말해줘서 고마워' 먼저 건네기",
        "우리 둘만의 절대 안 되는 3가지 선만 딱 정하고 나머지는 믿어주기"
      ],
      tip: "솔직한 질투는 애정의 온도이기도 해요. 날카로운 추궁보다 부드러운 한 마디가 내 마음을 훨씬 잘 지켜줍니다."
    },
    "jealousy-pout": {
      key: "jealousy-pout",
      emoji: "🫧",
      name: "투명 투정 질투러",
      full: "투명 투정 질투러 · 마음은 몽글몽글, 티는 바로 내는 애교 경보기",
      tagline: "엄격한 규칙보다 '나 지금 질투 나니까 안아줘'로 푸는 솔직 다정파",
      level: "투명 투정 모드",
      chips: ["솔직한 투정", "유연한 기준", "달래주면 10초 해제"],
      summary: "신경 쓰이는 상황이 생기면 질투가 꽤 올라오고, 그 기분을 쿨한 척 숨기지 못하고 바로 말투나 투정으로 드러내요. 다만 상대의 폰이나 인맥을 빡빡하게 통제하기보다는, 내가 불안하지 않게 말 한마디 따뜻하게 해주고 편을 들어주길 바라는 쪽이에요. 애정 확인만 되면 질투도 눈 녹듯 풀려요.",
      scene: "연인이 다른 사람 칭찬을 무심코 했을 때 '흥, 나보다 좋아? 나도 칭찬해줘' 하고 볼 부풀리며 바로 티 내는 순간.",
      signals: [
        "질투를 숨기려 해도 목소리 톤과 카톡 이모티콘에서 티가 바로 남",
        "규칙으로 묶기보다 '나 질투 나'라고 말해서 애정 표현을 끌어내는 편",
        "상대가 웃으며 안아주거나 '너뿐이지' 한 마디 해주면 금세 기분이 풀림"
      ],
      mine: "매번 투정이나 삐진 티로만 마음을 전하면, 어느 순간 상대가 '또 달래줘야 하나' 하고 피로감을 느낄 수 있어요.",
      fix: "사소한 건 귀여운 투정으로 넘기더라도, 진짜 불편한 지점은 장난기 빼고 '이건 내가 좀 힘들어'라고 한 번 또렷하게 말해 두세요.",
      match: "투정을 귀엽게 받아주고 스킨십·말로 바로 안심시켜 주는 다정다감형",
      clash: "투정을 진지한 잔소리로 받아들여 정색하거나 논리로 따지는 차가운 이성형",
      tips: [
        "삐졌을 때 단답 대신 '지금 질투 10% 올라왔음' 유쾌하게 말하기",
        "상대가 잘해줬을 때 질투 풀린 기분도 100% 표현해 주기",
        "진짜 싫은 선 1가지는 웃음기 빼고 진지하게 합의해 두기"
      ],
      tip: "당신의 질투는 미움이 아니라 '나 좀 더 봐줘'라는 신호예요. 솔직함이 관계의 귀여운 윤활유가 됩니다."
    },
    "jealousy-sniper": {
      key: "jealousy-sniper",
      emoji: "🎯",
      name: "속으로 캡처하는 스나이퍼",
      full: "속으로 캡처하는 스나이퍼 · 겉으론 평온, 머릿속엔 기준표 가동",
      tagline: "티는 안 내지만 다 보고 있고, 기준선 넘으면 조용히 점수를 깎는 타입",
      level: "정밀 관찰 모드",
      chips: ["겉쿨 속예민", "기억 저장소", "단호한 커트라인"],
      summary: "질투 스위치가 꽤 자주 켜지고 연애 매너에 대한 기준도 높지만, 그 자리에서 감정적으로 터뜨리는 걸 싫어해서 일단 웃으며 넘겨요. 대신 상대의 말·표정·SNS 흔적을 머릿속 메모장에 조용히 저장해 두고, 같은 선을 두세 번 넘기면 그때는 타협 없이 단호하게 거리를 두는 편이에요.",
      scene: "연인의 SNS에서 찝찝한 댓글을 봤을 때 당장 따지진 않지만, 상대 이름과 날짜를 정확히 기억해 두고 태도를 관찰하는 순간.",
      signals: [
        "질투 나도 '내가 쪼잔해 보일까 봐' 겉으로는 아무렇지 않은 척 넘김",
        "머릿속에 '이건 1스택, 저건 2스택'처럼 나만의 신뢰 점수표가 돌아감",
        "한 번 임계점을 넘으면 폭발하기보다 마음이 차갑게 식어버림"
      ],
      mine: "말없이 혼자 점수만 깎다가 어느 날 갑자기 차가워지면, 상대는 자기가 뭘 잘못했는지도 모른 채 벽을 느끼게 돼요.",
      fix: "3스택 쌓이기 전, 1스택일 때 '나 사실 아까 그거 조금 신경 쓰이더라'고 가볍게 꺼내야 상대에게도 맞출 기회가 생겨요.",
      match: "눈치가 빠르고 말하지 않아도 선을 알아서 지키는 센스 있는 배려형",
      clash: "눈치 없이 선을 밟고 '말 안 했으니까 괜찮은 줄 알았지' 하는 둔감형",
      tips: [
        "속으로 2번 이상 맴돌면 '이건 말할 타이밍' 신호로 삼기",
        "해명 듣기 전에 혼자 결론부터 내려놓고 실망하지 않기",
        "내 기준 중 꼭 지켜야 할 Top 2만 미리 연인에게 공유하기"
      ],
      tip: "혼자 참다 마음이 식어버리면 너무 아깝잖아요. 가벼운 말 한마디가 오해를 가장 빨리 끝냅니다."
    },
    "jealousy-pillow": {
      key: "jealousy-pillow",
      emoji: "🌙",
      name: "쿨한 척 이불킥 달빛러",
      full: "쿨한 척 이불킥 달빛러 · 낮엔 쿨한 연인, 밤엔 혼자 곱씹는 타입",
      tagline: "질투는 나는데 구속하는 사람처럼 보일까 봐 혼자 삭이며 밤새 뒤척이는 타입",
      level: "새벽 속앓이 모드",
      chips: ["쿨함 연기", "혼자 곱씹기", "상처 적립 주의"],
      summary: "이성 친구나 전 연인 얘기가 나오면 속으로는 심장이 덜컥 내려앉고 질투도 많이 나요. 하지만 '집착한다'거나 '속 좁다'는 말을 듣기 싫어서 겉으로는 세상 쿨한 척 웃고, 집에 돌아와서 혼자 밤새 그 장면을 되감기하며 속을 태워요. 상대를 배려하는 마음이 커서 더 말을 못 꺼내는 편이에요.",
      scene: "연인이 '나 오늘 이성 친구랑 저녁 먹어'라고 했을 때 '응 재밌게 놀다 와~' 보내고는 10분마다 시계를 보며 속 타는 순간.",
      signals: [
        "불편해도 '내가 참으면 평화롭겠지' 하고 쿨한 척 먼저 양보함",
        "질투 났다는 걸 들키기 싫어서 오히려 평소보다 더 담담한 척함",
        "혼자 상상의 나래를 펼치다 새벽에 지쳐서 괜히 서운해짐"
      ],
      mine: "쿨한 척이 습관이 되면 상대는 당신이 정말 아무렇지 않은 줄 알고 계속 같은 행동을 하게 돼요. 결국 나만 지칩니다.",
      fix: "질투는 못난 감정이 아니라 자연스러운 마음이에요. '나 쿨한 척했는데 사실 좀 질투 나'라고 한 번만 솔직해져 보세요. 의외로 상대가 좋아할 거예요.",
      match: "말 안 해도 표정과 톡 텀 변화를 읽어내고 먼저 안심시켜 주는 섬세형",
      clash: "겉말만 그대로 믿고 눈치 없이 이성 친구들과 거리 조절 안 하는 무던형",
      tips: [
        "'질투 나면 쪼잔하다'는 생각부터 내려놓기",
        "밤새 혼자 추리하기 전에 짧은 질문 하나로 사실부터 확인하기",
        "불편한 건 10점 만점 중 몇 점인지 숫자로 가볍게 말해보기"
      ],
      tip: "억지로 쿨한 연기를 할 필요 없어요. 진짜 편안한 연애는 내 작은 질투도 말할 수 있을 때 시작됩니다."
    },
    "jealousy-rule": {
      key: "jealousy-rule",
      emoji: "🛡️",
      name: "매너선 먼저 긋는 쿨가드",
      full: "매너선 먼저 긋는 쿨가드 · 감정적 질투는 적고, 관계의 예의는 분명한 타입",
      tagline: "감정으로 흔들리진 않지만 '연인끼리 이건 매너 아니지' 선은 똑 부러지게 말하는 타입",
      level: "원칙 가드 모드",
      chips: ["감정 기복 적음", "분명한 매너선", "깔끔한 대화"],
      summary: "사소한 좋아요 하나, 지나가는 칭찬 같은 거엔 크게 질투하지 않아요. 감정이 휘둘리기보다 연인 사이에 서로 지켜야 할 기본 예의와 신뢰의 선을 중요하게 봐요. 그래서 질투가 올라와서라기보다 '이건 서로 배려가 아니지' 싶을 때 차분하고 분명하게 자기 기준을 말로 정리해 주는 편이에요.",
      scene: "밤늦은 이성 연락이 왔을 때 화부터 내기보다 '우리 서로 이 시간엔 답장 안 하기로 하자' 하고 깔끔히 기준을 세우는 순간.",
      signals: [
        "감정적으로 삐지거나 돌려 말하지 않고 원하는 바를 또박또박 전달함",
        "일상적인 사회생활과 인간관계는 쿨하게 믿고 존중해 줌",
        "다만 한 번 합의한 약속을 어기면 신뢰 문제로 진지하게 짚고 넘어감"
      ],
      mine: "너무 이성적이고 단호하게 기준만 말하면, 상대가 '사랑해서 질투하는 게 아니라 규칙으로 날 관리하나?' 하고 차갑게 느낄 수 있어요.",
      fix: "기준을 말할 때 '그게 매너니까' 뒤에 '내가 너랑 오래 편하게 만나고 싶어서 그래' 같은 따뜻한 이유를 꼭 한 줄 붙여 주세요.",
      match: "서로의 원칙을 존중하고 약속한 선을 군말 없이 지키는 어른스러운 안정형",
      clash: "그때그때 감정대로 선을 넘나들며 '왜 이렇게 딱딱해?'라고 따지는 즉흥형",
      tips: [
        "원칙 얘기 꺼낼 때 애정 표현 한 스푼 먼저 얹어주기",
        "상대가 실수했을 땐 재판관 톤 대신 '우리 이렇게 맞추자' 제안하기",
        "내가 긋는 선이 상대에게도 공평하게 적용되는지 한 번 점검하기"
      ],
      tip: "건강한 경계선은 관계를 답답하게 만드는 울타리가 아니라, 둘이 마음 놓고 기대게 해주는 안전벨트예요."
    },
    "jealousy-joke": {
      key: "jealousy-joke",
      emoji: "😏",
      name: "장난으로 툭 넘기는 센스파",
      full: "장난으로 툭 넘기는 센스파 · 질투도 유머로 승화하는 여유 만렙",
      tagline: "심각하게 삐지기보다 '오 인기 많네?' 하고 위트 있게 티 내고 웃어넘기는 타입",
      level: "위트 여유 모드",
      chips: ["유머러스한 티 내기", "가벼운 질투", "분위기 메이커"],
      summary: "기본적으로 상대를 믿는 힘이 크고 질투에 오래 사로잡히지 않아요. 그래도 살짝 신경 쓰이는 순간이 오면 속으로 삭히거나 정색하기보다, 장난스러운 멘트나 귀여운 농담으로 슬쩍 티 내면서 분위기를 부드럽게 풀어요. 상대가 내 센스를 알아채고 웃으며 챙겨줄 때 가장 만족감을 느끼는 타입이에요.",
      scene: "연인이 다른 이성 얘기를 할 때 '어허 지금 내 앞에서 누구 칭찬을~ 벌금 커피 한 잔!' 하며 웃으면서 정리하는 순간.",
      signals: [
        "무겁고 심각한 질투 싸움보다 유쾌한 티키타카로 상황을 넘기는 편",
        "질투가 나도 오래 가지 않고 상대가 웃으며 받아주면 바로 끝남",
        "서로의 자유와 사생활을 크게 터치하지 않으면서도 적당한 긴장감을 즐김"
      ],
      mine: "늘 장난으로만 넘기다 보면, 진짜로 서운한 날에도 상대가 '또 농담하나 보다' 하고 가볍게 넘겨버릴 위험이 있어요.",
      fix: "진짜 선을 넘었거나 마음이 상한 날엔 웃음기 싹 빼고 '방금은 농담 아니고 진짜 조금 서운했어'라고 구분해서 말해 주세요.",
      match: "농담을 센스 있게 받아치며 애정으로 화답해 주는 유쾌한 티키타카형",
      clash: "가벼운 농담도 의심으로 받아들여 정색하거나 속내를 못 믿는 진지 과몰입형",
      tips: [
        "농담으로 찔러본 뒤 상대 반응이 무디면 진짜 기분 한 줄 덧붙이기",
        "웃어넘긴 일이 속으로 계속 남으면 그날 안에 정색 버전으로 다시 말하기",
        "가끔은 장난 빼고 '난 네가 제일 좋아' 진심도 그대로 전하기"
      ],
      tip: "질투마저 웃음으로 바꿀 줄 아는 여유는 큰 매력이에요. 다만 진짜 아픈 곳엔 장난 반창고 대신 진심 약을 발라주세요."
    },
    "jealousy-anchor": {
      key: "jealousy-anchor",
      emoji: "⚓",
      name: "핵심 한 줄만 챙기는 담백형",
      full: "핵심 한 줄만 챙기는 담백형 · 잔잔하지만 핵심 신뢰선은 단단한 타입",
      tagline: "자잘한 건 다 믿고 넘기되, 진짜 중요한 신뢰의 선 하나만 지켜지면 끄떡없는 타입",
      level: "단단한 신뢰 모드",
      chips: ["잔질투 없음", "핵심 신뢰 중시", "담백한 안정감"],
      summary: "이성 친구, 회식, SNS 좋아요 같은 일상의 작은 일들엔 거의 흔들리지 않아요. 연인을 믿고 각자의 시간을 존중하는 편이라 괜한 티를 내거나 감시하지도 않아요. 다만 겉으로 쿨해 보여도 마음속엔 '거짓말 안 하기', '비밀 안 만들기' 같은 핵심 신뢰선 하나가 단단히 자리 잡고 있어요.",
      scene: "연인이 모임에 가도 별다른 연락 재촉 없이 내 할 일 하다가, 나중에 말과 다른 거짓말이 드러나면 조용히 신뢰를 접는 순간.",
      signals: [
        "사소한 질투로 감정 소모하는 걸 피하고 서로의 일상을 편안하게 믿음",
        "티를 잘 안 내서 상대가 '나한테 관심 없나?' 오해할 때도 가끔 있음",
        "잔소리 대신 굵직한 믿음 하나가 깨지지 않는지를 가장 중요하게 봄"
      ],
      mine: "질투를 너무 안 내고 담백하게만 대하면, 상대 입장에서는 '나를 별로 안 좋아하나? 내가 뭘 하든 상관없나?' 하고 서운할 수 있어요.",
      fix: "질투 대신 관심과 애정이 느껴지도록 '잘 들어갔어?', '오늘 보고 싶었어' 같은 작은 다정함을 말로 조금 더 자주 표현해 보세요.",
      match: "신뢰를 당연하게 여기고 알아서 떳떳하게 행동하는 성숙한 안정형",
      clash: "질투해 주길 바라며 일부러 떠보거나 질투 유발 작전을 쓰는 밀당형",
      tips: [
        "쿨함과 무관심이 헷갈리지 않게 '믿어서 편한 거야' 한 마디 해주기",
        "내가 중요하게 여기는 '거짓말 금지' 같은 핵심 선은 초반에 미리 알리기",
        "가끔은 귀여운 척 '나도 질투 나는데?' 한 마디로 온도 높여주기"
      ],
      tip: "흔들리지 않는 믿음은 연애의 가장 든든한 닻이에요. 거기에 따뜻한 관심 한 스푼만 더하면 완벽합니다."
    },
    "jealousy-zen": {
      key: "jealousy-zen",
      emoji: "🌊",
      name: "태평양 멘탈 자유인",
      full: "태평양 멘탈 자유인 · 질투 회로 최소 가동, 자유와 신뢰 만렙",
      tagline: "이성 친구든 SNS든 크게 흔들리지 않고 서로의 자유와 여유를 믿는 쿨한 연애가",
      level: "태평양 자유 모드",
      chips: ["질투 거의 0", "극강 멘탈 여유", "자유로운 신뢰"],
      summary: "연애를 해도 내 일과 내 시간이 분명하고, 상대의 인간관계와 사생활도 똑같이 존중해요. 이성 친구와 밥을 먹든 전 연인 흔적이 있든 '지금 나랑 잘 만나고 있으면 됐지' 하고 크게 흔들리지 않아요. 질투로 싸울 일이 거의 없어서 같이 있으면 숨통이 트이고 편안한 연애를 만드는 타입이에요.",
      scene: "연인이 '나 이성 친구랑 커피 마시고 올게' 하면 진심으로 '응 맛있게 마시고 조심히 들어가~' 하고 내 할 일에 집중하는 순간.",
      signals: [
        "질투나 의심으로 에너지를 거의 쓰지 않아 연애 피로도가 매우 낮음",
        "상대를 소유하려 들지 않고 독립적인 개인 대 개인으로 존중함",
        "억지로 쿨한 척하는 게 아니라 진짜로 신경이 덜 쓰이는 편"
      ],
      mine: "나는 진심으로 믿어서 편하게 놔둔 건데, 연애에서 적당한 질투를 애정 표현으로 읽는 상대는 '나한테 무심한가?' 하고 외로워할 수 있어요.",
      fix: "질투로 애정을 보여주기 어렵다면, 대신 만났을 때 집중하는 눈빛과 다정한 칭찬으로 '네가 내 1순위야'라는 확신을 채워 주세요.",
      match: "서로의 자유를 존중하며 쿨하고 편안한 리듬으로 오래 가는 독립형",
      clash: "연락·질투·확인이 곧 사랑의 크기라고 믿어 끊임없이 반응을 요구하는 불안형",
      tips: [
        "상대가 질투를 보일 때 '별거 아닌데 왜 그래' 대신 '아, 그랬구나' 공감부터 하기",
        "자유를 주는 만큼 내가 챙기는 애정 표현의 밀도는 높게 유지하기",
        "상대가 불안해하는 선 하나쯤은 기꺼이 맞춰주는 유연함 보여주기"
      ],
      tip: "질투가 적은 건 큰 장점이지만, 가끔은 '나도 너 다른 사람 옆에 있으면 좀 아깝더라' 한 마디가 상대를 설레게 합니다."
    }
  };

  function jealousyCompute(answers) {
    var axes = { spark: 0, show: 0, guard: 0 };
    JEALOUSY_QUESTIONS.forEach(function (q, i) {
      var opt = q.opts[answers[i]];
      axes[q.axis] += opt ? opt.v : 0;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var sparkHigh = isHigh(axes.spark);
    var showHigh = isHigh(axes.show);
    var guardHigh = isHigh(axes.guard);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var sparkPct = pct(axes.spark);
    var showPct = pct(axes.show);
    var guardPct = pct(axes.guard);

    var total = axes.spark + axes.show + axes.guard;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = sparkHigh
      ? (showHigh ? (guardHigh ? "jealousy-flare" : "jealousy-pout") : (guardHigh ? "jealousy-sniper" : "jealousy-pillow"))
      : (showHigh ? (guardHigh ? "jealousy-rule" : "jealousy-joke") : (guardHigh ? "jealousy-anchor" : "jealousy-zen"));
    var type = JEALOUSY_TYPES[key];

    return {
      kind: "single",
      testId: "jealousy",
      hero: {
        label: "나의 연애 질투 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "연애 질투 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 질투 패턴 3축",
          items: [
            { label: "질투 스위치 감도", pct: sparkPct, desc: sparkHigh ? "이성 친구·전 연인·SNS 신호에 질투가 빠르게 켜져요" : "사소한 이성·SNS 상황에는 크게 흔들리지 않아요" },
            { label: "질투 표출 직진력", pct: showPct, desc: showHigh ? "질투 나면 표정이나 말·농담으로 바로 티 내는 편이에요" : "티 내기보다 속으로 삼키거나 쿨한 척 넘기는 편이에요" },
            { label: "매너·경계선 기준", pct: guardHigh ? "연인끼리 지켜야 할 이성·SNS 매너선이 분명해요" : "규칙으로 묶기보다 서로 믿고 유연하게 넘기는 편이에요" }
          ]
        },
        { type: "text", title: "내가 티 나는 순간", body: type.scene },
        { type: "list", title: "내 질투 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "질투 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "연애 질투 유형 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["지수 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "질투 감도", pct: sparkPct },
          { label: "질투 표출", pct: showPct },
          { label: "매너선 기준", pct: guardPct }
        ]
      },
      type: type,
      sparkPct: sparkPct,
      showPct: showPct,
      guardPct: guardPct,
      score: score
    };
  }

  var JEALOUSY = {
    id: "jealousy",
    title: "연애 질투 유형 테스트",
    short: "연애 질투 유형 테스트",
    subtitle: "이성 친구·전 연인·SNS… 내 질투 스위치는?",
    desc: "요즘 커플들 사이에서 많이 비교하는 연애 질투 스타일 테스트. 이성 친구 단둘 만남부터 전 연인 흔적, SNS 좋아요까지 12가지 장면에 답하면 질투 스위치 감도, 질투 표출 직진력, 매너·경계선 기준 세 축으로 내 연애 질투 지수(0~99%)와 불꽃 경보 직진러부터 태평양 멘탈 자유인까지 8가지 유형이 나와요. 팩폭과 조율 처방전까지.",
    emoji: "🌶️",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "HOT",
    questions: JEALOUSY_QUESTIONS,
    compute: jealousyCompute
  };

  /* ─────────────────────────────────────────────
     19) 너 T야? 연애 공감력 테스트 — T·F 답장 유형 8종
  ───────────────────────────────────────────── */
  var EMPATHY_QUESTIONS = [
    {
      axis: "emo", q: "연인이 \"나 오늘 너무 우울해서 빵 샀어\"라고 보냈다. 내 첫 답장은?",
      opts: [
        { t: "\"오늘 힘들었구나… 무슨 빵 샀는지보다 기분이 더 걱정돼\"", v: 2 },
        { t: "\"무슨 빵 샀어? 맛있겠다\"", v: 0 },
        { t: "\"헐 왜 우울해ㅠㅠ 누가 너 건드렸어? 다 말해 봐\"", v: 3 },
        { t: "\"빵 뭐 샀어? 근데 무슨 일 있었어?\"", v: 1 }
      ]
    },
    {
      axis: "warm", q: "연인이 \"오늘 발표 완전 망친 것 같아…\"라고 털어놓을 때 내 말투는?",
      opts: [
        { t: "\"아니야ㅠㅠ 준비 열심히 한 거 내가 다 아는데 속상하겠다. 토닥토닥\"", v: 3 },
        { t: "\"망친 건 기분 탓일 수도 있어. 어떤 부분이 아쉬웠어?\"", v: 1 },
        { t: "\"그럴 수 있지. 다음엔 좀 더 준비하면 돼\"", v: 0 },
        { t: "\"에고 진짜 고생 많았어. 오늘은 그냥 맛있는 거 먹고 푹 쉬자\"", v: 2 }
      ]
    },
    {
      axis: "care", q: "연인이 \"몸살 올 것 같아… 머리도 깨질 것 같네\"라고 톡 보냈을 때",
      opts: [
        { t: "\"약 챙겨 먹고 물 많이 마셔!\"", v: 1 },
        { t: "\"집 근처 약국 어디야? 죽이랑 약 지금 바로 보내줄까?\"", v: 3 },
        { t: "\"아이고 어떡해… 이불 꼭 덮고 쉬고 있어, 심하면 연락해\"", v: 2 },
        { t: "\"헐 아프겠다ㅠㅠ 얼른 나았으면\"", v: 0 }
      ]
    },
    {
      axis: "emo", q: "연인이 회사 사람 때문에 억울한 일을 길게 하소연한다. 나는?",
      opts: [
        { t: "\"근데 냉정하게 보면 네가 조금 더 일찍 말했으면 좋았을 듯\"", v: 0 },
        { t: "\"그 사람 진짜 선 넘었네. 네가 얼마나 참았을지 안 봐도 알겠다\"", v: 3 },
        { t: "\"양쪽 얘기를 들어봐야 알겠지만 네 입장에선 기분 나쁠 만해\"", v: 1 },
        { t: "\"그 상황이면 나라도 욱했을 듯. 오늘 진짜 스트레스 받았겠다\"", v: 2 }
      ]
    },
    {
      axis: "warm", q: "연인이 \"나 머리 잘랐는데 어때?\"라며 셀카를 보냈다.",
      opts: [
        { t: "\"오 잘 어울리네. 훨씬 깔끔하고 예쁘다!\"", v: 2 },
        { t: "\"헐 미쳤다 너무 잘 어울려ㅠㅠ 분위기 확 살았어 심쿵\"", v: 3 },
        { t: "\"오 잘랐네. 전보다 짧네\"", v: 0 },
        { t: "\"깔끔하네. 기분 전환 됐어?\"", v: 1 }
      ]
    },
    {
      axis: "care", q: "연인이 \"중요한 면접에서 또 떨어졌어\"라고 보냈을 때 내 다음 행동은?",
      opts: [
        { t: "\"오늘 저녁 비워 둬. 네가 좋아하는 거 먹으러 가자, 면접 준비는 같이 봐줄게\"", v: 3 },
        { t: "\"아 진짜 아쉽다… 힘내\"", v: 0 },
        { t: "\"괜찮아, 다음에 붙을 거야. 오늘은 좀 쉬고 내일부터 다시 보자\"", v: 2 },
        { t: "\"아깝네. 피드백 온 거 있으면 같이 확인해 볼까?\"", v: 1 }
      ]
    },
    {
      axis: "emo", q: "연인이 \"나 살 좀 찐 것 같아… 거울 보기 싫어\"라고 할 때 나는?",
      opts: [
        { t: "\"요즘 같이 맛있는 거 많이 먹어서 그런가? 나도 쪘어\"", v: 1 },
        { t: "\"그래도 지금 모습도 좋아. 근데 네가 신경 쓰여서 속상하구나\"", v: 2 },
        { t: "\"스트레스받으면 이번 주부터 저녁 같이 가볍게 먹을까?\"", v: 0 },
        { t: "\"에이 뭘 쪄, 내 눈엔 지금도 너무 예쁜데 왜 갑자기 그런 생각해\"", v: 3 }
      ]
    },
    {
      axis: "warm", q: "연인이 길 가다 넘어져서 무릎 까졌다고 사진을 보냈다.",
      opts: [
        { t: "\"아이고 조심하지. 소독약 있어? 집에 가서 꼭 발라\"", v: 2 },
        { t: "\"헐 많이 까졌네? 소독 먼저 하고 밴드 붙여\"", v: 1 },
        { t: "\"조심 좀 하지. 크게 안 다쳐서 다행이네\"", v: 0 },
        { t: "\"헉ㅠㅠ 진짜 아팠겠다 괜찮아? 얼마나 놀랐어ㅠㅠ\"", v: 3 }
      ]
    },
    {
      axis: "care", q: "연인이 \"내일 아침 일찍 출근인데 잠이 안 와\"라고 새벽 1시에 보냈다.",
      opts: [
        { t: "\"폰 내려놓고 눈 감고 있어 봐\"", v: 0 },
        { t: "\"잠 안 오면 심심한데 10분만 통화할까? 내일 모닝콜도 해줄게\"", v: 3 },
        { t: "\"따뜻한 물 한 잔 마시고 숨 크게 쉬어 봐. 금방 올 거야\"", v: 2 },
        { t: "\"불 끄고 스트레칭이라도 잠깐 해 봐. 내일 피곤하겠다\"", v: 1 }
      ]
    },
    {
      axis: "emo", q: "연인이 \"우리 요즘 예전만큼 설레지 않는 것 같아\"라고 조심스레 꺼냈다.",
      opts: [
        { t: "\"네가 그렇게 느끼고 있었다니 몰랐네. 그동안 많이 외로웠겠구나\"", v: 3 },
        { t: "\"갑자기 그런 말이 나와서 놀랐는데, 어떤 순간에 그렇게 느꼈어?\"", v: 2 },
        { t: "\"데이트 코스가 비슷해서 그런가? 새로운 거 해보면 나아질 듯\"", v: 1 },
        { t: "\"오래 만나면 원래 편해지는 거야. 나만 그런 게 아니라 다 그래\"", v: 0 }
      ]
    },
    {
      axis: "warm", q: "연인이 \"나 오늘 드디어 목표했던 자격증 땄어!!\"라고 기뻐한다.",
      opts: [
        { t: "\"오 축하해. 그동안 고생 많았네\"", v: 1 },
        { t: "\"고생했어! 언제든 필요하면 말해\"", v: 0 },
        { t: "\"와아 대박!! 진짜 축하해ㅠㅠ 밤새 공부한 보람 있다! 최고야\"", v: 3 },
        { t: "\"진짜 잘했다! 역시 넌 해낼 줄 알았어, 오늘 제대로 축하하자\"", v: 2 }
      ]
    },
    {
      axis: "care", q: "연인이 \"비 오는데 우산 안 가져왔어…\"라고 톡 보냈을 때",
      opts: [
        { t: "\"헐 춥겠다ㅠㅠ 비 많이 안 오면 좋겠네\"", v: 0 },
        { t: "\"근처 편의점이나 카페 들어가 있어! 비 좀 그칠 때까지 기다려\"", v: 2 },
        { t: "\"거기 어디야? 내가 우산 들고 지금 바로 데리러 갈게\"", v: 3 },
        { t: "\"일기예보 안 봤어? 근처 편의점에서 하나 사야겠다\"", v: 1 }
      ]
    }
  ];

  var EMPATHY_TYPES = {
    "empathy-all": {
      key: "empathy-all",
      emoji: "💖",
      name: "올인 공감 치트키",
      full: "올인 공감 치트키 — 감정·온기·케어 3박자 만렙",
      level: "F력 99% 풀충전 모드",
      tagline: "마음도 읽고, 말도 따뜻하고, 행동까지 챙겨주는 완성형 공감러",
      chips: ["#감정수신만렙", "#온기폭발", "#행동케어"],
      summary: "연인이 한숨만 쉬어도 온도와 맥락을 먼저 읽어요. \"무슨 일 있어?\"라는 다정한 말투에 끝내지 않고, 필요한 건 바로 챙겨주는 3박자 공감형입니다. 옆에 있는 사람 입장에서는 '내 편이 여기 있구나'라는 안심이 가장 크게 와요.",
      scene: "연인이 \"우울해서 빵 샀어\"라고 보내면 \"무슨 일 있었어? 토닥토닥\"부터 건네고, 퇴근길에 좋아하는 음료를 같이 챙겨 두는 장면이 대표적이에요.",
      signals: [
        "상대 기분 변화가 말투 한 줄, 마침표 하나에서도 바로 걸려요",
        "리액션과 다정한 표현을 아끼지 않아 대화가 쉽게 따뜻해져요",
        "위로로 끝내지 않고 데리러 가기·선물·일정 조정까지 바로 움직여요"
      ],
      mine: "내 감정은 뒤로 미루고 상대 기분을 다 받아주다 보면 혼자 방전될 수 있어요. 다정한 사람이 제일 지치기 쉬워요.",
      fix: "하루에 한 번은 \"나도 오늘 이런 일 있어서 좀 지쳤어\"를 먼저 꺼내 보세요. 주고받는 공감이 훨씬 오래갑니다.",
      match: "말없는 감정 수신기, 담백한 속깊은 해결사 — 서로의 온도가 과하지 않게 균형을 맞춰 줘요.",
      clash: "순도 100% 팩트 판독기 — 내가 10줄 마음을 보냈는데 \"오 그렇구나\" 한 줄이 오면 괜히 서운해질 수 있어요.",
      tips: [
        "상대가 지쳤을 때 해결책과 위로 중 무엇이 필요한지 먼저 한 줄 물어보기",
        "내 기분도 하루에 한 번은 돌려 말하지 않고 그대로 표현하기",
        "에너지가 바닥난 날엔 \"오늘은 조금만 들어줘\"라고 미리 알리기"
      ],
      tip: "다정함은 재능이지만, 내 마음까지 챙길 때 진짜 오래가요."
    },
    "empathy-sponge": {
      key: "empathy-sponge",
      emoji: "🫧",
      name: "폭풍 공감 감성 스펀지",
      full: "폭풍 공감 감성 스펀지 — 기분은 200% 흡수하는 감성러",
      level: "F력 하이텐션 모드",
      tagline: "상대 기분을 내 일처럼 느끼고 온기로 감싸는 리액션 부자",
      chips: ["#감성스펀지", "#리액션부자", "#일단내편"],
      summary: "연인이 속상하면 내가 더 속상하고, 기쁘면 내가 더 신나는 타입이에요. 말투가 따뜻하고 리액션이 풍부해서 하소연할 때 최고의 대화 상대가 됩니다. 다만 막상 구체적인 해결책을 내놓는 일에는 조금 어색하거나 같이 멘붕이 오기 쉬워요.",
      scene: "면접에서 떨어진 연인에게 5분 동안 같이 분노하고 울컥해 주지만, \"그럼 다음엔 뭐 하지?\"는 둘 다 멍하니 넘어가는 편이에요.",
      signals: [
        "이모티콘과 감탄사가 자연스럽게 쏟아져 상대가 금방 마음을 열어요",
        "상대 편을 들어주는 속도가 0.1초라 '무조건 내 편' 느낌이 강해요",
        "현실적인 대안을 짜야 하는 순간에는 조금 막막해지는 편이에요"
      ],
      mine: "감정을 너무 깊게 같이 들이마시면, 연인의 우울한 날이 그대로 내 우울한 날이 되어 버릴 수 있어요.",
      fix: "충분히 들어준 뒤 \"오늘은 일단 맛있는 거 먹고, 내일 같이 정리해 볼까?\"로 한 박자만 넘겨 보세요.",
      match: "현실 패치 해결사, 담백한 속깊은 해결사 — 내가 마음을 데우고 상대가 방향을 잡아주는 찰떡 조합이에요.",
      clash: "폭풍 공감 감성 스펀지 — 둘 다 감정에 몰입하면 작은 걱정이 밤새 눈덩이처럼 커질 수 있어요.",
      tips: [
        "속상한 이야기를 들은 뒤 10분은 나만의 리셋 시간 챙기기",
        "공감 80%가 끝난 시점에 작은 행동 제안 한 줄 붙여보기",
        "연인의 감정과 내 감정을 한 걸음 떨어뜨려 구분하는 연습 하기"
      ],
      tip: "같이 울어주는 힘은 최고지만, 가끔은 우산 하나만 챙겨 줘도 충분해요."
    },
    "empathy-quiet": {
      key: "empathy-quiet",
      emoji: "🍵",
      name: "담백한 속깊은 해결사",
      full: "담백한 속깊은 해결사 — 티 안 내고 마음과 행동 챙기는 형",
      level: "겉쿨 속따뜻 F형",
      tagline: "말투는 담백해도 상대 기분을 다 알고 조용히 움직이는 스타일",
      chips: ["#겉쿨속따뜻", "#조용한케어", "#눈치만렙"],
      summary: "오글거리는 말투나 과한 리액션은 못 쓰지만, 연인이 지금 어떤 기분인지 정확히 알고 있어요. 말로 10번 위로하기보다 필요한 걸 슥 건네거나 데리러 가는 행동파 공감러입니다. 오래 만날수록 진가가 크게 드러나는 타입이에요.",
      scene: "카톡 답장은 \"응 알겠어, 고생했네\"로 짧았는데, 20분 뒤 집 앞에 죽과 약이 도착해 있는 반전의 주인공이에요.",
      signals: [
        "상대가 말하지 않아도 표정이나 카톡 길이에서 컨디션을 읽어요",
        "과한 감탄사보다 짧고 확실한 한마디와 행동을 선호해요",
        "문제가 생기면 조용히 대안을 찾아 놓고 나중에 슬쩍 건네줘요"
      ],
      mine: "속마음을 너무 아끼면, 행동이 닿기 전까지 상대는 \"내 말에 관심이 없나?\"라고 오해하기 쉬워요.",
      fix: "움직이기 전에 \"많이 힘들었겠다. 내가 이건 챙겨 줄게\" 한 줄만 먼저 보내면 만족도가 두 배로 뜁니다.",
      match: "폭풍 공감 감성 스펀지, 올인 공감 치트키 — 표현력이 풍부한 상대가 내 진심을 잘 읽어 줘요.",
      clash: "순도 100% 팩트 판독기 — 서로 표현을 아껴서 관계의 온도가 차갑게 보일 수 있어요.",
      tips: [
        "행동하기 전에 기분 읽어주는 짧은 한 문장 먼저 보내기",
        "고맙거나 좋았던 순간엔 평소보다 감탄사 하나 더 붙이기",
        "오해를 막기 위해 \"말은 짧아도 계속 신경 쓰였어\"라고 직접 알려주기"
      ],
      tip: "진심은 행동에 담기지만, 작은 한마디가 붙어야 상대가 안심해요."
    },
    "empathy-silent": {
      key: "empathy-silent",
      emoji: "🌙",
      name: "말 없는 감정 수신기",
      full: "말 없는 감정 수신기 — 속으로 다 느끼고 조용히 아껴주는 형",
      level: "저소음 공감 F형",
      tagline: "표현과 행동은 서툴러도 감정은 가장 깊게 받아들이는 타입",
      chips: ["#저소음공감", "#속생각깊음", "#조용한내편"],
      summary: "겉으로 보기엔 차분하거나 무뚝뚝해 보일 수 있지만, 속으로는 연인의 말 한마디를 오래 곱씹으며 같이 아파하는 사람이에요. 어떤 말을 해야 위로가 될지 너무 고민하다가 타이밍을 놓치는 경우가 많습니다.",
      scene: "연인이 속상하다고 했을 때 속으로 수십 번 답장을 썼다 지웠다 하다가 결국 \"힘들겠다…\" 세 글자만 보내고 혼자 신경 써요.",
      signals: [
        "감정 수신 감도가 높아 상대의 사소한 서운함까지 놓치지 않아요",
        "어떤 표현이 맞을지 고민하다 보니 답장이 늦어지거나 짧아져요",
        "직접 해결하고 나서기보다는 옆에서 조용히 기다리는 편이에요"
      ],
      mine: "속으로만 공감하면 상대는 모르고 지나가서 \"너 T야?\"라는 억울한 소리를 듣기 딱 좋아요.",
      fix: "완벽한 위로 문장을 찾지 말고, \"지금 딱 맞는 말은 못 찾겠는데 네 편이야\"라고 솔직하게 보내 보세요.",
      match: "리액션 만렙 팩폭 코치, 올인 공감 치트키 — 먼저 다가와 마음을 꺼내 주는 상대와 편해요.",
      clash: "말 없는 감정 수신기 — 둘 다 속으로만 배려하다 정작 중요한 말은 못 건넬 수 있어요.",
      tips: [
        "위로 문장은 길게 고민하지 말고 30초 안에 진심 한 줄 보내기",
        "나중에 생각난 따뜻한 말은 늦었더라도 꼭 톡으로 덧붙이기",
        "행동이 막막할 땐 \"지금 내가 뭘 해주면 편해?\"라고 가볍게 묻기"
      ],
      tip: "전하지 않은 공감은 상대에게 닿지 않아요. 서툰 한 줄이 침묵보다 낫습니다."
    },
    "empathy-cheer": {
      key: "empathy-cheer",
      emoji: "📣",
      name: "리액션 만렙 팩폭 코치",
      full: "리액션 만렙 팩폭 코치 — 말투는 다정한데 머리는 현실파",
      level: "따뜻한 T 밸런스",
      tagline: "분위기는 따뜻하게 띄워주면서 실속 있는 행동으로 밀어주는 코치형",
      chips: ["#다정한T", "#실속케어", "#응원코치"],
      summary: "감정에 같이 휘둘리지는 않지만, 연인이 기죽는 건 절대 못 보는 타입이에요. 따뜻한 말투와 리액션으로 텐션을 먼저 살린 뒤, 바로 움직일 수 있는 현실적인 도움과 대안을 얹어 줍니다.",
      scene: "\"헐 고생 많았어ㅠㅠ 일단 오늘 맛있는 거 먹고, 내일 나랑 10분만 다시 정리해 보자!\"가 딱 내 시그니처예요.",
      signals: [
        "사건은 객관적으로 보면서도 말투는 둥글고 다정하게 감싸요",
        "상대 기분이 가라앉았을 때 빠르게 분위기 전환을 도와줘요",
        "말로만 끝내지 않고 같이 해줄 수 있는 다음 단계를 챙겨요"
      ],
      mine: "나는 응원하는 마음으로 해결책을 꺼냈는데, 그냥 하소연만 하고 싶었던 상대에겐 조금 빠르게 느껴질 수 있어요.",
      fix: "코칭 모드를 켜기 전에 \"지금 그냥 들어줄까, 같이 방법 찾아볼까?\" 한 마디만 넣어 보세요.",
      match: "폭풍 공감 감성 스펀지, 말 없는 감정 수신기 — 내 따뜻한 추진력이 큰 힘이 돼요.",
      clash: "리액션 만렙 팩폭 코치 — 둘 다 해결 모드면 감정 얘기가 금방 회의로 바뀔 수 있어요.",
      tips: [
        "조언을 건네기 전 '들어주기 / 방법 찾기' 중 상대가 원하는 쪽 먼저 확인하기",
        "해결보다 상대의 노력 과정을 먼저 한 줄 칭찬하기",
        "분위기 전환 농담은 상대 감정이 한 번 충분히 나온 뒤에 꺼내기"
      ],
      tip: "따뜻한 말투에 실속까지 갖춘 사람은 연애에서 진짜 귀해요."
    },
    "empathy-cute": {
      key: "empathy-cute",
      emoji: "🍰",
      name: "무슨 빵 샀어 다정 T",
      full: "무슨 빵 샀어 다정 T — 머리는 T인데 말투는 귀여운 반전러",
      level: "소프트 T 모드",
      tagline: "사실이 먼저 궁금한데 표현은 다정해서 미워할 수 없는 스타일",
      chips: ["#무슨빵샀어", "#소프트T", "#귀여운반전"],
      summary: "\"나 우울해서 빵 샀어\"라는 말에 진짜로 빵 종류가 먼저 궁금한 타입이에요. 하지만 말투가 차갑지 않고 리액션이 좋아서 상대도 피식 웃으며 풀리는 경우가 많습니다. 다만 진지하게 상처받은 날에는 조금만 더 감정을 짚어줄 필요가 있어요.",
      scene: "\"무슨 빵 샀어? 맛있겠다! 근데 무슨 일 때문에 우울해졌어?\"처럼 자연스럽게 분위기를 환기해요.",
      signals: [
        "감정보다 사건의 디테일(무슨 빵, 누가, 어디서)이 먼저 궁금해져요",
        "표현이 밝고 가벼워 무거운 공기를 부드럽게 풀어주는 재주가 있어요",
        "오래 끌기보다는 유쾌하게 넘기고 싶어 하는 편이에요"
      ],
      mine: "진짜 힘든 날에도 가볍게 되물으면 상대는 \"내 기분은 안 궁금한가?\" 하고 섭섭해할 수 있어요.",
      fix: "질문 앞에 \"오늘 힘들었구나\" 한 마디만 먼저 붙이면, 본래의 귀여운 매력까지 그대로 살아납니다.",
      match: "담백한 속깊은 해결사, 올인 공감 치트키 — 서로 부담 없이 밝게 웃으며 대화할 수 있어요.",
      clash: "폭풍 공감 감성 스펀지 — 감정이 크게 올라온 날엔 가벼운 질문이 핀잔처럼 들릴 수 있어요.",
      tips: [
        "사실 질문(\"무슨 빵?\")을 하기 전에 기분 확인(\"힘들었어?\")을 먼저 두기",
        "장난기 섞인 답장은 상대가 웃기 시작했을 때 꺼내기",
        "상대가 길게 보낸 톡에는 최소 한 문장은 감정에 답해 주기"
      ],
      tip: "빵 이름도 궁금하지만, 오늘 그 사람 기분 한 줄이 먼저예요."
    },
    "empathy-solver": {
      key: "empathy-solver",
      emoji: "🛠️",
      name: "현실 패치 해결사",
      full: "현실 패치 해결사 — 위로보다 문제 해결로 사랑하는 직구 T",
      level: "행동파 T 모드",
      tagline: "다정한 말은 쑥스러워도 문제는 제일 먼저 고쳐주는 실전형",
      chips: ["#실전해결사", "#행동으로사랑", "#직구T"],
      summary: "누가 우울하다고 하면 감성 멘트보다 \"어디가 문제야? 내가 고쳐 줄게\"가 먼저 나오는 사람이에요. 말이 퉁명스러워 보일 수 있지만 사실 누구보다 상대를 아끼고, 당장 불편한 걸 없애 주려고 움직이는 타입입니다.",
      scene: "연인이 아프다고 하면 \"어떡해ㅠㅠ\" 대신 약국 위치 검색해서 약·죽을 결제하고 가는 실전파예요.",
      signals: [
        "불편한 상황이나 오류를 보면 원인부터 분석하고 해결책을 찾아요",
        "빈말이나 과한 리액션보다 확실하게 도움 되는 행동을 택해요",
        "\"고맙다\"는 말보다 문제가 해결된 모습을 볼 때 마음이 놓여요"
      ],
      mine: "해결책이 정답이라도, 감정이 먼저 정리되지 않은 상태에선 상대에게 훈계처럼 들리기 쉬워요.",
      fix: "해결하기 전에 \"속상했겠다. 내가 이렇게 도와줄까?\"라고 동의를 구하면 같은 행동도 감동으로 바뀝니다.",
      match: "폭풍 공감 감성 스펀지, 올인 공감 치트키 — 내가 현실을 챙기고 상대가 온기를 채워 줘요.",
      clash: "말 없는 감정 수신기 — 직구 해결이 자칫 차갑게 느껴져 상대가 입을 닫을 수 있어요.",
      tips: [
        "해결책을 말하기 전 3초만 멈추고 감정 인정 한 마디 넣기",
        "\"네가 잘못한 건 없지?\"보다 \"진짜 억울했겠다\"로 시작하기",
        "가끔은 아무 해결도 하지 않고 고개만 끄덕여 주는 시간 갖기"
      ],
      tip: "사랑의 방식이 해결책인 사람도 있어요. 순서만 '공감 → 해결'로 바꿔 보세요."
    },
    "empathy-robot": {
      key: "empathy-robot",
      emoji: "🧊",
      name: "순도 100% 팩트 판독기",
      full: "순도 100% 팩트 판독기 — 군더더기 0의 담백한 리얼 T",
      level: "순수 T 99% 모드",
      tagline: "사실 그대로 보고 담백하게 말하는 흔들림 없는 멘탈러",
      chips: ["#리얼T", "#담백직구", "#감정절약"],
      summary: "쓸데없는 과장이나 돌려 말하기를 싫어하고, 있는 그대로 담백하게 소통하는 타입이에요. 흔들리지 않는 안정감과 솔직함이 큰 강점이지만, 연인 사이에서는 \"너 로봇이야?\" 혹은 \"너 진짜 T야?\"라는 말을 자주 들을 수 있습니다.",
      scene: "\"우울해서 빵 샀어\"에 \"무슨 빵?\" 혹은 \"칼로리 높겠다\"가 0.5초 만에 튀어나오는 전설의 주인공이에요.",
      signals: [
        "감정적인 하소연에서도 사실관계와 논리부터 깔끔하게 정리해요",
        "말수가 적고 필요한 말만 해서 거짓말이나 아부가 없는 편이에요",
        "혼란스러운 상황일수록 차분하게 중심을 잡아주는 강점이 있어요"
      ],
      mine: "내겐 당연한 솔직함이, 마음이 약해진 연인에겐 '공감 없는 차가운 답장'으로 남을 수 있어요.",
      fix: "딱 한 줄만 외워 두면 돼요. 사실 질문 앞에 \"오늘 많이 힘들었구나\" 또는 \"고생했네\"를 붙이기만 해도 관계가 훨씬 부드러워집니다.",
      match: "올인 공감 치트키, 리액션 만렙 팩폭 코치 — 서로의 솔직함과 안정을 높이 평가하는 조합이에요.",
      clash: "폭풍 공감 감성 스펀지 — 같은 상황을 전혀 다른 언어로 받아들여 서운함이 쌓이기 쉬워요.",
      tips: [
        "연인이 감정을 꺼낸 톡엔 평가·조언을 2분만 미루고 답장하기",
        "\"고생했어\", \"속상하겠다\" 같은 기본 문장 3개는 습관처럼 써 보기",
        "상대가 이해를 못 할 땐 \"내가 말은 짧아도 네 편이야\"라고 한 번 말해 주기"
      ],
      tip: "팩트도 사랑하지만, 가끔은 팩트보다 따뜻한 한 줄이 정답입니다."
    }
  };

  function empathyCompute(answers) {
    var axes = { emo: 0, warm: 0, care: 0 };
    EMPATHY_QUESTIONS.forEach(function (q, i) {
      var idx = answers[i];
      var opt = q.opts[idx] || q.opts[0];
      axes[q.axis] += opt.v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var emoHigh = isHigh(axes.emo);
    var warmHigh = isHigh(axes.warm);
    var careHigh = isHigh(axes.care);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var emoPct = pct(axes.emo);
    var warmPct = pct(axes.warm);
    var carePct = pct(axes.care);

    var total = axes.emo + axes.warm + axes.care;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = emoHigh
      ? (warmHigh ? (careHigh ? "empathy-all" : "empathy-sponge") : (careHigh ? "empathy-quiet" : "empathy-silent"))
      : (warmHigh ? (careHigh ? "empathy-cheer" : "empathy-cute") : (careHigh ? "empathy-solver" : "empathy-robot"));
    var type = EMPATHY_TYPES[key];

    return {
      kind: "single",
      testId: "empathy",
      hero: {
        label: "나의 연애 공감력 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "연애 공감력 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 공감·답장 패턴 3축",
          items: [
            { label: "감정 수신력 (F·T)", pct: emoPct, desc: emoHigh ? "상황보다 상대 기분·뉘앙스를 먼저 읽고 받아줘요" : "기분보다 사건의 사실·맥락을 먼저 파악하는 편이에요" },
            { label: "온기 표현력", pct: warmPct, desc: warmHigh ? "말투·리액션·이모티콘에 다정한 온기가 듬뿍 담겨 있어요" : "과한 리액션보다 담백하고 짧은 한마디를 선호해요" },
            { label: "현실 케어력", pct: carePct, desc: careHigh ? "위로로 끝내지 않고 대안·도움·행동까지 바로 챙겨요" : "직접 움직이기보다 마음으로 조용히 응원하는 편이에요" }
          ]
        },
        { type: "text", title: "내가 티 나는 순간", body: type.scene },
        { type: "list", title: "내 공감 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "공감 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "너 T야? 연애 공감력 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["공감력 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "감정 수신", pct: emoPct },
          { label: "온기 표현", pct: warmPct },
          { label: "현실 케어", pct: carePct }
        ]
      },
      type: type,
      emoPct: emoPct,
      warmPct: warmPct,
      carePct: carePct,
      score: score
    };
  }

  var EMPATHY = {
    id: "empathy",
    title: "너 T야? 연애 공감력 테스트",
    short: "너 T야? 공감력 테스트",
    subtitle: "\"나 우울해서 빵 샀어\"… 내 첫 답장은?",
    desc: "요즘 단톡방·인스타에서 도는 '너 T야?'·'우울해서 빵 샀어' 밈을 연애 버전으로 만든 답장 공감력 테스트. 12가지 연인 톡 상황에 답하면 감정 수신력(F·T), 온기 표현력, 현실 케어력 세 축으로 내 연애 공감력 지수(0~99%)와 올인 공감 치트키부터 순도 100% 팩트 판독기까지 8가지 유형이 나와요. 9:16 스토리 카드와 조율 처방전까지.",
    emoji: "🥖",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: EMPATHY_QUESTIONS,
    compute: empathyCompute
  };

  /* ─────────────────────────────────────────────
     21) 동거 적성 테스트 — 한집 살이 8유형
  ───────────────────────────────────────────── */
  var COHABIT_QUESTIONS = [
    {
      axis: "tidy", q: "설거지, 보통 언제 하는 편이야?",
      opts: [
        { t: "대체로 그날 안에는 끝내요. 바쁘면 잠깐 두지만 밤엔 꼭 치워요", v: 2 },
        { t: "싱크대가 꽉 찰 때까지 쌓아 두고 한 번에 몰아서 해요", v: 0 },
        { t: "먹자마자 바로 설거지해요. 싱크대에 그릇이 쌓여 있는 게 제일 싫어요", v: 3 },
        { t: "다음 끼니 준비할 때 같이 해요. 눈에 거슬릴 때만 치워요", v: 1 }
      ]
    },
    {
      axis: "tidy", q: "빨래는 어떻게 하는 편이야?",
      opts: [
        { t: "색깔·재질별로 나눠 주 2~3번 돌리고, 마르면 바로 개요", v: 3 },
        { t: "빨래방 가거나 필요할 때 몰아서 해요. 마른 빨래는 며칠 방치하기도 해요", v: 1 },
        { t: "일주일에 한 번 겨우 돌리고, 마른 빨래는 바구니에 쌓인 채로 둬요", v: 0 },
        { t: "빨래함이 차면 돌리고, 마른 건 그날 안에 정리해요", v: 2 }
      ]
    },
    {
      axis: "tidy", q: "거실·주방 정리는 어떻게 해?",
      opts: [
        { t: "주말에 대청소하거나 손님이 온다고 할 때 몰아서 해요", v: 1 },
        { t: "물건마다 자리가 정해져 있고, 쓴 자리는 바로 치워요", v: 3 },
        { t: "하루 한 번 10분 정도 정리 시간을 정해 두고 해요", v: 2 },
        { t: "어질러지는 대로 두고, 길만 있으면 괜찮아요", v: 0 }
      ]
    },
    {
      axis: "tidy", q: "집안일 분담, 우리는 어떻게 하기로 했으면 좋겠어?",
      opts: [
        { t: "누가 먼저 하면 하는 거고, 안 해도 굳이 뭐라고 안 해요", v: 0 },
        { t: "각자 잘하는 걸 맡되, 이번 주에 뭐가 남았는지 한 번씩 확인해요", v: 2 },
        { t: "보이는 사람이 그때그때 하고, 분담표까지는 안 만들어도 돼요", v: 1 },
        { t: "분담표를 정하고, 안 지켜지면 바로 얘기해서 다시 맞춰요", v: 3 }
      ]
    },
    {
      axis: "rhythm", q: "평일 취침·기상 시간은?",
      opts: [
        { t: "대체로 12시~1시에 자고, 일어날 시간은 일정해요", v: 2 },
        { t: "11시~12시엔 자고 아침 7시 알람에 바로 일어나요", v: 3 },
        { t: "그날 컨디션에 따라 다르고, 주말엔 낮까지 자요", v: 1 },
        { t: "새벽 2~3시에 자고, 잘 수 있는 만큼 자요", v: 0 }
      ]
    },
    {
      axis: "rhythm", q: "아침 식사는 어떻게 해?",
      opts: [
        { t: "배고프면 가끔 먹고, 대부분은 건너뛰어요", v: 1 },
        { t: "아침은 일어나면 점심이에요. 브런치로 첫 끼를 먹어요", v: 0 },
        { t: "아침은 꼭 챙겨 먹어요. 간단하게라도 같은 시간에 먹어요", v: 3 },
        { t: "대체로 챙겨 먹지만 바쁜 날은 커피로 때워요", v: 2 }
      ]
    },
    {
      axis: "rhythm", q: "일과 후 저녁 시간은 어떻게 보내?",
      opts: [
        { t: "퇴근하면 정해진 시간에 저녁 먹고, 10시쯤부터 잘 준비를 해요", v: 3 },
        { t: "저녁 시간은 들쭉날쭉해도 잠자리에 드는 시간은 지켜요", v: 2 },
        { t: "밤이 제일 활기차요. 청소·수다·취미도 밤에 몰아서 해요", v: 0 },
        { t: "재밌으면 밤늦게까지 영화 보거나 게임을 해요", v: 1 }
      ]
    },
    {
      axis: "rhythm", q: "주말 하루는 보통 어떻게 흘러가?",
      opts: [
        { t: "주말엔 정해진 게 없어요. 밤새 놀고 다음 날 저녁에 일어나요", v: 0 },
        { t: "그날 기분 따라 정하고, 늦게 자고 늦게 일어나요", v: 1 },
        { t: "토요일 아침 9시엔 벌떡 일어나고, 주말도 시간표대로 움직여요", v: 3 },
        { t: "주말엔 한 시간쯤 늦게 일어나지만 식사·취침 시간은 비슷해요", v: 2 }
      ]
    },
    {
      axis: "space", q: "퇴근 후 둘이 같은 공간에 있을 때, 나는?",
      opts: [
        { t: "같은 방에서 각자 할 일을 하는 게 좋고, 가끔 안아 주거나 말 걸어 주면 좋아요", v: 2 },
        { t: "한두 시간은 각자 방에서 따로 쉬는 시간이 필요해요", v: 1 },
        { t: "나란히 붙어서 각자 할 일을 해도 좋고, 대화도 계속 이어가고 싶어요", v: 3 },
        { t: "집에 오면 헤드폰 끼고 각자만의 조용한 시간이 꼭 필요해요", v: 0 }
      ]
    },
    {
      axis: "space", q: "집에서 '내 공간'은 어느 정도면 충분해?",
      opts: [
        { t: "딱히 따로 필요 없어요. 거실 소파 한쪽이 내 자리면 충분해요", v: 3 },
        { t: "각자 방이나 내 전용 구역이 없으면 숨이 막혀요", v: 0 },
        { t: "주말에 몇 시간은 나만의 방·자리에서 혼자 있고 싶어요", v: 1 },
        { t: "작은 책상 하나나 서랍 정도 있으면 내 영역이 생겨서 좋아요", v: 2 }
      ]
    },
    {
      axis: "space", q: "연인이 '오늘은 하루 종일 붙어 있자'고 하면?",
      opts: [
        { t: "하루 종일은 좀 부담돼서 오후에 몇 시간 혼자 충전 시간을 가져요", v: 1 },
        { t: "반나절은 같이, 남은 시간은 각자 좋아하는 걸 해요", v: 2 },
        { t: "솔직히 하루 종일은 힘들어요. 각자 일정으로 시간을 나눠야 편해요", v: 0 },
        { t: "좋아요! 같이 장 보고 같이 영화 보고, 하루 종일 같이 있어도 좋아요", v: 3 }
      ]
    },
    {
      axis: "space", q: "집에 친구나 손님이 오는 날, 나는?",
      opts: [
        { t: "미리 말해 주면 좋고, 한두 명이 오는 건 괜찮아요", v: 2 },
        { t: "우리 집에 오는 친구라면 언제든 환영이에요. 같이 어울리는 게 좋아요", v: 3 },
        { t: "집은 내가 쉬는 공간이라, 손님은 따로 약속을 잡아야 해요", v: 0 },
        { t: "가끔은 OK인데, 내가 쉬고 싶은 날은 미리 말해 줬으면 해요", v: 1 }
      ]
    }
  ];

  var COHABIT_TYPES = {
    "cohabit-all": {
      key: "cohabit-all",
      emoji: "🌟",
      name: "동거 만렙 뽀송 하모니",
      full: "동거 만렙 뽀송 하모니 — 청결·리듬·밀착 3박자 완벽 동거",
      level: "동거 적성 99% 풀가동 모드",
      tagline: "설거지도 알람도 손잡기도 완벽, 같이 살면 집이 절로 편해지는 동거 교과서형",
      chips: ["#동거교과서", "#3박자만렙", "#뽀송하모니"],
      summary: "먹자마자 설거지하고, 같은 시간에 자고 일어나며, 곁에 붙어 있는 게 오히려 충전돼요. 집안일 규칙도 생활 리듬도 둘이 맞춰 두면 흔들림이 없어서, 같이 사는 날들이 대체로 매끈하게 굴러갑니다. 동거가 둘의 생활을 더 반듯하고 따뜻하게 만들어 주는 타입이에요.",
      scene: "금요일 밤 11시, 둘 다 졸려서 같이 양치하고 다음 날 아침 8시 알람에 나란히 일어나 분리수거까지 마치는 장면이 대표적이에요.",
      signals: [
        "쓰고 난 물건은 바로 제자리로 돌아가요",
        "취침·기상·식사 시간이 규칙적이에요",
        "붙어서 각자 일을 해도 전혀 불편하지 않아요"
      ],
      mine: "내 기준이 너무 완벽해서, 상대가 조금만 흐트러져도 '나랑 안 맞나?' 하고 마음이 식을 수 있어요.",
      fix: "모든 항목을 100점으로 맞추려 하지 말고, '이건 봐줄게' 항목을 하나 정해 보세요. 기준을 조금 내려놓는 게 완벽한 동거의 마지막 퍼즐입니다.",
      match: "야간 청소 수다 요정, 아침형 느긋 다정러 — 내 규칙을 무리 없이 따라오면서도 웃음을 더해 주는 상대와 잘 맞아요.",
      clash: "흐름대로 편한 각방 자유러 — 내겐 '같이 하자'가, 상대에겐 '잔소리'처럼 들려 자꾸 부딪혀요.",
      tips: [
        "상대가 싫어하는 집안일 하나는 내가 다 맡아 주기",
        "주말 하루는 알람 없이 늦잠 자는 날로 정해 두기",
        "혼자 있는 시간도 '충전 시간'으로 인정해 주기"
      ],
      tip: "완벽한 동거는 똑같이 사는 게 아니라, 서로의 '조금 다름'을 봐주는 데서 완성돼요."
    },
    "cohabit-fort": {
      key: "cohabit-fort",
      emoji: "🧹",
      name: "각자의 요새 청소대장",
      full: "각자의 요새 청소대장 — 청결·리듬 칼같이, 개인 공간은 확실히",
      level: "청결·리듬 만렙 · 개인 공간은 확실히",
      tagline: "집은 반짝반짝, 시간표는 칼같이, 하지만 내 방 문은 닫고 싶은 타입",
      chips: ["#반짝반짝", "#칼같은루틴", "#내요새는지켜"],
      summary: "집안일 규칙과 생활 리듬은 누구보다 반듯해요. 설거지도 빨래도 정해진 대로, 잠도 식사도 규칙적으로 챙깁니다. 다만 같이 살아도 각자만의 방·자리에서 조용히 쉬는 시간은 꼭 필요해서, '붙어 있는 것'과 '같이 사는 것'을 분리해서 생각하는 타입이에요.",
      scene: "거실은 반짝반짝 정리돼 있고 밤 11시면 불을 끄지만, 각자 방 문은 닫고 각자 좋아하는 걸 하는 장면이 대표적이에요.",
      signals: [
        "정해진 청소·루틴 시간이 있으면 마음이 편해요",
        "같은 집에 살아도 각자만의 공간이 있어야 숨이 쉬어져요",
        "함께 밥은 먹어도 저녁 내내 붙어 있을 필요는 없어요"
      ],
      mine: "내 요새를 지키려고 문을 닫으면, 상대는 '나를 피하나' 하고 서운해할 수 있어요.",
      fix: "문 닫기 전에 '한 시간만 충전하고 나올게'라고 말 한마디만 남겨 보세요. 같은 행동도 이유만 알면 훨씬 다정하게 느껴집니다.",
      match: "깔끔 야행성 각방 독립러, 아침형 각자 시간 수호자 — 각자 공간을 존중하면서 집 규칙을 지켜 주는 상대와 잘 맞아요.",
      clash: "올빼미 밀착 자유러 — 상대는 하루 종일 붙어 있고 싶은데 내겐 그게 숨 막힘으로 느껴져요.",
      tips: [
        "각자 공간에 들어가기 전 '몇 시에 나올게' 예고하기",
        "같이 있는 시간엔 붙어 있지 않아도 한 공간에서 각자 하기",
        "주 1회는 둘이 같이 거실에서 영화 보는 시간 정하기"
      ],
      tip: "각자의 방이 있어야 거실의 웃음도 더 잘 들려요."
    },
    "cohabit-night": {
      key: "cohabit-night",
      emoji: "🌙",
      name: "야간 청소 수다 요정",
      full: "야간 청소 수다 요정 — 깔끔한데 밤형, 붙어 있으면 더 신나요",
      level: "청결 만렙 + 붙는 밤형 · 규칙보다 즉흥",
      tagline: "한밤중에 빨래 돌리고 수다 떠는 게 제일 신나는 타입, 깔끔함은 칼같아요",
      chips: ["#밤이되면", "#반짝반짝", "#옆에있어줘"],
      summary: "집안일 기준은 칼같이 잡혀 있어서 설거지도 정리도 바로바로 해요. 다만 생활 리듬은 밤형이라 새벽에 빨래를 돌리고 야식과 수다를 즐깁니다. 옆에 누가 붙어 있으면 더 신나서, 밤늦게까지 둘이 떠드는 시간이 곧 충전이에요.",
      scene: "밤 12시가 넘었는데 거실 불이 켜져 있고, 둘이 야식 먹으며 그릇을 바로 씻고 새벽 2시까지 얘기하는 장면이 대표적이에요.",
      signals: [
        "밤이 되면 오히려 활기가 돌고 집안일도 밤에 몰아서 해요",
        "그릇·빨래는 바로바로 정리해 두는 편이에요",
        "늦은 밤에도 옆에 누가 있어 주면 지치지 않아요"
      ],
      mine: "내 밤 리듬이 좋아서 괜찮아도, 아침형 상대는 밤늦은 수다와 불빛이 힘들 수 있어요.",
      fix: "밤 11시 이후의 수다는 주 2회만 '오늘은 늦게까지' 예약제로 해 보세요. 평일은 12시 전에 방으로 들어가고, 주말 밤은 마음껏 즐기면 둘 다 만족해요.",
      match: "동거 만렙 뽀송 하모니, 올빼미 밀착 자유러 — 내 밤 텐션을 받아 주고 깔끔함도 맞춰 주는 상대와 잘 맞아요.",
      clash: "아침형 각자 시간 수호자 — 내가 밤에 붙자고 하면 상대는 졸려서 도망가고, 나는 서운해져요.",
      tips: [
        "평일 밤 12시 이후엔 조명을 낮추고 텐션 맞추기",
        "상대가 잠든 뒤엔 빨래·설거지 소리를 작게 하기",
        "주말 늦은 밤 수다를 '둘만의 파티 시간'으로 정해 두기"
      ],
      tip: "밤형은 고칠 게 아니라, 상대의 아침과 함께 사는 법을 배우면 돼요."
    },
    "cohabit-clean": {
      key: "cohabit-clean",
      emoji: "🧼",
      name: "깔끔 야행성 각방 독립러",
      full: "깔끔 야행성 각방 독립러 — 청결은 칼같이, 리듬은 밤형, 각자 시간 필수",
      level: "깔끔 · 밤형 · 각자 공간 필수",
      tagline: "내 방·내 시간은 스스로 지키고, 집은 더럽히지 않는 고독한 밤 청소러",
      chips: ["#내방은완벽", "#밤형독립", "#손대지마"],
      summary: "내 기준은 확실해서 그릇도 빨래도 대충 넘기지 않고 깔끔하게 해 둡니다. 생활 리듬은 밤형이고, 각자만의 시간과 공간이 꼭 필요한 사람이라 같은 집이라도 '같이'와 '따로'를 분명히 나눠요. 각자 알아서 잘 살되, 집만 더럽히지 않으면 편한 타입이에요.",
      scene: "내 방과 책상은 완벽하게 정리돼 있지만 방 문을 닫고 새벽까지 각자 게임·영상을 하고, 공용 공간 설거지만 누구보다 빠르게 하는 장면이 대표적이에요.",
      signals: [
        "내 영역은 깔끔하게 유지하지만 남이 내 물건에 손대면 예민해요",
        "밤이 길고 아침은 늦어요",
        "같이 하는 시간보다 따로 있는 시간이 더 편해요"
      ],
      mine: "각자 시간을 존중하다 보니 상대는 '같이 사는 재미가 없다'고 느낄 수 있어요.",
      fix: "하루에 10분이라도 '우리 시간'을 고정해 두세요. 저녁 먹는 30분, 자기 전 10분 수다 같은 작은 약속이면 충분합니다.",
      match: "각자의 요새 청소대장, 아침형 각자 시간 수호자 — 서로의 영역을 침범하지 않고 깔끔하게만 지켜 주는 상대와 잘 맞아요.",
      clash: "아침형 느긋 다정러 — 상대는 매일 붙어서 아침을 같이 먹고 싶어 하는데, 내겐 그게 부담이에요.",
      tips: [
        "하루 한 번은 '같이 하는 10분'을 정해 두기",
        "내 물건에 손대지 말라는 말 대신 '공용 칸'을 따로 만들기",
        "상대가 붙자고 할 때 한 번은 시간을 맞춰 주기"
      ],
      tip: "각자의 시간이 편해도, 사랑은 '잠깐 같이'에서 자란다는 걸 잊지 마세요."
    },
    "cohabit-morning": {
      key: "cohabit-morning",
      emoji: "☀️",
      name: "아침형 느긋 다정러",
      full: "아침형 느긋 다정러 — 기준은 유연해도 리듬은 규칙적, 붙어 있으면 충전",
      level: "아침형 + 밀착 · 청결은 관대",
      tagline: "아침에 일찍 일어나 웃으며 붙어 있고, 정리는 '적당히'면 만족하는 타입",
      chips: ["#아침형", "#붙으면충전", "#대충정리OK"],
      summary: "생활 리듬은 규칙적이어서 같은 시간에 자고 일어나 식사도 챙겨 먹어요. 곁에 붙어 있는 시간을 좋아해 하루 종일 같이 있어도 좋습니다. 다만 청결 기준은 느긋해서, 그릇이 싱크대에 좀 쌓여도 웃으며 넘기는 편이에요.",
      scene: "아침 7시 알람에 일어나 같이 커피 마시며 붙어 있고, 싱크대에 그릇이 두어 개 있는 건 신경 안 쓰는 장면이 대표적이에요.",
      signals: [
        "아침에 일찍 일어나는 편이고 식사·취침 시간이 규칙적이에요",
        "같이 붙어 있는 시간이 길수록 기운이 나요",
        "정리·청소는 되면 하고 아니어도 괜찮아요"
      ],
      mine: "내 느긋함이 상대에겐 '집 좀 치우라'는 잔소리로 번질 수 있어요. 내가 먼저 손이 안 가서 상대가 다 하다 지치거든요.",
      fix: "아침엔 항상 2분만 그릇을 정리하고, 주 1회 '대청소 데이트'를 정해 보세요. 느긋함은 유지하면서 상대의 기준도 맞춰 줄 수 있어요.",
      match: "동거 만렙 뽀송 하모니, 야간 청소 수다 요정 — 내 아침 리듬과 붙는 성향을 편하게 받아 주는 상대와 잘 맞아요.",
      clash: "깔끔 야행성 각방 독립러 — 상대는 내 느긋한 정리와 붙는 다정함을 둘 다 부담스러워해요.",
      tips: [
        "먹은 그릇은 최소한 물에라도 담가 두기",
        "내가 만든 어지러움은 내가 마무리하기",
        "상대가 정리할 때 옆에서 같이 해 주기"
      ],
      tip: "다정함은 큰 힘이지만, 치워 두는 작은 손길이 그 힘을 오래가게 해요."
    },
    "cohabit-bound": {
      key: "cohabit-bound",
      emoji: "⏰",
      name: "아침형 각자 시간 수호자",
      full: "아침형 각자 시간 수호자 — 리듬은 규칙적, 청결은 유연, 각자 공간은 확실히",
      level: "아침형 · 각자 공간 · 청결은 느긋",
      tagline: "아침엔 반듯하지만 집 정리는 느긋, 각자만의 시간은 양보 못 하는 타입",
      chips: ["#아침형", "#내시간소중", "#정리는적당히"],
      summary: "같은 시간에 자고 일어나는 아침형 리듬을 잘 지켜요. 하지만 그릇·빨래 같은 청결 기준은 느긋한 편이고, 무엇보다 각자만의 조용한 시간과 공간이 꼭 필요합니다. 같은 집에 살아도 각자 일정과 생활을 나눠 지키는 게 편안한 타입이에요.",
      scene: "아침 7시에 일어나 각자 커피와 아침을 챙겨 먹고, 저녁엔 각자 방에서 조용히 시간을 보내며 싱크대 그릇은 다음 날 치우는 장면이 대표적이에요.",
      signals: [
        "아침·취침·식사 시간은 규칙적이에요",
        "각자만의 방·시간이 없으면 스트레스를 받아요",
        "집 정리는 오늘 안 해도 내일 하면 괜찮아요"
      ],
      mine: "규칙적인 아침을 강요하진 않지만, 내 각자 시간을 너무 확실히 지켜서 상대는 '같이 사는 맛이 없다'고 느낄 수 있어요.",
      fix: "'우리 시간'을 식사 시간 하나만이라도 같이 정해 보세요. 아침 15분 같이 먹기처럼 작은 고정 시간이면 각자 시간도 덜 침범합니다.",
      match: "각자의 요새 청소대장, 깔끔 야행성 각방 독립러 — 각자 공간과 규칙적인 리듬을 존중하는 상대와 잘 맞아요.",
      clash: "야간 청소 수다 요정 — 상대는 밤마다 붙어서 수다 떨고 싶어 하는데, 나는 자려고 방 문을 닫아요.",
      tips: [
        "아침 15분이라도 둘이 같이 먹는 시간 정하기",
        "각자 시간을 알릴 때 '몇 시까지'만이라도 말해 주기",
        "청소는 주 2회 정해진 요일로 묶어 두기"
      ],
      tip: "각자의 시간을 지키는 것과 함께를 챙기는 것은 꼭 반대말은 아니에요."
    },
    "cohabit-owl": {
      key: "cohabit-owl",
      emoji: "🦉",
      name: "올빼미 밀착 자유러",
      full: "올빼미 밀착 자유러 — 밤형 즉흥 리듬, 청결은 느긋, 붙어 있으면 충전",
      level: "밤형 · 밀착 · 청결은 그때그때",
      tagline: "밤늦게까지 붙어서 놀고, 정리는 다음에, 옆에 있으면 만사 OK인 타입",
      chips: ["#올빼미", "#붙으면OK", "#정리는나중에"],
      summary: "밤이 되면 활기가 돌고 잠도 식사도 즉흥적이에요. 청결 기준도 느긋해서 집이 조금 어질러져도 신경 쓰지 않습니다. 대신 옆에 상대가 붙어 있으면 기운이 나서 하루 종일 같이 어울려도 좋아요. 자유롭고 다정한, 하지만 규칙과는 거리가 먼 동거 스타일이에요.",
      scene: "새벽 1시에 둘이 쌓인 그릇 옆에서 야식 먹고 웃다가, 다음 날 점심에 일어나 어질러진 집을 보며 같이 웃는 장면이 대표적이에요.",
      signals: [
        "밤이 되면 기운이 돌고 아침 잠이 길어요",
        "집이 좀 어질러져도 상대만 있으면 신경 안 써요",
        "붙어 있는 시간이 길면 길수록 좋아요"
      ],
      mine: "붙어 있는 것만 좋아하다 보니, 쌓인 집안일은 상대에게 고스란히 떠넘겨질 수 있어요.",
      fix: "둘이 정한 아주 작은 규칙 하나만 만들어 보세요. '잠들기 전에 설거지만 끝내기', 딱 이거면 밀착형의 장점은 살리고 갈등은 줄어요.",
      match: "야간 청소 수다 요정, 아침형 느긋 다정러 — 내 밤 텐션과 느긋함을 같이 즐겨 주는 상대와 잘 맞아요.",
      clash: "각자의 요새 청소대장 — 상대는 칼같은 규칙과 각자 공간을 원해서, 내 붙는 밤 텐션이 부담이 돼요.",
      tips: [
        "잠들기 전 10분, 둘이 같이 10개만 치우기",
        "상대가 자는 아침엔 조용히 움직이기",
        "주말 하루는 '청소 없는 날'로 정해 두기"
      ],
      tip: "어질러진 집도 웃으면 추억이 되지만, 조금만 치우면 그 웃음이 더 오래가요."
    },
    "cohabit-free": {
      key: "cohabit-free",
      emoji: "🛋️",
      name: "흐름대로 편한 각방 자유러",
      full: "흐름대로 편한 각방 자유러 — 청결·리듬·밀착 모두 내 페이스대로",
      level: "동거 자유도 최고 · 규칙은 최소로",
      tagline: "같이 살아도 각자 페이스대로, 규칙 없이 편하게 사는 자유로운 스타일",
      chips: ["#내페이스대로", "#규칙없음", "#각자편하게"],
      summary: "청결 기준도 느긋하고 생활 리듬도 즉흥적이며, 각자만의 공간도 꼭 필요해요. 셋 다 '자유' 쪽이라 같이 살아도 서로 간섭하지 않는, 각자 페이스대로 사는 스타일입니다. 편하긴 하지만, 규칙이 없으면 공용 공간이 점점 어질러질 수 있어요.",
      scene: "각자 방 문을 닫고 각자 라면 끓여 먹고, 거실 테이블 위 택배 상자와 빨래가 며칠째 그대로 있는 장면이 대표적이에요.",
      signals: [
        "정해진 규칙·시간표가 없을 때 제일 편해요",
        "각자만의 방·시간이 꼭 필요해요",
        "청결과 리듬은 내 기분 따라 움직여요"
      ],
      mine: "모두 자유롭다 보면 공용 공간은 양쪽 다 '누가 치우지' 하고 미루다 결국 서로 서운해질 수 있어요.",
      fix: "규칙을 많이 만들지 말고 딱 세 가지만 정하세요. 설거지·쓰레기·빨래를 '언제까지' 할지만 정해도 동거가 훨씬 편해집니다.",
      match: "아침형 각자 시간 수호자, 올빼미 밀착 자유러 — 내 자유를 존중해 주면서 챙길 때 챙겨 주는 상대와 잘 맞아요.",
      clash: "동거 만렙 뽀송 하모니 — 상대는 매일 규칙적으로 같이 하자는데, 나는 그게 숨 막혀서 도망가고 싶어져요.",
      tips: [
        "공용 공간은 '내 물건은 내가 치운다' 하나만 지키기",
        "쓰레기·설거지는 정해진 요일 한 번이라도 정하기",
        "상대가 원하는 규칙 한 가지는 내가 먼저 지켜 보기"
      ],
      tip: "자유로움은 매력이지만, 같이 산다는 건 '최소한의 약속' 위에서 편해져요."
    }
  };

  function cohabitCompute(answers) {
    var axes = { tidy: 0, rhythm: 0, space: 0 };
    COHABIT_QUESTIONS.forEach(function (q, i) {
      var idx = answers[i];
      var opt = q.opts[idx] || q.opts[0];
      axes[q.axis] += opt.v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var tidyHigh = isHigh(axes.tidy);
    var rhythmHigh = isHigh(axes.rhythm);
    var spaceHigh = isHigh(axes.space);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var tidyPct = pct(axes.tidy);
    var rhythmPct = pct(axes.rhythm);
    var spacePct = pct(axes.space);

    var total = axes.tidy + axes.rhythm + axes.space;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = tidyHigh
      ? (rhythmHigh ? (spaceHigh ? "cohabit-all" : "cohabit-fort") : (spaceHigh ? "cohabit-night" : "cohabit-clean"))
      : (rhythmHigh ? (spaceHigh ? "cohabit-morning" : "cohabit-bound") : (spaceHigh ? "cohabit-owl" : "cohabit-free"));
    var type = COHABIT_TYPES[key];

    return {
      kind: "single",
      testId: "cohabit",
      hero: {
        label: "나의 동거 적성 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "동거 적성 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 동거 체질 3축",
          items: [
            { label: "청결·집안일 기준", pct: tidyPct, desc: tidyHigh ? "바로바로 치우고 정해진 규칙대로 집을 반짝이게 유지해요" : "보일 때만, 필요할 때 몰아서 치우는 유연한 편이에요" },
            { label: "생활 리듬·수면", pct: rhythmPct, desc: rhythmHigh ? "정해진 시간에 자고 일어나 식사·일과도 규칙적이에요" : "밤늦게까지 깨어 있고 그때그때 즉흥 리듬으로 움직여요" },
            { label: "개인 공간·거리감", pct: spacePct, desc: spaceHigh ? "붙어 있어도 충전돼요. 같은 공간에 오래 있어도 편해요" : "각자만의 조용한 시간과 영역이 꼭 필요해요" }
          ]
        },
        { type: "text", title: "내가 티 나는 순간", body: type.scene },
        { type: "list", title: "내 동거 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "동거 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "동거 적성 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["동거 적성 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "청결·집안일", pct: tidyPct },
          { label: "생활 리듬", pct: rhythmPct },
          { label: "개인 공간", pct: spacePct }
        ]
      },
      type: type,
      tidyPct: tidyPct,
      rhythmPct: rhythmPct,
      spacePct: spacePct,
      score: score
    };
  }

  var COHABIT = {
    id: "cohabit",
    title: "동거 적성 테스트",
    short: "동거 적성 테스트",
    subtitle: "같이 살면 천생연분일까, 설거지 대전일까? 동거 적성 8유형",
    desc: "요즘 동거·결혼 전 생활 궁합을 미리 재보는 사람들이 많아요. 설거지·빨래·청소 같은 청결·집안일 기준, 취침·기상·식사 같은 생활 리듬·수면, 붙어 있어도 좋은지 각자 공간이 필요한지 같은 동거 거리감까지 12가지 한집 살이 장면에 답하면 동거 적성 지수(0~99%)와 동거 만렙 뽀송 하모니부터 흐름대로 편한 각방 자유러까지 8가지 유형이 나와요. 팩폭과 동거 조율 처방전, 9:16 스토리 카드까지.",
    emoji: "🏠",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: COHABIT_QUESTIONS,
    compute: cohabitCompute
  };

  /* ─────────────────────────────────────────────
     20) 장거리 연애 적성 테스트 — 롱디 체질 8유형
  ───────────────────────────────────────────── */
  var LONGDIST_QUESTIONS = [
    {
      axis: "ritual", q: "장거리 연애 첫 주, 우리 연락 루틴으로 가장 가까운 건?",
      opts: [
        { t: "퇴근하면 꼭 30분 통화하고, 하루 한 번은 일상을 길게 나눠요", v: 2 },
        { t: "아침·점심·저녁 인사는 기본, 있었던 일은 작은 것까지 다 보내요", v: 3 },
        { t: "바쁜 날은 건너뛰어도 주말에 몰아서 얘기해요", v: 1 },
        { t: "특별한 일 있을 때만 연락해요. 안부는 만날 때 해도 돼요", v: 0 }
      ]
    },
    {
      axis: "ritual", q: "연인이 \"오늘 하루 별거 없었어\"라고 보냈을 때 나는?",
      opts: [
        { t: "\"별거 없어도 네 하루가 궁금해\" 하고 뭐 먹었는지부터 시간대별로 물어봐요", v: 3 },
        { t: "반가워서 내 하루 얘기부터 꺼내고 저녁에 영상통화를 잡아요", v: 2 },
        { t: "\"ㅇㅋ 수고했어\" 짧게 답하고 할 일을 이어 해요", v: 0 },
        { t: "\"그래, 고생했어\" 하고 이따가 시간 될 때 연락해요", v: 1 }
      ]
    },
    {
      axis: "ritual", q: "연인과 시차가 3시간쯤 날 때, 우리 연락은?",
      opts: [
        { t: "주중엔 메시지로만 짧게, 주말 통화에 몰아서 얘기해요", v: 1 },
        { t: "시간 맞추기가 어려우니 만나는 날에 다 얘기하는 편이에요", v: 0 },
        { t: "내 잠을 조금 줄여서라도 매일 겹치는 30분을 맞춰 둬요", v: 3 },
        { t: "기상·취침 시간에 짧은 음성 메시지라도 꼭 주고받아요", v: 2 }
      ]
    },
    {
      axis: "ritual", q: "떨어져서 맞는 기념일, 어떻게 챙기나요?",
      opts: [
        { t: "화상 통화 약속을 잡고 같은 메뉴를 시켜 먹으며 기념해요", v: 2 },
        { t: "카톡으로 예쁜 메시지를 보내고 만날 때 같이 챙겨요", v: 1 },
        { t: "택배로 깜짝 선물을 미리 보내고 영상 편지까지 준비해요", v: 3 },
        { t: "만날 때 한꺼번에 챙기면 된다고 생각해요", v: 0 }
      ]
    },
    {
      axis: "trust", q: "연인이 4시간째 답장이 없을 때 드는 생각은?",
      opts: [
        { t: "조금 궁금하지만 무슨 일 있으면 연락 오겠지 하고 넘어가요", v: 2 },
        { t: "바쁜가 보다 하고 내 할 일을 이어 해요", v: 3 },
        { t: "온갖 상상이 돌아서 계속 전화하고 어디냐고 물어요", v: 0 },
        { t: "괜히 폰을 몇 번 확인하다 저녁에 딱 한 번 물어봐요", v: 1 }
      ]
    },
    {
      axis: "trust", q: "연인이 현지 친구들과 늦게까지 논다고 할 때 나는?",
      opts: [
        { t: "누구랑 노는지 살짝 신경 쓰여서 시간을 보며 답장을 기다려요", v: 1 },
        { t: "누구랑 어디서 몇 시까지인지 미리 다 알려줘야 안심돼요", v: 0 },
        { t: "\"재밌게 놀고 들어가면 연락해\" 하고 나는 내 시간을 보내요", v: 2 },
        { t: "\"잘 놀아~\" 하고 나는 친구를 만나거나 집에서 푹 쉬어요", v: 3 }
      ]
    },
    {
      axis: "trust", q: "연인이 예전 연인이나 이성 동료 얘기를 꺼냈을 때?",
      opts: [
        { t: "과거든 지금이든 말해 줘서 고맙다고 하고 자연스럽게 넘어가요", v: 3 },
        { t: "그 사람 얘기는 다시 꺼내지 말아 줬으면 한다고 선을 그어요", v: 0 },
        { t: "대답은 하지만 속으로는 왜 굳이 그 얘기를 했지 싶어요", v: 1 },
        { t: "궁금한 건 한두 가지 물어보고 금방 넘어가요", v: 2 }
      ]
    },
    {
      axis: "trust", q: "우리 사이가 요즘 예전 같지 않다고 느껴질 때?",
      opts: [
        { t: "온도가 식은 것 같아서 SNS와 주변부터 살펴보게 돼요", v: 0 },
        { t: "내가 먼저 보고 싶다고 말하고 다음 약속을 잡아요", v: 2 },
        { t: "괜히 내가 먼저 연락하면 부담 줄까 봐 한 박자 늦게 움직여요", v: 1 },
        { t: "시간을 정해 솔직하게 얘기하고 서로 바쁜 건 아닌지 확인해요", v: 3 }
      ]
    },
    {
      axis: "plan", q: "공항·터미널에서 헤어지기 직전, 다음 만남은?",
      opts: [
        { t: "서로 일정이 달라 눈치를 보다가 그때그때 정해요", v: 1 },
        { t: "그 자리에서 다음 만남 날짜를 잡고 표부터 예매해요", v: 3 },
        { t: "\"몇 주 뒤\" 정도는 정하고 날짜는 집에 가서 맞춰요", v: 2 },
        { t: "다음 만남은 그때 되면 자연스럽게 잡히겠지 해요", v: 0 }
      ]
    },
    {
      axis: "plan", q: "\"이 거리 언제까지 할 거야?\"라는 이야기가 나오면?",
      opts: [
        { t: "몇 달 안에 합류하자는 목표 날짜를 같이 정해요", v: 2 },
        { t: "분위기가 무거워지니까 일부러 안 꺼내요", v: 0 },
        { t: "1년 안에 같은 도시로 간다는 시점과 방법까지 정리해요", v: 3 },
        { t: "막연하게 2~3년 안에는 되겠지 하고 넘어가요", v: 1 }
      ]
    },
    {
      axis: "plan", q: "다음 만남까지 남은 3주, 어떻게 보내나요?",
      opts: [
        { t: "캘린더에 D-day를 띄우고 데이트 코스까지 미리 짜 둬요", v: 3 },
        { t: "날짜만 기다리고 계획은 만나서 세워요", v: 1 },
        { t: "3주쯤이야 하고 다른 일에 집중하다 보면 금방 가요", v: 0 },
        { t: "주말마다 \"이번엔 이거 하자\" 하고 작은 계획을 쌓아요", v: 2 }
      ]
    },
    {
      axis: "plan", q: "장거리 기간이 길어질 것 같아 답답할 때?",
      opts: [
        { t: "끝이 보이지 않으면 하기 싫은 연애라고 생각해요", v: 0 },
        { t: "\"올해 안에 이만큼은 이루자\" 중간 목표를 세워요", v: 2 },
        { t: "언제까지 이직·전학·이사를 준비할지 단계별로 짜요", v: 3 },
        { t: "길어지면 그때 다시 얘기해 보자고 해요", v: 1 }
      ]
    }
  ];

  var LONGDIST_TYPES = {
    "longdist-all": {
      key: "longdist-all",
      emoji: "🛰️",
      name: "롱디 만렙 궤도 관제사",
      full: "롱디 만렙 궤도 관제사 — 매일 리듬·신뢰·계획 3박자 풀가동",
      level: "롱디 적성 99% 풀가동 모드",
      tagline: "매일 연결하고, 흔들리지 않고, 끝나는 날까지 그려 두는 롱디 교과서형",
      chips: ["#롱디교과서", "#3박자만렙", "#궤도동기화"],
      summary: "매일 짧게라도 서로의 하루를 주고받고, 늦은 답장에도 마음이 흔들리지 않아요. 다음 만남과 거리가 끝나는 시점까지 계획으로 챙겨서, 떨어져 있어도 관계가 잘 굴러가는 타입입니다. 롱디가 오히려 둘의 생활 리듬을 더 단단하게 만들어 줘요.",
      scene: "공항에서 헤어지기 직전 다음 표부터 예매하고, 시차 3시간이어도 매일 겹치는 30분을 맞춰 통화하는 장면이 대표적이에요.",
      signals: [
        "아침·저녁 인사처럼 작은 연결 루틴을 스스로 만들어요",
        "늦은 답장을 의심보다 '바쁜가 보다'로 받아들여요",
        "다음 만남 날짜와 거리를 끝낼 시점을 항상 구체적으로 말해요"
      ],
      mine: "계획과 루틴을 너무 촘촘하게 짜면, 상대는 '나 때문에 억지로 하는 건 아닌가' 하고 부담을 느낄 수 있어요.",
      fix: "한 주에 하루는 아무 계획 없이 흘려보내 보세요. 루틴이 잠깐 비어도 우리가 괜찮다는 걸 확인해 주면 오히려 더 편안해집니다.",
      match: "주말 몰아 통화 달력 신봉자, 흐름에 맡기는 연중무휴 통화러 — 내가 채우는 리듬을 편하게 받아 주는 상대와 잘 맞아요.",
      clash: "떨어지면 방전되는 밀착 충전러 — 내가 '괜찮다'고 말해 줘도 상대는 곁에서 직접 확인받고 싶어 해요.",
      tips: [
        "상대가 지쳐 보이는 주에는 루틴을 반으로 줄여 보기",
        "계획을 알려줄 때는 '하고 싶어서'라는 말을 한 줄 덧붙이기",
        "가끔은 날짜 없이 '오늘 보고 싶다'만 보내 보기"
      ],
      tip: "잘 버티는 비결은 계획이 아니라, 그 계획을 둘이 같이 짰다는 데 있어요."
    },
    "longdist-loop": {
      key: "longdist-loop",
      emoji: "📞",
      name: "흐름에 맡기는 연중무휴 통화러",
      full: "흐름에 맡기는 연중무휴 통화러 — 매일 연결과 신뢰는 좋은데 마무리는 흐름대로",
      level: "매일 연결·신뢰 만렙 · 계획은 흐름대로",
      tagline: "매일 통화로 마음은 든든한데, '언제까지'는 아직 안 정한 자유로운 롱디러",
      chips: ["#연중무휴통화", "#믿음은확실", "#날짜는나중에"],
      summary: "떨어져 있어도 매일 통화하고 하루를 나누는 데 익숙하고, 늦은 답장에도 흔들리지 않아요. 다만 다음 만남 날짜나 거리를 끝낼 시점은 '때가 되면 정해지겠지' 하고 흐름에 맡기는 편입니다. 지금은 편안하지만, 끝이 안 보이기 시작하면 슬슬 답답해질 수 있어요.",
      scene: "매일 밤 영상통화는 빼먹지 않는데, 공항에서 헤어질 때 \"또 보자!\" 하고 다음 날짜는 그때그때 정하는 편이에요.",
      signals: [
        "하루를 시작하고 마무리할 때 꼭 연락하는 리듬이 자연스러워요",
        "멀리 있어도 상대를 믿는 마음이 커서 혼자 있는 시간이 편해요",
        "'언제까지'라는 말은 아직 어색하게 느껴져요"
      ],
      mine: "매일 잘 지내다가도 '이 거리 언제 끝나는데?'라는 순간, 대답할 계획이 없어서 뒤늦게 흔들릴 수 있어요.",
      fix: "구체적인 날짜가 아니어도 좋아요. '올해 안에 같은 도시로 가자는 얘기 한 번 하자'처럼 시간표에 점 하나만 찍어 두세요.",
      match: "롱디 만렙 궤도 관제사, 주말 몰아 통화 달력 신봉자 — 내 매일 리듬을 편하게 받아 주는 상대와 잘 맞아요.",
      clash: "약속 날짜로 버티는 조용한 불안러 — 내게 흐름대로는 '적당히 좋아한다'는 뜻으로 들려 상대를 불안하게 해요.",
      tips: [
        "다음 만남이 끝나기 전, 대략의 다음 다음 날짜라도 함께 정하기",
        "거리를 끝낼 큰 계획이 아니어도 '올해의 작은 목표' 하나 같이 세우기",
        "상대가 날짜를 정하고 싶어 하면 압박이 아니라 안심의 말로 먼저 듣기"
      ],
      tip: "매일의 통화만으로도 대단한데, 끝을 가리키는 점 하나면 완벽해요."
    },
    "longdist-ticker": {
      key: "longdist-ticker",
      emoji: "⏳",
      name: "카운트다운 불안 체커",
      full: "카운트다운 불안 체커 — 매일 연결과 계획은 챙기지만 마음이 자꾸 확인을 원해요",
      level: "매일 연결 + 달력 · 거리 불안 레이더 켜짐",
      tagline: "다음 만남 날짜는 확실히 정하는데, 그 사이 하루하루를 못 견뎌 확인이 필요한 타입",
      chips: ["#카운트다운", "#확인한번더", "#안심이필요해"],
      summary: "보고 싶은 마음을 매일 연락과 계획으로 표현해요. 다음 만남 날짜와 거리를 끝낼 시점까지 챙기지만, 떨어져 있는 동안 상대의 작은 변화에 마음이 자주 흔들립니다. 좋아하는 크기만큼 불안도 큰 타입이라, 확인받는 순간 금세 안심하고 다시 기운을 내요.",
      scene: "다음 만남 D-14를 세면서 아침부터 톡을 보내고, 답장이 늦으면 '혹시 나한테 식은 건 아닐까' 하며 폰을 들었다 놓는 장면이 대표적이에요.",
      signals: [
        "자주 연락하는 것 자체는 서로의 리듬이라 편안해요",
        "답장이 늦거나 말투가 짧아지면 머릿속 시나리오가 먼저 돌아요",
        "다음 만남 날짜와 끝나는 시점을 정해 둘 때 가장 안심돼요"
      ],
      mine: "확인하고 싶은 마음이 커서 자꾸 물어보면, 상대는 '내가 뭘 잘못했나' 하고 지치기 쉬워요.",
      fix: "묻기 전에 '나는 지금 확인이 필요해'라고 내 상태를 먼저 말해 보세요. 차갑게 추궁하는 대신 그 한 줄이 관계를 부드럽게 합니다.",
      match: "롱디 만렙 궤도 관제사, 흐름에 맡기는 연중무휴 통화러 — 매일 변함없이 반응해 주는 상대와 편안해요.",
      clash: "거리도 그냥 거리인 담백한 독립러 — 내가 확인받고 싶을 때 상대는 '괜찮겠지' 하고 넘어가 더 외롭게 느껴져요.",
      tips: [
        "불안이 올라오면 질문 대신 '오늘 하루 어땠어?'로 대화를 먼저 열기",
        "다음 만남 날짜를 정한 뒤에는 중간 점검 통화 날짜도 같이 정해 두기",
        "상대가 바빠서 답장이 늦은 날은 내 일정부터 꽉 채워 보기"
      ],
      tip: "날짜를 세는 건 좋아요. 날짜 사이의 하루까지 세지 않아도 괜찮아요."
    },
    "longdist-grip": {
      key: "longdist-grip",
      emoji: "📱",
      name: "하루 종일 톡 붙잡는 불안러",
      full: "하루 종일 톡 붙잡는 불안러 — 연락으로 마음을 붙들지만 끝을 정하기는 무서워요",
      level: "매일 연결 · 불안 · 계획 없음",
      tagline: "수시로 톡 주고받아야 안심되는데, 거리가 언제 끝날지는 차마 못 물어보는 타입",
      chips: ["#톡으로안심", "#상상스위치", "#날짜는무서워"],
      summary: "떨어져 있는 시간을 견디려고 하루 종일 톡으로 연결해 둬요. 상대의 반응이 조금만 느려져도 상상이 커지고, '이 거리가 언제 끝날까'라는 질문은 관계가 흔들릴까 봐 꺼내지 못합니다. 마음이 애틋해서 더 조심스러워지는 타입이에요.",
      scene: "하루에 몇 번씩 톡을 주고받다가 저녁에 답장이 없으면 온갖 상상을 하면서도, '다음 만남은 언제?'라고는 끝까지 묻지 못하는 장면이 대표적이에요.",
      signals: [
        "수시로 톡을 주고받아야 마음이 놓여요",
        "답장이 늦으면 이유를 찾느라 혼자 상상이 길어져요",
        "거리가 끝나는 시점은 묻고 싶으면서도 말을 못 꺼내요"
      ],
      mine: "연락으로 마음을 붙들수록, 계획 얘기는 미뤄지고 불안만 조용히 쌓여요.",
      fix: "'우리 언제까지 이렇게 지낼 거야?'를 심문처럼 말고 '이런 그림이 그려졌으면 좋겠어'라는 바람 한 문장으로 꺼내 보세요.",
      match: "롱디 만렙 궤도 관제사, 카운트다운 불안 체커 — 내 불안을 읽고 먼저 손을 내미는 상대와 잘 맞아요.",
      clash: "거리도 그냥 거리인 담백한 독립러 — 내 하루 종일 톡을 가볍게 여겨서 '나를 덜 좋아하나' 싶어져요.",
      tips: [
        "톡을 보내기 전에 '지금 내가 외로운 건지 불안한 건지' 한 번만 이름 붙이기",
        "이번 주에 거리 계획을 한 번만 가볍게 '바람'으로 꺼내 보기",
        "상대가 바쁜 시간대를 미리 물어 그 시간엔 내 일에 집중하기"
      ],
      tip: "찾고 싶은 답은 연락 횟수가 아니라, 우리가 어디로 가는지에 있어요."
    },
    "longdist-calendar": {
      key: "longdist-calendar",
      emoji: "🗓️",
      name: "주말 몰아 통화 달력 신봉자",
      full: "주말 몰아 통화 달력 신봉자 — 평일은 각자, 주말엔 통화와 다음 약속으로 완벽",
      level: "주말 몰아 통화 + 신뢰 + 달력",
      tagline: "평일엔 각자 바쁘게, 주말 몰아 통화하고 다음 만남 날짜는 꼭 찍어 두는 타입",
      chips: ["#주말몰아통화", "#믿고맡김", "#달력신봉자"],
      summary: "매일 매달리지 않아도 서로를 믿는 마음이 단단해요. 평일엔 각자 할 일에 집중하고, 주말에 길게 통화하며 다음 만남 날짜까지 정확히 찍어 둡니다. 떨어져 있어도 관계가 잘 굴러가는 현실적인 롱디 스타일이에요.",
      scene: "월요일부터 금요일까지는 짧은 메시지 몇 줄로 지내다가, 주말 저녁 1시간 통화에서 다음 만남 표까지 같이 예매하는 장면이 대표적이에요.",
      signals: [
        "평일엔 연락이 뜸해도 '바쁜가 보다' 하고 전혀 신경 쓰이지 않아요",
        "주말에 몰아서 깊은 얘기를 나누는 게 오히려 편해요",
        "다음 만남 날짜는 미리 정해 둬야 마음이 놓여요"
      ],
      mine: "평일의 조용함을 상대가 '관심이 식은 것'으로 읽을 수 있어요. 내겐 쿨함이 상대에겐 무관심으로 보이기 쉬워요.",
      fix: "주말 통화 전에 평일에 짧은 안부 한 줄만 보내 두세요. 길게 안 해도 '생각나서' 한 마디면 충분합니다.",
      match: "롱디 만렙 궤도 관제사, 거리도 그냥 거리인 담백한 독립러 — 각자 시간을 존중하면서도 약속을 지키는 상대와 잘 맞아요.",
      clash: "하루 종일 톡 붙잡는 불안러 — 내 주말 몰아 통화 리듬을 '관심 없음'으로 받아들여 서운해할 수 있어요.",
      tips: [
        "평일에 '생각나서' 짧은 톡을 하루 한 번은 보내 보기",
        "주말 통화 시간을 고정해 상대가 기다릴 수 있게 하기",
        "상대가 급한 일로 주말 통화를 못 하면 대신 평일 짧게라도 맞추기"
      ],
      tip: "각자의 삶을 잘 사는 것도 사랑이고, 다음 날짜를 찍는 것도 사랑이에요."
    },
    "longdist-drift": {
      key: "longdist-drift",
      emoji: "🧳",
      name: "거리도 그냥 거리인 담백한 독립러",
      full: "거리도 그냥 거리인 담백한 독립러 — 각자 삶 충실, 믿음도 확실, 계획은 그때그때",
      level: "주말 통화 + 신뢰 · 계획은 그때그때",
      tagline: "안 연락되는 날에도 편하고, 거리도 그냥 거리로 받아들이는 쿨한 타입",
      chips: ["#각자삶충실", "#흔들림제로", "#흐름대로"],
      summary: "떨어져 있는 게 아쉽지 않을 만큼 자기 삶이 잘 돌아가고, 늦은 답장에도 신경 쓰이지 않아요. 만날 날이 잡혀 있으면 잘 지내고, 안 잡혀 있으면 '그때 되면 만나겠지' 하고 넘깁니다. 장거리 자체는 아무 문제 없지만, 계획을 세우는 데는 조금 무심할 수 있어요.",
      scene: "주말마다 영화를 혼자 보러 가도 하나도 아쉽지 않고, 다음 만남은 '시간 되면 보자' 하고 흐름에 맡기는 장면이 대표적이에요.",
      signals: [
        "연락이 뜸해도 '바쁜가 보다' 하고 넘어가요",
        "혼자 있는 주말이 아쉽지 않고 오히려 편해요",
        "다음 만남 날짜를 꼭 정해 둬야 하는 편은 아니에요"
      ],
      mine: "내겐 아무 일도 아닌 '괜찮아'가, 상대에겐 '내가 보고 싶지 않은가 보다'로 읽힐 수 있어요.",
      fix: "'괜찮다'는 말을 소리 내서 자주 해 주세요. 그리고 한 달에 한 번은 다음 만남 날짜를 내가 먼저 잡아 보세요.",
      match: "주말 몰아 통화 달력 신봉자, 롱디 만렙 궤도 관제사 — 내 쿨함을 이해하면서도 관계에 온도를 맞춰 주는 상대와 잘 맞아요.",
      clash: "하루 종일 톡 붙잡는 불안러 — 내 담백함이 상대에겐 차가움으로 느껴져 마음이 자주 상해요.",
      tips: [
        "하루에 한 번은 먼저 '보고 싶다'거나 안부 톡 보내기",
        "다음 만남 날짜는 상대가 정하기 전에 내가 먼저 제안하기",
        "상대가 서운해하면 '관심 없다'가 아니라 '표현이 서툰 것'이라고 설명하기"
      ],
      tip: "쿨함은 매력이지만, 가끔은 먼저 다가가 주는 온도가 관계를 오래 갑니다."
    },
    "longdist-wait": {
      key: "longdist-wait",
      emoji: "📅",
      name: "약속 날짜로 버티는 조용한 불안러",
      full: "약속 날짜로 버티는 조용한 불안러 — 연락은 적지만 다음 날짜와 계획으로 마음을 붙들어요",
      level: "조용한 연락 + 달력 · 마음은 불안",
      tagline: "평소엔 조용하지만, 다음 만남 날짜를 보며 힘겹게 견디는 타입",
      chips: ["#날짜로버티기", "#조용한불안", "#속으로상상"],
      summary: "평일엔 연락이 뜸한 편이지만, 마음속으로는 상대의 반응 하나하나를 계속 곱씹어요. 다음 만남 날짜와 거리를 끝낼 시점을 정해 두면 그걸 보며 버텨냅니다. 겉으로는 담백해 보여도, 거리에 대한 불안을 혼자 안고 있는 타입이에요.",
      scene: "평일엔 답장이 뜸하다가도, 캘린더에 표시한 다음 만남 D-day를 매일 보며 '이 날만 버티자' 하고 조용히 마음을 붙들어요.",
      signals: [
        "평소엔 연락이 적어 상대가 내 마음을 잘 모를 수 있어요",
        "다음 만남 날짜를 정해 두면 그걸로 힘을 내요",
        "답장이 늦으면 겉은 조용한데 속으로는 상상이 길어져요"
      ],
      mine: "조용히 참고 날짜만 세다 보면, 상대는 내가 불안한 줄 모르고 지나가 서운함이 쌓여요.",
      fix: "불안을 참지 말고 '다음 날짜가 있어서 버텨지는데, 가끔은 평일에 안부 한 줄이 보고 싶어'라고 말해 보세요.",
      match: "롱디 만렙 궤도 관제사, 카운트다운 불안 체커 — 날짜를 함께 세고 평일 안부도 먼저 건네는 상대와 잘 맞아요.",
      clash: "거리도 그냥 거리인 담백한 독립러 — 서로 조용해서 며칠을 아무 말 없이 지내다 서운함만 커질 수 있어요.",
      tips: [
        "불안할 때 참지 말고 '지금 살짝 불안해'라고 짧게 표현하기",
        "상대에게 평일에 보고 싶은 안부 한 줄의 기준을 미리 말해 두기",
        "다음 만남 전에 무엇을 하고 싶은지 미리 메모해 통화에 꺼내기"
      ],
      tip: "참는 것보다 말하는 게, 조용한 불안을 줄이는 가장 빠른 길이에요."
    },
    "longdist-nest": {
      key: "longdist-nest",
      emoji: "🔌",
      name: "떨어지면 방전되는 밀착 충전러",
      full: "떨어지면 방전되는 밀착 충전러 — 보고 만지고 같이 있는 시간이 곧 충전기",
      level: "거리 불안 풀충전 · 롱디 체질은 아님",
      tagline: "곁에 있어야 마음이 충전되는 타입, 롱디라면 루틴과 날짜를 일부러 만들어야 해요",
      chips: ["#곁불충전", "#거리는불안", "#롱디는연습"],
      summary: "같이 있을 때 가장 편하고, 떨어져 있으면 연락도 뜸해지고 마음도 금세 허전해져요. 거리에 대한 불안이 커서 계획도 잘 세우지 못하고 흐름에 맡기게 됩니다. 롱디가 불가능한 건 아니지만, 있는 그대로 두면 힘들어지는 타입이에요.",
      scene: "보고 싶다는 말은 잘 못 하면서 답장이 늦으면 혼자 상상이 커지고, 다음 만남도 '만나면 되지' 하고 미루다 자주 서운해져요.",
      signals: [
        "보고 만질 수 있을 때 마음이 가장 안정돼요",
        "떨어져 있으면 연락도 뜸해지고 쉽게 지쳐요",
        "계획을 세우기보다 그때그때 흐름에 맡기는 편이에요"
      ],
      mine: "롱디가 안 맞는 게 아니라, 아무 루틴 없이 '알아서 되겠지' 하다 둘 다 지쳐요.",
      fix: "거리에서도 되는 '작은 충전'을 정해 보세요. 저녁 10분 영상통화, 다음 만남 날짜 하나. 이 두 가지만 있어도 롱디가 훨씬 편해집니다.",
      match: "롱디 만렙 궤도 관제사, 주말 몰아 통화 달력 신봉자 — 내게 필요한 루틴과 날짜를 먼저 만들어 주는 상대와 잘 맞아요.",
      clash: "거리도 그냥 거리인 담백한 독립러 — 내 허전함을 '괜찮겠지'로 넘겨서 더 방전돼요.",
      tips: [
        "매일 같은 시간 10분이라도 얼굴 보고 통화하기",
        "다음 만남 날짜는 한 달에 한 번이라도 미리 정해 두기",
        "거리가 힘들다고 솔직하게 말로 꺼내고, 안 맞는 부분을 같이 조율하기"
      ],
      tip: "곁에 있을 때만 충전되는 마음도 사랑이에요. 롱디라면 충전기를 둘이 같이 만들어야 해요."
    }
  };

  function longdistCompute(answers) {
    var axes = { ritual: 0, trust: 0, plan: 0 };
    LONGDIST_QUESTIONS.forEach(function (q, i) {
      var idx = answers[i];
      var opt = q.opts[idx] || q.opts[0];
      axes[q.axis] += opt.v;
    });

    var isHigh = function (sum) { return sum >= 7; };
    var ritualHigh = isHigh(axes.ritual);
    var trustHigh = isHigh(axes.trust);
    var planHigh = isHigh(axes.plan);

    var pct = function (sum) { return CL.clamp(R(sum / 12 * 100), 0, 100); };
    var ritualPct = pct(axes.ritual);
    var trustPct = pct(axes.trust);
    var planPct = pct(axes.plan);

    var total = axes.ritual + axes.trust + axes.plan;
    var score = CL.clamp(R(total / 36 * 99), 0, 99);

    var key = ritualHigh
      ? (trustHigh ? (planHigh ? "longdist-all" : "longdist-loop") : (planHigh ? "longdist-ticker" : "longdist-grip"))
      : (trustHigh ? (planHigh ? "longdist-calendar" : "longdist-drift") : (planHigh ? "longdist-wait" : "longdist-nest"));
    var type = LONGDIST_TYPES[key];

    return {
      kind: "single",
      testId: "longdist",
      hero: {
        label: "나의 롱디 적성 지수",
        emoji: type.emoji,
        title: type.name,
        value: String(score),
        valueSuffix: "%",
        subtitle: type.tagline
      },
      chips: type.chips,
      blocks: [
        {
          type: "text", title: "롱디 적성 지수 " + score + "% · " + type.level,
          body: type.summary
        },
        {
          type: "bars", title: "내 롱디 체질 3축",
          items: [
            { label: "일상 연결 루틴", pct: ritualPct, desc: ritualHigh ? "매일 작은 연락과 루틴으로 연결감을 꾸준히 챙겨요" : "매일 연락보다 몰아서·필요할 때 소통하는 편이에요" },
            { label: "거리 신뢰력", pct: trustPct, desc: trustHigh ? "늦은 답장에도 흔들리지 않고 각자 삶을 잘 살아요" : "답장이 늦거나 거리가 느껴지면 불안이 먼저 올라와요" },
            { label: "재회 설계력", pct: planPct, desc: planHigh ? "다음 만남 날짜와 거리를 끝낼 시점을 구체적으로 정해 둬요" : "계획은 그때그때 흐름에 맡기는 편이에요" }
          ]
        },
        { type: "text", title: "내가 티 나는 순간", body: type.scene },
        { type: "list", title: "내 롱디 시그널", items: type.signals },
        { type: "callout", title: "팩폭", tone: "warn", body: type.mine },
        { type: "callout", title: "롱디 조율 처방전", tone: "good", body: type.fix },
        { type: "text", title: "찰떡 상대", body: type.match },
        { type: "text", title: "안 맞는 유형", body: type.clash },
        { type: "list", title: "오늘 바로 써볼 3가지", items: type.tips },
        { type: "text", title: "기억할 한마디", body: type.tip }
      ],
      card: {
        kind: "single",
        story: true,
        kicker: "장거리 연애 적성 테스트",
        emoji: type.emoji,
        title: type.name,
        subtitle: type.tagline,
        chips: ["롱디 적성 " + score + "%"].concat(type.chips),
        value: String(score),
        valueSuffix: "%",
        bars: [
          { label: "연결 루틴", pct: ritualPct },
          { label: "거리 신뢰", pct: trustPct },
          { label: "재회 설계", pct: planPct }
        ]
      },
      type: type,
      ritualPct: ritualPct,
      trustPct: trustPct,
      planPct: planPct,
      score: score
    };
  }

  var LONGDIST = {
    id: "longdist",
    title: "장거리 연애 적성 테스트",
    short: "장거리 연애 적성 테스트",
    subtitle: "떨어져 있어도 우리, 버틸 수 있을까? 롱디 체질 8유형",
    desc: "요즘 롱디 커플들이 많이 찾는 장거리 연애 적성 테스트. 시차·늦은 답장·다음 만남 약속까지 12가지 롱디 장면에 답하면 일상 연결 루틴, 거리 신뢰력, 재회 설계력 세 축으로 내 롱디 적성 지수(0~99%)와 롱디 만렙 궤도 관제사부터 떨어지면 방전되는 밀착 충전러까지 8가지 유형이 나와요. 팩폭과 롱디 조율 처방전, 9:16 스토리 카드까지.",
    emoji: "✈️",
    cats: ["trend", "love"],
    minutes: 3,
    qcount: 12,
    badge: "NEW",
    questions: LONGDIST_QUESTIONS,
    compute: longdistCompute
  };

  var LIST = [COHABIT, LONGDIST, EMPATHY, JEALOUSY, FIGHT, FLAG, VALUES, LOVELANG, BREAKUP, OBSESSION, ABILITY, DOPA, HOGU, FLIRT, CHEAT, COUPLE, ATTACHMENT, TETO, DARK, EMBER, MANUAL];
  var BY_ID = {};
  LIST.forEach(function (t) { BY_ID[t.id] = t; });

  return {
    list: LIST,
    byId: BY_ID,
    AXES: AXES,
    AXIS_ORDER: AXIS_ORDER,
    coupleTypes: COUPLE_TYPES,
    darkTypes: DIMS,
    manualTypes: MANUAL_TYPES,
    tetoTypes: TETO_TYPES,
    attachmentTypes: ATTACH_TYPES,
    cheatTypes: CHEAT_TYPES,
    flirtTypes: FLIRT_TYPES,
    hoguTypes: HOGU_TYPES,
    dopaTypes: DOPA_TYPES,
    abilityTypes: ABILITY_TYPES,
    obsessionTypes: OBSESSION_TYPES,
    breakupTypes: BREAKUP_TYPES,
    lovelangTypes: LOVELANG_TYPES,
    valuesTypes: VALUES_TYPES,
    flagTypes: FLAG_TYPES,
    fightTypes: FIGHT_TYPES,
    jealousyTypes: JEALOUSY_TYPES,
    empathyTypes: EMPATHY_TYPES,
    longdistTypes: LONGDIST_TYPES,
    cohabitTypes: COHABIT_TYPES
  };
});

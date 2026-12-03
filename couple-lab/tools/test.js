/* 엔진·채점 검증 (node tools/test.js) */
const T = require("../js/tests.js");
const CL = require("../js/engine.js");

let fail = 0;
function ok(cond, msg) {
  if (!cond) { fail++; console.log("  ✗ " + msg); }
}
function section(name) { console.log("\n■ " + name); }

// 결정적 난수
let seed = 12345;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function randAnswers(n) { return Array.from({ length: n }, () => Math.floor(rnd() * 4)); }

function validResult(res, test) {
  ok(res && res.hero && typeof res.hero.title === "string" && res.hero.title.length > 0, test.id + ": hero.title");
  ok(Array.isArray(res.blocks) && res.blocks.length >= 3, test.id + ": blocks >= 3");
  ok(res.card && res.card.kind, test.id + ": card");
  const json = JSON.stringify(res);
  ok(!/undefined|NaN|null/.test(json), test.id + ": no undefined/NaN in result");
  return res;
}

/* 1. 기본 구조 */
section("구조 검사");
ok(T.list.length >= 4, "테스트 4종 이상");
T.list.forEach((t) => {
  ok(t.questions.length === t.qcount, `${t.id}: qcount ${t.qcount} == questions ${t.questions.length}`);
  ok(typeof t.compute === "function", `${t.id}: compute`);
  ok(t.cats && t.cats.length > 0, `${t.id}: cats`);
  t.questions.forEach((q, i) => {
    ok(q.opts.length === 4, `${t.id} Q${i + 1}: 4지선다`);
    const texts = new Set(q.opts.map((o) => o.t));
    ok(texts.size === 4, `${t.id} Q${i + 1}: 보기 중복 없음`);
  });
});

/* 2. 궁합 단일 결과 */
section("궁합 — 1인 결과 · 유형 도달");
const coupleTypes = new Set();
let minS = 100, maxS = 0;
for (let i = 0; i < 20000; i++) {
  const a = randAnswers(12);
  const r = validResult(T.byId.couple.compute(a), T.byId.couple);
  coupleTypes.add(r.type.key);
  ok(r.means && Object.keys(r.means).length === 5, "couple: 5축");
  r.blocks.filter((b) => b.type === "bars").forEach((b) => {
    b.items.forEach((it) => ok(it.pct >= 0 && it.pct <= 100, "couple: bar pct 0-100"));
  });
}
ok(coupleTypes.size === 11, "커플 유형 11종 모두 도달 (실제 " + coupleTypes.size + ")");
if (coupleTypes.size !== 11) console.log("    도달:", [...coupleTypes].join(", "));

/* 3. 궁합 2인 */
section("궁합 — 2인 결과");
const pairScores = [];
for (let i = 0; i < 4000; i++) {
  const a = { name: "지민", answers: randAnswers(12) };
  const b = { name: "현우", answers: randAnswers(12) };
  const p = T.byId.couple.pair(a, b);
  validResult(p, T.byId.couple);
  pairScores.push(p.score);
  ok(p.hero.value === String(p.score), "pair: hero.value == score");
  ok(p.score >= 40 && p.score <= 98, "pair: score 40~98 (" + p.score + ")");
  ok(p.axes.length === 5, "pair: 5 axes");
  ok(p.blocks.some((b) => b.title === "조심해야 할 지뢰밭"), "pair: 지뢰밭");
  ok(p.blocks.some((b) => b.title === "화해 치트키"), "pair: 화해 치트키");
  ok(p.card.names[0] === "지민" && p.card.names[1] === "현우", "pair: card names");
  const rev = T.byId.couple.pair(b, a);
  ok(rev.score === p.score, "pair: 대칭 점수");
}
minS = Math.min(...pairScores); maxS = Math.max(...pairScores);
console.log("  · 궁합 점수 분포: " + minS + " ~ " + maxS + " (평균 " + (pairScores.reduce((x, y) => x + y, 0) / pairScores.length).toFixed(1) + ")");
ok(maxS >= 90, "최고점 90 이상 (" + maxS + ")");
ok(minS <= 58, "최저점 58 이하 (" + minS + ")");
// 극단 조합
const allAns = (k) => Array(12).fill(k);
const worst = T.byId.couple.pair({ name: "a", answers: allAns(0) }, { name: "b", answers: allAns(3) });
const best = T.byId.couple.pair({ name: "a", answers: allAns(2) }, { name: "b", answers: allAns(2) });
console.log("  · 정반대 커플: " + worst.score + "% / 판박이 커플: " + best.score + "%");
ok(worst.score <= 45, "정반대 커플 45 이하 (" + worst.score + ")");
ok(best.score >= 95, "판박이 커플 95 이상 (" + best.score + ")");

/* 4. 흑화 */
section("흑화 — 유형 도달 · 지수");
const dims = new Set();
const darkIdx = [];
for (let i = 0; i < 20000; i++) {
  const r = validResult(T.byId.dark.compute(randAnswers(10)), T.byId.dark);
  dims.add(r.dim.key);
  darkIdx.push(r.index);
  ok(r.index >= 0 && r.index <= 100, "dark: index 0-100");
}
ok(dims.size === 8, "흑화 유형 8종 모두 도달 (실제 " + dims.size + ")");
console.log("  · 흑화 지수: " + Math.min(...darkIdx) + " ~ " + Math.max(...darkIdx));

/* 5. 설렘 온도 */
section("설렘 온도 — 범위 · 단계");
const temps = [], bands = new Set();
// 극단 조합
[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [2, 2, 2, 2, 2, 2, 2, 2, 2, 2]].forEach((a) => {
  const r = validResult(T.byId.ember.compute(a), T.byId.ember);
  temps.push(r.temp); bands.add(r.band.title);
});
for (let i = 0; i < 8000; i++) {
  const r = T.byId.ember.compute(randAnswers(10));
  temps.push(r.temp); bands.add(r.band.title);
  ok(r.temp >= 12 && r.temp <= 38.5, "ember: temp 12~38.5 (" + r.temp + ")");
  const missions = r.blocks.find((b) => b.type === "missions");
  ok(missions && missions.items.length >= 2, "ember: 미션 2개 이상");
}
ok(bands.size === 5, "설렘 온도 5단계 모두 도달 (실제 " + bands.size + ")");
console.log("  · 온도 범위: " + Math.min(...temps) + "°C ~ " + Math.max(...temps) + "°C");

/* 6. 사용설명서 */
section("겉바속촉 — 4포지션 도달");
const pos = new Set();
for (let i = 0; i < 8000; i++) {
  const r = validResult(T.byId.manual.compute(randAnswers(10)), T.byId.manual);
  pos.add(r.type.code);
}
ok(pos.size === 4, "겉바속촉 4종 모두 도달 (실제 " + pos.size + ")");
console.log("  · 도달:", [...pos].join(", "));

/* 7. 링크 인코딩 */
section("궁합 링크 인코딩");
[
  { name: "지민", answers: [0, 1, 2, 3, 0, 1, 2, 3, 1, 1, 2, 2] },
  { name: "현우", answers: [3, 3, 3, 3, 0, 0, 0, 0, 2, 2, 1, 1] },
  { name: "Avery", answers: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 0, 0] },
  { name: "ㄱㅎ", answers: [2, 0, 1, 3, 2, 0, 1, 3, 2, 0, 1, 3] }
].forEach((p) => {
  const enc = CL.encodeProfile(p.name, p.answers);
  const dec = CL.decodeProfile(enc, 12);
  ok(dec && dec.name === p.name, "enc/dec 이름: " + p.name);
  ok(dec && dec.answers.join("") === p.answers.join(""), "enc/dec 답변: " + p.name);
  ok(enc.length <= 90 && /^[A-Za-z0-9._-]+$/.test(enc), "payload URL-safe & 짧음 (" + enc.length + "자)");
  console.log("  · " + p.name + " → " + enc);
});
ok(CL.decodeProfile("garbage", 12) === null, "깨진 링크 거부");
ok(CL.decodeProfile("1.abc.0123", 12) === null, "길이 다른 링크 거부");
ok(CL.sanitizeName("  <b>지민</b>  ") === "b지민/b", "이름 태그 제거");

/* 8. 길이 제한 */
section("이름 제한");
const long = CL.sanitizeName("가".repeat(30));
ok(long.length === 12, "이름 12자 제한 (" + long.length + ")");

console.log("\n" + (fail === 0 ? "✅ 모든 검사 통과" : "❌ 실패 " + fail + "건"));
process.exit(fail === 0 ? 0 : 1);

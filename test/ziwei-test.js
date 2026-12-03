/* ============================================================
   자미두수 엔진 검증 — 실행: node test/ziwei-test.js
   - 안성결(安星訣) 규칙과 실제 명반 예시로 계산을 확인한다
   - 문장 생성 결과에 undefined/NaN 이 없는지, 리포트 분량을 함께 본다
   ============================================================ */
global.window = global;
require('../js/lunar-data.js');
require('../js/saju.js');
const Z = require('../js/ziwei.js');

let fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log((ok ? '  ok  ' : ' FAIL ') + name + ' → ' + JSON.stringify(got) + (ok ? '' : ' (기대 ' + JSON.stringify(want) + ')'));
}
function ok(name, cond, info) {
  if (!cond) fail++;
  console.log((cond ? '  ok  ' : ' FAIL ') + name + (cond || info === undefined ? '' : ' (' + info + ')'));
}

console.log('\n[1] 자미성 위치 — 국수별 첫날 자리 (수2=축·목3=진·금4=해·토5=오·화6=유)');
eq('수이국 1일', Z.JI[Z.ziweiIndex(1, 2)], '축');
eq('목삼국 1일', Z.JI[Z.ziweiIndex(1, 3)], '진');
eq('금사국 1일', Z.JI[Z.ziweiIndex(1, 4)], '해');
eq('토오국 1일', Z.JI[Z.ziweiIndex(1, 5)], '오');
eq('화육국 1일', Z.JI[Z.ziweiIndex(1, 6)], '유');
eq('수이국 2일', Z.JI[Z.ziweiIndex(2, 2)], '인');
eq('수이국 30일', Z.JI[Z.ziweiIndex(30, 2)], '진');
eq('목삼국 4일', Z.JI[Z.ziweiIndex(4, 3)], '사');
eq('목삼국 28일', Z.JI[Z.ziweiIndex(28, 3)], '축');

console.log('\n[2] 고전 예시 — 辛亥년 음력 7월 1일 사시');
const c1 = Z.build({ year: 1971, month: 7, day: 1, calendar: 'lunar', hour: 9, gender: 'm' });
eq('음력 그대로', [c1.lunar.y, c1.lunar.m, c1.lunar.d], [1971, 7, 1]);
eq('명궁', Z.JI[c1.mingIdx], '묘');
eq('신궁', Z.JI[c1.shenIdx], '축');
eq('오행국', c1.bureau.name, '목삼국');
eq('화성', Z.JI[c1.pos['화성']], '인');
eq('영성', Z.JI[c1.pos['영성']], '묘');

console.log('\n[3] 1999-03-22 (양력) 남 · 진시');
const a = Z.build({ year: 1999, month: 3, day: 22, calendar: 'solar', hour: 7, minute: 30, gender: 'm', name: '규호' });
eq('음력 변환', [a.lunar.y, a.lunar.m, a.lunar.d], [1999, 2, 5]);
eq('년간지', a.yearGanji, '기묘');
eq('명궁', Z.JI[a.mingIdx], '해');
eq('신궁', Z.JI[a.shenIdx], '미');
eq('오행국', a.bureau.name, '화육국');
eq('자미성', Z.JI[a.ziweiIdx], '축');
eq('천부성', Z.JI[a.tianfuIdx], '묘');
eq('사화', a.sihua.map((s) => s.star + s.type), ['무곡록', '탐랑권', '천량과', '문곡기']);
eq('대한 방향', a.dahanForward, false);
eq('첫 대한 나이', a.dahan[0].startAge, 6);
eq('대한 12개', a.dahan.length, 12);

console.log('\n[4] 12궁 배치 — 명궁에서 역행');
const b = Z.build({ year: 1995, month: 8, day: 15, calendar: 'solar', hour: 12, gender: 'f' });
const names = [];
for (let i = 0; i < 12; i++) names.push(b.palaces[(b.mingIdx - i + 12) % 12].roleKey);
eq('궁 순서', names, ['ming', 'xiong', 'bucheo', 'janyeo', 'jaebaek', 'jilaek', 'cheoni', 'nobok', 'gwanrok', 'jeontaek', 'bokdeok', 'bumo']);
eq('명궁에 12궁 천간', b.ming.ganji.length, 2);
eq('대한 12궁이 겹치지 않음', new Set(b.dahan.map((d) => d.idx)).size, 12);

console.log('\n[5] 14주성 — 한 번씩만, 빠짐없이');
const c = Z.build({ year: 2001, month: 1, day: 1, calendar: 'solar', hour: 2, gender: 'm' });
const placed = {};
Object.keys(c.pos).forEach((n) => { placed[n] = (placed[n] || 0) + 1; });
eq('주성 14개 모두 배치', Z.MAIN.filter((n) => c.pos[n] === undefined).length, 0);
ok('주성 중복 없음', Z.MAIN.every((n) => placed[n] === 1));
ok('모든 별이 0~11 안', Object.keys(c.pos).every((n) => c.pos[n] >= 0 && c.pos[n] < 12));
ok('모든 궁에 주성 또는 무주성 표시', c.palaces.every((p) => p.mains.length > 0 || p.borrowed !== undefined));
eq('사화 4개', c.sihua.length, 4);
ok('사화는 모두 실제 별', c.sihua.every((s) => c.pos[s.star] !== undefined));

console.log('\n[6] 밝기 — 대표값');
eq('자미 子', Z.BRIGHT.자미.charAt(0), '平');
eq('자미 丑', Z.BRIGHT.자미.charAt(1), '廟');
eq('태양 子', Z.BRIGHT.태양.charAt(0), '陷');
eq('태양 卯', Z.BRIGHT.태양.charAt(3), '廟');
eq('태음 亥', Z.BRIGHT.태음.charAt(11), '廟');
eq('무곡 巳', Z.BRIGHT.무곡.charAt(5), '平');
eq('14주성 밝기 12자씩', Z.MAIN.every((n) => Z.BRIGHT[n].length === 12), true);

console.log('\n[7] 리포트 — 분량과 문장');
[['1999-03-22', 7, 'm'], ['1995-08-15', 13, 'f'], ['2001-01-01', 2, 'm'], ['1968-05-05', 21, 'f']].forEach(([d, h, g]) => {
  const [y, m, dd] = d.split('-').map(Number);
  const ch = Z.build({ year: y, month: m, day: dd, calendar: 'solar', hour: h, gender: g });
  const r = Z.report(ch);
  const all = r.sections.map((s) => s.paras.map((p) => p.h + ' ' + p.t).join(' ')).join(' ');
  ok(d + ' 리포트 6천 자 이상', r.totalChars >= 6000, r.totalChars + '자');
  ok(d + ' undefined/NaN 없음', !/undefined|NaN|\[object/.test(all));
  eq(d + ' 11장', r.sections.length, 11);
  ok(d + ' 모든 장에 본문', r.sections.every((s) => s.chars > 150));
});

console.log('\n[8] 종합정리본 · 웹툰 컷');
const d1 = Z.digest(a);
ok('종합정리 한 줄', typeof d1.oneLine === 'string' && d1.oneLine.length > 5);
ok('강점·주의 각 3개 이상', d1.good.length >= 3 && d1.warn.length >= 3);
const st = Z.story(a);
eq('컷 12개', st.beats.length, 12);
ok('모든 컷에 대사', st.beats.every((x) => x.lines && x.lines.length === 2));
ok('컷에 undefined 없음', st.beats.every((x) => x.lines.every((l) => !/undefined|NaN/.test(l))));
ok('캐릭터 지정', ['doryeong', 'seonnyeo', 'chic'].indexOf(st.cast) >= 0);

console.log('\n[9] 시간 모름 처리');
const nt = Z.build({ year: 1990, month: 5, day: 5, calendar: 'solar', hour: null, gender: 'f' });
ok('시간 모름도 계산됨', !nt.error);
eq('시간 모름 → 오시', nt.hourJi, 6);
eq('hourKnown', nt.hourKnown, false);

console.log('\n[10] 범위 밖 입력');
ok('1900년 이전 거부', !!Z.build({ year: 1899, month: 5, day: 5, calendar: 'solar', hour: 3, gender: 'm' }).error);
ok('없는 음력 날짜 거부', !!Z.build({ year: 2025, month: 4, day: 30, calendar: 'lunar', hour: 3, gender: 'm' }).error);

console.log('\n' + (fail ? '✗ 실패 ' + fail + '건' : '✓ 전부 통과'));
process.exit(fail ? 1 : 0);

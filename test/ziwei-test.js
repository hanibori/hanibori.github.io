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
[['1999-03-22', 8, 'm'], ['1995-08-15', 12, 'f'], ['2001-01-01', 2, 'm'], ['1968-05-05', 21, 'f']].forEach(([d, h, g]) => {
  const [y, m, dd] = d.split('-').map(Number);
  const ch = Z.build({ year: y, month: m, day: dd, calendar: 'solar', hour: h, gender: g });
  const r = Z.report(ch);
  const all = r.sections.map((s) => s.paras.map((p) => p.h + ' ' + p.t).join(' ')).join(' ');
  ok(d + ' 리포트 8천 자 이상', r.totalChars >= 8000, r.totalChars + '자');
  ok(d + ' undefined/NaN 없음', !/undefined|NaN|\[object/.test(all));
  eq(d + ' 13장', r.sections.length, 13);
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
ok('캐릭터 지정', ['ziwei', 'taiyin', 'qisha', 'taiyang'].indexOf(st.cast) >= 0);
ok('명궁 수호와 무대 캐릭터 일치', st.cast === a.guardian.key);
ok('수호 역할 문구', /수호/.test(st.role) || /수호/.test(a.guardian.role));

console.log('\n[9] 시간 모름 처리');
const nt = Z.build({ year: 1990, month: 5, day: 5, calendar: 'solar', hour: null, gender: 'f' });
ok('시간 모름도 계산됨', !nt.error);
eq('시간 모름 → 오시', nt.hourJi, 6);
eq('hourKnown', nt.hourKnown, false);

console.log('\n[10] 범위 밖 입력');
ok('1900년 이전 거부', !!Z.build({ year: 1899, month: 5, day: 5, calendar: 'solar', hour: 3, gender: 'm' }).error);
ok('없는 음력 날짜 거부', !!Z.build({ year: 2025, month: 4, day: 30, calendar: 'lunar', hour: 3, gender: 'm' }).error);

console.log('\n[11] 삼방사정 — 본궁·삼합 두 곳·대궁');
for (let i = 0; i < 12; i++) {
  const sf = Z.sanfangIdxs(i);
  ok(Z.JI[i] + '궁 삼방사정 4칸', sf.length === 4 && new Set(sf).size === 4, JSON.stringify(sf));
  ok(Z.JI[i] + '궁 삼방사정에 본궁·대궁 포함', sf.indexOf(i) >= 0 && sf.indexOf((i + 6) % 12) >= 0);
  const sam = sf.filter((x) => x !== i && x !== (i + 6) % 12);
  const d1 = (sam[0] - i + 12) % 12, d2 = (sam[1] - i + 12) % 12;
  ok(Z.JI[i] + '궁 삼합은 120도 간격', [4, 8].indexOf(d1) >= 0 && [4, 8].indexOf(d2) >= 0 && d1 !== d2, JSON.stringify(sam));
}
ok('chart.sanfangPalaces 4개', a.sanfangPalaces.length === 4 && a.sanfangPalaces[0].idx === a.mingIdx);

console.log('\n[12] 격국 판정');
const f1999 = Z.build({ year: 1999, month: 3, day: 22, calendar: 'solar', hour: 8, gender: 'm', now: { y: 2026 } });
eq('1999 명궁', Z.JI[f1999.mingIdx], '해');
eq('1999 격국', f1999.pattern.name, '부상조원격');
ok('1999 무주성 격도 함께', f1999.patterns.list.some((x) => x.name === '명무정요격'));
ok('격국 등급', ['성격', '반길', '파격'].indexOf(f1999.pattern.grade) >= 0, f1999.pattern.grade);
const f1995 = Z.build({ year: 1995, month: 8, day: 15, calendar: 'solar', hour: 12, gender: 'f', now: { y: 2026 } });
eq('1995 격국', f1995.pattern.name, '살파랑격');
ok('1995 격국 성격', f1995.pattern.grade === '성격', f1995.pattern.grade);
let patFail = 0;
for (let i = 0; i < 200; i++) {
  const y = 1930 + (i * 37) % 100, m = 1 + (i * 7) % 12, d = 1 + (i * 11) % 28, h = (i * 3) % 12;
  const ch = Z.build({ year: y, month: m, day: d, calendar: 'solar', hour: h * 2, gender: i % 2 ? 'f' : 'm', now: { y: 2026 } });
  if (ch.error) continue;
  const p = ch.patterns;
  if (!p.main.name || !p.main.why || ['성격', '반길', '파격'].indexOf(p.main.grade) < 0) patFail++;
  if (new Set(p.list.map((x) => x.name)).size !== p.list.length) patFail++;
  if (p.main.name !== '정격 없음' && p.list.length === 0) patFail++;
}
eq('200개 명반 격국이 모두 유효', patFail, 0);

console.log('\n[13] 유년 — 2026 병오·2027 정미');
const yr = f1999.years;
eq('유년 2개', yr.length, 2);
eq('2026 간지', yr[0].ganji, '병오');
eq('2026 유년 명궁 자리', Z.JI[yr[0].idx], '오');
eq('2026 유년 사화', yr[0].sihua.map((s) => s.star + s.type), ['천동록', '천기권', '문창과', '염정기']);
eq('2027 간지', yr[1].ganji, '정미');
eq('2027 유년 명궁 자리', Z.JI[yr[1].idx], '미');
eq('2027 유년 사화', yr[1].sihua.map((s) => s.star + s.type), ['태음록', '천동권', '천기과', '거문기']);
ok('유년 사화는 모두 실제 궁', yr.every((ln) => ln.sihua.every((s) => s.idx >= 0 && s.roleName)));
ok('대한 겹침 판정 일관', yr.every((ln) => ln.sameAsDahan === (ln.idx === f1999.dahan[f1999.curDahan].idx)));
ok('유년 명궁은 년지 궁', yr.every((ln) => ln.idx === ln.ji));

console.log('\n[14] 윤달 보정 (2009-07-14 = 윤5월 22일)');
const lp = Z.build({ year: 2009, month: 7, day: 14, calendar: 'solar', hour: 12, gender: 'm', now: { y: 2026 } });
eq('윤달 인식', [lp.lunar.leap, lp.lunar.m, lp.lunar.d], [true, 5, 22]);
eq('윤달 보정 여부', lp.leapAdjusted, true);
eq('보정된 생월', lp.monthUsed, 6);
eq('명궁(보정 후)', Z.JI[lp.mingIdx], '축');
eq('자미성(iztro 일치)', Z.JI[lp.pos['자미']], '자');

console.log('\n[15] 순공·해신·절공 자리');
eq('1999 기묘년 순공', Z.JI[f1999.pos['순공']], '유');
eq('1999 2월 해신', Z.JI[f1999.pos['해신']], '신');
eq('1999 기묘년 절공', Z.JI[f1999.pos['절공']], '유');
const xk = Z.build({ year: 2024, month: 6, day: 1, calendar: 'solar', hour: 4, gender: 'm' });
eq('2024 갑진년 순공', Z.JI[xk.pos['순공']], '인');

console.log('\n[16] iztro 2.6.5 대조 픽스처 — 1999-03-22 진시 남');
const fixture = { '축': '자미·파군', '자': '천기', '술': '태양', '유': '무곡·칠살', '신': '천동·천량', '사': '염정·탐랑', '묘': '천부', '진': '태음', '오': '거문', '미': '천상' };
Object.keys(fixture).forEach((j) => {
  const names = Z.MAIN.filter((n) => f1999.pos[n] === Z.JI.indexOf(j)).sort().join('·');
  eq(j + '궁 주성', names || '무주성', fixture[j]);
});
eq('픽스처 명궁', Z.JI[f1999.mingIdx], '해');
eq('픽스처 신궁', Z.JI[f1999.shenIdx], '미');
eq('픽스처 오행국', f1999.bureau.name, '화육국');


console.log('\n[17] 명궁 주성 → 수호 캐릭터 4종 매핑');
const FAM = {
  자미: 'ziwei', 천부: 'ziwei', 천상: 'ziwei',
  태음: 'taiyin', 천기: 'taiyin', 천동: 'taiyin', 천량: 'taiyin',
  칠살: 'qisha', 파군: 'qisha', 탐랑: 'qisha',
  태양: 'taiyang', 거문: 'taiyang', 염정: 'taiyang', 무곡: 'taiyang'
};
ok('14주성이 4계열로 모두 묶임', Z.MAIN.every((n) => FAM[n] && Z.GUARDIAN[FAM[n]]));
ok('계열 4종 중복 없음', new Set(Object.values(FAM)).size === 4);
const counts = { ziwei: 0, taiyin: 0, qisha: 0, taiyang: 0 };
let anyMissing = null, ruleBreak = null, borrowSeen = 0, guardUndefined = null;
for (let y = 1940; y <= 2030; y += 2) {
  for (let m = 1; m <= 12; m += 1) {
    for (const h of [0, 3, 6, 9, 12, 15, 18, 21]) {
      const c = Z.build({ year: y, month: m, day: 15, calendar: 'solar', hour: h, gender: 'm' });
      if (c.error) continue;
      const g = c.guardian;
      if (!g || !Z.GUARDIAN[g.key]) { guardUndefined = [y, m, h, g]; continue; }
      counts[g.key]++;
      const mains = c.ming.mains.length ? c.ming.mains : (c.ming.borrowed || []);
      if (!mains.length) { anyMissing = [y, m, h]; continue; }
      if (!c.ming.mains.length) borrowSeen++;
      /* 고른 수호가 명궁 주성 계열인지 + 더 높은 점수의 계열이 없는지 */
      const inFamily = mains.some((x) => g.stars.indexOf(x.name) >= 0);
      const sums = {};
      Object.keys(Z.GUARDIAN).forEach((k) => {
        sums[k] = mains.filter((x) => Z.GUARDIAN[k].stars.indexOf(x.name) >= 0)
          .reduce((s, x) => s + (x.score || 0), 0);
      });
      const best = Math.max.apply(null, Object.values(sums));
      if (!inFamily || sums[g.key] !== best) ruleBreak = [y, m, h, g.key, c.ming.mains.map((x) => x.name + ':' + x.score)];
    }
  }
}
ok('모든 명반에서 수호가 정해짐', !guardUndefined, JSON.stringify(guardUndefined));
ok('명궁 주성이 있는 명반은 모두 매핑됨', !anyMissing, JSON.stringify(anyMissing));
ok('명궁 주성 계열이면서 가장 센 계열을 고름', !ruleBreak, JSON.stringify(ruleBreak));
ok('네 계열 모두 등장', Object.values(counts).every((v) => v > 0), JSON.stringify(counts));
ok('무주성(차성안궁) 명반도 수호가 섬', borrowSeen > 0, '차성 ' + borrowSeen + '건');
/* 무주성 명반 하나를 골라 대궁 별로 매핑되는지 직접 본다 */
let borrowCase = null;
for (let y = 1960; y <= 2020 && !borrowCase; y++) {
  for (let m = 1; m <= 12 && !borrowCase; m++) {
    const c = Z.build({ year: y, month: m, day: 8, calendar: 'solar', hour: 10, gender: 'f' });
    if (!c.error && !c.ming.mains.length && c.ming.borrowed && c.ming.borrowed.length) borrowCase = c;
  }
}
ok('무주성 명궁 사례 확보', !!borrowCase);
if (borrowCase) {
  const bm = borrowCase.ming.borrowed;
  ok('무주성 명궁은 대궁 계열 수호', bm.some((x) => borrowCase.guardian.stars.indexOf(x.name) >= 0),
    Z.JI[borrowCase.mingIdx] + '궁 ← ' + bm.map((x) => x.name).join('·') + ' / ' + borrowCase.guardian.key);
  ok('무주성 수호 문장에 대궁 안내', /대궁/.test(borrowCase.guardian.sentence), borrowCase.guardian.sentence);
}

console.log('\n' + (fail ? '✗ 실패 ' + fail + '건' : '✓ 전부 통과'));
process.exit(fail ? 1 : 0);

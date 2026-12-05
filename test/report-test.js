global.window = global;
require('../js/lunar-data.js');
const S = require('../js/saju.js');
require('../js/fortune.js');
require('../js/vn-content.js');
require('../js/vn-content2.js');
require('../js/vn-content3.js');
require('../js/vn-facts.js');
require('../js/vn-report.js');
const C = global.VNContent;
const R = global.VNReport;

const charts = [
  S.build({ year: 1999, month: 3, day: 22, hour: 7, minute: 30, gender: 'm', calendar: 'solar', name: '규호' }),
  S.build({ year: 1988, month: 11, day: 3, hour: null, minute: 0, gender: 'f', calendar: 'solar' }),
  S.build({ year: 2004, month: 7, day: 15, hour: 23, minute: 0, gender: 'm', calendar: 'solar' })
];

let issues = [];
let minChars = 1e9, maxChars = 0, total = 0, n = 0;
Object.keys(C.chapters).forEach(ck => {
  const ch = C.chapters[ck];
  Object.keys(ch.sits).forEach(sk => {
    charts.forEach((chart, ci) => {
      const f = global.VNKit.facts(chart);
      if (ck === 'compat') { f.aName = '규호'; f.bName = '하니'; f.aGan = '무'; f.bGan = '을'; f.score = 78; f.grade = '좋은 인연'; f.relName = '보완하는 사이'; f.draw = 82; f.talk = 71; f.chem = 66; f.stable = 58; f.heart = '한쪽이 먼저 달아오르는 관계'; }
      if (ck === 'newyear') { f.moneyMonths = '3월·7월'; f.loveMonths = '5월'; f.clashMonths = '9월·11월'; f.goodMonths = '2월·8월'; }
      if (ck === 'ziwei') { f.mingStar = '자미'; f.mingBright = '명궁 자미 · 왕'; f.mingStrong = '사람을 모으는 힘'; f.mingWeak = '혼자 다 떠안는 것'; f.shenRole = '재백궁'; f.bureau = '수이국'; f.gwanStar = '칠살'; f.jaeStar = '천기'; }
      const html = R.build({ chart, f, chapter: ch, sitObj: ch.sits[sk], sitKey: sk, trust: 62, reportUrl: 'result.html?theme=' + ch.theme });
      const text = html.replace(/<[^>]+>/g, '');
      const chars = text.replace(/\s/g, '').length;
      minChars = Math.min(minChars, chars); maxChars = Math.max(maxChars, chars); total += chars; n++;
      if (/undefined|NaN|\{|\}/.test(text)) issues.push(ck + '.' + sk + ' / chart' + ci + ' : ' + (text.match(/.{0,30}(undefined|NaN|\{|\}).{0,20}/) || [''])[0]);
      if (chars < 2000) issues.push(ck + '.' + sk + ' / chart' + ci + ' 짧음 ' + chars);
    });
  });
});
console.log('cases', n, 'chars min', minChars, 'avg', Math.round(total / n), 'max', maxChars);
console.log('issues', issues.length);
issues.slice(0, 20).forEach(x => console.log(' -', x));

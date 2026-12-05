/* 이세계 사주 · 봉인 해제 → 정밀 사주 리포트 흐름 스모크 테스트 (jsdom)
   외부 네트워크 없이 디스크의 스크립트를 그대로 주입해 흐름을 확인한다. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/Could not load|css/i.test(e.message)) errors.push('jsdomError: ' + e.message); });
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
const sleep = ms => new Promise(r => setTimeout(r, ms));

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script[\s\S]*?<\/script>/g, '');   /* CDN·GA 스크립트는 빼고 직접 주입 */

(async () => {
  const dom = new JSDOM(html, {
    url: 'https://hanibori.github.io/index.html',
    runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc
  });
  const win = dom.window, doc = win.document;
  win.HTMLMediaElement.prototype.play = () => Promise.resolve();
  win.matchMedia = win.matchMedia || (() => ({ matches: false, addEventListener() { } }));

  const files = ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/ziwei.js', 'js/year2027.js',
    'js/ads.js', 'js/vn-facts.js', 'js/vn-content.js', 'js/vn-content2.js', 'js/vn-content3.js', 'js/vn-report.js', 'js/vn.js'];
  for (const f of files) win.eval(fs.readFileSync(path.join(root, f), 'utf8'));

  const chart = win.Saju.build({ year: 1999, month: 3, day: 22, hour: 7, minute: 30, gender: 'm', calendar: 'solar', name: '규호' });
  const V = win.VN.VN;
  V.chart = chart;
  V.f = win.VNKit.facts(chart);

  const click = el => el.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  const vn = doc.getElementById('vn');
  const tapUntil = async (cond, tries) => {
    for (let i = 0; i < (tries || 12); i++) { if (cond()) return true; click(vn); await sleep(25); }
    return cond();
  };
  const hasChoice = () => !!doc.querySelector('#vn-choices .vn-choice');

  const results = {};
  async function driveToSeal(max) {
    for (let i = 0; i < (max || 160); i++) {
      const seal = doc.getElementById('seal-open');
      if (seal && !doc.getElementById('vn-seal').hidden) return seal;
      const c = doc.querySelector('#vn-choices .vn-choice');
      if (c) { click(c); await sleep(90); continue; }
      click(vn); await sleep(35);
    }
    return doc.getElementById('seal-open');
  }
  for (const room of ['total', 'love', 'money', 'packpok', 'newyear', 'ziwei', 'compat']) {
    V.chart = chart; V.f = win.VNKit.facts(chart); V.ziwei = null; V.records = [];
    if (room === 'compat') {
      const pt = win.Saju.build({ year: 2001, month: 8, day: 9, hour: null, minute: 0, gender: 'f', calendar: 'solar', name: '하니' });
      V.partner = pt;
      V.compat = win.Compat.report(chart, pt);
    } else { V.partner = null; V.compat = null; }
    win.VN.pick(room);
    await sleep(40);
    const seal = await driveToSeal(160);
    if (!seal) { results[room] = 'no seal (idx ' + V.idx + '/' + V.steps.length + ' / steps ' + V.steps.map(s => s.type).join(',') + ')'; continue; }
    click(seal);
    await sleep(1700);
    const rep = doc.getElementById('vn-report');
    const txt = rep ? rep.textContent.replace(/\s+/g, ' ') : '';
    results[room] = {
      shown: !!rep && !rep.hidden,
      systemHead: txt.includes('[ SYSTEM // 정밀 사주 리포트 ]'),
      chars: txt.replace(/\s/g, '').length,
      sections: ['핵심 요약', '기질', '지금 막힌 지점', '결정적 변곡점', '피해야 할 함정', '지금 바로 할 행동 가이드'].every(s => txt.includes(s)),
      buttons: Array.from(doc.querySelectorAll('#vn-report .pr-btn')).map(x => x.textContent.trim()),
      charMode: doc.body.classList.contains('report-mode'),
      leftovers: (txt.match(/\{[a-zA-Z]+\}|undefined|NaN/g) || []).slice(0, 4)
    };
    /* 리포트를 닫고 다음 방으로 */
    const again = doc.getElementById('pr-again');
    if (again) click(again);
    await sleep(80);
    const sel = doc.getElementById('vn-select');
    if (sel) sel.hidden = true;
  }
  console.log(JSON.stringify({ results, errors: errors.slice(0, 6) }, null, 2));
  win.close();
})().catch(e => { console.error('FAIL', e && e.message); console.error(errors.slice(0, 6)); process.exitCode = 1; });

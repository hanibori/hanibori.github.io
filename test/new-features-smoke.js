/* 2027-01-02 신규 기능 스모크 테스트 (jsdom)
   - today.html: 일진 계산(2027-01-02 신사일), 12띠 순위 렌더, 날짜 전환, 내 띠 선택
   - zodiac-2027.html: 12띠 빠른 선택·카드·좋은 달/조심할 달, 내 일간 찾기, 10일간 표
   - result.html: AI 명식 복사 버튼·계산 기준 박스
   - ziwei.html: 명반 요약 복사 버튼·FAQ
   - newyear-2027.html / index.html / guide.html: FAQ·상호 링크
   - JSON-LD(FAQPage) 파싱, sitemap.xml·sw.js */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
const errors = [];
const fails = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function check(name, cond, detail) {
  if (!cond) fails.push(name + (detail ? ' — ' + detail : ''));
}

function boot(page, query, files, extra) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Could not load|css|Not implemented|navigation/i.test(e.message)) errors.push(page + ': ' + e.message); });
  vc.on('error', (...a) => errors.push(page + ' console.error: ' + a.join(' ')));
  let html = fs.readFileSync(path.join(root, page), 'utf8');
  const ld = [];
  html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, j) => { ld.push(j); return m; });
  const stripped = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const dom = new JSDOM(stripped, { url: 'https://hanibori.github.io/' + page + (query || ''), runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const win = dom.window, doc = win.document;
  win.matchMedia = win.matchMedia || (() => ({ matches: false, addEventListener() { } }));
  const copied = [];
  Object.defineProperty(win.navigator, 'clipboard', { value: { writeText: t => { copied.push(t); return Promise.resolve(); } }, configurable: true });
  const gtags = [];
  win.gtag = (a, b, c) => { if (a === 'event') gtags.push(b); };
  if (extra && extra.profile) win.localStorage.setItem('saju-profile', JSON.stringify(extra.profile));
  try { for (const f of files) win.eval(fs.readFileSync(path.join(root, f), 'utf8')); } catch (e) { errors.push(page + ' eval: ' + e.message); }
  return { dom, win, doc, ld, copied, gtags };
}

(async () => {
  /* ---------- 1. today.html ---------- */
  const T = boot('today.html', '?date=2027-01-02', ['js/lunar-data.js', 'js/saju.js', 'js/today.js', 'js/ads.js', 'js/dreamy.js']);
  await sleep(120);
  {
    const doc = T.doc, win = T.win;
    const hero = doc.querySelector('#td-hero').textContent.replace(/\s+/g, ' ');
    check('today: hero 일진 신사일', /신사일/.test(hero) && /辛巳/.test(hero), hero.slice(0, 80));
    check('today: hero 천간 신·금 / 지지 사·화', /신 · 금/.test(hero) && /사 · 화/.test(hero));
    const cards = doc.querySelectorAll('#td-list .td-card');
    check('today: 12띠 카드 12개', cards.length === 12, 'got ' + cards.length);
    const ranks = Array.from(cards).map(c => +c.querySelector('.tdc-rank').textContent);
    check('today: 순위 1~12', ranks.join(',') === '1,2,3,4,5,6,7,8,9,10,11,12', ranks.join(','));
    const grades = Array.from(cards).map(c => c.querySelector('.tdc-grade').textContent);
    check('today: 상 4 / 중 4 / 하 4', grades.filter(g => g === '상').length === 4 && grades.filter(g => g === '중').length === 4 && grades.filter(g => g === '하').length === 4, grades.join(''));
    const body = doc.querySelector('#td-list').textContent;
    check('today: undefined/NaN 없음', !/undefined|NaN|\{|\}/.test(body), body.slice(0, 80));
    check('today: 7일 캘린더', doc.querySelectorAll('#td-week .td-day').length === 7);
    check('today: 카드에 재물·연애·직장·행운', /재물/.test(body) && /연애/.test(body) && /직장/.test(body) && /행운의 색/.test(body) && /숫자/.test(body));

    /* 결정적: 같은 날짜 같은 결과 */
    const d1 = win.TodayFortune.rankAll(win.TodayFortune.dayInfo({ y: 2027, m: 1, d: 2 })).map(x => x.r + ':' + x.total).join(',');
    const d2 = win.TodayFortune.rankAll(win.TodayFortune.dayInfo({ y: 2027, m: 1, d: 2 })).map(x => x.r + ':' + x.total).join(',');
    check('today: 같은 날짜 = 같은 순위', d1 === d2);

    /* 내 띠 선택 (1999 → 토끼) */
    const sel = doc.querySelector('#td-year');
    sel.value = '1999';
    sel.dispatchEvent(new win.Event('change', { bubbles: true }));
    await sleep(30);
    const me = doc.querySelector('#td-list .td-card.is-me');
    check('today: 내 띠 강조(토끼)', me && /토끼띠/.test(me.textContent), me ? me.textContent.slice(0, 30) : 'none');
    check('today: 내 띠 요약 바', /토끼띠/.test(doc.querySelector('#td-me-bar').textContent));
    check('today: localStorage 저장', win.localStorage.getItem('today-zodiac-year') === '1999');

    /* 내일 버튼 */
    doc.querySelector('#td-next').dispatchEvent(new win.Event('click', { bubbles: true }));
    await sleep(30);
    check('today: 내일 → 임오일', /임오일/.test(doc.querySelector('#td-hero').textContent), doc.querySelector('#td-hero').textContent.slice(0, 40));
    check('today: URL ?date=2027-01-03', /date=2027-01-03/.test(win.location.search), win.location.search);

    /* JSON-LD */
    check('today: JSON-LD 2개', T.ld.length === 2);
    let faqOk = false;
    T.ld.forEach(j => { try { const o = JSON.parse(j); if (o['@type'] === 'FAQPage' && o.mainEntity.length >= 5) faqOk = true; } catch (e) { errors.push('today JSON-LD: ' + e.message); } });
    check('today: FAQPage JSON-LD', faqOk);
    /* FAQ 표시 텍스트와 JSON-LD 일치 */
    const faqTexts = Array.from(doc.querySelectorAll('#td-faq summary')).map(s => s.textContent.trim());
    const ldQ = JSON.parse(T.ld.find(j => /FAQPage/.test(j))).mainEntity.map(q => q.name);
    check('today: FAQ 질문 일치', faqTexts.join('|') === ldQ.join('|'));
  }
  T.win.close();

  /* ---------- 2. zodiac-2027.html ---------- */
  const Z = boot('zodiac-2027.html', '?z=3', ['js/lunar-data.js', 'js/saju.js', 'js/zodiac-2027.js', 'js/ads.js', 'js/dreamy.js']);
  await sleep(120);
  {
    const doc = Z.doc, win = Z.win;
    check('zodiac: 12띠 버튼 12개', doc.querySelectorAll('#zc-grid .zc-pick').length === 12);
    check('zodiac: ?z=3 토끼띠 카드', /토끼띠/.test(doc.querySelector('#zc-card').textContent));
    const cardTxt = doc.querySelector('#zc-card').textContent.replace(/\s+/g, ' ');
    check('zodiac: 카드에 총운·재물·애정·건강', /재물/.test(cardTxt) && /애정/.test(cardTxt) && /건강/.test(cardTxt));
    check('zodiac: 좋아지는 달/조심할 달', /좋아지는 달/.test(cardTxt) && /조심할 달/.test(cardTxt) && doc.querySelectorAll('#zc-card .zc-mchip').length >= 2);
    check('zodiac: undefined/NaN 없음', !/undefined|NaN/.test(cardTxt), cardTxt.slice(0, 80));

    /* 12띠 모두 순회하며 카드 렌더 확인 */
    let allOk = true, allTexts = '';
    for (let r = 0; r < 12; r++) {
      doc.querySelectorAll('#zc-grid .zc-pick')[r].dispatchEvent(new win.Event('click', { bubbles: true }));
      const t = doc.querySelector('#zc-card').textContent;
      allTexts += t;
      if (!t || /undefined|NaN/.test(t) || !/2027 정미년/.test(t)) allOk = false;
    }
    check('zodiac: 12띠 모두 정상 렌더', allOk);
    check('zodiac: 삼재 안내(원숭이·쥐·용)', (/출삼재/.test(allTexts)));
    check('zodiac: 10일간 표 10행', doc.querySelectorAll('#zc-dm-table tr[data-dm]').length === 10);
    const tableTxt = doc.querySelector('#zc-dm-table').textContent;
    check('zodiac: 10일간 표에 갑甲~계癸', /갑甲/.test(tableTxt) && /계癸/.test(tableTxt) && /상반기 월운/.test(tableTxt) && /하반기 월운/.test(tableTxt));

    /* 내 일간 찾기: 1999-03-22 → 계癸 */
    doc.querySelector('#zc-birth').value = '1999-03-22';
    doc.querySelector('#zc-find-btn').dispatchEvent(new win.Event('click', { bubbles: true }));
    await sleep(30);
    const out = doc.querySelector('#zc-find-out');
    check('zodiac: 일간 찾기 결과', !out.hidden && /계癸/.test(out.textContent) && /2027 정미년/.test(out.textContent), out.textContent.slice(0, 60));
    const hl = doc.querySelector('#zc-dm-table tr.is-me');
    check('zodiac: 표 행 강조(계)', hl && hl.getAttribute('data-dm') === '9', hl ? hl.getAttribute('data-dm') : 'none');

    /* 선택 시 URL 동기화 */
    doc.querySelectorAll('#zc-grid .zc-pick')[0].dispatchEvent(new win.Event('click', { bubbles: true }));
    check('zodiac: URL ?z=0 동기화', /z=0/.test(win.location.search), win.location.search);

    /* JSON-LD */
    let faqOk = false;
    Z.ld.forEach(j => { try { const o = JSON.parse(j); if (o['@type'] === 'FAQPage' && o.mainEntity.length >= 5) faqOk = true; } catch (e) { errors.push('zodiac JSON-LD: ' + e.message); } });
    check('zodiac: FAQPage JSON-LD', faqOk);
    const faqTexts = Array.from(doc.querySelectorAll('#zc-faq summary')).map(s => s.textContent.trim());
    const ldQ = JSON.parse(Z.ld.find(j => /FAQPage/.test(j))).mainEntity.map(q => q.name);
    check('zodiac: FAQ 질문 일치', faqTexts.join('|') === ldQ.join('|'));
  }
  Z.win.close();

  /* ---------- 3. result.html ---------- */
  const R2 = boot('result.html', '?theme=jeontong-total', ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/ziwei.js', 'js/year2027.js',
    'js/digest.js', 'js/themes.js', 'js/home.js', 'js/fx.js', 'js/ui.js', 'js/ads.js', 'js/dreamy.js'],
    { profile: { name: '규호', year: 1999, month: 3, day: 22, hour: 7, minute: 30, calendar: 'solar', leap: false, gender: 'm' } });
  await sleep(250);
  {
    const doc = R2.doc, win = R2.win;
    const btn = doc.querySelector('#copy-myeongsi');
    check('result: 명식 복사 버튼 있음', !!btn);
    check('result: 계산 기준 박스 있음', !!doc.querySelector('.basis-box'));
    const btxt = doc.querySelector('.basis-box') ? doc.querySelector('.basis-box').textContent : '';
    check('result: 기준 박스에 24절기·KASI·자시·삼주·서머타임', /24절기/.test(btxt) && /KASI/.test(btxt) && /자시/.test(btxt) && /삼주/.test(btxt) && /1987~1988/.test(btxt));
    if (btn) { btn.dispatchEvent(new win.Event('click', { bubbles: true })); await sleep(40); }
    const txt = R2.copied[0] || '';
    check('result: 복사 텍스트 생성', txt.length > 300, 'len ' + txt.length);
    check('result: 복사 텍스트 내용(계유·대운·2027 정미·오행)', /계유/.test(txt) && /일간\(나\): 계癸/.test(txt) && /\[대운\]/.test(txt) && /2027년: 丁未/.test(txt) && /\[오행 비율\]/.test(txt) && /신강·신약/.test(txt));
    check('result: 복사 텍스트 undefined/NaN 없음', !/undefined|NaN/.test(txt), (txt.match(/undefined|NaN/g) || []).join(','));
    check('result: myeongsi_copy 이벤트', R2.gtags.indexOf('myeongsi_copy') >= 0);
  }
  R2.win.close();

  /* ---------- 4. ziwei.html ---------- */
  const W = boot('ziwei.html', '?y=1999&m=3&d=22&h=7&n=%EA%B7%9C%ED%98%B8', ['js/lunar-data.js', 'js/saju.js', 'js/ziwei.js', 'js/fx.js', 'js/ziwei-ui.js', 'js/ads.js', 'js/dreamy.js']);
  await sleep(250);
  {
    const doc = W.doc, win = W.win;
    const btn = doc.querySelector('#zw-copy-summary');
    check('ziwei: 명반 요약 복사 버튼 있음', !!btn);
    check('ziwei: FAQ 섹션 있음', doc.querySelectorAll('#zw-faq details').length >= 5);
    let faqOk = false;
    W.ld.forEach(j => { try { const o = JSON.parse(j); if (o['@type'] === 'FAQPage' && o.mainEntity.length >= 5) faqOk = true; } catch (e) { errors.push('ziwei JSON-LD: ' + e.message); } });
    check('ziwei: FAQPage JSON-LD', faqOk);
    const faqTexts = Array.from(doc.querySelectorAll('#zw-faq summary')).map(s => s.textContent.trim());
    const faqLd = W.ld.map(j => { try { return JSON.parse(j); } catch (e) { return {}; } }).find(o => o['@type'] === 'FAQPage');
    if (faqLd) check('ziwei: FAQ 질문 일치', faqTexts.join('|') === faqLd.mainEntity.map(q => q.name).join('|'), faqTexts.join('|'));
    if (btn) { btn.dispatchEvent(new win.Event('click', { bubbles: true })); await sleep(40); }
    const txt = W.copied[0] || '';
    check('ziwei: 요약 텍스트 생성', txt.length > 300, 'len ' + txt.length);
    check('ziwei: 요약 내용(명궁·12궁·사화·대한·유년·2027 정미)', /\[12궁 명반/.test(txt) && /명궁:/.test(txt) && /\[생년 사화\]/.test(txt) && /\[대한\]/.test(txt) && /\[유년\]/.test(txt) && /2027 정미년/.test(txt));
    check('ziwei: 요약 undefined/NaN 없음', !/undefined|NaN/.test(txt), (txt.match(/undefined|NaN/g) || []).join(','));
    check('ziwei: ziwei_summary_copy 이벤트', W.gtags.indexOf('ziwei_summary_copy') >= 0);
  }
  W.win.close();

  /* ---------- 5. newyear-2027 · index · guide · guide-2027-zodiac · sitemap · sw ---------- */
  const NY = boot('newyear-2027.html', '', ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/year2027.js',
    'js/digest.js', 'js/themes.js', 'js/fx.js', 'js/ui.js', 'js/ads.js', 'js/dreamy.js']);
  await sleep(150);
  {
    let faqOk = false;
    NY.ld.forEach(j => { try { const o = JSON.parse(j); if (o['@type'] === 'FAQPage' && o.mainEntity.length >= 4) faqOk = true; } catch (e) { errors.push('newyear JSON-LD: ' + e.message); } });
    check('newyear: FAQPage JSON-LD', faqOk);
    check('newyear: FAQ 섹션', NY.doc.querySelectorAll('#ny-faq details').length >= 4);
    check('newyear: zodiac-2027 링크', !!NY.doc.querySelector('a[href="zodiac-2027.html"]'));
  }
  NY.win.close();

  const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  check('index: today/zodiac 링크', /href="today\.html"/.test(idx) && /href="zodiac-2027\.html"/.test(idx));
  const gd = fs.readFileSync(path.join(root, 'guide.html'), 'utf8');
  check('guide: today/zodiac 링크', /href="today\.html"/.test(gd) && /href="zodiac-2027\.html"/.test(gd));
  const gz = fs.readFileSync(path.join(root, 'guide-2027-zodiac.html'), 'utf8');
  check('guide-2027-zodiac: zodiac-2027 링크', /href="zodiac-2027\.html"/.test(gz));
  const sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  check('sitemap: today/zodiac + lastmod', /today\.html<\/loc><lastmod>2027-01-02/.test(sm) && /zodiac-2027\.html<\/loc><lastmod>2027-01-02/.test(sm));
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  check('sw: 버전 v16 + 신규 파일', /isekai-saju-v16/.test(sw) && /today\.html/.test(sw) && /zodiac-2027\.html/.test(sw) && /js\/today\.js/.test(sw) && /js\/zodiac-2027\.js/.test(sw));

  console.log(JSON.stringify({ fails, errors: errors.slice(0, 10) }, null, 2));
  if (fails.length || errors.length) process.exitCode = 1;
  else console.log('ALL CHECKS PASSED');
})().catch(e => { console.error('FAIL', e && e.stack); process.exitCode = 1; });

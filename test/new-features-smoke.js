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
    let allOk = true, allTexts = '', zTexts = [];
    for (let r = 0; r < 12; r++) {
      doc.querySelectorAll('#zc-grid .zc-pick')[r].dispatchEvent(new win.Event('click', { bubbles: true }));
      const t = doc.querySelector('#zc-card').textContent;
      zTexts[r] = t;
      allTexts += t;
      if (!t || /undefined|NaN/.test(t) || !/2027 정미년/.test(t)) allOk = false;
    }
    check('zodiac: 12띠 모두 정상 렌더', allOk);
    /* 삼재 수정: 2027 정미년은 해묘미(돼지 r=11·토끼 r=3·양 r=7) 날삼재 */
    const sanjaeR = zTexts.map((t, i) => /삼재 안내/.test(t) ? i : -1).filter(i => i >= 0);
    check('zodiac: 삼재 안내는 토끼·양·돼지(3·7·11)만', sanjaeR.join(',') === '3,7,11', sanjaeR.join(','));
    check('zodiac: 날삼재 문구(토끼·양·돼지)', /날삼재/.test(zTexts[3]) && /날삼재/.test(zTexts[7]) && /날삼재/.test(zTexts[11]));
    check('zodiac: 출삼재·신자진 오류 제거', !/출삼재|신자진/.test(allTexts));
    check('zodiac: 용·원숭이 카드에 삼재 없음', !/삼재/.test(zTexts[4]) && !/삼재/.test(zTexts[8]));
    const ZD = win.Zodiac2027.ZODIAC;
    check('zodiac: ZODIAC sanjae 플래그 3·7·11', ZD.map(z => z.sanjae ? 1 : 0).join('') === '000100010001', ZD.map(z => z.sanjae ? 1 : 0).join(''));
    check('zodiac: rel에 날삼재(3·7·11)', /날삼재/.test(ZD[3].rel) && /날삼재/.test(ZD[7].rel) && /날삼재/.test(ZD[11].rel) && !/삼재/.test(ZD[4].rel) && !/삼재/.test(ZD[8].rel));
    check('zodiac: 카드에 삼재·아홉수 링크', !!doc.querySelector('#zc-card a[href="samjae-2027.html"]'));
    const zhtml = fs.readFileSync(path.join(root, 'zodiac-2027.html'), 'utf8');
    check('zodiac html: 출삼재·신자진 제거', !/출삼재|신자진/.test(zhtml));
    check('zodiac html: 12띠 표에 날삼재 3띠', /토끼<\/td><td>1987·1999·2011·2023<\/td><td>삼합의 반합 · 날삼재/.test(zhtml) && /양<\/td><td>1991·2003·2015·2027<\/td><td>본명년\(태세\) · 날삼재/.test(zhtml) && /돼지<\/td><td>1983·1995·2007·2019<\/td><td>삼합의 반합 · 날삼재/.test(zhtml) && /원숭이<\/td><td>1980·1992·2004·2016<\/td><td>토생금<\/td>/.test(zhtml) && !/원숭이<\/td><td>[^<]*출삼재/.test(zhtml));
    check('zodiac html: FAQ 삼재 답변 수정', /2027년 정미년 삼재띠는 돼지·토끼·양띠\(해묘미\)입니다/.test(zhtml));
    check('zodiac html: samjae 링크 5곳 이상', (zhtml.match(/samjae-2027\.html/g) || []).length >= 5);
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
  check('sitemap: samjae-2027 추가', /samjae-2027\.html<\/loc><lastmod>2027-01-02/.test(sm));
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  check('sw: 버전 v17 + 신규 파일', /isekai-saju-v17/.test(sw) && /today\.html/.test(sw) && /zodiac-2027\.html/.test(sw) && /samjae-2027\.html/.test(sw) && /js\/today\.js/.test(sw) && /js\/zodiac-2027\.js\?v=2/.test(sw) && /js\/samjae-2027\.js\?v=1/.test(sw) && /css\/samjae\.css\?v=1/.test(sw));
  check('index: samjae 링크', /href="samjae-2027\.html"/.test(idx));
  check('guide: samjae 링크', /href="samjae-2027\.html"/.test(gd));
  const th = fs.readFileSync(path.join(root, 'today.html'), 'utf8');
  check('today: samjae 링크', /href="samjae-2027\.html"/.test(th));
  const nyh = fs.readFileSync(path.join(root, 'newyear-2027.html'), 'utf8');
  check('newyear: samjae 링크', /href="samjae-2027\.html"/.test(nyh));
  check('guide-2027-zodiac: samjae 링크', /href="samjae-2027\.html"/.test(gz));

  /* ---------- 6. samjae-2027.html (2027 삼재·아홉수 계산기) ---------- */
  const SJ = boot('samjae-2027.html', '', ['js/samjae-2027.js', 'js/ads.js', 'js/dreamy.js']);
  await sleep(120);
  {
    const doc = SJ.doc, win = SJ.win, api = win.Samjae2027;
    const outEl = () => doc.querySelector('#sj-result').textContent.replace(/\s+/g, ' ');
    check('samjae: API 로드', !!api);
    check('samjae: 연도 select 99개(안내+2027~1930)', doc.querySelectorAll('#sj-year option').length === 99, String(doc.querySelectorAll('#sj-year option').length));
    check('samjae: 초기 안내 문구', /출생연도/.test(outEl()));

    const sel = doc.querySelector('#sj-year');
    const pick = async (y) => { sel.value = String(y); sel.dispatchEvent(new win.Event('change', { bubbles: true })); await sleep(15); return outEl(); };

    const r1999 = await pick(1999);
    check('samjae: 1999 토끼띠 = 날삼재+아홉수 겹침', /1999년생 토끼띠/.test(r1999) && /날삼재/.test(r1999) && /아홉수/.test(r1999) && /2중 겹침/.test(r1999), r1999.slice(0, 90));
    check('samjae: 1999 세는 나이 29·만 28', /세는 나이 29세/.test(r1999) && /만 28세/.test(r1999));
    check('samjae: 1999 삼재 3년 설명', /2025년 들삼재, 2026년 눌삼재를 지나 삼재가 나가는 마지막 해/.test(r1999));
    check('samjae: 1999 다음 삼재 2037~2039', /2037년 정사년 들삼재/.test(r1999) && /2038년 눌삼재 → 2039년 날삼재/.test(r1999));
    check('samjae: 1999 입춘 안내(1998 호랑이)', /1998년생 호랑이띠/.test(r1999) && /입춘은 2월 4일 10:46/.test(r1999));
    check('samjae: 1999 띠별운세 링크 ?z=3', !!doc.querySelector('#sj-result a[href="zodiac-2027.html?z=3"]'));
    check('samjae: localStorage·URL 동기화', win.localStorage.getItem('sj-birth-year') === '1999' && /y=1999/.test(win.location.search));

    const r1979 = await pick(1979);
    check('samjae: 1979 양띠 = 3중 겹침(날삼재+본명년+아홉수)', /1979년생 양띠/.test(r1979) && /3중 겹침/.test(r1979) && /날삼재/.test(r1979) && /본명년\(태세\)/.test(r1979) && /아홉수/.test(r1979) && /세는 나이 49세/.test(r1979), r1979.slice(0, 90));
    check('samjae: 1979 3중 겹침 문구', /날삼재 · 본명년\(태세\) · 아홉수가 한꺼번에 겹치는 해/.test(r1979));

    const r1959 = await pick(1959);
    check('samjae: 1959 돼지띠 = 날삼재+아홉수 69세', /1959년생 돼지띠/.test(r1959) && /2중 겹침/.test(r1959) && /세는 나이 69세/.test(r1959));

    const r1988 = await pick(1988);
    check('samjae: 1988 용띠 = 삼재·아홉수 아님(다음 2034)', /1988년생 용띠/.test(r1988) && /삼재 아님/.test(r1988) && /아홉수 아님/.test(r1988) && /겹침 없음/.test(r1988) && /2034년 갑인년 들삼재/.test(r1988), r1988.slice(0, 120));
    check('samjae: 1988 최근 삼재 2022~2024', /최근 삼재는 2022~2024년/.test(r1988));

    const r1990 = await pick(1990);
    check('samjae: 1990 말띠 = 다음 삼재 2028 들삼재', /1990년생 말띠/.test(r1990) && /삼재 아님/.test(r1990) && /2028년 무신년 들삼재/.test(r1990) && /2030년 날삼재/.test(r1990));

    const r1971 = await pick(1971);
    check('samjae: 1971 돼지띠 = 날삼재만(1개 해당)', /1971년생 돼지띠/.test(r1971) && /1개 해당/.test(r1971) && /날삼재/.test(r1971) && /아홉수 아님/.test(r1971));

    const r2009 = await pick(2009);
    check('samjae: 2009 소띠 = 아홉수만(19세)', /2009년생 소띠/.test(r2009) && /1개 해당/.test(r2009) && /삼재 아님/.test(r2009) && /세는 나이 19세/.test(r2009));

    const r2027 = await pick(2027);
    check('samjae: 2027년생 = 양띠·만 0세(음수 나이 없음)', /2027년생 양띠/.test(r2027) && /만 0세/.test(r2027) && !/-1세/.test(r2027) && /세는 나이 1세/.test(r2027));

    /* 빠른 선택 버튼 */
    doc.querySelector('.sj-quick button[data-y="1959"]').dispatchEvent(new win.Event('click', { bubbles: true }));
    await sleep(20);
    check('samjae: 빠른 버튼(1959)', /1959년생 돼지띠/.test(outEl()) && sel.value === '1959');
    doc.querySelector('.sj-spot button[data-y="1979"]').dispatchEvent(new win.Event('click', { bubbles: true }));
    await sleep(20);
    check('samjae: 겹침 카드(1979) 3중 겹침', /3중 겹침/.test(outEl()) && sel.value === '1979');
    check('samjae: 선택 버튼 on 표시', doc.querySelector('.sj-spot button[data-y="1979"]').classList.contains('on'));

    /* 1930~2027 전 연도 무오류 */
    let allYearsOk = true, badYear = '';
    for (let y = 1930; y <= 2027; y++) {
      const t = await pick(y);
      if (!t || /undefined|NaN|-1세/.test(t) || !/세는 나이/.test(t)) { allYearsOk = false; badYear = y + ':' + t.slice(0, 80); break; }
    }
    check('samjae: 1930~2027(98개년) 렌더 무오류', allYearsOk, badYear);

    /* API 교차 검증 */
    const active1990s = [];
    for (let y = 1980; y < 1992; y++) if (api.assess(y).samjae.active) active1990s.push(api.animalOf(y));
    check('samjae: 2027 삼재 3띠 = 돼지·토끼·양', active1990s.join(',') === '돼지,토끼,양', active1990s.join(','));
    check('samjae: API 1999/1979/1988', api.assess(1999).overlap === 2 && api.assess(1979).overlap === 3 && api.assess(1979).bonmyeong && !api.assess(1988).samjae.active && api.assess(1988).samjae.start === 2034);
    check('samjae: API 1990 다음 삼재 2028~2030·2027은 비활성', api.samjaeOf(1990).active === false && api.samjaeOf(1990).stage === null && api.samjaeOf(1990).start === 2028 && api.samjaeOf(1990).end === 2030);
    check('samjae: API 1999 단계 날삼재', api.samjaeOf(1999).active === true && api.samjaeOf(1999).stage === '날삼재');
    check('samjae: API 아홉수 6개 생년', [1959, 1969, 1979, 1989, 1999, 2009].every(y => api.ahopsuOf(y).isAhopsu) && !api.ahopsuOf(1988).isAhopsu);
    check('samjae: API 간지 표기', api.yearName(2027) === '丁未' && api.yearName(2028) === '戊申' && api.yearName(2037) === '丁巳');

    /* JSON-LD */
    let faqOk = false;
    SJ.ld.forEach(j => { try { const o = JSON.parse(j); if (o['@type'] === 'FAQPage' && o.mainEntity.length >= 4) faqOk = true; } catch (e) { errors.push('samjae JSON-LD: ' + e.message); } });
    check('samjae: FAQPage JSON-LD(4문항 이상)', faqOk);
    const faqLd = SJ.ld.map(j => { try { return JSON.parse(j); } catch (e) { return {}; } }).find(o => o['@type'] === 'FAQPage');
    const faqTexts = Array.from(doc.querySelectorAll('#sj-faq summary')).map(s => s.textContent.trim());
    check('samjae: FAQ 질문 일치', !!faqLd && faqTexts.join('|') === faqLd.mainEntity.map(q => q.name).join('|'), faqTexts.join('|'));
    const faqAnsHtml = Array.from(doc.querySelectorAll('#sj-faq details p')).map(p => p.textContent.trim());
    check('samjae: FAQ 답변 일치', !!faqLd && faqAnsHtml.join('|') === faqLd.mainEntity.map(q => q.acceptedAnswer.text).join('|'));
    check('samjae: WebPage JSON-LD', SJ.ld.some(j => { try { return JSON.parse(j)['@type'] === 'WebPage'; } catch (e) { return false; } }));

    /* 정적 콘텐츠 */
    const shtml = fs.readFileSync(path.join(root, 'samjae-2027.html'), 'utf8');
    check('samjae: canonical·OG·GA4·adsense', /rel="canonical" href="https:\/\/hanibori\.github\.io\/samjae-2027\.html"/.test(shtml) && /property="og:title"/.test(shtml) && /G-Q6RLLX0X1D/.test(shtml) && /ca-pub-3523393668102318/.test(shtml));
    check('samjae: 2027 날삼재 3띠 표', /1959 · 1971 · 1983 · 1995 · 2007 · 2019/.test(shtml) && /1963 · 1975 · 1987 · 1999 · 2011 · 2023/.test(shtml) && /1955 · 1967 · 1979 · 1991 · 2003 · 2015/.test(shtml) && /돼지띠 69·57·45·33·21·9세/.test(shtml));
    check('samjae: 아홉수 6개 생년', ['1959', '1969', '1979', '1989', '1999', '2009'].every(y => new RegExp(y + '년생').test(shtml)));
    check('samjae: 4그룹 주기표 2025~2036', /2025 들 → 2026 눌 → 2027 날/.test(shtml) && /2028 들 → 2029 눌 → 2030 날/.test(shtml) && /2031 들 → 2032 눌 → 2033 날/.test(shtml) && /2034~2036/.test(shtml));
    check('samjae: 내부 링크(index/zodiac/today/newyear)', /href="index\.html#form-section"/.test(shtml) && /href="zodiac-2027\.html"/.test(shtml) && /href="today\.html"/.test(shtml) && /href="newyear-2027\.html"/.test(shtml));
    check('samjae: 잘못된 삼재 표기 없음', !/출삼재|신자진\(원숭이·쥐·용\) 띠의 삼재/.test(shtml));
  }
  SJ.win.close();

  console.log(JSON.stringify({ fails, errors: errors.slice(0, 10) }, null, 2));
  if (fails.length || errors.length) process.exitCode = 1;
  else console.log('ALL CHECKS PASSED');
})().catch(e => { console.error('FAIL', e && e.stack); process.exitCode = 1; });

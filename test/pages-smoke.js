/* 정밀 리포트 페이지(결과·궁합·2027·자미두수) 스모크 테스트 (jsdom)
   - 캐릭터 이미지가 하나도 렌더되지 않는지
   - [ SYSTEM ] 헤드와 본문이 그려지는지 */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
const errors = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

const PROFILE = { name: '규호', year: 1999, month: 3, day: 22, hour: 7, minute: 30, calendar: 'solar', leap: false, gender: 'm' };

const pages = {
  'result.html': ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/ziwei.js', 'js/year2027.js',
    'js/digest.js', 'js/themes.js', 'js/home.js', 'js/fx.js', 'js/ui.js', 'js/ads.js', 'js/dreamy.js'],
  'compatibility.html': ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/year2027.js',
    'js/digest.js', 'js/themes.js', 'js/fx.js', 'js/ui.js', 'js/ads.js', 'js/dreamy.js'],
  'newyear-2027.html': ['js/lunar-data.js', 'js/saju.js', 'js/fortune.js', 'js/compat.js', 'js/year2027.js',
    'js/digest.js', 'js/themes.js', 'js/fx.js', 'js/ui.js', 'js/ads.js', 'js/dreamy.js'],
  'ziwei.html': ['js/lunar-data.js', 'js/saju.js', 'js/ziwei.js', 'js/fx.js', 'js/ziwei-ui.js', 'js/ads.js', 'js/dreamy.js']
};

(async () => {
  const out = {};
  for (const [page, files] of Object.entries(pages)) {
    const vc = new VirtualConsole();
    vc.on('jsdomError', e => { if (!/Could not load|css|Not implemented/i.test(e.message)) errors.push(page + ': ' + e.message); });
    vc.on('error', (...a) => errors.push(page + ' console.error: ' + a.join(' ')));
    let html = fs.readFileSync(path.join(root, page), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
    const dom = new JSDOM(html, {
      url: 'https://hanibori.github.io/' + page + (page === 'result.html' ? '?theme=jeontong-total' : page === 'ziwei.html' ? '?y=1999&m=3&d=22&h=7&n=%EA%B7%9C%ED%98%B8' : ''),
      runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc
    });
    const win = dom.window, doc = win.document;
    win.HTMLMediaElement.prototype.play = () => Promise.resolve();
    win.matchMedia = win.matchMedia || (() => ({ matches: false, addEventListener() { } }));
    win.localStorage.setItem('saju-profile', JSON.stringify(PROFILE));
    if (page === 'compatibility.html') {
      win.localStorage.setItem('saju-profile', JSON.stringify(PROFILE));
    }
    try { for (const f of files) win.eval(fs.readFileSync(path.join(root, f), 'utf8')); } catch (e) { errors.push(page + ' eval: ' + e.message); }
    await sleep(250);

    /* 페이지별로 결과를 연다 */
    const fire = (el, type) => el && el.dispatchEvent(new win.Event(type, { bubbles: true }));
    if (page === 'compatibility.html') {
      const fill = (id, v) => { const e = doc.getElementById(id); if (e) e.value = String(v); };
      fill('b-year', 2001); fill('b-month', 8); fill('b-day', 9); fill('b-name', '하니');
      const form = doc.getElementById('compat-form');
      fire(form, 'submit');
      await sleep(200);
    }
    if (page === 'newyear-2027.html') {
      const form = doc.getElementById('newyear-form');
      fire(form, 'submit').catch && 0;
      await sleep(200);
    }
    await sleep(200);

    const imgs = Array.from(doc.querySelectorAll('img')).map(i => i.getAttribute('src') || '');
    const charImgs = imgs.filter(s => /char-|story-|mascot/i.test(s));
    const main = doc.querySelector('main') || doc.body;
    const txt = main.textContent.replace(/\s+/g, ' ');
    out[page] = {
      charImgs,
      systemHead: /\[ SYSTEM \/\/ .*리포트 \]/.test(txt),
      chars: txt.replace(/\s/g, '').length,
      hashtag: (txt.match(/undefined|NaN|\{[a-z]+\}/gi) || []).slice(0, 4),
      resultShown: page === 'result.html' ? !!doc.querySelector('#result.show') && doc.getElementById('result-body').children.length > 0
        : page === 'ziwei.html' ? !doc.getElementById('zw-result').hidden
          : !!(doc.querySelector('#compat-result, #newyear-result') || {}).textContent
    };
    win.close();
  }
  console.log(JSON.stringify({ out, errors: errors.slice(0, 8) }, null, 2));
})().catch(e => { console.error('FAIL', e && e.message, errors.slice(0, 5)); process.exitCode = 1; });

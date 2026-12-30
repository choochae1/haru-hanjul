import { QUOTES as Q } from './quotes.js';

const DAILY = (() => { const b = Q.filter(q => q.kind === 'buddhist'), c = Q.filter(q => q.kind === 'classic'), o = []; for (let i = 0; i < Math.max(b.length, c.length); i++) { if (b[i]) o.push(b[i]); if (c[i]) o.push(c[i]); } return o; })();
const PAL = {
  '정진':{c:['#fda085','#f6d365','#a6c1ee'],dawn:'#f1ece8',night:'#0d0d11'},
  '용기':{c:['#f83600','#f9d423','#fa709a'],dawn:'#f5e8e0',night:'#100c0b'},
  '고요':{c:['#84fab0','#8fd3f4','#b490ca'],dawn:'#e7f0f1',night:'#0a0f12'},
  '희망':{c:['#a18cd1','#fbc2eb','#ffe29f'],dawn:'#efe9f3',night:'#0e0c14'},
  '시작':{c:['#a981bb','#ffc8a9','#3b41c5'],dawn:'#ebe7f1',night:'#0b0b16',dawnC3:'#b9bdf5'}
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const today = () => {
  const d = new Date();
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const i = Math.round((day - new Date(2026, 0, 1).getTime()) / 864e5);
  const n = DAILY.length;
  return { q: DAILY[((i % n) + n) % n], date: `${String(d.getMonth()+1).padStart(2,'0')}. ${String(d.getDate()).padStart(2,'0')}` };
};

let st = { theme: 'night', saved: [], notifyOn: true, hour: 8 };
try { Object.assign(st, JSON.parse(localStorage.getItem('haru') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('haru', JSON.stringify(st)); } catch (e) {} };

const $ = id => document.getElementById(id);
let toastT;
const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); };

function paint() {
  const { q } = today();
  const p = PAL[q.tag];
  const c = st.theme === 'dawn' ? [p.c[0], p.c[1], p.dawnC3 || p.c[2]] : p.c;
  const base = st.theme === 'dawn' ? p.dawn : p.night;
  document.body.className = st.theme;
  document.body.style.setProperty('--base', base);
  document.body.style.setProperty('--c0', p.c[0]);
  document.querySelector('meta[name=theme-color]').content = base;
  const sizes = [[440, 350, 660], [380, 140, 730], [360, 340, 240]];
  [...$('sky').children].forEach((b, i) => {
    const [s, x, y] = sizes[i];
    Object.assign(b.style, { width: s + 'px', height: s + 'px', left: `calc(${x / 390 * 100}% + 80px - ${s / 2}px)`, top: `calc(${y / 844 * 100}% + 80px - ${s / 2}px)`, background: `radial-gradient(circle, ${c[i]} 0%, transparent 68%)` });
  });
  return c;
}

const views = {
  today() {
    const { q, date } = today();
    const c = paint();
    const on = st.saved.includes(q.id);
    return `<div class="head"><span>TODAY'S WORD</span><span class="mono">${date}</span></div>
    <div style="flex:1;display:flex;align-items:center"><article class="glass card" style="width:100%">
      <div class="tag mono">${esc(q.tag)} · ${esc(q.label)}</div>
      <h1 class="quote">${esc(q.body)}</h1><hr>
      <div><p class="src">${esc(q.source)}</p><p class="note">${esc(q.note)}</p></div>
    </article></div>
    <div class="row"><button class="pill" id="keep" aria-pressed="${on}">${on ? '보관함에 담김' : '보관'}</button><button class="pill" id="copy">글귀 복사</button></div>`;
  },
  saved() {
    paint();
    const list = Q.filter(q => st.saved.includes(q.id));
    return `<div class="title"><small class="mono">SAVED</small><h1>보관함</h1></div>` +
      (list.length ? list.map(q => `<div class="glass saved"><p>${esc(q.body)}</p><span class="desc">${esc(q.source)} · ${esc(q.tag)}</span></div>`).join('')
        : `<div class="glass saved"><span class="desc" style="font-size:15px">아직 담은 구절이 없어요.<br>오늘 화면에서 ‘보관’을 눌러 보세요.</span></div>`);
  },
  settings() {
    paint();
    const { q } = today();
    return `<div class="title"><small class="mono">SETTINGS</small><h1>설정</h1></div>
    <div class="glass box">
      <div class="line"><div><div class="lbl" id="al">아침 알림</div><div class="desc">매일 그날의 구절을 알림으로 받아요</div></div>
        <button class="sw" id="sw" role="switch" aria-checked="${st.notifyOn}" aria-labelledby="al"><span></span></button></div>
      <div class="${st.notifyOn ? '' : 'dim'}"><div class="lbl" style="padding-top:16px">알림 시각</div>
        <div class="times" style="padding-top:12px">${[7, 8, 9].map(h => `<button class="pill mono" data-h="${h}" aria-pressed="${st.hour === h}" ${st.notifyOn ? '' : 'disabled'}>${String(h).padStart(2, '0')}:00</button>`).join('')}</div></div>
    </div>
    <p class="desc" style="padding:0 8px;margin:0">웹 링크 버전에서는 알림을 보낼 수 없어요. 설정만 저장되고, 실제 알림은 앱을 설치하면 와요.</p>
    <div class="glass box"><div class="line"><div class="lbl">테마</div>
      <div class="seg"><button class="pill" data-t="dawn" aria-pressed="${st.theme === 'dawn'}">새벽</button><button class="pill" data-t="night" aria-pressed="${st.theme === 'night'}">밤</button></div></div></div>
    <div class="glass box"><div class="line"><div><div class="lbl">홈 화면에 추가하기</div><div class="desc">Safari 아래 공유 버튼 → ‘홈 화면에 추가’를 누르면 앱처럼 열 수 있어요.</div></div></div></div>
    <p class="desc mono" style="padding:0 8px;margin:0">오늘 · ${esc(q.source)}</p>`;
  }
};

function show() {
  const v = (location.hash.slice(1) in views) ? location.hash.slice(1) : 'today';
  $('view').innerHTML = views[v]();
  $('view').scrollTop = 0;
  document.querySelectorAll('.tab').forEach(t => t.dataset.v === v ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
}

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.classList.contains('tab')) { location.hash = t.dataset.v === 'today' ? '' : t.dataset.v; if (t.dataset.v === 'today') show(); return; }
  const { q } = today();
  if (t.id === 'keep') { st.saved = st.saved.includes(q.id) ? st.saved.filter(x => x !== q.id) : [...st.saved, q.id]; save(); show(); toast(st.saved.includes(q.id) ? '보관함에 담았어요' : '보관함에서 뺐어요'); }
  else if (t.id === 'copy') { navigator.clipboard.writeText(`${q.body.replace(/\n/g, ' ')}\n— ${q.source}\n\n하루 한 줄`).then(() => toast('글귀를 복사했어요'), () => toast('복사하지 못했어요')); }
  else if (t.id === 'sw') { st.notifyOn = !st.notifyOn; save(); show(); }
  else if (t.dataset.h) { st.hour = +t.dataset.h; save(); show(); }
  else if (t.dataset.t) { st.theme = t.dataset.t; save(); show(); }
});
addEventListener('hashchange', show);
show();
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));

// 빛 덩어리 세 개가 각자 다른 속도로 떠다닌다
const paths = [[120, 160, .30, .22, 0, 1.3], [160, 110, .24, .35, 2, .7], [150, 180, .19, .28, 4, 2.1]];
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let raf = 0; const t0 = performance.now();
const tick = now => {
  const t = (now - t0) / 1000 * 1.8;
  [...$('sky').children].forEach((b, i) => {
    const [ax, ay, wx, wy, ph, ps] = paths[i];
    b.style.transform = `translate(${(ax * Math.sin(t * wx + ph)).toFixed(1)}px,${(ay * Math.sin(t * wy + ph * 1.7)).toFixed(1)}px) scale(${(1 + .12 * Math.sin(t * .17 + ps)).toFixed(3)})`;
  });
  $('sky').style.filter = `blur(40px) hue-rotate(${(20 * Math.sin(t * .12)).toFixed(1)}deg)`;
  raf = requestAnimationFrame(tick);
};
const motion = () => { cancelAnimationFrame(raf); if (!mq.matches) raf = requestAnimationFrame(tick); };
mq.addEventListener('change', motion); motion();

// 자정이 지나면 새 구절로
let last = today().q.id;
setInterval(() => { if (today().q.id !== last) { last = today().q.id; show(); } }, 60000);

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

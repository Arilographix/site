(() => {
let S = window.SITE;
const editing = window.parent !== window && location.search === '?edit';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = v => /^\s*(javascript|vbscript):/i.test(v || '') ? '#' : esc(v);
let brief = [];
try { brief = JSON.parse(localStorage.getItem('brief')) || []; } catch {}
const save = () => { try { localStorage.setItem('brief', JSON.stringify(brief)); } catch {} };

const A = 'M506 93L746 538H608Q602 538 598 531L508 365L216 935H86ZM686 699H828Q834 699 837 705L956 935H812Q808 935 805 929Z';
const R = 'M555 94H828C985 94 1112 222 1112 390C1112 490 1070 575 998 631Q993 636 997 642L1158 933H1012L807 560H838C925 560 996 485 996 388C996 295 925 219 838 219H626Q620 219 617 213Z';
const word = () => `${esc(S.brand.namePart1)}<b>${esc(S.brand.namePart2)}</b>`;
const head = d => `<div class="head"><h2>${esc(d.heading)}</h2>${d.intro ? `<p class="intro">${esc(d.intro)}</p>` : ''}</div>`;

/* product graphics, drawn in brand colours */
function art(kind) {
  const r = (x,y,w,h,f,rx=8,t='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" style="fill:var(--${f})" ${t}/>`;
  const c = (x,y,rad,f) => `<circle cx="${x}" cy="${y}" r="${rad}" style="fill:var(--${f})"/>`;
  const logoShape = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})"><path style="fill:var(--paper)" d="${A}"/><path style="fill:var(--olive)" d="${R}"/><circle style="fill:var(--accent)" cx="482" cy="858" r="67"/></g>`;
  let g = '', bg = 'deep';
  if (kind === 'calendar') { bg='olive'; g = r(70,35,260,230,'paper') + r(70,35,260,45,'accent');
    for (let i=0;i<30;i++) g += r(86+(i%6)*40, 94+Math.floor(i/6)*32, 28, 22, [2,9,13,22,27].includes(i)?'accent':'olive', 4); }
  else if (kind === 'circles') { bg='paper'; ['olive','accent','ink','ink','olive','accent'].forEach((f,i) => { const x=95+(i%3)*105, y=95+Math.floor(i/3)*110; g += c(x,y,42,f) + c(x,y,[8,20,14,22,10,16][i],'paper'); }); }
  else if (kind === 'swatches') { ['paper','olive','accent','ink'].forEach((f,i) => g += r(40+i*82,50,74,200,f,37)); g += c(323,213,14,'paper'); }
  else if (kind === 'cards') { bg='accent'; g = r(55,55,200,120,'paper',8,'transform="rotate(-10 155 115)"') + r(140,120,210,128,'ink',8,'transform="rotate(7 245 184)"') + logoShape(205,148,.07); }
  else if (kind === 'frames') { bg='ink'; g = r(35,45,200,210,'paper') + r(250,45,115,100,'olive') + r(250,155,115,100,'accent') + logoShape(65,95,.115).replace('var(--paper)','var(--ink)'); }
  else { g = ''; ['paper','olive','accent','olive','accent','paper','accent','paper','olive'].forEach((f,i) => { const x=82+(i%3)*80, y=32+Math.floor(i/3)*80; g += r(x,y,74,74,f,6) + (i%2 ? c(x+37,y+37,18,'ink') : r(x+12,y+48,50,12,'ink',6)); }); }
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${r(0,0,400,300,bg,0)}${g}</svg>`;
}

const views = {
  cover() {
    const c = S.cover, def = S.brand.logo === 'assets/logo.svg';
    const logo = def ? `<svg class="biglogo" viewBox="70 80 1104 870" role="img" aria-label="${esc(S.brand.namePart1+' '+S.brand.namePart2)} logo"><path class="a" d="${A}"/><path class="r" d="${R}"/><circle class="d" cx="482" cy="858" r="67"/></svg>`
      : `<img class="biglogo custom" src="${url(S.brand.logo)}" alt="Logo">`;
    return `<section class="cover" id="cover"><div class="lockup">${logo}<p class="bigword">${word()}</p><p class="tag">${esc(S.brand.tagline)}</p><h1>${esc(c.heading)}</h1><div class="row"><a class="btn" href="#contact">${esc(c.primaryButton)}</a><a class="btn ghost" href="#work">${esc(c.secondaryButton)}</a></div></div>${c.image ? `<img class="coverimg" src="${url(c.image)}" alt="${esc(c.imageAlt)}">` : ''}</section>`;
  },
  services() { const d = S.services; return `<section id="services">${head(d)}<div class="svc"><div class="tabs" role="tablist">${d.items.map((x,i) => `<button role="tab" id="tab${i}" aria-controls="panel" aria-selected="${!i}" tabindex="${i?-1:0}" data-svc="${i}">${esc(x.name)}</button>`).join('')}</div><div class="panel" id="panel" role="tabpanel"></div></div></section>`; },
  work() { const d = S.work, p = [...new Set(d.items.map(x => x.project))]; return `<section id="work">${head(d)}<div class="chips" data-group="work">${['', ...p].map((x,i) => `<button aria-pressed="${!i}" data-filter="${esc(x)}">${esc(x || d.allLabel)}</button>`).join('')}</div><div class="gallery"></div></section>`; },
  preview() { const d = S.preview; return `<section id="preview"><div class="try"><div>${head(d)}<label for="pn">${esc(d.nameLabel)}</label><input id="pn" maxlength="22" value="${esc(d.defaultName)}"><label for="pt">${esc(d.taglineLabel)}</label><input id="pt" maxlength="30" value="${esc(d.defaultTagline)}"><label>${esc(d.colorLabel)}</label><div class="swatches">${d.swatches.map((c,i) => `<button style="background:${esc(c)}" data-color="${esc(c)}" aria-pressed="${!i}" aria-label="Colour ${esc(c)}"></button>`).join('')}</div><div class="row"><button class="btn" id="padd">${esc(d.button)}</button></div></div>
  <div class="signwrap"><svg viewBox="0 0 500 520" role="img" aria-label="Preview of your hanging sign"><path d="M470 10V120M470 30H90" stroke="#8d8f86" stroke-width="14" fill="none" stroke-linecap="round"/><g class="swing"><path d="M180 34V110M320 34V110" stroke="#8d8f86" stroke-width="6"/><circle id="sc" cx="250" cy="290" r="205" stroke="var(--olive)" stroke-width="12"/><circle cx="250" cy="290" r="184" fill="none" stroke="var(--accent)" stroke-width="6"/><text id="si" x="250" y="285" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="700" font-size="130"></text><text id="sn" x="250" y="350" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="600" letter-spacing="3"></text><text id="st" x="250" y="392" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="500" letter-spacing="2"></text></g></svg></div></div></section>`; },
  shop() { const d = S.shop, p = [...new Set(d.items.map(x => x.category))]; return `<section id="shop">${head(d)}${d.note ? `<p class="note">${esc(d.note)}</p>` : ''}<div class="chips" data-group="shop">${['', ...p].map((x,i) => `<button aria-pressed="${!i}" data-filter="${esc(x)}">${esc(x || d.allLabel)}</button>`).join('')}</div><div class="products">${d.items.map((x,i) => `<article class="product" data-cat="${esc(x.category)}"><div class="art">${x.image ? `<img src="${url(x.image)}" alt="${esc(x.name)}" loading="lazy">` : art(x.art)}</div><h3>${esc(x.name)}</h3><p>${esc(x.summary)}</p><p class="price">${esc(x.price)}</p>${x.buyLink ? `<a class="btn" href="${url(x.buyLink)}" target="_blank" rel="noopener">Buy now</a>` : `<button class="btn ghost" data-add="${esc(x.name)}">${esc(d.addButton)}</button>`}</article>`).join('')}</div></section>`; },
  process() { const d = S.process; return `<section id="process">${head(d)}<ol class="steps">${d.steps.map(x => `<li><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ol></section>`; },
  faq() { const d = S.faq; return `<section id="faq">${head(d)}<div class="faq">${d.items.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}</div></section>`; },
  contact() { const d = S.contactSection, c = S.contact, wa = c.whatsapp.replace(/\D/g,'');
    const gf = String(c.googleForm || '').trim();
    return `<section id="contact"><div class="contact"><div>${head(gf ? { heading: d.heading, intro: 'Tell us what you need using our enquiry form.' } : d)}<div class="details">${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}${c.phone ? `<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>` : ''}${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">Chat on WhatsApp</a>` : ''}${c.address ? `<span>${esc(c.address)}</span>` : ''}</div>${gf ? '' : '<ul class="attached"></ul>'}</div>
    ${gf ? `<div><p>The form opens in a new tab.</p><div class="row"><a class="btn" href="${url(gf)}" target="_blank" rel="noopener">Open enquiry form</a></div></div>` : `<form id="form"><label for="fn">Your name</label><input id="fn" name="name" required autocomplete="name"><label for="fc">Email or phone number</label><input id="fc" name="contact" required><label for="fm">What do you need?</label><textarea id="fm" name="message" rows="5" required></textarea><input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">${esc(d.button)}</button><p class="status" role="status"></p></form>`}</div></section>`; }
};

function render() {
  Object.entries(S.colors).forEach(([k,v]) => document.documentElement.style.setProperty('--'+k, v));
  const ids = S.sections.filter(id => views[id] && id !== 'cover');
  $('#top').innerHTML = `<a class="mark" href="#main"><img src="${url(S.brand.logo)}" alt=""><span class="word">${word()}</span></a><nav id="nav">${ids.map(id => `<a href="#${id}">${esc(S.nav[id])}</a>`).join('')}</nav><button class="briefbtn" data-open>${esc(S.briefDrawer.heading)}<span id="count">0</span></button><button class="menubtn briefbtn" aria-expanded="false" aria-controls="nav">Menu</button>`;
  $('#main').innerHTML = (S.cover.show ? views.cover() : '') + ids.map(id => views[id]()).join('');
  $('#foot').innerHTML = `<div><p class="word">${word()}</p><p>${esc(S.footer.text)}</p></div><div class="links">${S.contact.socials.filter(s => s.url).map(s => `<a href="${url(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</div><small>© ${new Date().getFullYear()} ${esc(S.brand.namePart1)} ${esc(S.brand.namePart2)}. ${esc(S.footer.rights)}</small>`;
  if ($('#panel')) service(0);
  if ($('.gallery')) gallery('');
  if ($('#pn')) sign();
  dot(); spy(); drawBrief();
}

function service(i) {
  const x = S.services.items[i]; if (!x) return;
  $$('[data-svc]').forEach((b,n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  $('#panel').setAttribute('aria-labelledby', 'tab'+i);
  $('#panel').innerHTML = `${x.image ? `<img src="${url(x.image)}" alt="">` : ''}<h3>${esc(x.name)}</h3><p>${esc(x.summary)}</p><ul>${x.includes.map(t => `<li>${esc(t)}</li>`).join('')}</ul><button class="btn" data-add="${esc(x.name)}">${esc(S.services.addButton)}</button>`;
}
let shown = [], at = 0;
function gallery(f) {
  shown = S.work.items.filter(x => !f || x.project === f);
  $('.gallery').innerHTML = shown.map((x,i) => `<button data-shot="${i}"><img src="${url(x.image)}" alt="${esc(x.project+': '+x.title)}" loading="lazy"><span class="cap"><span>${esc(x.title)}</span><span>${esc(x.project)}</span></span></button>`).join('');
}
function lightbox(i) {
  at = (i + shown.length) % shown.length; const x = shown[at], d = $('#lightbox');
  d.innerHTML = `<img src="${url(x.image)}" alt="${esc(x.title)}"><div class="lbar"><p>${esc(x.project)}: ${esc(x.title)}</p><button class="btn ghost" data-step="-1">Previous</button><button class="btn ghost" data-step="1">Next</button><button class="btn" data-close>Close</button></div>`;
  if (!d.open) d.showModal();
}
const color = () => $('.swatches [aria-pressed=true]')?.dataset.color || '#2D2D2D';
function sign() {
  const n = $('#pn').value.trim() || S.preview.defaultName, t = $('#pt').value.trim(), c = color();
  const h = c.replace('#',''), light = (parseInt(h.slice(0,2),16)*.299 + parseInt(h.slice(2,4),16)*.587 + parseInt(h.slice(4,6),16)*.114) > 150;
  const ink = light ? '#222420' : '#F3EBDD';
  $('#sc').setAttribute('fill', c);
  [['#si', n.split(/\s+/).slice(0,2).map(w => [...w][0]).join('').toUpperCase()], ['#sn', n.toUpperCase()], ['#st', t]].forEach(([s,v]) => { const e = $(s); e.textContent = v; e.setAttribute('fill', ink); });
  const fit = (s, max, width) => { const e = $(s); e.setAttribute('font-size', max); const w = e.getComputedTextLength(); if (w > width) e.setAttribute('font-size', max * width / w); };
  fit('#sn', 38, 320); fit('#st', 19, 250);
}
/* the logo dot can be picked up and dropped back */
function dot() {
  const d = $('.biglogo .d'); if (!d) return; let start;
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(d.ownerSVGElement.getScreenCTM().inverse());
  d.onpointerdown = e => { d.classList.add('free'); d.style.transition = 'none'; start = pt(e); d.setPointerCapture(e.pointerId); };
  d.onpointermove = e => { if (!start) return; const p = pt(e); d.style.transform = `translate(${p.x-start.x}px,${p.y-start.y}px)`; };
  d.onpointerup = d.onpointercancel = () => { start = null; d.style.transition = 'transform .6s cubic-bezier(.3,1.6,.5,1)'; d.style.transform = ''; };
}
let observer;
function spy() {
  observer?.disconnect();
  observer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('nav a').forEach(a => a.getAttribute('href') === '#'+e.target.id ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach(s => observer.observe(s));
}
function drawBrief() {
  if ($('#count')) $('#count').textContent = brief.length;
  const d = S.briefDrawer;
  $('#drawer').innerHTML = `<div class="top"><h3>${esc(d.heading)}</h3><button class="link" data-shut>Close</button></div>${brief.length ? `<ul>${brief.map((x,i) => `<li><span>${esc(x)}</span><button data-remove="${i}">Remove</button></li>`).join('')}</ul><button class="btn" data-go>${esc(d.button)}</button>` : `<p>${esc(d.empty)}</p>`}`;
  const a = $('.attached'); if (a) a.innerHTML = brief.map(x => `<li>${esc(x)}</li>`).join('');
}
let toastTimer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200); }
function add(x) { if (brief.includes(x)) return toast('Already in your brief'); brief.push(x); save(); drawBrief(); toast('Added to your brief'); }
function drawer(open) {
  const d = $('#drawer'); d.classList.toggle('open', open); d.inert = !open; d.setAttribute('aria-hidden', !open); $('#scrim').hidden = !open;
  if (open) $('[data-shut]', d).focus(); else $('[data-open]')?.focus({ preventScroll: true });
}

document.addEventListener('click', e => {
  const t = e.target.closest('button,a,#scrim'); if (!t) return; const s = t.dataset;
  if (t.matches('.menubtn')) { const o = $('#nav').classList.toggle('open'); t.setAttribute('aria-expanded', o); }
  else if (t.closest('#nav')) { $('#nav').classList.remove('open'); $('.menubtn').setAttribute('aria-expanded', false); }
  if (s.svc) service(+s.svc);
  if (s.add) add(s.add);
  if (s.filter !== undefined) {
    const g = t.parentElement; $$('button', g).forEach(b => b.setAttribute('aria-pressed', b === t));
    if (g.dataset.group === 'work') gallery(s.filter); else $$('.product').forEach(p => p.hidden = !!s.filter && p.dataset.cat !== s.filter);
  }
  if (s.shot) lightbox(+s.shot);
  if (s.step) lightbox(at + +s.step);
  if ('close' in s) $('#lightbox').close();
  if (s.color) { $$('.swatches button').forEach(b => b.setAttribute('aria-pressed', b === t)); sign(); const w = $('.swing'); w.classList.remove('go'); w.getBoundingClientRect(); w.classList.add('go'); }
  if (t.id === 'padd') { brief = brief.filter(x => !x.startsWith('Sign idea:')); add(`Sign idea: ${$('#pn').value || S.preview.defaultName}, "${$('#pt').value}", colour ${color()}`); }
  if ('open' in s && t.matches('.briefbtn')) drawer(true);
  if ('shut' in s || t.id === 'scrim') drawer(false);
  if (s.remove) { brief.splice(+s.remove, 1); save(); drawBrief(); $('[data-shut]').focus(); }
  if ('go' in s) { drawer(false); $('#contact')?.scrollIntoView(); }
});
document.addEventListener('input', e => { if (e.target.id === 'pn' || e.target.id === 'pt') sign(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#drawer').classList.contains('open')) drawer(false);
  if ($('#lightbox').open && /Arrow(Left|Right)/.test(e.key)) lightbox(at + (e.key === 'ArrowLeft' ? -1 : 1));
  if (e.target.matches?.('[role=tab]') && /^Arrow/.test(e.key)) { e.preventDefault(); const n = S.services.items.length, i = (+e.target.dataset.svc + (/Left|Up/.test(e.key) ? -1 : 1) + n) % n; service(i); $('#tab'+i).focus(); }
});

/* Sends through the form service if set, otherwise WhatsApp, otherwise email. */
document.addEventListener('submit', async e => {
  if (e.target.id !== 'form') return; e.preventDefault();
  const f = e.target, c = S.contact, out = $('.status', f), d = new FormData(f);
  if (d.get('_gotcha')) return;
  const text = `Name: ${d.get('name')}\nContact: ${d.get('contact')}\n\n${d.get('message')}${brief.length ? '\n\nBrief:\n- ' + brief.join('\n- ') : ''}`;
  const wa = c.whatsapp.replace(/\D/g,'');
  if (c.formEndpoint) {
    d.append('brief', brief.join('; ')); out.textContent = 'Sending…';
    try { const r = await fetch(c.formEndpoint, { method:'POST', body:d, headers:{ Accept:'application/json' } }); if (!r.ok) throw 0;
      out.textContent = S.contactSection.success; f.reset(); brief = []; save(); drawBrief();
    } catch { out.textContent = 'Your enquiry was not sent. Check your connection and try again.'; }
  } else if (wa) { window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); out.textContent = 'Press send in WhatsApp to finish.'; }
  else if (c.email) { location.href = `mailto:${c.email}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(text)}`; out.textContent = 'Press send in your email app to finish.'; }
  else out.textContent = 'Not sent: this site has no contact details yet. Add an email, WhatsApp number or form link in the editor.';
});

/* live preview from editor.html */
addEventListener('message', e => { if (editing && e.source === window.parent && e.data?.site) { S = e.data.site; const y = scrollY; render(); scrollTo({ top:y, behavior:'instant' }); } });
render();
if (editing) window.parent.postMessage({ ready:true }, '*');
})();

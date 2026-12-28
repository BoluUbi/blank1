const $ = s => document.querySelector(s);
const pages = [...document.querySelectorAll('.page')];

// ===== teks yang boleh diubah =====
const FILM = [
  ['Nov 2024', 'OSN mtk. cuma tau muka, ngobrol kagak. mana nyangka.'],
  ['Juli 2025', 'eh sekelas. dari tau muka jadi punya cerita yang sama.'],
  ['Awal 2026', 'hidroponik. tugasnya udah kelar, kitanya belum.'],
  ['1 Juni 2026', 'Senin yang keliatannya biasa. buat kita, batu loncatan.']
];
const PRINTS = [
  ['yang rame', 'ceria. km bikin suasana jadi lebih hidup.'],
  ['yang bisa diandelin', 'bertanggung jawab. ga semua orang bisa.'],
  ['yang kalem', 'dewasa. tau kapan harus bersikap.'],
  ['yang tiba-tiba', 'random. tanpa aba-aba.'],
  ['yang awas', 'ngambek. kadang ga jelas, tetep aku ladenin😭'],
  ['yang susah dijelasin', 'plenger. udah, itu aja.']
];
const LETTER = [
  'aalooo bolu ubii. habedee yaa. di wa udah, tapi yang serius aku taro di sini. lagi ga bisa ketemu soalnya.',
  'banyak yang pengen disampein sampe bingung mulainya. jangan nangis dulu, ga ada yang ngelapin. ada sih kanebo, nanti.',
  'aku pengen terus liat km senyum. ada pas hari km cerah, ada juga pas lagi gelap. bangga sama yang km capai, jadi tempat km nyender.',
  'semoga yang km mau pelan-pelan dapet. sehat, lancar rezekinya, dan terus tumbuh tanpa kehilangan km yang sekarang.',
  'kalo capek, inget, ga harus hadapin sendirian. kado nyusul di kopken. penutupnya: makan seblak pake nasi🤍'
];
// ==================================

let at = 0, ctx, track, loop, step = 0, muted = false;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctx && AC) ctx = new AC();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function note(f, delay = 0, len = 1.4, vol = .09) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .02);
  g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
function music(file, gap) {
  clearInterval(loop); if (track) track.pause();
  const a = track = new Audio(file);
  a.loop = true; a.muted = muted;
  a.play().catch(() => {
    if (track !== a) return;
    const tune = [196,294,370,440,165,247,294,370,131,196,247,330,147,220,294,370];
    clearInterval(loop);
    loop = setInterval(() => note(tune[step++ % 16], 0, 2.8, .05), gap);
  });
}
const unlock = () => pages[at].querySelector('.next').hidden = false;

document.querySelectorAll('.next').forEach(b => b.onclick = () => {
  audio(); note(1200, 0, .08, .2); note(500, .07, .1, .2);
  $('#flash').classList.remove('go'); void $('#flash').offsetWidth; $('#flash').classList.add('go');
  pages[at].classList.remove('on'); pages[++at].classList.add('on');
  scrollTo(0, 0);
  if (at === 1) scratchSetup();
  if (at === 7) music('music2.mp3', 900);
});

// 1. lampu
$('#cord').onclick = () => {
  audio(); note(900, 0, .1, .2);
  if (!track) { music('music1.mp3', 560); $('#mute').hidden = false; }
  document.body.classList.add('lit');
  $('#hello').textContent = 'aalooo, bolu ubiii';
  $('#hellosub').textContent = 'ada beberapa cetakan buat km. hehee.';
  unlock();
};
$('#mute').onclick = e => {
  muted = !muted; if (track) track.muted = muted;
  e.target.textContent = muted ? 'suara mati' : 'suara nyala';
};

// 2. gosok
let revealed = false;
function reveal() {
  if (revealed) return; revealed = true;
  $('canvas').style.display = 'none'; $('#help').hidden = true;
  pages[1].querySelector('.after').hidden = false;
  [523,659,784].forEach((f, i) => note(f, i * .12));
  unlock();
}
function scratchSetup() {
  const c = $('canvas'), g = c.getContext('2d');
  c.width = c.height = 240;
  g.fillStyle = '#4b2a27'; g.fillRect(0, 0, 240, 240);
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = 44; g.lineCap = 'round';
  let last, moves = 0;
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 240 / r.width, (e.clientY - r.top) * 240 / r.height]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); last = pos(e); };
  c.onpointermove = e => {
    if (!last) return;
    const p = pos(e);
    g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p;
    if (++moves % 8) return;
    const d = g.getImageData(0, 0, 240, 240).data;
    let clear = 0;
    for (let i = 3; i < d.length; i += 64) if (!d[i]) clear++;
    if (clear > d.length / 64 * .45) reveal();
  };
  c.onpointerup = c.onpointercancel = () => last = null;
}
$('#help').onclick = reveal;

// 3. rol film
const opened = new Set();
FILM.forEach(([date, text]) => {
  const b = document.createElement('button');
  b.textContent = date;
  b.onclick = () => {
    b.classList.add('seen'); opened.add(date);
    const c = $('#caption'); c.textContent = text;
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    note(400 + opened.size * 120);
    if (opened.size === FILM.length) unlock();
  };
  $('#film').append(b);
});

// 4. jemuran
PRINTS.forEach(([front, back]) => {
  const b = document.createElement('button');
  b.className = 'peg';
  b.append(...[front, back].map(t => Object.assign(document.createElement('span'), {textContent: t})));
  b.onclick = () => {
    b.classList.toggle('open'); note(700, 0, .4);
    if (document.querySelectorAll('.peg.open').length >= 3) unlock();
  };
  $('#hang').append(b);
});

// tahan tombol
function holdable(btn, ms, progress, done) {
  let k = 0, timer, finished = false;
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    if (timer || finished) return;
    timer = setInterval(() => {
      k = Math.min(1, k + 50 / ms); progress(k);
      if (k === 1) { finished = true; stop(); btn.hidden = true; done(); }
    }, 50);
  };
  btn.onpointerdown = start;
  ['pointerup','pointerleave','pointercancel','blur'].forEach(e => btn.addEventListener(e, stop));
  btn.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } };
  btn.onkeyup = stop;
  btn.oncontextmenu = e => e.preventDefault();
}

// 5. cuci foto
const img = $('#dev img');
const noPhoto = () => img.replaceWith(Object.assign(document.createElement('div'), {className: 'none', textContent: 'foto menyusul'}));
if (img.complete && !img.naturalWidth) noPhoto(); else img.onerror = noPhoto;
let drip = 0;
holdable($('#develop'), 4500,
  k => { $('#dev').style.setProperty('--k', k); if (++drip % 9 === 0) note(600 + k * 600, 0, .3, .06); },
  () => { $('#devtext').textContent = 'nah. ini favoritku.'; unlock(); });

// 6. surat
let line = 0;
function more() {
  $('#letter').appendChild(document.createElement('p')).textContent = LETTER[line++];
  note(330 + line * 60);
  if (line === LETTER.length) { $('#more').hidden = true; unlock(); }
}
$('#turn').onclick = () => {
  $('#flip').classList.add('turning');
  setTimeout(() => { $('#turn').hidden = true; $('.back').hidden = false; more(); }, 450);
};
$('#more').onclick = more;

// 7. lilin
holdable($('#blow'), 1600, () => {}, () => {
  pages[6].classList.add('out');
  $('#wish').textContent = 'semoga kekabul';
  [392,392,440,392,523,494].forEach((f, i) => note(f, i * .4, 1, .14));
  unlock();
});
$('#again').onclick = () => location.reload();

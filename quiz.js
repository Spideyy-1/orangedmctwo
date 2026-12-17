/* Quiz + result. Option position k maps to mood k; most picked wins, ties go to the earliest pick. */
const LOADING_MS = 1800;
async function quizPage() {
  const { getJSON, $, $$, mq } = ODMC;
  const data = await getJSON('data/quiz.json');
  const intro = $('.quiz__intro'), stage = $('.quiz__stage'), card = $('.quiz__card');
  const answers = []; let q = 0;
  const render = () => {
    const Q = data.questions[q];
    card.innerHTML = `<div class="quiz__step is-entering"><p class="quiz__count label">Question ${q + 1}/${data.questions.length}</p>
      <h3 class="quiz__q" tabindex="-1">${Q.q}</h3><div class="quiz__opts" role="radiogroup" aria-label="${Q.q}">
      ${Q.opts.map((o, k) => `<button class="opt" role="radio" aria-checked="${answers[q] === k}" data-k="${k}">${o}</button>`).join('')}</div>
      <div class="quiz__next"><button class="btn" ${answers[q] == null ? 'disabled' : ''}>${q === data.questions.length - 1 ? 'See my mood' : 'Next'}</button></div></div>`;
    const step = $('.quiz__step', card);
    requestAnimationFrame(() => requestAnimationFrame(() => step.classList.remove('is-entering')));
    $('.quiz__q', card).focus({ preventScroll: true });
    $$('.opt', card).forEach((b) => b.addEventListener('click', () => {
      answers[q] = +b.dataset.k;
      $$('.opt', card).forEach((x) => x.setAttribute('aria-checked', x === b));
      $('.quiz__next .btn', card).disabled = false;
    }));
    $('.quiz__next .btn', card).addEventListener('click', () => {
      step.classList.add('is-leaving');
      setTimeout(() => { if (++q < data.questions.length) render(); else finish(); }, mq.reduced.matches ? 0 : 500);
    });
  };
  const finish = () => {
    const count = [0, 0, 0, 0, 0]; answers.forEach((k) => count[k]++);
    const max = Math.max(...count);
    const win = answers.find((k) => count[k] === max);
    card.innerHTML = `<div class="quiz__loading" role="status"><div><p>Finding the journeys that suit you</p><div class="quiz__bar"><i></i></div></div></div>`;
    setTimeout(() => { location.href = `result.html?mood=${data.moods[win].slug}`; }, LOADING_MS);
  };
  const start = () => { intro.hidden = true; stage.hidden = false; render(); };
  $('[data-start]').addEventListener('click', () => { history.replaceState(null, '', '#start'); start(); });
  if (location.hash === '#start') start();
}

async function resultPage() {
  const { getJSON, $, DESTS, img, destUrl } = ODMC;
  const data = await getJSON('data/quiz.json');
  const slug = new URLSearchParams(location.search).get('mood');
  const m = data.moods.find((x) => x.slug === slug) || data.moods[0];
  document.title = `${m.name} | Travel Mood | Orange DMC`;
  $('[data-mood]').textContent = m.name; $('[data-desc]').textContent = m.desc; $('[data-best]').textContent = `(Best For: ${m.bestFor})`;
  const { itineraries } = await getJSON('data/itineraries.json');
  $('.cards').innerHTML = m.dests.map((s) => {
    const d = DESTS.find((x) => x.slug === s); const it = itineraries.find((i) => i.destination === s);
    const href = it ? `itineraries.html?destination=${s}&trip=${it.id}` : destUrl(s);
    return `<a class="card rv" href="${href}"><div class="media">${img(d.img, '', { sizes: '(min-width:1100px) 25vw, (min-width:768px) 33vw, 100vw', w: 640, h: 853 })}</div>
      <span class="card__place label">${d.place}, ${d.name}</span><h3 class="card__title">${it ? it.title : d.tag}</h3>
      ${it ? `<span class="link"><span>${it.duration}</span></span>` : '<span class="card__soon">Itineraries coming soon</span>'}</a>`;
  }).join('');
  const save = $('[data-save]');
  save.addEventListener('submit', (e) => { e.preventDefault(); const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(save.email.value); $('[data-save-msg]').textContent = ok ? 'Saved. We have sent your result to your inbox.' : 'Please enter a valid email address.'; });
  $('[data-share]').addEventListener('click', async () => {
    const url = location.href; const msg = $('[data-save-msg]');
    try { if (navigator.share) await navigator.share({ title: `My travel mood: ${m.name}`, url }); else { await navigator.clipboard.writeText(url); msg.textContent = 'Link copied.'; } } catch { /* user cancelled */ }
  });
  const v = $('video[data-autoplay]');
  if (v && (ODMC.mq.reduced.matches || navigator.connection?.saveData)) { v.removeAttribute('autoplay'); v.pause(); }
}

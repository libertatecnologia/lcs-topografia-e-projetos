(() => {
  const script = document.currentScript;
  const id = script.dataset.ga4?.trim() ?? '';
  const valido = /^G-[A-Z0-9]{6,20}$/.test(id);
  const pasta = new URL('../', script.src).pathname;
  const chave = 'landing-studio:cookies:v1:' + pasta;
  const en = document.documentElement.lang.startsWith('en');
  const t = en
    ? { titulo: 'Cookie preferences', texto: 'We use optional analytics cookies to understand how the site is used.', sim: 'Accept', nao: 'Reject' }
    : { titulo: 'Preferências de cookies', texto: 'Usamos cookies opcionais de análise para entender como o site é utilizado.', sim: 'Aceitar', nao: 'Recusar' };
  let escolha;
  try { escolha = localStorage.getItem(chave); } catch {}
  let carregado = false;
  let abertura;
  const painel = document.createElement('aside');
  painel.className = 'consentimento';
  painel.hidden = true;
  painel.setAttribute('aria-labelledby', 'consentimento-titulo');
  painel.innerHTML = `<div><p id="consentimento-titulo"><strong>${t.titulo}</strong></p><p>${t.texto}</p></div>
    <div class="consentimento-acoes"><button type="button" data-resposta="nao">${t.nao}</button><button type="button" data-resposta="sim">${t.sim}</button></div>`;
  document.body.append(painel);

  function iniciar() {
    if (!valido || carregado) return;
    carregado = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, { cookie_path: pasta, allow_google_signals: false, allow_ad_personalization_signals: false });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }

  function revogar() {
    if (!valido) return;
    window['ga-disable-' + id] = true;
    if (carregado) {
      for (const cookie of document.cookie.split(';')) {
        const nome = cookie.split('=')[0].trim();
        if (nome === '_ga' || nome.startsWith('_ga_')) document.cookie = nome + '=; Max-Age=0; path=' + pasta;
      }
    }
  }

  painel.addEventListener('click', (evento) => {
    const valor = evento.target.closest('[data-resposta]')?.dataset.resposta;
    if (!valor) return;
    try { localStorage.setItem(chave, valor); } catch {}
    if (valor === 'sim') {
      if (carregado && valido) window['ga-disable-' + id] = false;
      else iniciar();
    } else revogar();
    painel.hidden = true;
    if (abertura) abertura.focus();
  });

  let gatilhos = document.querySelectorAll('[data-cookies-preferencias]');
  if (!gatilhos.length && document.querySelector('footer')) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'consentimento-preferencias';
    botao.textContent = t.titulo;
    document.querySelector('footer').append(botao);
    gatilhos = [botao];
  }
  for (const botao of gatilhos) {
    botao.hidden = false;
    botao.addEventListener('click', () => {
      abertura = botao;
      painel.hidden = false;
      painel.querySelector('button').focus();
    });
  }
  if (escolha === 'sim') iniciar();
  else if (escolha !== 'nao') painel.hidden = false;
})();

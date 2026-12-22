const ingles = document.documentElement.lang === 'en';
const rotulos = ingles
 ? { abrir: 'Open menu', fechar: 'Close menu', anterior: 'Previous card', proximo: 'Next card', de: ' of ' }
 : { abrir: 'Abrir menu', fechar: 'Fechar menu', anterior: 'Cartão anterior', proximo: 'Próximo cartão', de: ' de ' };

const barra = document.querySelector('.cabecalho');
const abertura = document.querySelector('.abertura');
const observador = new IntersectionObserver(([entrada]) => {
 barra.toggleAttribute('data-rolou', !entrada.isIntersecting);
}, {threshold: .68});
observador.observe(abertura);

const menu = document.querySelector('.menu-movel');
const menuToggle = menu.querySelector('summary');
const menuPainel = menu.querySelector('.menu-painel');
const foraDoMenu = document.querySelectorAll('main, footer');

function fecharMenu(devolverFoco = false) {
 if (!menu.open) return;
 menu.open = false;
 for (const bloco of foraDoMenu) bloco.inert = false;
 if (devolverFoco) menuToggle.focus();
}

menu.addEventListener('toggle', () => {
 menuToggle.setAttribute('aria-label', menu.open ? rotulos.fechar : rotulos.abrir);
 for (const bloco of foraDoMenu) bloco.inert = menu.open;
});
menuPainel.addEventListener('click', (evento) => {
 if (evento.target === menuPainel) fecharMenu(true);
});
document.addEventListener('keydown', (evento) => {
 if (evento.key === 'Escape' && menu.open) fecharMenu(true);
});
matchMedia('(min-width: 1200px)').addEventListener('change', ({matches}) => {
 if (matches) fecharMenu();
});

const projetos = [...document.querySelectorAll('[data-projeto]')];
const galeria = document.querySelector('#cenarios');
const contador = galeria.querySelector('[data-projeto-contador]');
const reducao = matchMedia('(prefers-reduced-motion: reduce)');
let atual = 0;

function exibirProjeto(indice) {
 atual = (indice + projetos.length) % projetos.length;
 projetos.forEach((projeto, posicao) => { projeto.hidden = posicao !== atual; });
 contador.textContent = (atual + 1) + rotulos.de + projetos.length;
}

galeria.querySelector('[data-projeto-anterior]').addEventListener('click', () => exibirProjeto(atual - 1));
galeria.querySelector('[data-proximo-projeto]').addEventListener('click', () => exibirProjeto(atual + 1));
galeria.querySelector('.projetos-controles').hidden = false;

document.querySelectorAll('dialog').forEach((dialogo) => {
 dialogo.addEventListener('click', (evento) => {
  if (evento.target !== dialogo) return;
  const area = dialogo.getBoundingClientRect();
  if (evento.clientX < area.left || evento.clientX > area.right ||
      evento.clientY < area.top || evento.clientY > area.bottom) dialogo.close();
 });
});

document.addEventListener('click', (evento) => {
 const link = evento.target.closest('a');
 if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
 const abreDialogo = link.dataset.dialogo;
 const veioDoMenu = menu.contains(link);
 if (abreDialogo) {
  const dialogo = document.getElementById(abreDialogo);
  if (typeof dialogo?.showModal !== 'function') return;
  evento.preventDefault();
  fecharMenu(veioDoMenu);
  if (dialogo === galeria) exibirProjeto(Number(link.dataset.cenario ?? 0));
  dialogo.showModal();
 } else if (veioDoMenu) {
  const id = link.hash.slice(1);
  fecharMenu();
  const destino = document.getElementById(id);
  if (destino) {
   destino.tabIndex = -1;
   destino.focus({preventScroll: true});
  }
 }
});

document.querySelectorAll('[data-trilho]').forEach((controles) => {
 const trilho = document.getElementById(controles.dataset.trilho);
 const anterior = document.createElement('button');
 const proximo = document.createElement('button');
 for (const [botao, rotulo, texto] of [[anterior, rotulos.anterior, '‹'], [proximo, rotulos.proximo, '›']]) {
  botao.type = 'button';
  botao.textContent = texto;
  botao.setAttribute('aria-label', rotulo + ' · ' + trilho.getAttribute('aria-label'));
  botao.setAttribute('aria-controls', trilho.id);
 }
 controles.append(anterior, proximo);
 function atualizar() {
  const maximo = trilho.scrollWidth - trilho.clientWidth;
  controles.hidden = maximo < 2;
  anterior.disabled = trilho.scrollLeft < 2;
  proximo.disabled = trilho.scrollLeft >= maximo - 2;
 }
 function rolar(direcao) {
  const passo = trilho.children[1].offsetLeft - trilho.firstElementChild.offsetLeft;
  trilho.scrollBy({left: direcao * passo, behavior: reducao.matches ? 'instant' : 'smooth'});
 }
 anterior.addEventListener('click', () => rolar(-1));
 proximo.addEventListener('click', () => rolar(1));
 trilho.addEventListener('scroll', atualizar, {passive: true});
 new ResizeObserver(atualizar).observe(trilho);
 atualizar();
});

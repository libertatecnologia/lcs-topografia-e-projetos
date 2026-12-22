const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');

if (!movimentoReduzido.matches) {
 const revelar = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
   if (!entrada.isIntersecting) continue;
   entrada.target.animate([
    { transform: 'translateY(10px)', opacity: .84 },
    { transform: 'translateY(0)', opacity: 1 }
   ], {duration: 360, easing: 'ease-out'});
   revelar.unobserve(entrada.target);
  }
 }, {threshold: .25});
 document.querySelectorAll('.cabecalho-secao, .sobre-texto, .contato-texto').forEach((bloco) => revelar.observe(bloco));
 movimentoReduzido.addEventListener('change', ({matches}) => {
  if (matches) {
   revelar.disconnect();
   for (const animacao of document.getAnimations()) animacao.cancel();
  }
 });
}

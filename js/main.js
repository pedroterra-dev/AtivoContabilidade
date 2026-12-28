/* ==========================================================
   ATIVO CONTABILIDADE · main.js

   ÍNDICE
   1. Configurações (WhatsApp, Instagram, Facebook)
   2. Links de WhatsApp, Facebook e Instagram
   3. Barra do topo e menu do celular
   4. Envio do formulário
   5. Animação ao rolar
   6. Números do topo contando de zero
   7. Máscara do telefone
   ========================================================== */
/* ==========================================================
   1. CONFIGURAÇÕES  (é o que você mais vai querer trocar)
   ========================================================== */
/* Coloque aqui o WhatsApp da empresa: 55 + DDD + número, sem espaços. Ex.: 5544999999999 */
var NUMERO = "554430196237";
var MENSAGEM = "Olá, vim pelo site e gostaria de uma conversa.";
/* Instagram da empresa: só o nome de usuário, sem @. Ex.: ativocontabilidade */
var INSTAGRAM = "ativo.contabilidade.cia";
var FACEBOOK = "ativo.contabilidade.cia";

/* ==========================================================
   2. LINKS DE WHATSAPP, FACEBOOK E INSTAGRAM
   ========================================================== */
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
  var texto = a.dataset.msg || MENSAGEM;
  a.href = "https://wa.me/" + NUMERO;
  a.addEventListener('click', function (e) {
    e.preventDefault();
    window.open("https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  });
});
document.querySelectorAll('a[data-facebook]').forEach(function (a) {
  a.href = "https://facebook.com/" + FACEBOOK;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll('a[data-instagram]').forEach(function (a) {
  a.href = "https://instagram.com/" + INSTAGRAM;
  a.target = "_blank";
  a.rel = "noopener";
});

/* ==========================================================
   3. BARRA DO TOPO E MENU DO CELULAR
   ========================================================== */
(function () {
  var barra = document.getElementById('topbar');
  var botao = document.getElementById('abre-menu');
  if (!barra || !botao) return;
  var temFoto = barra.classList.contains('transparente');

  function pinta() {
    if (!temFoto) return;
    /* transparente só no começo da página e com o menu fechado */
    barra.classList.toggle('transparente', window.scrollY < 40 && !barra.classList.contains('aberto'));
  }
  function menu(abrir) {
    barra.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    pinta();
  }
  botao.addEventListener('click', function () { menu(!barra.classList.contains('aberto')); });
  barra.querySelectorAll('nav a, .brand').forEach(function (a) {
    a.addEventListener('click', function () { menu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && barra.classList.contains('aberto')) { menu(false); botao.focus(); }
  });
  window.matchMedia('(min-width: 1021px)').addEventListener('change', function () { menu(false); });
  window.addEventListener('scroll', pinta, { passive: true });
  pinta();
})();

/* ==========================================================
   4. ENVIO DO FORMULÁRIO
   ========================================================== */
(function () {
  var form = document.getElementById('form-contato');
  if (!form) return;
  var aviso = document.getElementById('msg-form');
  var botao = form.querySelector('button[type="submit"]');
  var opcoes = form.querySelectorAll('input[name="assunto"]');

  /* exige pelo menos um assunto marcado */
  function confereAssunto() {
    var marcado = form.querySelector('input[name="assunto"]:checked');
    opcoes[0].setCustomValidity(marcado ? '' : 'Marque pelo menos uma opção.');
  }
  opcoes.forEach(function (o) { o.addEventListener('change', confereAssunto); });
  confereAssunto();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var dados = new FormData(form);
    /* junta os assuntos marcados em um campo só, para chegar completo no e-mail */
    dados.set('assunto', dados.getAll('assunto').join(', '));
    botao.disabled = true;
    botao.textContent = 'Enviando...';
    aviso.textContent = '';
    fetch(form.action, { method: 'POST', headers: { 'Accept': 'application/json' }, body: dados })
      .then(function (r) { return r.json(); })
      .then(function (resposta) {
        if (!resposta.success) throw new Error();
        form.reset();
        confereAssunto();
        aviso.textContent = 'Mensagem enviada! Em breve entraremos em contato.';
      })
      .catch(function () {
        aviso.textContent = 'Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.';
      })
      .finally(function () {
        botao.disabled = false;
        botao.textContent = 'Enviar mensagem';
      });
  });
})();

/* ==========================================================
   5. ANIMAÇÃO AO ROLAR (cada bloco sobe de leve ao aparecer)
   ========================================================== */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var itens = document.querySelectorAll('.cab, .card, .tbl, #situacoes .vidro, .plan, .faq, .contato-form, .rodape > div');
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      observador.unobserve(e.target);
      e.target.classList.add('visivel');
      /* depois tira as classes, para não atrapalhar o efeito de passar o mouse */
      setTimeout(function () { e.target.classList.remove('revela', 'visivel'); }, 800);
    });
  }, { threshold: 0.08 });
  itens.forEach(function (el) { el.classList.add('revela'); observador.observe(el); });
})();

/* ==========================================================
   6. NÚMEROS DO TOPO CONTANDO DE ZERO
   Anima os números dentro de ".stats b" (ex.: "+30 anos", "+100")
   ========================================================== */
(function () {
  var caixa = document.querySelector('.stats');
  if (!caixa) return;

  var itens = [];
  caixa.querySelectorAll('b').forEach(function (b) {
    var achado = b.textContent.match(/\d+/);
    if (!achado) return;                       /* sem número: não anima */
    itens.push({
      el: b,
      texto: b.textContent,                    /* texto original, ex.: "+30 anos" */
      achado: achado[0],                       /* o número dentro dele, ex.: "30" */
      alvo: parseInt(achado[0], 10)
    });
  });
  if (!itens.length) return;

  /* quem desativou animações, ou navegador antigo: mantém os números prontos */
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var DURACAO = 1500;                          /* em milissegundos */

  function anima(item) {
    var inicio = null;
    item.el.textContent = item.texto.replace(item.achado, '0');
    function passo(t) {
      if (!inicio) inicio = t;
      var p = Math.min((t - inicio) / DURACAO, 1);
      var suave = 1 - Math.pow(1 - p, 3);      /* começa rápido e termina devagar */
      item.el.textContent = item.texto.replace(item.achado, Math.round(item.alvo * suave));
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      observador.unobserve(e.target);          /* conta só uma vez */
      itens.forEach(anima);
    });
  }, { threshold: 0.4 });

  observador.observe(caixa);
})();

/* ==========================================================
   7. MÁSCARA DO TELEFONE NO FORMULÁRIO  →  (44) 99999-9999
   ========================================================== */
(function () {
  var campo = document.getElementById('telefone');
  if (!campo) return;

  campo.maxLength = 15;            /* tamanho de "(44) 99999-9999" */
  campo.placeholder = '(44) 99999-9999';

  function formata(valor) {
    var d = valor.replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);  /* colou com +55 */
    d = d.slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  campo.addEventListener('input', function () {
    campo.value = formata(campo.value);
    var digitos = campo.value.replace(/\D/g, '').length;
    /* exige DDD + número (fixo com 10 dígitos ou celular com 11) */
    campo.setCustomValidity(digitos > 0 && digitos < 10 ? 'Digite o telefone com DDD. Ex.: (44) 99999-9999' : '');
  });
})();

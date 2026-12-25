/* ============================================================
   BINELLI COMÉRCIO DE ARTIGOS PARA TAPEÇARIA LTDA
   script.js — Interatividade, animações e validação
   ============================================================ */

'use strict';

/* ===== UTILITÁRIOS ===== */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

/* ===== INICIALIZAÇÃO ===== */
document.addEventListener('DOMContentLoaded', () => {
  initAnoAtual();
  initHeaderScroll();
  initMenuMobile();
  initScrollSuave();
  initLinkAtivo();
  initContadoresAnimados();
  initRevealOnScroll();
  initBackToTop();
  initFormularioContato();
  initMascaraTelefone();
});

/* ===== 1. ANO ATUAL NO FOOTER ===== */
function initAnoAtual() {
  const anoEl = $('#anoAtual');
  if (anoEl) {
    anoEl.textContent = new Date().getFullYear();
  }
}

/* ===== 2. HEADER COM EFEITO AO ROLAR ===== */
function initHeaderScroll() {
  const header = $('#header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ===== 3. MENU MOBILE ===== */
function initMenuMobile() {
  const toggle = $('#menuToggle');
  const nav = $('#nav');
  if (!toggle || !nav) return;

  const toggleIcon = toggle.querySelector('i');

  const fecharMenu = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    if (toggleIcon) {
      toggleIcon.classList.remove('fa-times');
      toggleIcon.classList.add('fa-bars');
    }
  };

  const abrirMenu = () => {
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    if (toggleIcon) {
      toggleIcon.classList.remove('fa-bars');
      toggleIcon.classList.add('fa-times');
    }
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (nav.classList.contains('open')) {
      fecharMenu();
    } else {
      abrirMenu();
    }
  });

  // Fecha o menu ao clicar em um link
  $$('.nav-link', nav).forEach((link) => {
    link.addEventListener('click', fecharMenu);
  });

  // Fecha o menu ao clicar fora
  document.addEventListener('click', (e) => {
    if (
      nav.classList.contains('open') &&
      !nav.contains(e.target) &&
      !toggle.contains(e.target)
    ) {
      fecharMenu();
    }
  });

  // Fecha o menu ao pressionar ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      fecharMenu();
    }
  });

  // Fecha o menu ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && nav.classList.contains('open')) {
      fecharMenu();
    }
  });
}

/* ===== 4. SCROLL SUAVE (fallback para navegadores sem scroll-behavior) ===== */
function initScrollSuave() {
  const suportaScrollBehavior = 'scrollBehavior' in document.documentElement.style;
  if (suportaScrollBehavior) return;

  const header = $('#header');
  const offset = header ? header.offsetHeight : 80;

  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const alvo = document.querySelector(href);
      if (!alvo) return;

      e.preventDefault();
      const topo = alvo.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: topo, behavior: 'smooth' });
    });
  });
}

/* ===== 5. LINK ATIVO CONFORME SEÇÃO VISÍVEL ===== */
function initLinkAtivo() {
  const links = $$('.nav-link');
  const secoes = links
    .map((link) => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  if (!secoes.length) return;

  const header = $('#header');
  const offset = header ? header.offsetHeight + 20 : 100;

  const atualizarAtivo = () => {
    const scrollPos = window.scrollY + offset;
    let secaoAtiva = secoes[0];

    for (const secao of secoes) {
      if (secao.offsetTop <= scrollPos) {
        secaoAtiva = secao;
      }
    }

    // Caso esteja no final da página, ativa a última seção
    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2
    ) {
      secaoAtiva = secoes[secoes.length - 1];
    }

    links.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle(
        'active',
        secaoAtiva && href === `#${secaoAtiva.id}`
      );
    });
  };

  let agendado = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!agendado) {
        window.requestAnimationFrame(() => {
          atualizarAtivo();
          agendado = false;
        });
        agendado = true;
      }
    },
    { passive: true }
  );

  atualizarAtivo();
}

/* ===== 6. CONTADORES ANIMADOS ===== */
function initContadoresAnimados() {
  const contadores = $$('.stat-number');
  if (!contadores.length) return;

  const animar = (el) => {
    const alvo = parseInt(el.dataset.count, 10) || 0;
    const duracao = 1800;
    const inicio = performance.now();

    const easing = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic

    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracao, 1);
      const valor = Math.round(easing(progresso) * alvo);
      el.textContent = valor;

      if (progresso < 1) {
        requestAnimationFrame(passo);
      } else {
        el.textContent = alvo;
      }
    };

    requestAnimationFrame(passo);
  };

  if (!('IntersectionObserver' in window)) {
    contadores.forEach(animar);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animar(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  contadores.forEach((c) => observer.observe(c));
}

/* ===== 7. REVELAÇÃO AO ROLAR ===== */
function initRevealOnScroll() {
  // Aplica classe reveal aos elementos das seções
  const seletores = [
    '.section-header',
    '.sobre-text',
    '.sobre-card',
    '.produto-card',
    '.diferencial-item',
    '.info-card',
    '.contato-form',
    '.privacidade-block',
  ];

  const elementos = $$(seletores.join(','));
  if (!elementos.length) return;

  elementos.forEach((el, i) => {
    el.classList.add('reveal');
    // Pequeno atraso escalonado para grid
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 70}ms`;
  });

  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('active'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  elementos.forEach((el) => observer.observe(el));
}

/* ===== 8. BOTÃO VOLTAR AO TOPO ===== */
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  const toggle = () => {
    if (window.scrollY > 500) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  };

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===== 9. FORMULÁRIO DE CONTATO ===== */
function initFormularioContato() {
  const form = $('#contatoForm');
  const feedback = $('#formFeedback');
  if (!form || !feedback) return;

  const mostrarFeedback = (mensagem, tipo) => {
    feedback.textContent = mensagem;
    feedback.className = `form-feedback ${tipo}`;
  };

  const limparFeedback = () => {
    feedback.className = 'form-feedback';
    feedback.textContent = '';
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    limparFeedback();

    const nome = $('#nome').value.trim();
    const email = $('#email').value.trim();
    const telefone = $('#telefone').value.trim();
    const mensagem = $('#mensagem').value.trim();

    // Validações
    if (nome.length < 3) {
      mostrarFeedback('Por favor, informe seu nome completo (mínimo 3 caracteres).', 'error');
      $('#nome').focus();
      return;
    }

    if (!validarEmail(email)) {
      mostrarFeedback('Por favor, informe um e-mail válido.', 'error');
      $('#email').focus();
      return;
    }

    if (telefone && !validarTelefone(telefone)) {
      mostrarFeedback('Telefone inválido. Use o formato (11) 99999-9999.', 'error');
      $('#telefone').focus();
      return;
    }

    if (mensagem.length < 10) {
      mostrarFeedback('Sua mensagem deve ter pelo menos 10 caracteres.', 'error');
      $('#mensagem').focus();
      return;
    }

    // Simula envio (aqui você pode integrar com backend/email)
    const botao = form.querySelector('button[type="submit"]');
    const textoOriginal = botao.innerHTML;
    botao.disabled = true;
    botao.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';

    setTimeout(() => {
      mostrarFeedback(
        `Obrigado, ${nome.split(' ')[0]}! Sua mensagem foi enviada com sucesso. Entraremos em contato em breve.`,
        'success'
      );
      form.reset();
      botao.disabled = false;
      botao.innerHTML = textoOriginal;

      // Remove o feedback após alguns segundos
      setTimeout(limparFeedback, 8000);
    }, 1400);
  });
}

/* ===== 10. MÁSCARA DE TELEFONE ===== */
function initMascaraTelefone() {
  const input = $('#telefone');
  if (!input) return;

  input.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');

    if (v.length > 11) v = v.slice(0, 11);

    if (v.length <= 2) {
      e.target.value = v.length ? `(${v}` : '';
    } else if (v.length <= 6) {
      e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    } else if (v.length <= 10) {
      e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
    } else {
      e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    }
  });

  input.addEventListener('keydown', (e) => {
    // Permite apenas números, parênteses, espaço, hífen e teclas de controle
    const permitido = /[0-9()\-\s]|Backspace|Delete|Tab|ArrowLeft|ArrowRight|Home|End/;
    if (e.key.length === 1 && !permitido.test(e.key)) {
      e.preventDefault();
    }
  });
}

/* ===== FUNÇÕES AUXILIARES ===== */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return regex.test(email);
}

function validarTelefone(telefone) {
  const numeros = telefone.replace(/\D/g, '');
  return numeros.length === 10 || numeros.length === 11;
}

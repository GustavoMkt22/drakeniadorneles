// ===== Menu Mobile =====
const hamb = document.getElementById('hamb');
const menu = document.getElementById('menu');

function toggleMenu() {
  const isExpanded = menu.classList.toggle('show');
  hamb.setAttribute('aria-expanded', isExpanded);
  hamb.setAttribute('aria-label', isExpanded ? 'Fechar menu' : 'Abrir menu');
}

if (hamb && menu) {
  hamb.addEventListener('click', toggleMenu);
  
  // [Refatorado] Fechar menu ao clicar no link
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('show')) {
        toggleMenu();
      }
    });
  });
}

// ===== [Refatorado] Função de Carrossel Genérica =====
function initCarousel(carouselId, dotsContainerId = null, config = {}) {
  const root = document.getElementById(carouselId);
  if (!root) return;
  
  const track = root.querySelector('.carousel-track');
  if (!track) return;
  
  const slides = [...track.children];
  if (slides.length === 0) return;
  
  // Se um container de dots externo foi fornecido, use-o.
  // Senão, procure por .carousel-dots dentro do root.
  let dotsWrap = dotsContainerId ? document.getElementById(dotsContainerId) : root.querySelector('.carousel-dots');
  
  if (!dotsWrap) {
    console.warn(`Carousel (${carouselId}): Dots container not found.`);
    // Cria um container de dots dinâmico se não for encontrado
    dotsWrap = document.createElement('div');
    dotsWrap.className = 'carousel-dots';
    root.appendChild(dotsWrap);
  }
  
  const options = {
    interval: config.interval || 4000,
    auto: config.auto !== false, // Auto-play por padrão
    slideGap: config.slideGap || 0
  };

  let dots = [];
  let i = 0;
  let timer;
  
  // 1. Criar Dots
  slides.forEach((_, index) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Ir para o slide ${index + 1}`);
    b.addEventListener('click', () => go(index));
    dotsWrap.appendChild(b);
    dots.push(b);
  });

  // 2. Funções de Controle
  function getSlideWidth() {
    // Usa a largura do wrapper (root) como base
    return root.clientWidth;
  }

  function go(index) {
    i = (index + slides.length) % slides.length;
    const slideWidth = getSlideWidth();
    // [Refatorado] Cálculo de offset inclui o gap
    const offset = (i * slideWidth) + (i * options.slideGap);
    track.style.transform = `translateX(-${offset}px)`;
    
    dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    
    if (options.auto) {
      start(); // Reinicia o timer a cada navegação manual
    }
  }
  
  function start() {
    stop();
    timer = setInterval(() => go(i + 1), options.interval);
  }
  
  function stop() {
    if (timer) clearInterval(timer);
  }

  // 3. Event Listeners
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', () => { if(options.auto) start(); });
  
  // [Refatorado] Recalcular ao redimensionar
  window.addEventListener('resize', () => {
    const slideWidth = getSlideWidth();
    const offset = (i * slideWidth) + (i * options.slideGap);
    track.style.transform = `translateX(-${offset}px)`;
  }, { passive: true });
  
  // 4. Iniciar
  go(0);
  if(options.auto) start();
}

// Inicializa os carrosséis
initCarousel('about-carousel');

// [Refatorado] Carrossel de Depoimentos com gap
initCarousel('testi-carousel', 'testi-dots-container', {
  interval: 5000,
  slideGap: 16 // O gap definido no CSS
});

// ===== Botão flutuante 2-cliques =====
(function() {
  const btn = document.getElementById('waFloat');
  if (!btn) return;
  
  let collapseTimer;
  
  btn.addEventListener('click', function(e) {
    // Detecta se é um dispositivo touch
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Se não for touch, o hover já funciona, então o link vai direto
    if (!isTouch) return;

    const expanded = btn.classList.contains('expanded');
    
    if (!expanded) {
      e.preventDefault(); // 1º toque: não abre o link
      btn.classList.add('expanded'); // só expande
      
      // Recolher depois de 5s se não clicarem de novo
      clearTimeout(collapseTimer);
      collapseTimer = setTimeout(() => btn.classList.remove('expanded'), 5000);
    }
    // Se já estiver 'expanded', o clique (2º toque) segue o href normalmente.
  });
})();


// ===== [NOVO] Lógica do Modal de Artigos =====
(function() {
  const modalOverlay = document.getElementById('article-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalText = document.getElementById('modal-text');
  const modalImage = document.getElementById('modal-image');
  const readMoreLinks = document.querySelectorAll('.blog-card__readmore');

  if (!modalOverlay || !modalClose || !modalTitle || !modalText || !modalImage || readMoreLinks.length === 0) {
    return;
  }

  function openModal(card) {
    const title = card.dataset.titulo;
    const text = card.dataset.texto;
    const imgSrc = card.dataset.imagemSrc;

    modalTitle.textContent = title;
    modalText.innerHTML = text; // Usamos innerHTML para renderizar as tags <p> e <strong>
    modalImage.src = imgSrc;
    modalImage.alt = title; // Boa prática de A11y

    modalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden'; // Trava o scroll do fundo
  }

  function closeModal() {
    modalOverlay.classList.remove('show');
    document.body.style.overflow = ''; // Libera o scroll
  }

  // Abrir modal ao clicar em "Ler mais"
  readMoreLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const card = this.closest('.blog-card');
      if (card) {
        openModal(card);
      }
    });
  });

  // Fechar modal no botão 'X'
  modalClose.addEventListener('click', closeModal);

  // Fechar modal ao clicar fora (no overlay)
  modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // Fechar modal com a tecla 'Escape'
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('show')) {
      closeModal();
    }
  });

})();
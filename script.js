document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.getElementById('navToggle');
  var navMobile = document.getElementById('navMobile');

  if (navToggle && navMobile) {
    navToggle.addEventListener('click', function () {
      navMobile.classList.toggle('open');
      navToggle.innerHTML = navMobile.classList.contains('open')
        ? '<svg class="icon" viewBox="0 0 24 24" width="28" height="28"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
        : '<svg class="icon" viewBox="0 0 24 24" width="28" height="28"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    });

    navMobile.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMobile.classList.remove('open');
        navToggle.innerHTML = '<svg class="icon" viewBox="0 0 24 24" width="28" height="28"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
      });
    });
  }

  var yearEl = document.getElementById('copyrightYear');
  if (yearEl) {
    yearEl.textContent = '© ' + new Date().getFullYear() + ' DLAR Distribuidora Alimentícia. Todos os direitos reservados.';
  }

  // Abas do catálogo
  var tabs = document.querySelectorAll('.catalog-tab');
  var panels = document.querySelectorAll('.catalog-panel');

  function activateTab(target) {
    tabs.forEach(function (t) {
      var isActive = t.getAttribute('data-tab') === target;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-panel') !== target;
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateTab(tab.getAttribute('data-tab'));
    });
  });

  // Botões "Ver itens da cesta" nos cards: ativam a aba e rolam até o catálogo
  document.querySelectorAll('[data-open-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.getAttribute('data-open-tab'));
      var catalogo = document.getElementById('catalogo');
      if (catalogo) {
        catalogo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Sombra do header ao rolar
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reveal ao rolar
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll(
      '.section-header, .cestas-grid .cesta-card, .vantagens-grid .vantagem-card, ' +
      '.catalog-tabs, .catalog-panel:not([hidden]), .catalog-bonus, .catalog-avisos, ' +
      '.sobre-media, .sobre-content, .sobre-list li, .contato-cards .contato-card, ' +
      '.contato-extra, .cta-band-inner, .trabalhe-intro, .trabalhe-form'
    );

    revealEls.forEach(function (el) {
      el.classList.add('reveal');
    });

    document.querySelectorAll('.cestas-grid, .vantagens-grid, .contato-cards, .sobre-list').forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (child, i) {
        child.style.setProperty('--reveal-delay', (i * 0.08) + 's');
      });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
  // Trabalhe conosco: máscaras e envio pelo WhatsApp
  var tcForm = document.getElementById('trabalheForm');
  if (tcForm) {
    var tcStatus = document.getElementById('trabalheStatus');
    var tcTel = document.getElementById('tc-telefone');
    var tcPret = document.getElementById('tc-pretensao');

    tcTel.addEventListener('input', function () {
      var d = tcTel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 6) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(d.length - 4);
      tcTel.value = out;
    });

    tcPret.addEventListener('input', function () {
      var d = tcPret.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
      if (!d) { tcPret.value = ''; return; }
      while (d.length < 3) d = '0' + d;
      var inteiro = d.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      tcPret.value = 'R$ ' + inteiro + ',' + d.slice(-2);
    });

    tcForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalido = null;
      tcForm.querySelectorAll('input[required]').forEach(function (inp) {
        var ok = inp.value.trim() !== '';
        if (inp === tcTel) ok = inp.value.replace(/\D/g, '').length >= 10;
        inp.classList.toggle('invalid', !ok);
        if (!ok && !invalido) invalido = inp;
      });
      if (invalido) {
        tcStatus.className = 'form-status erro';
        tcStatus.textContent = 'Preencha todos os campos (telefone com DDD).';
        invalido.focus();
        return;
      }

      var v = function (id) { return document.getElementById(id).value.trim(); };
      var msg = 'Olá! Quero trabalhar na D\'LAR. Segue meu cadastro:\n\n' +
        '*Nome:* ' + v('tc-nome') + '\n' +
        '*Telefone:* ' + v('tc-telefone') + '\n' +
        '*Endereço:* ' + v('tc-endereco') + '\n' +
        '*Ramo de atividade:* ' + v('tc-ramo') + '\n' +
        '*Pretensão salarial:* ' + v('tc-pretensao');

      window.open('https://wa.me/5511986272764?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      tcStatus.className = 'form-status ok';
      tcStatus.textContent = 'Abrimos o WhatsApp com seus dados. É só tocar em enviar na conversa.';
    });

    tcForm.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () { inp.classList.remove('invalid'); });
    });
  }
});

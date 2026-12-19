(function () {
  'use strict';

  var cfg = window.CM_CONFIG || {};
  var NEW_TAB_TEXT = ' (se abre en una pestaña nueva)';
  var TIPO_LABELS = {
    plaza: 'Plaza',
    feria: 'Feria',
    evento: 'Evento',
    privado: 'Evento privado'
  };

  function sanitizePhone(phone) {
    return String(phone || '').replace(/[^\d]/g, '');
  }

  function buildWaLink(msg) {
    var num = sanitizePhone(cfg.whatsapp) || '5492923422060';
    var base = 'https://wa.me/' + num;
    return msg ? base + '?text=' + encodeURIComponent(msg) : base;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Íconos decorativos: fuera del árbol de accesibilidad (1.1.1)
  function ico(emoji) {
    return '<span aria-hidden="true">' + emoji + '</span>';
  }

  function sr(text) {
    return '<span class="sr-only">' + escapeHtml(text) + '</span>';
  }

  // G201: aviso programático de apertura en pestaña nueva
  function markNewTabLinks(root) {
    (root || document).querySelectorAll('a[target="_blank"]').forEach(function (a) {
      if (a.getAttribute('data-newtab') === '1') return;
      a.setAttribute('data-newtab', '1');
      var rel = a.getAttribute('rel') || '';
      if (rel.indexOf('noopener') === -1) a.setAttribute('rel', (rel + ' noopener').trim());
      if (a.hasAttribute('aria-label')) {
        a.setAttribute('aria-label', a.getAttribute('aria-label') + NEW_TAB_TEXT);
      } else {
        var s = document.createElement('span');
        s.className = 'sr-only';
        s.textContent = NEW_TAB_TEXT;
        a.appendChild(s);
      }
    });
  }

  /* ---------- Menú de navegación (patrón disclosure de APG) ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');
  var header = document.querySelector('.site-header');
  var desktopMq = window.matchMedia('(min-width: 860px)');

  function isNavOpen() {
    return navToggle && navToggle.getAttribute('aria-expanded') === 'true';
  }

  function setNav(open, returnFocus) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open && returnFocus) navToggle.focus();
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      setNav(!isNavOpen(), false);
    });

    // Escape cierra y devuelve el foco al botón (2.1.1 / 2.1.2)
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && isNavOpen() && !desktopMq.matches) {
        setNav(false, true);
      }
    });

    // Al activar un enlace en móvil se cierra el panel
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a') && !desktopMq.matches) setNav(false, false);
    });

    // 2.4.11: si el foco sale del header con el panel abierto, se cierra
    // para que el panel superpuesto no oculte el elemento enfocado.
    if (header) {
      header.addEventListener('focusout', function (e) {
        if (isNavOpen() && !desktopMq.matches && e.relatedTarget && !header.contains(e.relatedTarget)) {
          setNav(false, false);
        }
      });
    }

    desktopMq.addEventListener('change', function () {
      setNav(false, false);
    });
  }

  /* ---------- Links dinámicos de contacto ---------- */
  document.querySelectorAll('[data-wa-link]').forEach(function (el) {
    var msg = el.getAttribute('data-wa-msg') || '¡Hola Cubanitos Magnéticos! Quiero hacer una consulta.';
    el.setAttribute('href', buildWaLink(msg));
  });

  document.querySelectorAll('[data-ig-link]').forEach(function (el) {
    if (cfg.instagramUrl) el.setAttribute('href', cfg.instagramUrl);
  });

  document.querySelectorAll('[data-fb-link]').forEach(function (el) {
    if (cfg.facebookUrl) el.setAttribute('href', cfg.facebookUrl);
  });

  document.querySelectorAll('[data-wa-channel]').forEach(function (el) {
    el.setAttribute('href', cfg.whatsappChannelUrl ||
      buildWaLink('¡Hola! Quiero sumarme al Club Magnético para enterarme dónde va a estar el carrito.'));
  });

  /* ---------- Tarjeta de parada (compartida con promo.js) ---------- */
  var stopCounter = 0;

  function renderStopCard(parada) {
    stopCounter += 1;
    var id = 'parada-' + stopCounter;
    var fechaLarga = window.CMAgenda.formatFechaLarga(parada.fecha);
    var lugarCompleto = [parada.direccion, parada.ciudad].filter(Boolean).join(', ');
    var tipoLabel = TIPO_LABELS[parada.tipo] || 'Parada';

    var tags = '<div class="card-tags">' +
      (parada.enCurso
        ? '<p class="card-tag card-tag--live" style="margin:0;">' + ico('● ') + 'Ahora en vivo</p>'
        : '<p class="card-tag" style="margin:0;">' + escapeHtml(tipoLabel) + '</p>') +
      (parada.ejemplo ? '<p class="card-tag card-tag--sample" style="margin:0;">Ejemplo</p>' : '') +
      '</div>';

    var html =
      '<h3 id="' + id + '">' + escapeHtml(parada.lugar) + '</h3>' +
      tags +
      '<dl class="card-meta">' +
        '<div><dt>' + ico('📅') + sr('Fecha') + '</dt><dd>' + escapeHtml(fechaLarga) + '</dd></div>' +
        '<div><dt>' + ico('🕒') + sr('Horario') + '</dt><dd>de ' + escapeHtml(parada.inicio) + ' a ' + escapeHtml(parada.fin) + '</dd></div>' +
        '<div><dt>' + ico('📍') + sr('Ubicación') + '</dt><dd>' + escapeHtml(lugarCompleto) + '</dd></div>' +
      '</dl>' +
      (parada.nota ? '<p>' + escapeHtml(parada.nota) + '</p>' : '') +
      '<div class="card-actions">' +
        '<a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="' + escapeHtml(window.CMAgenda.getMapsUrl(parada)) + '">' +
          'Cómo llegar' + sr(' a ' + parada.lugar) +
        '</a>' +
        '<button type="button" class="btn btn-white btn-sm js-add-ics">' +
          'Agendar' + sr(' la parada en ' + parada.lugar + ', ' + fechaLarga) +
        '</button>' +
      '</div>';

    var card = document.createElement('article');
    card.className = 'card' + (parada.enCurso ? ' card--highlight' : '');
    card.setAttribute('aria-labelledby', id);
    card.innerHTML = html;

    var icsBtn = card.querySelector('.js-add-ics');
    icsBtn.addEventListener('click', function () {
      window.CMAgenda.downloadIcs(parada);
    });
    markNewTabLinks(card);
    return card;
  }

  /* ---------- Home: próximas paradas ---------- */
  var stopsContainer = document.getElementById('home-stops-grid');
  var stopsNotice = document.getElementById('home-stops-notice');
  var stopsStatus = document.getElementById('home-stops-status');
  var heroStatus = document.getElementById('hero-status-pill');

  if (stopsContainer && window.CMAgenda) {
    window.CMAgenda.loadAgenda().then(function (data) {
      if (heroStatus) {
        if (data.enCurso) {
          heroStatus.textContent = 'Ahora en: ' + data.enCurso.lugar;
        } else if (data.futuras.length > 0) {
          heroStatus.textContent = 'Próxima parada: ' + window.CMAgenda.formatFechaCorta(data.futuras[0].fecha);
        } else {
          heroStatus.textContent = '¡Consultanos por próximas fechas!';
        }
      }

      if (stopsNotice) stopsNotice.hidden = !data.soloEjemplo;

      var top3 = data.futuras.slice(0, 3);
      stopsContainer.innerHTML = '';

      if (!top3.length) {
        stopsContainer.innerHTML = '<div class="card"><h3>Próximamente nuevas fechas</h3><p>Seguinos en <a class="inline-link" href="' + escapeHtml(cfg.instagramUrl || 'https://www.instagram.com/anabelfoissac/') + '" target="_blank" rel="noopener">Instagram</a> o escribinos por <a class="inline-link" href="' + escapeHtml(buildWaLink('¡Hola Cubanitos Magnéticos! ¿Dónde van a estar esta semana?')) + '" target="_blank" rel="noopener">WhatsApp</a> para saber dónde estacionamos esta semana.</p></div>';
        markNewTabLinks(stopsContainer);
      } else {
        top3.forEach(function (p) {
          stopsContainer.appendChild(renderStopCard(p));
        });
      }

      stopsContainer.setAttribute('aria-busy', 'false');
      if (stopsStatus) {
        stopsStatus.textContent = top3.length
          ? 'Agenda cargada: ' + top3.length + ' próximas paradas.'
          : 'No hay paradas programadas por el momento.';
      }
    });
  }

  /* ---------- Home: sabores ---------- */
  var flavorsContainer = document.getElementById('home-flavors-grid');
  if (flavorsContainer && Array.isArray(cfg.sabores)) {
    flavorsContainer.innerHTML = cfg.sabores.map(function (s) {
      return '<article class="card">' +
        '<div class="flavor-icon" aria-hidden="true">' + escapeHtml(s.emoji || '🍫') + '</div>' +
        '<h3>' + escapeHtml(s.nombre) + '</h3>' +
        '<p>' + escapeHtml(s.descripcion) + '</p>' +
        '<p class="price-badge">' + escapeHtml(s.precio || 'Consultar precio en el carrito') + '</p>' +
        '</article>';
    }).join('');
  }

  /* ---------- Home: teaser de paquetes ---------- */
  var homePackages = document.getElementById('home-packages-grid');
  if (homePackages && Array.isArray(cfg.paquetes)) {
    homePackages.innerHTML = cfg.paquetes.map(function (p, idx) {
      return '<article class="card' + (idx === 1 ? ' card--highlight' : '') + '" aria-labelledby="pkg-home-' + escapeHtml(p.id) + '">' +
        '<h3 id="pkg-home-' + escapeHtml(p.id) + '">' + escapeHtml(p.nombre) + '</h3>' +
        '<p class="card-tag" style="margin:0;">' + escapeHtml(p.invitados) + '</p>' +
        '<p>' + escapeHtml(p.descripcion) + '</p>' +
        '<p class="price-badge">' + escapeHtml(p.precio) + '</p>' +
        '<div class="card-actions">' +
          '<a class="btn btn-primary btn-sm" href="eventos.html?paquete=' + encodeURIComponent(p.id) + '#reservar">' +
            'Consultar este paquete' + sr(': ' + p.nombre) +
          '</a>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  markNewTabLinks(document);

  window.CMUtils = {
    buildWaLink: buildWaLink,
    escapeHtml: escapeHtml,
    ico: ico,
    sr: sr,
    renderStopCard: renderStopCard,
    markNewTabLinks: markNewTabLinks,
    prefersReducedMotion: function () {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  };
})();

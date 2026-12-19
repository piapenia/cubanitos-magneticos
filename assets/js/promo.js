(function () {
  'use strict';

  var cfg = window.CM_CONFIG || {};
  var U = window.CMUtils;
  var esc = U.escapeHtml;

  var promos = Array.isArray(cfg.promos) && cfg.promos.length ? cfg.promos : [];
  var wheelDisc = document.getElementById('wheel-disc');
  var prizesGrid = document.getElementById('promo-prizes-grid');
  var stopsList = document.getElementById('promo-stops-list');
  var verifierSection = document.getElementById('coupon-verifier-section');
  var verifierForm = document.getElementById('coupon-verifier-form');
  var verifierInput = document.getElementById('coupon-code-input');
  var verifierResult = document.getElementById('coupon-verifier-result');

  // 1. Vista ilustrativa estática de la ruleta física (sin sorteo modificable en el navegador)
  if (wheelDisc && promos.length) {
    var sliceDeg = 360 / promos.length;
    var gradStops = promos.map(function (p, i) {
      var start = (i * sliceDeg).toFixed(2) + 'deg';
      var end = ((i + 1) * sliceDeg).toFixed(2) + 'deg';
      var col = p.color || (i % 2 === 0 ? '#FFC61A' : '#5CC8F5');
      return col + ' ' + start + ' ' + end;
    }).join(', ');
    wheelDisc.style.background = 'conic-gradient(' + gradStops + ')';

    promos.forEach(function (p, i) {
      var label = document.createElement('div');
      var angle = i * sliceDeg + sliceDeg / 2;
      label.style.position = 'absolute';
      label.style.left = '50%';
      label.style.top = '50%';
      label.style.width = '38%';
      label.style.transformOrigin = '0 0';
      label.style.transform = 'rotate(' + (angle - 90) + 'deg) translate(46px, -50%)';
      label.style.textAlign = 'center';
      label.style.fontFamily = 'var(--font-subtitle)';
      label.style.fontWeight = '700';
      label.style.fontSize = '0.72rem';
      label.style.lineHeight = '1.12';
      label.style.color = '#2D180C';
      label.style.textShadow = '0 1px 0 rgba(255,255,255,0.65)';
      label.style.pointerEvents = 'none';
      label.textContent = p.corto || p.titulo;
      wheelDisc.appendChild(label);
    });
  }

  // 2. Tarjetas de premios reales de la ruleta física
  if (prizesGrid && promos.length) {
    prizesGrid.innerHTML = promos.map(function (p) {
      return '<article class="card" style="border-top:10px solid ' + esc(p.color || '#FFC61A') + ';">' +
        '<h3>' + esc(p.titulo) + '</h3>' +
        '<p>' + esc(p.detalle || '') + '</p>' +
        '</article>';
    }).join('');
  }

  // 3. Próximas 3 paradas usando la tarjeta accesible compartida
  if (stopsList && window.CMAgenda) {
    window.CMAgenda.loadAgenda().then(function (data) {
      var top3 = data.futuras.slice(0, 3);
      stopsList.innerHTML = '';
      if (!top3.length) {
        var waUrl = U.buildWaLink('¡Hola Cubanitos Magnéticos! ¿Dónde va a estar el carrito hoy?');
        var igUrl = cfg.instagramUrl || 'https://www.instagram.com/anabelfoissac/';
        stopsList.innerHTML = '<div class="card"><p>Consultanos por <a class="inline-link" href="' + esc(waUrl) + '" target="_blank" rel="noopener">WhatsApp</a> o seguinos en <a class="inline-link" href="' + esc(igUrl) + '" target="_blank" rel="noopener">Instagram</a> para saber dónde estamos hoy.</p></div>';
        U.markNewTabLinks(stopsList);
      } else {
        top3.forEach(function (p) {
          stopsList.appendChild(U.renderStopCard(p));
        });
      }
      stopsList.setAttribute('aria-busy', 'false');
    });
  }

  // 4. Verificador anti-hackeo contra Supabase RPC (solo lectura desde el cliente;
  // la emisión y el canje definitivo ocurren únicamente desde la sesión autenticada de Anabel).
  var sbUrl = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
  var sbKey = (cfg.supabaseAnonKey || '').trim();

  if (sbUrl && sbKey && verifierSection && verifierForm && verifierInput && verifierResult) {
    verifierSection.hidden = false;

    verifierForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = verifierInput.value.trim().toUpperCase();
      if (!code || code.length < 4) {
        verifierResult.textContent = 'Ingresá un código válido para consultar.';
        verifierInput.focus();
        return;
      }

      verifierResult.textContent = 'Consultando código en el servidor…';

      fetch(sbUrl + '/rest/v1/rpc/verificar_cupon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: sbKey,
          Authorization: 'Bearer ' + sbKey
        },
        body: JSON.stringify({ p_codigo: code })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (rows) {
          var item = Array.isArray(rows) ? rows[0] : rows;
          if (!item || !item.estado) {
            verifierResult.textContent = 'No encontramos ese código. Verificá que esté bien escrito.';
            return;
          }
          if (item.estado === 'valido') {
            var waMsg = U.buildWaLink('¡Hola Cubanitos Magnéticos! Quiero usar mi código oficial: ' + code + ' (' + item.premio + ').');
            verifierResult.innerHTML = 'Código VÁLIDO: ' + esc(item.premio) + (item.vence_el ? ' (vigente hasta ' + esc(item.vence_el) + ')' : '') + '. Presentalo en el carrito o por <a class="inline-link" href="' + esc(waMsg) + '" target="_blank" rel="noopener">WhatsApp</a> para que lo marquemos como canjeado.';
            U.markNewTabLinks(verifierResult);
          } else if (item.estado === 'usado') {
            verifierResult.textContent = 'Este código ya fue canjeado anteriormente y no puede reutilizarse.';
          } else if (item.estado === 'vencido') {
            verifierResult.textContent = 'Este código ya venció.';
          } else {
            verifierResult.textContent = 'No encontramos ese código.';
          }
        })
        .catch(function () {
          var waErr = U.buildWaLink('¡Hola Cubanitos Magnéticos! Quiero consultar el código promocional: ' + code);
          verifierResult.innerHTML = 'No pudimos conectar con el verificador ahora. Consultanos por <a class="inline-link" href="' + esc(waErr) + '" target="_blank" rel="noopener">WhatsApp</a> con tu código.';
          U.markNewTabLinks(verifierResult);
        });
    });
  }
})();

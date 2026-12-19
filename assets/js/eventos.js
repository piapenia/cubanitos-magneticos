(function () {
  'use strict';

  var cfg = window.CM_CONFIG || {};
  var U = window.CMUtils;
  var esc = U.escapeHtml;

  var packagesGrid = document.getElementById('eventos-packages-grid');
  var selectPaquete = document.getElementById('ev-paquete');
  var form = document.getElementById('eventos-form');
  var summary = document.getElementById('ev-error-summary');
  var summaryList = document.getElementById('ev-error-list');
  var statusEl = document.getElementById('ev-status');
  var mailBtn = document.getElementById('ev-mailto-btn');
  var fechaInput = document.getElementById('ev-fecha');

  /* ---------- Paquetes ---------- */
  if (packagesGrid && Array.isArray(cfg.paquetes)) {
    packagesGrid.innerHTML = cfg.paquetes.map(function (p, i) {
      var titleId = 'pkg-' + esc(p.id);
      var includes = Array.isArray(p.incluye)
        ? '<h4 class="sr-only">Incluye</h4><ul style="margin:0.4rem 0;padding-left:1.15rem;color:var(--cm-texto-suave);">' +
          p.incluye.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ul>'
        : '';
      return '<article class="card' + (i === 1 ? ' card--highlight' : '') + '" aria-labelledby="' + titleId + '">' +
        '<h3 id="' + titleId + '">' + esc(p.nombre) + '</h3>' +
        '<p class="card-tag" style="margin:0;">' + esc(p.invitados) + '</p>' +
        '<p>' + esc(p.descripcion) + '</p>' +
        includes +
        '<p class="price-badge">' + esc(p.precio) + '</p>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-primary btn-sm js-choose-pkg" data-pkg-id="' + esc(p.id) + '" data-pkg-name="' + esc(p.nombre) + '">' +
            'Elegir este paquete' + U.sr(': ' + p.nombre) +
          '</button>' +
        '</div>' +
        '</article>';
    }).join('');

    // Gestión de foco: tras elegir, el foco pasa al <select> del formulario
    packagesGrid.querySelectorAll('.js-choose-pkg').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!selectPaquete) return;
        selectPaquete.value = btn.getAttribute('data-pkg-id');
        selectPaquete.focus();
        if (statusEl) statusEl.textContent = 'Paquete ' + btn.getAttribute('data-pkg-name') + ' seleccionado en el formulario.';
      });
    });
  }

  if (selectPaquete && Array.isArray(cfg.paquetes)) {
    selectPaquete.innerHTML = cfg.paquetes.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + ' (' + esc(p.invitados) + ')</option>';
    }).join('') + '<option value="personalizado">Propuesta a medida</option>';

    var prePkg = new URLSearchParams(window.location.search).get('paquete');
    if (prePkg) selectPaquete.value = prePkg;
  }

  // Fecha mínima = hoy (zona local)
  if (fechaInput) {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    fechaInput.min = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* ---------- Validación (3.3.1, 3.3.3, 4.1.2) ---------- */
  var rules = [
    {
      id: 'ev-nombre', label: 'Nombre y apellido',
      check: function (v) { return v.trim().length >= 2 ? '' : 'Ingresá tu nombre y apellido.'; }
    },
    {
      id: 'ev-telefono', label: 'Teléfono o WhatsApp',
      check: function (v) {
        if (!v.trim()) return 'Ingresá un teléfono de contacto.';
        return v.replace(/\D/g, '').length >= 8 ? '' : 'El teléfono debe tener al menos 8 dígitos, incluyendo el código de área.';
      }
    },
    {
      id: 'ev-fecha', label: 'Fecha del evento',
      check: function (v) {
        if (!v) return 'Elegí la fecha del evento.';
        return fechaInput && fechaInput.min && v < fechaInput.min ? 'La fecha no puede ser anterior a hoy.' : '';
      }
    },
    {
      id: 'ev-invitados', label: 'Cantidad de invitados',
      check: function (v) {
        if (!v) return 'Indicá la cantidad aproximada de invitados.';
        var n = Number(v);
        return n >= 10 && n <= 2000 ? '' : 'La cantidad de invitados debe estar entre 10 y 2000.';
      }
    },
    {
      id: 'ev-localidad', label: 'Localidad y dirección del salón',
      check: function (v) { return v.trim().length >= 3 ? '' : 'Indicá la localidad y la dirección del evento.'; }
    }
  ];

  function setFieldError(input, message) {
    var errEl = document.getElementById(input.id + '-error');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) { errEl.textContent = 'Error: ' + message; errEl.hidden = false; }
    } else {
      input.removeAttribute('aria-invalid');
      if (errEl) { errEl.textContent = ''; errEl.hidden = true; }
    }
  }

  function validate() {
    var errors = [];
    rules.forEach(function (r) {
      var input = document.getElementById(r.id);
      var msg = r.check(input.value);
      setFieldError(input, msg);
      if (msg) errors.push({ id: r.id, msg: msg });
    });
    return errors;
  }

  // Revalidación en blur solo para campos ya marcados como inválidos
  rules.forEach(function (r) {
    var input = document.getElementById(r.id);
    input.addEventListener('blur', function () {
      if (input.getAttribute('aria-invalid') === 'true') setFieldError(input, r.check(input.value));
    });
  });

  function showSummary(errors) {
    if (!summary || !summaryList) return;
    summaryList.innerHTML = errors.map(function (e) {
      return '<li><a href="#' + e.id + '">' + esc(e.msg) + '</a></li>';
    }).join('');
    summary.hidden = false;
    summary.focus();
    summaryList.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var target = document.getElementById(a.getAttribute('href').slice(1));
        if (target) target.focus();
      });
    });
  }

  function hideSummary() {
    if (summary) summary.hidden = true;
  }

  function buildBookingMessage() {
    var val = function (id) { return document.getElementById(id).value.trim(); };
    var hora = val('ev-hora');
    var paqueteText = selectPaquete && selectPaquete.selectedIndex >= 0
      ? selectPaquete.options[selectPaquete.selectedIndex].text : '';
    var lines = [
      '¡Hola Cubanitos Magnéticos! Quiero pedir presupuesto para un evento privado:',
      '• Nombre: ' + val('ev-nombre'),
      '• Teléfono: ' + val('ev-telefono'),
      '• Tipo de evento: ' + val('ev-tipo'),
      '• Fecha: ' + val('ev-fecha') + (hora ? ' a las ' + hora + ' hs' : ''),
      '• Invitados aprox.: ' + val('ev-invitados'),
      '• Localidad / Dirección: ' + val('ev-localidad'),
      '• Paquete de interés: ' + paqueteText
    ];
    var comentarios = val('ev-comentarios');
    if (comentarios) lines.push('• Comentarios: ' + comentarios);
    return lines.join('\n');
  }

  function saveLeadToSupabase() {
    var sbUrl = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    var sbKey = (cfg.supabaseAnonKey || '').trim();
    if (!sbUrl || !sbKey || typeof fetch !== 'function') return;

    var val = function (id) { return document.getElementById(id).value.trim(); };
    var paqueteText = selectPaquete && selectPaquete.selectedIndex >= 0
      ? selectPaquete.options[selectPaquete.selectedIndex].text : '';

    fetch(sbUrl + '/rest/v1/consultas_eventos', {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: sbKey,
        Authorization: 'Bearer ' + sbKey,
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        nombre: val('ev-nombre'),
        telefono: val('ev-telefono'),
        tipo_evento: val('ev-tipo'),
        paquete: paqueteText,
        fecha_evento: val('ev-fecha') || null,
        hora: val('ev-hora'),
        invitados: Number(val('ev-invitados')) || null,
        localidad: val('ev-localidad'),
        comentarios: val('ev-comentarios')
      })
    }).catch(function () {});
  }

  function handle(channel) {
    if (statusEl) statusEl.textContent = '';
    var errors = validate();
    if (errors.length) {
      showSummary(errors);
      return;
    }
    hideSummary();
    saveLeadToSupabase();
    var text = buildBookingMessage();

    if (channel === 'wa') {
      var url = U.buildWaLink(text);
      var win = window.open(url, '_blank', 'noopener');
      if (statusEl) {
        if (win === null && !('opener' in window && false)) {
          // Con noopener algunos navegadores devuelven null aunque abran; se ofrece enlace de respaldo
          statusEl.innerHTML = 'Se preparó tu consulta. Si WhatsApp no se abrió, usá este enlace: ' +
            '<a href="' + esc(url) + '" target="_blank" rel="noopener">abrir WhatsApp con la consulta<span class="sr-only"> (se abre en una pestaña nueva)</span></a>.';
        } else {
          statusEl.textContent = 'Se abrió WhatsApp en una pestaña nueva con tu consulta prearmada.';
        }
      }
    } else {
      var email = cfg.email || 'hola@cubanitosmagneticos.com';
      window.location.href = 'mailto:' + encodeURIComponent(email) +
        '?subject=' + encodeURIComponent('Consulta evento privado - Cubanitos Magnéticos') +
        '&body=' + encodeURIComponent(text);
      if (statusEl) statusEl.textContent = 'Se abrió tu aplicación de correo con la consulta prearmada.';
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      handle('wa');
    });
  }

  if (mailBtn) {
    mailBtn.addEventListener('click', function () {
      handle('mail');
    });
  }
})();

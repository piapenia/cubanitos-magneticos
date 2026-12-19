(function () {
  'use strict';

  var cfg = window.CM_CONFIG || {};
  var clockEl = document.getElementById('kiosk-clock');
  var liveBox = document.getElementById('kiosk-live-box');
  var livePlace = document.getElementById('kiosk-live-place');
  var liveInfo = document.getElementById('kiosk-live-info');
  var slideDate = document.getElementById('kiosk-stop-date');
  var slidePlace = document.getElementById('kiosk-stop-place');
  var slideDetails = document.getElementById('kiosk-stop-details');
  var dotsBox = document.getElementById('kiosk-dots');
  var noticeEl = document.getElementById('kiosk-sample-notice');
  var qrContainer = document.getElementById('kiosk-qr');
  var tickerTrack = document.getElementById('kiosk-ticker-track');
  var tickerFooter = document.querySelector('.kiosk-ticker');
  var tickerToggleBtn = document.getElementById('kiosk-ticker-toggle');
  var prevBtn = document.getElementById('kiosk-prev');
  var toggleBtn = document.getElementById('kiosk-toggle');
  var nextBtn = document.getElementById('kiosk-next');
  var fsBtn = document.getElementById('kiosk-fs-btn');

  var stops = [];
  var currentIndex = 0;
  var rotateTimer = null;
  var isPaused = false;

  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    clockEl.textContent = now.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function renderSlide() {
    if (!stops.length) {
      if (slideDate) slideDate.textContent = 'Agenda actualizada por redes';
      if (slidePlace) slidePlace.textContent = '¡Consultanos por WhatsApp!';
      if (slideDetails) slideDetails.textContent = 'Escribinos al +54 9 2923 42-2060 para conocer nuestras próximas paradas.';
      if (dotsBox) dotsBox.innerHTML = '';
      return;
    }

    var p = stops[currentIndex % stops.length];
    if (slideDate) slideDate.textContent = window.CMAgenda.formatFechaLarga(p.fecha);
    if (slidePlace) slidePlace.textContent = p.lugar;
    if (slideDetails) {
      slideDetails.textContent = '🕒 ' + p.inicio + ' a ' + p.fin + ' hs · 📍 ' +
        [p.direccion, p.ciudad].filter(Boolean).join(', ') +
        (p.nota ? ' · ' + p.nota : '');
    }

    if (dotsBox) {
      dotsBox.innerHTML = stops.map(function (_, idx) {
        return '<span class="kiosk-dot' + (idx === currentIndex % stops.length ? ' is-active' : '') + '"></span>';
      }).join('');
    }
  }

  function refreshAgenda() {
    if (!window.CMAgenda) return;
    window.CMAgenda.loadAgenda().then(function (data) {
      if (liveBox) {
        if (data.enCurso) {
          liveBox.hidden = false;
          if (livePlace) livePlace.textContent = data.enCurso.lugar + ' (' + data.enCurso.ciudad + ')';
          if (liveInfo) liveInfo.textContent = data.enCurso.direccion + ' · Hasta las ' + data.enCurso.fin + ' hs';
        } else {
          liveBox.hidden = true;
        }
      }
      if (noticeEl) {
        noticeEl.hidden = !data.soloEjemplo;
      }
      stops = data.futuras;
      currentIndex = 0;
      renderSlide();
    });
  }

  function renderQr() {
    if (!qrContainer || typeof qrcode !== 'function') return;
    var base = (cfg.siteUrl || '').trim().replace(/\/+$/, '');
    var url = (base || window.location.origin) + '/index.html';
    var qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    qrContainer.innerHTML = qr.createImgTag(5, 8);
  }

  function buildTicker() {
    if (!tickerTrack) return;
    var items = [
      '🧲 ¡Acercate al carrito y girá la Ruleta Magnética física en vivo!',
      '🥐 Dulce de leche $1.000 · 🍫 Bañado en chocolate $1.500 · 🥤 Licuados frescos',
      '🎉 ¿Tenés un cumple, 15 o evento? ¡Llevamos el carrito a tu fiesta!'
    ];
    if (Array.isArray(cfg.mediosDePago)) {
      items.push('💳 Medios de pago: ' + cfg.mediosDePago.join(' · '));
    }
    tickerTrack.textContent = items.join('   ✦   ');
  }

  function startRotation() {
    if (rotateTimer) clearInterval(rotateTimer);
    rotateTimer = setInterval(function () {
      if (!isPaused && stops.length > 1) {
        currentIndex = (currentIndex + 1) % stops.length;
        renderSlide();
      }
    }, 8000);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      if (!stops.length) return;
      currentIndex = (currentIndex - 1 + stops.length) % stops.length;
      renderSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      if (!stops.length) return;
      currentIndex = (currentIndex + 1) % stops.length;
      renderSlide();
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      isPaused = !isPaused;
      toggleBtn.textContent = isPaused ? 'Reanudar rotación' : 'Pausar rotación';
    });
  }

  if (tickerToggleBtn && tickerFooter) {
    tickerToggleBtn.addEventListener('click', function () {
      var paused = tickerFooter.classList.toggle('is-paused');
      tickerToggleBtn.textContent = paused ? 'Reanudar texto en movimiento' : 'Pausar texto en movimiento';
    });
  }

  // Wake Lock API
  var wakeLock = null;
  function requestWakeLock() {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(function (wl) {
        wakeLock = wl;
      }).catch(function () {});
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      requestWakeLock();
    }
  });

  if (fsBtn) {
    fsBtn.addEventListener('click', function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
        requestWakeLock();
      } else {
        document.exitFullscreen().catch(function () {});
      }
    });
  }

  updateClock();
  setInterval(updateClock, 15000);
  renderQr();
  buildTicker();
  refreshAgenda();
  requestWakeLock();
  startRotation();

  // Recargar agenda cada 5 minutos
  setInterval(refreshAgenda, 5 * 60 * 1000);
})();

(function () {
  'use strict';

  var cfg = window.CM_CONFIG || {};
  var qrSiteBox = document.getElementById('poster-qr-site');
  var qrWaBox = document.getElementById('poster-qr-wa');
  var urlWarning = document.getElementById('poster-url-warning');
  var siteUrlLabel = document.getElementById('poster-site-url');
  var waLabel = document.getElementById('poster-wa-label');
  var customInput = document.getElementById('poster-custom-url');
  var posterForm = document.getElementById('poster-form');
  var printBtn = document.getElementById('poster-print-btn');
  var statusEl = document.getElementById('poster-status');

  function makeQrImg(targetEl, url, cellSize) {
    if (!targetEl || typeof qrcode !== 'function') return;
    var qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    targetEl.innerHTML = qr.createImgTag(cellSize || 6, 8);
  }

  function renderAll(baseUrlOverride) {
    var configuredBase = (baseUrlOverride !== undefined ? baseUrlOverride : (cfg.siteUrl || '')).trim().replace(/\/+$/, '');
    var usingFallback = !configuredBase;
    var base = configuredBase || (window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://cubanitos-magneticos.vercel.app');

    if (urlWarning) {
      urlWarning.hidden = !usingFallback;
    }

    var siteUrl = base + '/index.html';
    var waNum = String(cfg.whatsapp || '5492923422060').replace(/[^\d]/g, '') || '5492923422060';
    var waUrl = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent('¡Hola Cubanitos Magnéticos! Escaneé el QR del carrito.');

    makeQrImg(qrSiteBox, siteUrl, 6);
    makeQrImg(qrWaBox, waUrl, 6);

    if (siteUrlLabel) siteUrlLabel.textContent = siteUrl;
    if (waLabel) waLabel.textContent = '+54 9 2923 42-2060';
    if (customInput && !customInput.value) customInput.value = base;
    if (statusEl && baseUrlOverride !== undefined) {
      statusEl.textContent = 'Código QR actualizado para ' + siteUrl;
    }
  }

  if (posterForm && customInput) {
    posterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      renderAll(customInput.value);
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  renderAll();
})();

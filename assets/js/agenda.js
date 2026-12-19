(function (global) {
  'use strict';

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getLocalTodayIso(now) {
    var d = now || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseLocalDateTime(fechaStr, horaStr) {
    var parts = String(fechaStr || '').split('-').map(Number);
    var hm = String(horaStr || '00:00').split(':').map(Number);
    if (parts.length !== 3 || isNaN(parts[0])) return null;
    return new Date(parts[0], parts[1] - 1, parts[2], hm[0] || 0, hm[1] || 0, 0, 0);
  }

  function formatFechaLarga(fechaStr) {
    var d = parseLocalDateTime(fechaStr, '12:00');
    if (!d) return fechaStr;
    return d.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatFechaCorta(fechaStr) {
    var d = parseLocalDateTime(fechaStr, '12:00');
    if (!d) return fechaStr;
    return d.toLocaleDateString('es-AR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }

  function parseCsvLine(line) {
    var cells = [];
    var current = '';
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function parseCsvToAgenda(csvText) {
    var lines = String(csvText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .filter(function (l) { return l.trim().length > 0; });

    if (lines.length < 2) return [];

    var headers = parseCsvLine(lines[0]).map(function (h) {
      return h.toLowerCase().trim();
    });

    var items = [];
    for (var r = 1; r < lines.length; r++) {
      var cols = parseCsvLine(lines[r]);
      var row = {};
      for (var c = 0; c < headers.length; c++) {
        row[headers[c]] = cols[c] !== undefined ? cols[c] : '';
      }
      if (!row.fecha || !row.lugar) continue;
      items.push({
        fecha: row.fecha,
        inicio: row.inicio || '16:00',
        fin: row.fin || '21:00',
        lugar: row.lugar,
        direccion: row.direccion || '',
        ciudad: row.ciudad || '',
        lat: row.lat ? Number(row.lat) : null,
        lng: row.lng ? Number(row.lng) : null,
        tipo: row.tipo || 'evento',
        nota: row.nota || '',
        ejemplo: String(row.ejemplo || '').toLowerCase() === 'true'
      });
    }
    return items;
  }

  function getMapsUrl(parada) {
    if (parada.lat && parada.lng) {
      return 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(parada.lat + ',' + parada.lng);
    }
    var q = [parada.lugar, parada.direccion, parada.ciudad, 'Buenos Aires', 'Argentina']
      .filter(Boolean)
      .join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }

  function toIcsStamp(fechaStr, horaStr) {
    var d = parseLocalDateTime(fechaStr, horaStr);
    if (!d) return '';
    return d.getFullYear() +
      pad2(d.getMonth() + 1) +
      pad2(d.getDate()) + 'T' +
      pad2(d.getHours()) +
      pad2(d.getMinutes()) + '00';
  }

  function downloadIcs(parada) {
    var start = toIcsStamp(parada.fecha, parada.inicio || '16:00');
    var end = toIcsStamp(parada.fecha, parada.fin || '21:00');
    var loc = [parada.lugar, parada.direccion, parada.ciudad].filter(Boolean).join(', ');
    var desc = (parada.nota ? parada.nota + ' - ' : '') + 'Cubanitos Magnéticos. ¡Acercate al carrito para probar cubanitos, licuados y girar la Ruleta Magnética!';
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Cubanitos Magneticos//Agenda//ES',
      'BEGIN:VEVENT',
      'UID:cm-' + parada.fecha + '-' + Math.random().toString(36).slice(2, 8) + '@cubanitosmagneticos',
      'DTSTART:' + start,
      'DTEND:' + end,
      'SUMMARY:Cubanitos Magnéticos en ' + parada.lugar,
      'LOCATION:' + loc,
      'DESCRIPTION:' + desc,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'cubanitos-magneticos-' + parada.fecha + '.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function processAgenda(rawList, now) {
    var ref = now || new Date();
    var todayIso = getLocalTodayIso(ref);

    var enriched = (rawList || []).map(function (item) {
      var startDt = parseLocalDateTime(item.fecha, item.inicio || '00:00');
      var endDt = parseLocalDateTime(item.fecha, item.fin || '23:59');
      var enCurso = Boolean(startDt && endDt && ref >= startDt && ref <= endDt);
      var pasada = Boolean(endDt && ref > endDt && item.fecha <= todayIso);
      return Object.assign({}, item, {
        enCurso: enCurso,
        pasada: pasada,
        startMs: startDt ? startDt.getTime() : 0
      });
    });

    var futuras = enriched
      .filter(function (p) { return !p.pasada; })
      .sort(function (a, b) { return a.startMs - b.startMs; });

    var soloEjemplo = futuras.length > 0 && futuras.every(function (p) { return Boolean(p.ejemplo); });
    var enCurso = futuras.find(function (p) { return p.enCurso; }) || null;

    return {
      todas: enriched,
      futuras: futuras,
      enCurso: enCurso,
      soloEjemplo: soloEjemplo
    };
  }

  function loadAgendaFromSupabase(cfg) {
    var base = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    var key = (cfg.supabaseAnonKey || '').trim();
    if (!base || !key || typeof fetch !== 'function') return null;

    var url = base + '/rest/v1/paradas?select=fecha,inicio,fin,lugar,direccion,ciudad,lat,lng,tipo,nota&activa=eq.true&order=fecha.asc,inicio.asc';
    return fetch(url, {
      cache: 'no-store',
      headers: {
        apikey: key,
        Authorization: 'Bearer ' + key
      }
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return [];
      return rows.map(function (r) {
        return {
          fecha: r.fecha,
          inicio: String(r.inicio || '14:30').slice(0, 5),
          fin: String(r.fin || '18:00').slice(0, 5),
          lugar: r.lugar,
          direccion: r.direccion || '',
          ciudad: r.ciudad || '',
          lat: r.lat != null ? Number(r.lat) : null,
          lng: r.lng != null ? Number(r.lng) : null,
          tipo: r.tipo || 'plaza',
          nota: r.nota || '',
          ejemplo: false
        };
      });
    });
  }

  function loadAgenda() {
    var cfg = global.CM_CONFIG || {};
    var fallback = Array.isArray(global.CM_AGENDA) ? global.CM_AGENDA : [];
    var sbPromise = loadAgendaFromSupabase(cfg);

    if (sbPromise) {
      return sbPromise
        .then(function (items) {
          if (items && items.length) return processAgenda(items);
          return processAgenda(fallback);
        })
        .catch(function () {
          return processAgenda(fallback);
        });
    }

    var csvUrl = (cfg.agendaSheetCsvUrl || '').trim();

    if (!csvUrl || typeof fetch !== 'function') {
      return Promise.resolve(processAgenda(fallback));
    }

    return fetch(csvUrl, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (text) {
        var parsed = parseCsvToAgenda(text);
        if (!parsed.length) return processAgenda(fallback);
        return processAgenda(parsed);
      })
      .catch(function () {
        return processAgenda(fallback);
      });
  }

  global.CMAgenda = {
    loadAgenda: loadAgenda,
    formatFechaLarga: formatFechaLarga,
    formatFechaCorta: formatFechaCorta,
    getMapsUrl: getMapsUrl,
    downloadIcs: downloadIcs,
    processAgenda: processAgenda
  };
})(window);

/**
 * Encuesta de satisfacción – Guía digital «Descubre Piura»
 * Recibe las respuestas de https://ceplas.github.io/descubre-piura/encuesta.html
 * y las agrega como una fila en la pestaña «Respuestas» de esta hoja de cálculo.
 */
const HOJA = 'Respuestas';
const PROCEDENCIAS = ['Piura', 'Otra región del Perú', 'Extranjero'];
const MEDIOS = ['Afiche', 'Cartel de mesa', 'Redes sociales', 'Otro'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.web) return respuesta_({ ok: true });            // campo trampa para robots
  const escala = n => { const v = parseInt(p['p' + n], 10); return v >= 1 && v <= 5 ? v : ''; };
  const items = [1, 2, 3, 4, 5, 6, 7, 8].map(escala);
  if (items.some(v => v === '')) return respuesta_({ ok: false, error: 'incompleta' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
    hoja.appendRow([
      Utilities.formatDate(new Date(), 'America/Lima', 'yyyy-MM-dd HH:mm:ss'),
      p.idioma === 'en' ? 'Inglés' : 'Español',
      String(p.src || 'directo').replace(/[^a-z0-9_-]/gi, '').slice(0, 20),
      PROCEDENCIAS.indexOf(p.procedencia) >= 0 ? p.procedencia : '',
      MEDIOS.indexOf(p.medio) >= 0 ? p.medio : '',
      ...items,
      String(p.comentario || '').replace(/^[=+\-@]/, "'").slice(0, 500)
    ]);
  } finally {
    lock.releaseLock();
  }
  return respuesta_({ ok: true });
}

function doGet() {
  return respuesta_({ ok: true, servicio: 'Encuesta Descubre Piura' });
}

function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

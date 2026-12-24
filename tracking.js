// Medición de Estudio HZ con Google Analytics (etiqueta de Google GTM-NKPW88WQ).
// Se carga desde el <head> de cada página. Si este archivo falta, el sitio funciona igual.
(function () {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NKPW88WQ';
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());

  // track(eventoMeta, eventoGoogle, datos): lo usa el formulario de contacto.
  // Solo se envía el tipo de consulta, nunca nombre, ubicación ni otros datos personales.
  window.track = function (metaEvent, gaEvent, params) {
    var datos = {};
    if (params && params.tipo) datos.tipo_consulta = params.tipo;
    gtag('event', gaEvent || 'generate_lead', datos);
  };

  // Cada botón o enlace con data-track cuenta como contacto: contacto_whatsapp,
  // contacto_email o contacto_instagram, según empiece el nombre del botón.
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (!el) return;
    var boton = el.getAttribute('data-track');
    var canal = /^(email|instagram)/.exec(boton);
    gtag('event', 'contacto_' + (canal ? canal[1] : 'whatsapp'), { boton: boton });
  }, true);
})();

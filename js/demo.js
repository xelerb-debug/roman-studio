/* Webs de ejemplo: vídeo de portada y avisos de los botones. */
(function () {
  'use strict';

  var root = document.documentElement;
  if (window.self !== window.top) root.classList.add('embed'); /* dentro de un teléfono de la web principal */

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  /* Vídeo de portada: sin movimiento si la persona lo ha pedido en su móvil u ordenador */
  var v = document.querySelector('.d-media video');
  var btn = document.querySelector('.d-vid');
  if (v) {
    v.muted = true;
    var paint = function () {
      if (!btn) return;
      btn.classList.toggle('paused', v.paused);
      btn.setAttribute('aria-label', v.paused ? 'Reproducir el vídeo' : 'Pausar el vídeo');
    };
    v.addEventListener('play', paint);
    v.addEventListener('pause', paint);
    if (!reduce && !saveData) {
      v.preload = 'auto';
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    if (btn) btn.addEventListener('click', function () {
      if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
    });
    paint();
  }

  /* Botones que en una web real abrirían WhatsApp o el mapa */
  var toast = document.getElementById('toast');
  var MSG = {
    wa: 'Esto es un ejemplo. En tu web, este botón abre WhatsApp con el mensaje ya escrito.',
    map: 'Esto es un ejemplo. En tu web, este botón abre el mapa con la ruta hasta tu negocio.'
  };
  var hide;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-demo]');
    if (!a || !toast) return;
    e.preventDefault();
    toast.textContent = MSG[a.getAttribute('data-demo')] || MSG.wa;
    toast.classList.add('on');
    clearTimeout(hide);
    hide = setTimeout(function () { toast.classList.remove('on'); }, 4200);
  });
})();

/* ==========================================================
   Román Moreno: lo que se mueve en la web principal.
   Sin librerías. Si algo falla, la página se sigue leyendo bien.
   ========================================================== */
(function () {
  'use strict';

  /* Tu número de WhatsApp: prefijo de país + número, sin espacios ni "+" */
  var PHONE = '34634852066';

  /* Textos que escribe el código. La página en inglés (en/) usa los de "en"; la rusa (ru/), los de "ru". */
  var TEXTS = {
    es: {
      plans: {
        google: 'Ficha de Google (79 €)',
        sencilla: 'Web sencilla (229 €)',
        completa: 'Web completa (399 €)',
        mantenimiento: 'Mantenimiento (39 €/mes)',
        renovar: 'Renovar mi web'
      },
      pause: 'Pausar ', play: 'Reproducir ', video: 'el vídeo',
      missing: 'Escribe tu nombre y el de tu negocio para que pueda preparar el mensaje.',
      msg: function (nombre, negocio, lugar, plan, extra) {
        return 'Hola, Román. Soy ' + nombre + ', de ' + negocio + (lugar ? ' (' + lugar + ')' : '') +
          '. Me gustaría ver una web de muestra.' + (plan ? ' Me interesa: ' + plan + '.' : '') + (extra ? ' ' + extra : '');
      },
      opening: 'Abriendo WhatsApp con tu mensaje. Si no se abre, ',
      clickHere: 'pulsa aquí',
      orEmail: ' o escríbeme a xelerb@gmail.com.'
    },
    en: {
      plans: {
        google: 'Google Business Profile (€79)',
        sencilla: 'Simple website (€229)',
        completa: 'Full website (€399)',
        mantenimiento: 'Maintenance (€39/month)',
        renovar: 'Redesign my website'
      },
      pause: 'Pause ', play: 'Play ', video: 'the video',
      missing: 'Write your name and your business name so I can prepare the message.',
      msg: function (nombre, negocio, lugar, plan, extra) {
        return 'Hi Román, I\'m ' + nombre + ', from ' + negocio + (lugar ? ' (' + lugar + ')' : '') +
          '. I\'d like to see a sample website.' + (plan ? ' I\'m interested in: ' + plan + '.' : '') + (extra ? ' ' + extra : '');
      },
      opening: 'Opening WhatsApp with your message. If it doesn\'t open, ',
      clickHere: 'tap here',
      orEmail: ' or email me at xelerb@gmail.com.'
    },
    ru: {
      plans: {
        google: 'Карточка в Google (79 €)',
        sencilla: 'Простой сайт (229 €)',
        completa: 'Полный сайт (399 €)',
        mantenimiento: 'Поддержка (39 €/мес)',
        renovar: 'Обновить мой сайт'
      },
      pause: 'Поставить на паузу ', play: 'Включить ', video: 'видео',
      missing: 'Напишите ваше имя и название бизнеса, чтобы я подготовил сообщение.',
      msg: function (nombre, negocio, lugar, plan, extra) {
        return 'Здравствуйте, Роман! Меня зовут ' + nombre + ', я из «' + negocio + '»' + (lugar ? ' (' + lugar + ')' : '') +
          '. Хочу посмотреть пример сайта.' + (plan ? ' Меня интересует: ' + plan + '.' : '') + (extra ? ' ' + extra : '');
      },
      opening: 'Открываю WhatsApp с вашим сообщением. Если он не открылся, ',
      clickHere: 'нажмите сюда',
      orEmail: ' или напишите мне на xelerb@gmail.com.'
    }
  };
  var T = TEXTS[(document.documentElement.lang || 'es').slice(0, 2)] || TEXTS.es;
  var PLANS = T.plans;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var autoplayOK = !reduce && !saveData;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* ---------- Menú: cambia de color según lo que tiene debajo ---------- */
  var nav = $('#nav');
  var menuBtn = $('#menuBtn');
  var navTick = false;

  function paintNav() {
    navTick = false;
    var dark = false;
    var els = document.elementsFromPoint ? document.elementsFromPoint(window.innerWidth / 2, nav.offsetHeight / 2) : [];
    for (var i = 0; i < els.length; i++) {
      if (nav.contains(els[i])) continue;
      var t = els[i].closest('[data-tone]');
      if (t) { dark = t.getAttribute('data-tone') === 'dark'; break; }
    }
    nav.classList.toggle('solid', window.scrollY > 8);
    nav.classList.toggle('dark', dark);
  }
  function askNav() { if (!navTick) { navTick = true; raf(paintNav); } }
  if (nav) {
    window.addEventListener('scroll', askNav, { passive: true });
    window.addEventListener('resize', askNav);
    paintNav();
  }

  function closeMenu() {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('#links a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ---------- Vídeos: solo se reproducen si se ven, y se pueden pausar ---------- */
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  function labelBtn(btn, playing) {
    btn.classList.toggle('paused', !playing);
    btn.setAttribute('aria-label', (playing ? T.pause : T.play) + (btn.getAttribute('data-name') || T.video));
  }

  $$('[data-video]').forEach(function (btn) {
    var v = document.getElementById(btn.getAttribute('data-video'));
    if (!v) return;
    var userPaused = !autoplayOK;
    var visible = false;
    v.muted = true;
    function sync() {
      if (visible && !userPaused) { v.preload = 'auto'; play(v); }
      else if (!v.paused) v.pause();
      labelBtn(btn, !userPaused);
    }
    btn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }, { threshold: 0.1 }).observe(v);
    } else { visible = true; sync(); }
    labelBtn(btn, !userPaused);
  });

  /* ---------- Teléfonos con una web de ejemplo dentro ---------- */
  var BASE_W = 390; /* ancho de un móvil normal */
  var frames = $$('.phone-screen iframe');

  function fitFrame(f) {
    var box = f.parentNode;
    var s = box.clientWidth / BASE_W;
    if (!s) return;
    f.style.transform = 'scale(' + s + ')';
    f.style.height = Math.ceil((box.clientHeight - f.offsetTop) / s) + 'px';
  }
  function fitAll() { frames.forEach(fitFrame); }
  fitAll();
  window.addEventListener('resize', fitAll);
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(fitAll);
    frames.forEach(function (f) { ro.observe(f.parentNode); });
  }

  function loadFrame(f) {
    if (f && !f.getAttribute('src') && f.getAttribute('data-src')) f.setAttribute('src', f.getAttribute('data-src'));
  }
  function frameVideos(f, on) {
    try {
      var d = f.contentDocument;
      if (!d) return;
      $$('video', d).forEach(function (v) { if (on) play(v); else v.pause(); });
    } catch (e) { /* abierto como archivo local: el navegador no deja tocar el iframe */ }
  }

  /* Tarjetas de ejemplos: cargan la web al verse y pausan el vídeo al salir */
  $$('.card').forEach(function (card) {
    var f = $('iframe', card);
    var btn = $('.vid-btn', card);
    var visible = false;
    var userPaused = !autoplayOK;
    function sync() {
      if (f.getAttribute('src')) frameVideos(f, visible && !userPaused);
      if (btn) labelBtn(btn, !userPaused);
    }
    f.addEventListener('load', sync);
    if (btn) btn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) loadFrame(f);
        sync();
      }, { threshold: 0.2 }).observe(card);
    } else { visible = true; loadFrame(f); }
    if (btn) labelBtn(btn, !userPaused);
  });

  /* Flechas del carrusel de ejemplos */
  var rail = $('#rail');
  var railCtrl = $('#railCtrl');
  if (rail && railCtrl) {
    var prev = $('[data-dir="-1"]', railCtrl);
    var next = $('[data-dir="1"]', railCtrl);
    var stepSize = function () {
      var c = $('.card', rail);
      var gap = parseFloat(getComputedStyle(rail).columnGap) || 16;
      return c ? c.getBoundingClientRect().width + gap : 300;
    };
    var paintRail = function () {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      railCtrl.hidden = max <= 0;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
    };
    [prev, next].forEach(function (b) {
      b.addEventListener('click', function () {
        rail.scrollBy({ left: stepSize() * Number(b.getAttribute('data-dir')), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    rail.addEventListener('scroll', function () { raf(paintRail); }, { passive: true });
    window.addEventListener('resize', paintRail);
    paintRail();
  }

  /* ---------- Cómo trabajo: el chat avanza al bajar (pantallas grandes) ---------- */
  var phone = $('#storyPhone');
  var thread = $('#thread');
  var steps = $$('#steps .step');
  var wide = window.matchMedia('(min-width: 960px)');

  if (phone && thread && steps.length) {
    var msgs = [];
    steps.forEach(function (st, i) {
      $$('.bubbles > *', st).forEach(function (b) {
        if (b.classList.contains('mobile-only')) return;
        var c = b.cloneNode(true);
        $$('.sr-only', c).forEach(function (s) { s.parentNode.removeChild(s); });
        if (c.tagName === 'A') c.setAttribute('tabindex', '-1');
        c.hidden = true;
        thread.appendChild(c);
        msgs.push({ el: c, step: i + 1, him: c.classList.contains('him') });
      });
    });

    var typing = document.createElement('div');
    typing.className = 'typing';
    typing.hidden = true;
    typing.innerHTML = '<i></i><i></i><i></i>';
    thread.appendChild(typing);

    var siteFrame = $('.chat-site iframe', phone);
    var shown = 0, target = 0, timer = null, current = -1;

    var pump = function () {
      timer = null;
      if (shown >= target) { typing.hidden = true; return; }
      var m = msgs[shown];
      if (reduce) { m.el.hidden = false; shown++; pump(); return; }
      if (m.him && typing.hidden) {
        thread.insertBefore(typing, m.el);
        typing.hidden = false;
        timer = setTimeout(pump, 850);
        return;
      }
      typing.hidden = true;
      m.el.hidden = false;
      m.el.classList.remove('in');
      void m.el.offsetWidth;
      m.el.classList.add('in');
      shown++;
      timer = setTimeout(pump, m.him ? 420 : 360);
    };

    var setStep = function (n) {
      if (n === current) return;
      current = n;
      steps.forEach(function (st, i) { st.classList.toggle('on', i + 1 === n); });
      target = msgs.filter(function (m) { return m.step <= n; }).length;
      if (shown > target) {
        clearTimeout(timer); timer = null;
        for (var i = target; i < shown; i++) { msgs[i].el.hidden = true; msgs[i].el.classList.remove('in'); }
        shown = target;
        typing.hidden = true;
      }
      /* Si se baja rápido, los mensajes de pasos anteriores salen de golpe
         y solo se anima la parte del paso actual */
      var jumped = false;
      while (shown < target && msgs[shown].step < n) {
        msgs[shown].el.hidden = false;
        msgs[shown].el.classList.remove('in');
        shown++;
        jumped = true;
      }
      if (jumped) { clearTimeout(timer); timer = null; typing.hidden = true; }
      if (!timer) pump();
      if (n >= 3) loadFrame(siteFrame);
      phone.classList.toggle('site', n >= 4);
      if (siteFrame.getAttribute('src')) frameVideos(siteFrame, n >= 4 && autoplayOK);
    };

    siteFrame.addEventListener('load', function () { fitFrame(siteFrame); frameVideos(siteFrame, current >= 4 && autoplayOK); });

    var findStep = function () {
      var line = window.innerHeight * 0.62;
      var n = 0;
      steps.forEach(function (st, i) {
        var r = st.getBoundingClientRect();
        if (r.top + r.height / 2 < line) n = i + 1;
      });
      setStep(n);
    };
    var storyTick = false;
    var askStory = function () {
      if (storyTick) return;
      storyTick = true;
      raf(function () { storyTick = false; if (wide.matches) findStep(); });
    };
    window.addEventListener('scroll', askStory, { passive: true });
    window.addEventListener('resize', askStory);
    askStory();
  }

  /* ---------- Portada: el vídeo se encoge al bajar (navegadores sin CSS de scroll) ---------- */
  var heroFrame = $('.hero-frame');
  var cssScroll = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (heroFrame && !reduce && !cssScroll) {
    var hero = heroFrame.parentNode;
    var heroTick = false;
    var shrink = function () {
      heroTick = false;
      var p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.75)));
      heroFrame.style.transform = 'scale(' + (1 - 0.1 * p).toFixed(4) + ')';
      heroFrame.style.borderRadius = (40 * p).toFixed(1) + 'px';
    };
    window.addEventListener('scroll', function () { if (!heroTick) { heroTick = true; raf(shrink); } }, { passive: true });
    shrink();
  }

  /* ---------- Interruptor ES / EN ---------- */
  var sw = $('#langSwitch');
  if (sw) {
    var lines = $$('#langLines li');
    /* El texto que trae la página es el del idioma en que empieza el interruptor */
    var startEn = sw.getAttribute('aria-checked') === 'true';
    lines.forEach(function (li) { li.setAttribute(startEn ? 'data-en' : 'data-es', li.textContent); });
    sw.addEventListener('click', function () {
      var en = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(en));
      lines.forEach(function (li, i) {
        li.classList.add('swap');
        setTimeout(function () {
          li.textContent = li.getAttribute(en ? 'data-en' : 'data-es');
          li.setAttribute('lang', en ? 'en' : 'es');
          li.classList.remove('swap');
        }, reduce ? 0 : 170 + i * 50);
      });
    });
  }

  /* ---------- Botones de precios: eligen el plan en el formulario ---------- */
  var planSelect = $('#plan');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-plan]');
    if (a && planSelect) planSelect.value = a.getAttribute('data-plan');
  });

  /* ---------- Formulario: prepara el mensaje de WhatsApp ---------- */
  var form = $('#f');
  var out = $('#out');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = function (id) { return ($('#' + id).value || '').trim(); };
      var need = ['nombre', 'negocio'];
      var missing = need.filter(function (id) { return !val(id); });
      need.forEach(function (id) { $('#' + id).setAttribute('aria-invalid', String(missing.indexOf(id) !== -1)); });
      if (missing.length) {
        out.className = 'out err';
        out.textContent = T.missing;
        $('#' + missing[0]).focus();
        return;
      }

      var lugar = val('lugar');
      var plan = PLANS[planSelect.value];
      var extra = val('mensaje');
      var msg = T.msg(val('nombre'), val('negocio'), lugar, plan, extra);
      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg);

      window.open(url, '_blank', 'noopener');

      out.className = 'out';
      out.textContent = T.opening;
      var link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = T.clickHere;
      out.appendChild(link);
      out.appendChild(document.createTextNode(T.orEmail));
    });
  }
})();

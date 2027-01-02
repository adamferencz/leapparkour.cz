// Vše je možné – interaktivní části webu (sdílené pro index, partneri, skoly).
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fmt = function (n) { return n.toLocaleString('cs-CZ'); };
  var $ = function (id) { return document.getElementById(id); };

  // VIDEA: až budou hotová, dát soubory do složky video/ a sem napsat cestu.
  // TRAILER prázdný = na webu je „Brzy“. PROJEKT = druhý, vysvětlující trailer: id videa na YouTube, nebo cesta k .mp4.
  // TRAILER = id videa na YouTube (kanál Leap Parkour), nebo cesta k vlastnímu .mp4. Hraje v kinopřehrávači #trp.
  var TRAILER = '39531S3ALn0';
  var PROJEKT = '/vsejemozne/video/o_filmu.mp4';
  var pustVideo = null; // pustí video z YouTube v kinopřehrávači #trp (id, název)
  var PROJEKT_NAHLED = '/vsejemozne/video/o_filmu_nahled.mp4'; // lehká verze bez zvuku do okénka

  // Kolik lidí čeká na premiéru (skutečně přihlášení, 178 podle Dana 26. 12. 2026). Při nových přihlášených zvýšit.
  var CEKA = 178;

  // Prodej lístků. Až bude účet spolku: ucet: '123456789/0800' a zapnuto: true.
  var PRODEJ = { zapnuto: false, ucet: '' };
  // VIP předpremiéra v kině v Jihlavě (Dan 26. 12. 2026). Po prodeji všech míst přepnout volno na false. Počet míst potvrdit podle kina.
  var VIP = { cena: 1000, mist: 100, volno: true };

  // Menu na telefonu.
  var bg = $('burger');
  if (bg) {
    var nav = bg.closest('.nav');
    bg.addEventListener('click', function () {
      var o = nav.classList.toggle('open'); bg.setAttribute('aria-expanded', String(o));
    });
    nav.querySelectorAll('.tabs a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); }); });
  }

  // Řada záběrů: sama pomalu jede zleva doprava, dá se posouvat prstem, myší, kolečkem i šipkami.
  // Obsah je třikrát za sebou, aby pás neměl konec. Po posunutí chvíli počká a jede dál.
  document.querySelectorAll('[data-strip]').forEach(function (s) {
    var orig = Array.prototype.slice.call(s.children), n = orig.length;
    for (var r = 0; r < 2; r++) orig.forEach(function (c) {
      var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true');
      k.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
      s.appendChild(k);
    });
    s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Fotky ze záběrů filmu, posouvejte do stran');
    var len = function () { return s.children[n].offsetLeft - s.children[0].offsetLeft; };
    var pos = 0, last = 0, wait = 0, touch = false, seen = false, drag = null, v = 0;
    var hold = function (ms) { wait = Math.max(wait, performance.now() + ms); };
    var put = function (x) { var L = len(); while (x < L * .5) x += L; while (x >= L * 1.5) x -= L; pos = x; s.scrollLeft = x; };
    put(len());
    var step = function (t) {
      if (!seen) return;
      var dt = Math.min(50, t - last); last = t;
      if (!drag && !touch) {
        if (Math.abs(v) > .02) { put(pos - v * dt); v *= Math.pow(.995, dt); hold(1500); }
        else if (t > wait && !mq.matches) put(pos - dt * .03);
      }
      requestAnimationFrame(step);
    };
    new IntersectionObserver(function (e) {
      var on = e[e.length - 1].isIntersecting;
      if (on && !seen) { seen = true; last = performance.now(); requestAnimationFrame(step); } else if (!on) seen = false;
    }).observe(s);
    // Prst a kolečko posouvá prohlížeč sám, tady se jen hlídá poloha.
    s.addEventListener('scroll', function () {
      if (Math.abs(s.scrollLeft - pos) > 2) { pos = s.scrollLeft; v = 0; hold(1500); }
      var L = len(); if (!touch && !drag && (s.scrollLeft < L * .1 || s.scrollLeft > L * 1.9)) put(s.scrollLeft);
    }, { passive: true });
    s.addEventListener('touchstart', function () { touch = true; v = 0; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (n) { s.addEventListener(n, function () { touch = false; pos = s.scrollLeft; hold(2500); }, { passive: true }); });
    s.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button) return;
      drag = { x: e.clientX, t: e.timeStamp }; v = 0; pos = s.scrollLeft; s.setPointerCapture(e.pointerId); s.classList.add('drag');
    });
    s.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var d = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t);
      v = .7 * (d / dt) + .3 * v; drag = { x: e.clientX, t: e.timeStamp }; put(pos - d);
    });
    var end = function (e) { if (!drag) return; if (e.timeStamp - drag.t > 80 || mq.matches) v = 0; v = Math.max(-3, Math.min(3, v)); drag = null; s.classList.remove('drag'); hold(1500); };
    s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
    s.addEventListener('dragstart', function (e) { e.preventDefault(); });
    s.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); hold(3000); put(s.scrollLeft + (e.key === 'ArrowRight' ? 1 : -1) * (s.children[0].offsetWidth + 10));
    });
    addEventListener('resize', function () { put(pos); });
  });

  // Video v hlavičce se při omezeném pohybu zastaví.
  var hv = $('hv');
  if (hv) {
    var syncVideo = function () { if (mq.matches) hv.pause(); else { var p = hv.play(); if (p) p.catch(function () {}); } };
    mq.addEventListener('change', syncVideo); syncVideo();
  }

  // Kruh s vlastní investicí. Částka je v HTML (data-count). Cíl se na webu schválně neuvádí, oblouk je jen ilustrace.
  var fund = $('fund');
  var countUp = function (el) {
    var to = Number(el.dataset.count), t0 = null;
    if (mq.matches || !to) { el.textContent = fmt(to); return; }
    var step = function (t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1800);
      el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var onView = function (el, fn, th) {
    if (!el) return;
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: th || .35 });
    io.observe(el);
  };
  if (fund) {
    fund.querySelectorAll('[data-count]').forEach(function (e) { e.textContent = '0'; });
    onView(fund, function () {
      fund.classList.add('on');
      fund.querySelectorAll('[data-count]').forEach(countUp);
    });
  }
  onView($('tl'), function () { $('tl').classList.add('on'); }, .5);

  // 3D při scrollu: prvek se „postaví“, když najede do obrazovky.
  var tilts = Array.prototype.slice.call(document.querySelectorAll('[data-tilt],[data-scrub]'));
  if (tilts.length && !mq.matches) {
    var tick = false;
    var tiltUpd = function () {
      tick = false; var h = innerHeight;
      tilts.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = (h - r.top) / (h * .55);
        el.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
      });
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(tiltUpd); } }, { passive: true });
    addEventListener('resize', tiltUpd); tiltUpd();
  }

  // Videa hrají jen, když jsou vidět (šetří výkon i data).
  var playIf = function (v, on) { if (on && !mq.matches) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); };
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (v.classList.contains('st-v')) return; playIf(v, e.isIntersecting); });
  }, { threshold: .25 });
  document.querySelectorAll('.sc-card video,.mani-v,.sk-pv video').forEach(function (v) { vio.observe(v); });

  // Děj filmu: krok uprostřed obrazovky přepne video a tečky.
  var steps = document.querySelectorAll('.st-step');
  if (steps.length) {
    var vids = document.querySelectorAll('.st-v'), dots = document.querySelectorAll('.st-dots li');
    var stageOn = false, cur = 0;
    var setStep = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
      vids.forEach(function (v, k) {
        v.classList.toggle('on', k === i); clearTimeout(v.stopT);
        if (stageOn && k === i) playIf(v, true); else v.stopT = setTimeout(function () { v.pause(); }, stageOn ? 850 : 0); // dohraje během prolnutí
      });
    };
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setStep(Number(e.target.dataset.i)); });
    }, { rootMargin: innerWidth < 900 ? '-62% 0px -28% 0px' : '-45% 0px -45% 0px' });
    steps.forEach(function (s) { sio.observe(s); });
    // Videa se stáhnou kousek před sekcí, aby se při přepnutí nečekalo.
    var pre = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      pre.disconnect(); if (!mq.matches) vids.forEach(function (v) { v.preload = 'auto'; });
    }, { rootMargin: '1200px 0px' });
    pre.observe(document.querySelector('.story'));
    new IntersectionObserver(function (es) { stageOn = es[0].isIntersecting; setStep(cur); }, { threshold: .1 }).observe(document.querySelector('.story'));
  }

  // Scény: šipky a 3D natočení karet podle polohy v řadě.
  var row = $('scRow');
  if (row) {
    document.querySelectorAll('.sc-btn:not([data-row])').forEach(function (b) {
      b.addEventListener('click', function () { row.scrollBy({ left: Number(b.dataset.dir) * row.clientWidth * .7, behavior: mq.matches ? 'auto' : 'smooth' }); });
    });
    var cards = row.querySelectorAll('.sc-card'), rt = false;
    var bend = function () {
      rt = false; var c = innerWidth / 2;
      cards.forEach(function (k) {
        var r = k.getBoundingClientRect(), x = (r.left + r.width / 2 - c) / c;
        k.style.setProperty('--ry', (Math.max(-1, Math.min(1, x)) * -14).toFixed(2) + 'deg');
      });
    };
    if (!mq.matches) { row.addEventListener('scroll', function () { if (!rt) { rt = true; requestAnimationFrame(bend); } }, { passive: true }); addEventListener('resize', bend); bend(); }
  }


  // Cinematic. Počítač: svislý scroll posouvá pás do strany. Telefon: 3D filmový pás, klepnutím záběr přes celý displej na šířku.
  var pin = $('cinePin');
  if (pin) {
    var stick = pin.querySelector('.cine-stick'), track = $('cineTrack'), fr = [].slice.call(track.querySelectorAll('.cine-f')), prog = $('cineProg'), no = $('cineNo');
    var N = fr.length, mode = '', last = -1, was = false, ct = false, two = function (n) { return ('0' + n).slice(-2); };
    var wide = function () { return innerWidth > 760; };
    var src = function (f) { var v = f.querySelector('video'), m = f.querySelector('img'); return v ? v.getAttribute('poster') : m.getAttribute('src'); };
    $('cineAll').textContent = two(N);
    // Světlo ze záběru do sálu a popisek (jen telefon).
    var amb = document.createElement('div'); amb.className = 'cine-amb'; amb.setAttribute('aria-hidden', 'true');
    var cap = document.createElement('div'); cap.className = 'cine-cap'; cap.setAttribute('aria-hidden', 'true');
    var pips = document.createElement('div'); pips.className = 'cine-pips';
    fr.forEach(function (f, k) {
      var g = document.createElement('img'); g.alt = ''; g.loading = 'lazy'; g.src = src(f); amb.appendChild(g);
      var c = document.createElement('div'), b = document.createElement('b'), e = document.createElement('em');
      e.textContent = f.querySelector('em').textContent; b.textContent = f.querySelector('b').textContent; c.appendChild(e); c.appendChild(b); cap.appendChild(c);
      var q = document.createElement('button'); q.type = 'button'; q.setAttribute('aria-label', 'Záběr ' + (k + 1) + ': ' + b.textContent);
      q.appendChild(document.createElement('i')); q.addEventListener('click', function () { goTo(k); }); pips.appendChild(q);
    });
    stick.insertBefore(amb, stick.firstChild); stick.appendChild(cap); stick.appendChild(pips);
    var goTo = function (k) { scrollTo({ top: pin.getBoundingClientRect().top + scrollY + (pin.offsetHeight - stick.offsetHeight) * k / (N - 1), behavior: 'smooth' }); };
    var size = function () {
      mode = wide() ? 'wide' : mq.matches ? 'list' : 'reel';
      pin.classList.toggle('reel', mode === 'reel');
      pin.style.setProperty('--pin', mode === 'wide' ? ((N - 1) * innerHeight * .85 + innerHeight) + 'px' : mode === 'reel' ? 'calc(' + (N - 1) * 62 + 'svh + 100svh)' : 'auto');
      if (mode !== 'wide') track.style.transform = '';
      if (mode !== 'reel') fr.forEach(function (f) { f.removeAttribute('style'); });
      last = -1;
    };
    var mid = function (k) { return fr[k].offsetLeft + fr[k].offsetWidth / 2; };
    var move = function () {
      ct = false;
      var r = pin.getBoundingClientRect(), span = pin.offsetHeight - stick.offsetHeight;
      var near = r.top < innerHeight && r.bottom > 0;
      var p = mode !== 'list' ? Math.max(0, Math.min(1, -r.top / Math.max(1, span))) : 0;
      var f = p * (N - 1), k0 = Math.floor(f), k1 = Math.min(N - 1, k0 + 1), e = f - k0;
      e = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; // zastaví se na každém snímku
      if (mode === 'wide') track.style.transform = 'translate3d(' + (innerWidth / 2 - (mid(k0) + (mid(k1) - mid(k0)) * e)).toFixed(1) + 'px,0,0)';
      if (mode === 'reel' && near) {
        var pos = k0 + e, w = innerWidth;
        fr.forEach(function (g, k) {
          var d = k - pos, a = Math.abs(d), hid = a > 1.7;
          g.style.visibility = hid ? 'hidden' : 'visible';
          if (!hid) {
            g.style.transform = 'translate3d(0,' + (d * w * .49).toFixed(1) + 'px,' + (-a * 90).toFixed(1) + 'px) rotateX(' + (-d * 46).toFixed(2) + 'deg)';
            g.style.zIndex = a < .5 ? 2 : 1;
            g.style.opacity = Math.max(0, Math.min(1, (1.45 - a) / .35)).toFixed(3); // ať nezajíždí pod nadpis
            g.style.setProperty('--d', Math.min(1, a * 1.15).toFixed(3));
          }
          amb.children[k].style.opacity = Math.max(0, 1 - a).toFixed(3);
          var c = cap.children[k], o = Math.max(0, 1 - a * 2.6);
          c.style.opacity = o.toFixed(3); c.style.transform = 'translate3d(0,' + (d * 46).toFixed(1) + 'px,0)';
          pips.children[k].firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, pos - k + 1)).toFixed(3) + ')';
        });
      }
      prog.style.width = (p * 100) + '%';
      var i = mode === 'list' ? -1 : Math.min(N - 1, Math.round(p * (N - 1)));
      if (i !== last || near !== was) {
        last = i; was = near; if (i >= 0) no.textContent = two(i + 1);
        fr.forEach(function (g, k) {
          g.classList.toggle('on', mode === 'list' || k === i);
          var v = g.querySelector('video'); if (!v) return;
          if (near && Math.abs(k - i) <= 1) v.preload = 'auto';
          playIf(v, near && (mode === 'list' || Math.abs(k - i) <= 1));
        });
      }
    };
    size(); move();
    addEventListener('scroll', function () { if (!ct) { ct = true; requestAnimationFrame(move); } }, { passive: true });
    var lw = innerWidth; // na telefonu se při scrollu mění jen výška (lišta prohlížeče), to nevadí
    addEventListener('resize', function () { if (wide() || innerWidth !== lw) { lw = innerWidth; size(); } move(); });
    addEventListener('load', function () { size(); move(); });

    // Přes celý displej: na výšku drženém telefonu se obraz otočí na šířku.
    var full = document.createElement('div'); full.className = 'cine-full'; full.hidden = true; full.setAttribute('role', 'dialog'); full.setAttribute('aria-modal', 'true'); full.setAttribute('aria-label', 'Záběr přes celý displej');
    full.innerHTML = '<div class="cf-in"><div class="cf-m"></div><p><b></b><em></em></p><button type="button" class="cf-x" aria-label="Zavřít"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>';
    document.body.appendChild(full);
    var cfk = 0, back = null, sx = 0, sy = 0;
    var put = function (k) {
      cfk = (k + N) % N; var g = fr[cfk], m = g.querySelector('video,img').cloneNode(), box = full.querySelector('.cf-m');
      box.textContent = ''; m.removeAttribute('loading'); box.appendChild(m); if (m.play) { m.muted = true; m.loop = true; playIf(m, true); }
      full.querySelector('b').textContent = g.querySelector('b').textContent; full.querySelector('em').textContent = g.querySelector('em').textContent;
    };
    var shut = function () { full.hidden = true; full.querySelector('.cf-m').textContent = ''; document.documentElement.style.overflow = ''; if (back) back.focus({ preventScroll: true }); last = -1; move(); };
    fr.forEach(function (g, k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cine-open'; b.setAttribute('aria-label', 'Přes celý displej: ' + g.querySelector('b').textContent);
      b.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2h4v4M6 14H2v-4M14 2L9.5 6.5M2 14l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.addEventListener('click', function () {
        if (mode === 'reel' && k !== last) { goTo(k); return; }
        back = b; put(k); full.hidden = false; document.documentElement.style.overflow = 'hidden'; full.querySelector('.cf-x').focus({ preventScroll: true });
        fr.forEach(function (h) { var v = h.querySelector('video'); if (v) v.pause(); });
      });
      g.querySelector('.cine-frame').appendChild(b);
    });
    full.querySelector('.cf-x').addEventListener('click', shut);
    full.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    full.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0], along = innerHeight > innerWidth ? t.clientY - sy : t.clientX - sx, across = innerHeight > innerWidth ? t.clientX - sx : t.clientY - sy;
      if (Math.abs(along) > 45 && Math.abs(along) > Math.abs(across)) put(cfk + (along < 0 ? 1 : -1));
    });
    addEventListener('keydown', function (e) { if (full.hidden) return; if (e.key === 'Escape') shut(); else if (e.key === 'ArrowRight') put(cfk + 1); else if (e.key === 'ArrowLeft') put(cfk - 1); });
  }

  // Fotky: prohlížeč přes celou obrazovku.
  var lb = $('lb');
  if (lb) {
    var ph = Array.prototype.slice.call(document.querySelectorAll('.ph[data-full]')), lbAt = 0;
    var lbShow = function (i) { lbAt = (i + ph.length) % ph.length; var b = ph[lbAt]; $('lbImg').src = b.dataset.full; $('lbImg').alt = b.querySelector('img').alt; };
    ph.forEach(function (b, i) { b.addEventListener('click', function () { lbShow(i); lb.showModal(); }); });
    lb.addEventListener('click', function (e) {
      var a = e.target.dataset.lb; if (a === 'x' || e.target === lb) lb.close(); else if (a) lbShow(lbAt + Number(a));
    });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') lbShow(lbAt + 1); if (e.key === 'ArrowLeft') lbShow(lbAt - 1); });
  }


  // ---------- Netflix sekce ----------
  // Sdílet.
  var sh = $('shareBtn');
  if (sh) sh.addEventListener('click', function () {
    var d = { title: 'Vše je možné · dokumentární film', url: location.href.split('#')[0] };
    var toast = function (t) { var e = $('shareToast'); e.textContent = t; e.classList.add('on'); setTimeout(function () { e.classList.remove('on'); }, 2200); };
    if (navigator.share) navigator.share(d).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(function () { toast('Odkaz zkopírován'); }, function () { toast(d.url); });
    else toast(d.url);
  });

  // Video jen při najetí myší (nebo když je karta uprostřed na mobilu).
  var hoverPlay = function (root, sel) {
    var v = root.querySelector('video'); if (!v) return;
    var on = function () { if (mq.matches) return; root.classList.add('playing'); v.preload = 'auto'; var p = v.play(); if (p) p.catch(function () {}); };
    var off = function () { root.classList.remove('playing'); v.pause(); };
    root.addEventListener('mouseenter', on); root.addEventListener('mouseleave', off);
    root.addEventListener('focusin', on); root.addEventListener('focusout', off);
    return { on: on, off: off };
  };
  var touch = matchMedia('(hover: none)').matches;
  var autoRow = function (items) {
    // Na dotykových zařízeních hraje karta, která je vidět.
    var ctl = items.map(function (el) { return hoverPlay(el); });
    if (!touch) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = items.indexOf(e.target); if (ctl[i]) (e.isIntersecting ? ctl[i].on : ctl[i].off)(); });
    }, { threshold: .7 });
    items.forEach(function (el) { io.observe(el); });
  };
  autoRow(Array.prototype.slice.call(document.querySelectorAll('.kp-th')));
  autoRow(Array.prototype.slice.call(document.querySelectorAll('.t10 figure')));

  // Stav výroby: pruhy a celkové procento.
  var cwRow = $('cwRow');
  if (cwRow) onView(cwRow, function () {
    cwRow.classList.add('on');
    var t = document.querySelector('.cw-total'); t.dataset.count = t.dataset.to; countUp(t);
  }, .3);

  // Kapitoly: rozbalit všech 12.
  var et = $('kpToggle');
  if (et) et.addEventListener('click', function () {
    var o = $('kps').classList.toggle('all'); et.setAttribute('aria-expanded', String(o));
    et.querySelector('span').textContent = o ? 'Zobrazit méně' : 'Zobrazit všech 12';
    if (!o) $('epizody').scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth' });
  });

  // Top 10: šipky.
  document.querySelectorAll('.sc-btn[data-row]').forEach(function (b) {
    b.addEventListener('click', function () { var r = $(b.dataset.row); r.scrollBy({ left: Number(b.dataset.dir) * r.clientWidth * .7, behavior: mq.matches ? 'auto' : 'smooth' }); });
  });

  // Lidé: najetí = video, ikonka reproduktoru = zvuk zapnout / vypnout (platí pro všechny karty).
  // Na telefonu klepnutí na tvář pustí video rovnou se zvukem, další klepnutí ho zastaví.
  var people = Array.prototype.slice.call(document.querySelectorAll('.pv')), soundOn = false;
  var setSound = function (on) {
    soundOn = on;
    people.forEach(function (p) {
      p.classList.toggle('sound', on); p.querySelector('video').muted = !on;
      p.querySelector('.pv-snd').setAttribute('aria-pressed', String(on));
    });
  };
  var stopP = function (p) { p.querySelector('video').pause(); p.classList.remove('playing'); };
  var playP = function (p) {
    people.forEach(function (o) { if (o !== p) stopP(o); });
    var v = p.querySelector('video'); v.preload = 'auto'; v.currentTime = 0; v.muted = !soundOn;
    p.classList.add('playing');
    var pr = v.play();
    // Prohlížeč může zvuk zakázat: pak hraje potichu a ikonka to ukáže.
    if (pr) pr.catch(function (e) { if (e.name === 'NotAllowedError' && soundOn) { setSound(false); v.play().catch(function () {}); } });
  };
  people.forEach(function (p) {
    var v = p.querySelector('video'), bar = p.querySelector('.pv-prog'), btn = p.querySelector('.pv-snd');
    v.addEventListener('timeupdate', function () { if (v.duration) bar.style.transform = 'scaleX(' + (v.currentTime / v.duration) + ')'; });
    v.addEventListener('ended', function () { p.classList.remove('playing'); });
    var toggle = function () { setSound(!soundOn); if (soundOn || !p.classList.contains('playing')) playP(p); };
    if (!touch) {
      p.addEventListener('mouseenter', function () { if (!mq.matches || soundOn) playP(p); });
      p.addEventListener('mouseleave', function () { stopP(p); });
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (touch && p.classList.contains('playing')) setSound(!soundOn); else if (touch) { setSound(true); playP(p); } else toggle();
    });
    p.addEventListener('click', function () {
      if (!touch) return toggle();
      if (p.classList.contains('playing')) stopP(p); else { setSound(true); playP(p); }
    });
  });
  // Mimo obrazovku nic nehraje.
  if (people.length) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) people.forEach(stopP); }).observe(document.querySelector('.people'));

  // Pět zamčených klíčů: najetí nebo klepnutí sloup rozevře, klepnutí navíc zatřese zámkem.
  var keys = Array.prototype.slice.call(document.querySelectorAll('.kl'));
  var openKey = function (k) {
    keys.forEach(function (o) { o.classList.toggle('on', o === k); o.setAttribute('aria-expanded', String(o === k)); });
  };
  keys.forEach(function (k) {
    if (!touch) k.addEventListener('mouseenter', function () { openKey(k); });
    k.addEventListener('focus', function () { openKey(k); });
    k.addEventListener('click', function () { openKey(k); k.classList.remove('shake'); void k.offsetWidth; k.classList.add('shake'); });
  });

  // Přehrávač: video o projektu.
  var bnm = $('bnm');
  if (bnm) {
    var bv = $('bnmV');
    // Video o projektu se zvukem. Trailer má vlastní přehrávač #trp.
    var VP = { v: PROJEKT, t: 'Úvodní slovo', m: 'Video o projektu', d: 'Dan za necelé dvě minuty: proč jsme film natočili a kam s ním chceme.', img: '/vsejemozne/video/o_filmu.jpg' };
    var openB = function (b) {
      $('bnmT').textContent = b.t; $('bnmM').textContent = b.m; $('bnmD').textContent = b.d;
      bnm.classList.toggle('soon', !b.v); bnm.classList.toggle('snd', !!b.v);
      bv.muted = false; bv.loop = false; bv.poster = b.img;
      if (b.v) {
        // Stejné video se nenačítá znovu, jen se přetočí na začátek (plynulý start).
        if (bv.src !== new URL(b.v, location.href).href) bv.src = b.v;
        bv.preload = 'auto'; bv.currentTime = 0;
        var pr = bv.play();
        // Kdyby prohlížeč zvuk nepovolil, pustí se aspoň potichu.
        if (pr) pr.catch(function (e) { if (e.name === 'NotAllowedError' && !bv.muted) { bv.muted = true; bv.play().catch(function () {}); } });
      }
      else { bv.removeAttribute('src'); bv.load(); }
      bnm.showModal();
    };
    $('bnmCta').addEventListener('click', function () { closeB(); });

    // Okénko vlevo dole: vyjede u sekce Lead by example (#vize), hraje lehkou verzi bez zvuku,
    // klik otevře velký přehrávač s plnou kvalitou a zvukem od začátku.
    // Křížek ho schová jen do dalšího načtení stránky (Dan 30. 12.).
    var fv = $('fv');
    if (fv && PROJEKT) {
      var fvV = $('fvV'), shown = false;
      var hideF = function () {
        fv.classList.remove('in'); fvV.pause(); removeEventListener('scroll', half);
        setTimeout(function () { fv.hidden = true; }, 500);
      };
      var half = function () {
        var vz = $('vize');
        if (shown || (vz ? vz.getBoundingClientRect().top > innerHeight * 0.75 : scrollY < innerHeight)) return;
        shown = true; removeEventListener('scroll', half);
        fvV.src = PROJEKT_NAHLED || PROJEKT; fv.hidden = false;
        // Plnou verzi začne načítat dopředu, aby po kliknutí hned hrála.
        if (PROJEKT.indexOf('.') > 0 && bv.src !== new URL(PROJEKT, location.href).href) { bv.preload = 'auto'; bv.src = PROJEKT; bv.load(); }
        void fv.offsetWidth; fv.classList.add('in');
        if (!mq.matches) { var p = fvV.play(); if (p) p.catch(function () {}); }
      };
      addEventListener('scroll', half, { passive: true }); half();
      // U posuvníku s odměnami u formuláře premiéry a u patičky uhne, aby nic nezakrývalo.
      var busy = [];
      var avoid = new IntersectionObserver(function (es) {
        es.forEach(function (e) { busy = busy.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) busy.push(e.target); });
        fv.classList.toggle('away', busy.length > 0);
      });
      [$('dn'), document.querySelector('.ki'), $('fund'), $('tl'), $('prForm'), document.querySelector('.foot-bar')].forEach(function (el) { if (el) avoid.observe(el); });
      $('fvX').addEventListener('click', hideF);
      $('fvOpen').addEventListener('click', function () { hideF(); if (PROJEKT.indexOf('.') < 0 && pustVideo) pustVideo(PROJEKT, 'Vše je možné: o čem je film'); else openB(VP); });
    }
    var closeB = function () { bv.pause(); bnm.close(); };
    $('bnmX').addEventListener('click', closeB);
    bnm.addEventListener('click', function (e) { if (e.target === bnm) closeB(); });
    bnm.addEventListener('close', function () { bv.pause(); });
  }

  // Trailer: kinopřehrávač přes celou obrazovku. Spouští ho vše s data-trailer.
  (function () {
    var d = $('trp'); if (!d || !TRAILER) return;
    var v = $('trpV'), end = $('trpE'), hero = $('hv');
    // YouTube se načte až po kliknutí, do té doby se z něj nic nestahuje.
    var yt = TRAILER.indexOf('.') < 0, box = $('trpY'), yp = null, ted = '', posl = null;
    var ytPlay = function (id, nazev) {
      var jine = ted !== id; ted = id; posl = [id, nazev];
      if (!d.open) d.showModal();
      if (hero) hero.pause();
      if (yp && yp.seekTo) { if (jine) yp.loadVideoById(id); else { yp.seekTo(0, true); yp.playVideo(); } yp.getIframe().title = nazev; return; }
      if (box.firstChild) { if (!jine) return; box.textContent = ''; }
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&enablejsapi=1&playsinline=1&rel=0&hl=cs&iv_load_policy=3&color=white&origin=' + encodeURIComponent(location.origin);
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = nazev; f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.appendChild(f);
      // Trailer má vlastní titulky v obraze, automatické od YouTube se vypnou pokaždé, když naskočí.
      var noCc = function () { if (!yp || !yp.setOption || (yp.getOptions() || []).indexOf('captions') < 0) return; yp.setOption('captions', 'track', {}); yp.unloadModule('captions'); };
      var ready = function () {
        new YT.Player(f, { events: {
          onReady: function (e) { yp = e.target; if (!d.open) yp.pauseVideo(); },
          onStateChange: function (e) { if (e.data === 0) { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); end.hidden = false; } else if (e.data === 1) { end.hidden = true; noCc(); } },
          onApiChange: function () { noCc(); }
        } });
      };
      if (window.YT && YT.Player) ready();
      else { window.onYouTubeIframeAPIReady = ready; var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); }
    };
    if (yt) { v.hidden = true; box.hidden = false; }
    var play = function () {
      end.hidden = true;
      if (yt) { ytPlay(TRAILER, 'Oficiální trailer filmu Vše je možné'); return; }
      if (!v.getAttribute('src')) v.src = TRAILER;
      // Na počítači hraje v okně, na iPhonu se sám otevře přes celý displej.
      v.playsInline = !touch; v.muted = false; v.currentTime = 0;
      if (!d.open) d.showModal();
      if (hero) hero.pause();
      var p = v.play(); if (p) p.catch(function () {});
      if (touch && v.requestFullscreen) v.requestFullscreen().then(function () { return screen.orientation.lock('landscape'); }).catch(function () {});
    };
    var stop = function () { v.pause(); if (yt) { if (yp) yp.pauseVideo(); else box.textContent = ''; } if (hero && !mq.matches) { var p = hero.play(); if (p) p.catch(function () {}); } };
    var close = function () { d.close(); stop(); };
    document.querySelectorAll('[data-trailer]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); play(); }); });
    v.addEventListener('ended', function () {
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen();
      end.hidden = false;
    });
    v.addEventListener('play', function () { end.hidden = true; });
    $('trpR').addEventListener('click', function () { if (posl) { end.hidden = true; ytPlay(posl[0], posl[1]); } else play(); });
    pustVideo = function (id, nazev) { end.hidden = true; v.hidden = true; box.hidden = false; ytPlay(id, nazev); };
    $('trpC').addEventListener('click', close);
    $('trpX').addEventListener('click', close);
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.addEventListener('close', function () { if (!d.open) stop(); });
  })();

  // Premiéra: odpočet, formulář.
  var pc = $('prCount');
  if (pc) {
    var target = new Date(pc.dataset.date).getTime(), pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var u = {}; pc.querySelectorAll('[data-u]').forEach(function (e) { u[e.dataset.u] = e; });
    var tickC = function () {
      var d = Math.max(0, target - Date.now()) / 1000;
      u.d.textContent = Math.floor(d / 86400); u.h.textContent = pad(Math.floor(d % 86400 / 3600), 2);
      u.m.textContent = pad(Math.floor(d % 3600 / 60), 2); u.s.textContent = pad(Math.floor(d % 60), 2);
    };
    tickC(); setInterval(tickC, 1000);
    var prv = document.querySelector('.pr-v');
    if (prv) new IntersectionObserver(function (es) { playIf(prv, es[0].isIntersecting); }, { threshold: .1 }).observe(prv);
  }
  var pf = $('prForm');
  // Mapa krajů: klik na kraj vybere stejnou volbu jako skryté přepínače.
  var pm = $('prMap');
  if (pm) {
    var ks = Array.prototype.slice.call(pm.querySelectorAll('[data-k]')), rs = Array.prototype.slice.call(pm.querySelectorAll('input')), mo = $('mpOut');
    var info = function (n) {
      mo.firstElementChild.textContent = n || 'Vyberte kraj';
      mo.lastElementChild.textContent = !n ? 'Tečka na mapě je premiéra v Jihlavě.' : n === 'Kraj Vysočina' ? 'Tady to začne. Premiéra je v Jihlavě.' : 'Dáme vám vědět, až bude promítání u vás.';
    };
    var chosen = function () { var c = pm.querySelector('input:checked'); return c ? c.value : ''; };
    var paint = function () {
      var c = chosen(), f = document.activeElement;
      ks.forEach(function (p) { p.classList.toggle('on', p.dataset.k === c); p.classList.toggle('foc', f && f.name === 'kraj' && f.matches(':focus-visible') && f.value === p.dataset.k); });
      info(c); pm.classList.toggle('has', !!c);
    };
    ks.forEach(function (p) {
      p.addEventListener('click', function () {
        rs.forEach(function (i) { i.checked = i.value === p.dataset.k; });
        var m = $('prMsg'); if (m.dataset.kraj) { m.textContent = ''; m.className = 'pr-msg'; delete m.dataset.kraj; }
        paint();
      });
      p.addEventListener('mouseenter', function () { mo.firstElementChild.textContent = p.dataset.k; });
      p.addEventListener('mouseleave', function () { info(chosen()); });
    });
    rs.forEach(function (i) { ['change', 'focus', 'blur'].forEach(function (ev) { i.addEventListener(ev, paint); }); });
    paint();
  }
  if (pf) pf.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('prMsg'), btn = pf.querySelector('button[type=submit]');
    if (!pf.querySelector('input[name=kraj]:checked')) {
      msg.className = 'pr-msg err'; msg.textContent = 'Klikněte prosím na mapě na svůj kraj.'; msg.dataset.kraj = '1';
      pm.scrollIntoView({ block: 'center', behavior: mq.matches ? 'auto' : 'smooth' }); return;
    }
    btn.disabled = true; msg.className = 'pr-msg'; msg.textContent = 'Odesílám…';
    var body = new URLSearchParams(new FormData(pf)).toString();
    fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var city = pf.querySelector('input[name=kraj]:checked').value;
        try { localStorage.setItem('vjm-ceka', '1'); } catch (e) {}
        waiting();
        $('tkCity').textContent = city; $('tkSeat').textContent = 1 + Math.floor(Math.random() * 500);
        pf.hidden = true; $('prTicket').hidden = false;
      })
      .catch(function () { msg.className = 'pr-msg err'; msg.textContent = 'Nepodařilo se odeslat. Zkuste to prosím znovu, nebo napište na leapparkour@seznam.cz.'; })
      .then(function () { btn.disabled = false; });
  });


  // Pro školy: věty se rozsvěcují při scrollu a zůstanou svítit.
  var od = $('skOd');
  if (od && !mq.matches) {
    od.classList.add('js');
    var oio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('lit'); oio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -38% 0px' });
    od.querySelectorAll('li').forEach(function (l) { oio.observe(l); });
  }

  if ($('skShare')) $('skShare').href += '&body=' + encodeURIComponent('Film a beseda pro žáky, stojí za přečtení:\n' + location.href.split('#')[0]);

  // Pro školy: řada tváří, šipky na počítači (na telefonu se posouvá prstem).
  var rada = $('ssRada');
  if (rada) {
    var sip = document.querySelectorAll('[data-rada]');
    var radaS = function () { sip[0].disabled = rada.scrollLeft < 8; sip[1].disabled = rada.scrollLeft > rada.scrollWidth - rada.clientWidth - 8; };
    sip.forEach(function (b) { b.addEventListener('click', function () { rada.scrollBy({ left: +b.dataset.rada * (rada.children[0].offsetWidth + 14) * 2, behavior: mq.matches ? 'auto' : 'smooth' }); }); });
    rada.addEventListener('scroll', radaS, { passive: true }); addEventListener('resize', radaS); radaS();
  }

  // Pro školy: poptávka projekce (Netlify Forms).
  var sf = $('skForm');
  if (sf) sf.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('skMsg'), btn = sf.querySelector('button[type=submit]');
    btn.disabled = true; msg.textContent = 'Odesílám…';
    fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(sf)).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); sf.hidden = true; $('skOk').hidden = false; $('skOk').focus(); })
      .catch(function () { msg.textContent = 'Nepodařilo se odeslat. Zkuste to znovu, nebo napište na leapparkour@seznam.cz.'; })
      .then(function () { btn.disabled = false; });
  });

  // Plány podpory (styl výběru plánu na Netflixu).
  var plans = $('plans');
  if (plans) {
    var pls = plans.querySelectorAll('.pl');
    var choose = function (b) {
      pls.forEach(function (x) { var o = x === b; x.classList.toggle('on', o); x.setAttribute('aria-checked', String(o)); });
      $('plSel').textContent = b.dataset.n + ' · ' + b.dataset.p;
      var friend = b.dataset.k === 'pritel';
      document.querySelectorAll('.pl-pane').forEach(function (p) { p.hidden = (p.dataset.for === 'pritel') !== friend; });
      var cta = $('plCta');
      cta.href = friend ? 'mailto:leapparkour@seznam.cz?subject=' + encodeURIComponent('Přítel filmu Vše je možné') : '/vsejemozne/partneri.html#domluva';
    };
    pls.forEach(function (b) { b.addEventListener('click', function () { choose(b); }); });
    // Na mobilu ukázat vybraný plán uprostřed řady.
    var sel = plans.querySelector('.pl.on');
    if (sel && plans.scrollWidth > plans.clientWidth) plans.scrollLeft = sel.offsetLeft - (plans.clientWidth - sel.offsetWidth) / 2;
    plans.addEventListener('keydown', function (e) {
      var arr = Array.prototype.slice.call(pls), i = arr.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); arr[(i + 1) % arr.length].focus(); choose(arr[(i + 1) % arr.length]); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); arr[(i + arr.length - 1) % arr.length].focus(); choose(arr[(i + arr.length - 1) % arr.length]); }
    });
  }


  // Zlatý štítek: počet čekajících. Kdo se přihlásí na premiéru, vidí číslo o sebe vyšší.
  var waiting = function () {
    var w = $('dnWait'), me = false; if (!w) return;
    try { me = localStorage.getItem('vjm-ceka') === '1'; } catch (e) {}
    w.querySelector('span').innerHTML = me ? '<b>' + fmt(CEKA + 1) + '</b> lidí čeká na premiéru. I ty.' : 'Dalších <b>' + fmt(CEKA) + '</b> lidí čeká na premiéru';
  };
  waiting();

  // Lístek na film: sedadla s odměnami, částka na plátně a objednávka.
  var dnR = $('dnRange');
  if (dnR) {
    var VALS = [0, 150, 250, 300, 500, 600, 700, 790, 1000, 1500, 2000, 3000, 5000], MIN = VALS[1], FIRMA = 10000;
    var NAPORAD = 250, VSE = 790;
    var CENY = [[300, 'plakát'], [500, 'jméno v titulcích'], [600, 'sešit Pět klíčů'], [700, 'zákulisí'], [VSE, 'online premiéra']].concat(VIP.volno ? [[VIP.cena, 'VIP předpremiéra v kině']] : []);
    var rws = Array.prototype.slice.call(document.querySelectorAll('#dnRw li[data-steps]'));
    rws.forEach(function (li) { li._s = JSON.parse(li.dataset.steps); });
    var max = VALS.length - 1;
    // Účet: kontrola čísla a převod na IBAN. Bez platného účtu je prodej vypnutý.
    var toIban = function (u) {
      var m = /^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/.exec(String(u).replace(/\s/g, ''));
      if (!m) return '';
      var pre = ('000000' + (m[1] || '')).slice(-6), num = ('0000000000' + m[2]).slice(-10), w = [6, 3, 7, 9, 10, 5, 8, 4, 2, 1];
      var ok = function (x) { var s = 0; for (var i = 0; i < x.length; i++) s += Number(x[i]) * w[w.length - x.length + i]; return s % 11 === 0; };
      if (!ok(pre) || !ok(num)) return '';
      var bban = m[3] + pre + num, r = 0;
      (bban + '123500').split('').forEach(function (c) { r = (r * 10 + Number(c)) % 97; });
      return 'CZ' + ('0' + (98 - r)).slice(-2) + bban;
    };
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var iban = toIban(PRODEJ.ucet), demo = local && !(PRODEJ.zapnuto && iban), open$ = demo || (PRODEJ.zapnuto && !!iban);
    if (PRODEJ.zapnuto && !iban) console.error('PRODEJ.ucet ve web.js chybí nebo je špatně, prodej je vypnutý.');
    var get = function (v) { return [v >= NAPORAD ? 'Film napořád' : 'Film na týden'].concat(CENY.filter(function (c) { return v >= c[0]; }).map(function (c) { return c[1]; })).join(' + '); };
    var amt = $('dnAmt'), cur$ = VALS[Number(dnR.value)];
    var fit = function () { amt.style.width = '0'; amt.style.width = 'calc(' + amt.scrollWidth + 'px + .08em)'; };
    if (document.fonts) document.fonts.ready.then(function () { fit(); });
    window.addEventListener('resize', function () { fit(); });
    var render = function (v, fromInput) {
      cur$ = v;
      var txt = fmt(v);
      if (!fromInput) amt.value = txt;
      fit();
      var idx = v ? 1 : 0; VALS.forEach(function (x, i) { if (v >= x) idx = i; });
      if (fromInput) dnR.value = idx;
      dnR.setAttribute('aria-valuetext', txt + ' Kč');
      $('dnMinus').disabled = v <= 0; $('dnPlus').disabled = v >= VALS[max];
      // Plátno: velká je odměna z vybraného sedadla, pod ní všechno, co je v ceně taky.
      var last = rws.filter(function (li) { return v >= li._s[0][0] && !(li._s[0][0] === VIP.cena && !VIP.volno); }).pop() || rws[0];
      var rest = get(v).split(' + ').slice(0, -1); if (rest[0]) rest[0] = 'film napořád';
      var gt = !v ? 'Novinky o filmu' : v >= FIRMA ? 'Partner filmu' : last._s[0][1];
      if ($('dnGet').textContent !== gt) { $('dnGet').textContent = gt; [$('dnGet'), $('dnMore')].forEach(function (e) { e.classList.remove('dn-pop'); void e.offsetWidth; e.classList.add('dn-pop'); }); }
      $('dnMore').textContent = !v ? 'Zákulisí a zpráva, až film vyjde.' : v >= FIRMA ? 'Domluvíme se osobně.' : v < NAPORAD ? 'Napořád ho máš od ' + NAPORAD + '\u00a0Kč.' : !rest.length ? 'Pustíš si ho, kdy budeš chtít.' : 'A k tomu ' + (rest.length > 1 ? rest.slice(0, -1).join(', ') + ' a ' + rest[rest.length - 1] : rest[0]) + '.';
      var firm = v >= FIRMA;
      rws.forEach(function (li) {
        var s = li._s.filter(function (x) { return v >= x[0]; }).pop() || li._s[0], full = s[0] === VIP.cena && !VIP.volno, on = v >= s[0] && !full, was = li.classList.contains('on');
        li.querySelector('b').textContent = s[1];
        li.querySelector('em').textContent = full ? 'vyprodáno' : fmt(s[0]) + ' Kč';
        if (on !== was) li.classList.toggle('on', on);
        li.classList.toggle('no', full); li.classList.toggle('cur', v > 0 && li === last);
      });
      $('dnNote').textContent = !v ? 'Nic neplatíš. Stačí e-mail a jméno.' : firm ? 'Od 10 000 Kč se domluvíme osobně. Smlouva a faktura.' : v < NAPORAD ? 'Pošleme e-mailem, jakmile film vyjde. Pustíš si ho 7 dní.' : v >= VIP.cena && VIP.volno ? 'Uvidíš film jako první, s námi v Jihlavě. Jen ' + VIP.mist + ' míst.' : 'Pošleme e-mailem, jakmile film vyjde online.';
      $('dnCta').textContent = !v ? 'Přihlásit se zdarma' : firm ? 'Napište nám' : open$ ? 'Koupit · ' + fmt(Math.max(v, MIN)) + ' Kč' : 'Dejte mi vědět, až to spustíte';
    };
    var upd = function () { render(VALS[Number(dnR.value)], false); };
    amt.addEventListener('input', function () {
      var raw = amt.value.replace(/\D/g, '').slice(0, 7), n = Number(raw);
      amt.value = raw ? fmt(n) : '';
      if (raw) render(n, true); else fit();
    });
    amt.addEventListener('focus', function () { setTimeout(function () { amt.select(); }, 0); });
    amt.addEventListener('blur', function () { if (cur$ && cur$ < MIN) render(MIN, true); amt.value = fmt(cur$); fit(); });
    amt.addEventListener('keydown', function (e) { if (e.key === 'Enter') amt.blur(); });
    dnR.addEventListener('input', upd); upd();
    // Klik na sedadlo nastaví jeho cenu, + a − jdou po stupních (od vlastní částky na nejbližší).
    rws.forEach(function (li) { li.addEventListener('click', function () { if (li.classList.contains('no')) return; dnR.value = VALS.indexOf(li._s[0][0]); upd(); }); });
    var krok = function (d) {
      var x = d > 0 ? VALS.filter(function (n) { return n > cur$; })[0] : VALS.filter(function (n) { return n < cur$; }).pop();
      if (x !== undefined) { dnR.value = VALS.indexOf(x); upd(); }
    };
    $('dnPlus').addEventListener('click', function () { krok(1); }); $('dnMinus').addEventListener('click', function () { krok(-1); });
    // Sál se rozsvítí, až když je plátno vidět.
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting) $('dnSal').classList.add('run');
    }, { threshold: .15 }).observe($('dnSal'));

    // Objednávka: formulář, po odeslání QR platba.
    var ob = $('ob'), of = $('obForm'), f = of.elements, wait = false, own = false, val$ = 0, base$ = 0, up$ = null, what$ = [];
    // Nabídka navíc: nejvýš dvě věci. První je další stupeň podle zvolené částky, druhá lístek pro kamaráda.
    var DAREK = 200, STUPNE = [
      { pod: NAPORAD, na: NAPORAD, b: 'Film napořád', s: 'Místo týdne si ho pustíš, kdy budeš chtít.' },
      { pod: 500, na: 500, b: 'Jméno v titulcích', s: 'Uvidí ho každý, kdo film dokouká.' },
      { pod: VSE, na: VSE, b: 'Všechno online', s: '' }
    ].concat(VIP.volno ? { pod: VIP.cena, na: VIP.cena, b: 'VIP předpremiéra v kině', s: 'Uvidíš film jako první, s námi v Jihlavě.' } : []);
    // Předobjednávky oblečení. Ceny Dan 26. 12. 2026, poštovné je NÁVRH.
    var ZBOZI = { tricko: ['Tričko', 500], mikina: ['Mikina', 1290] }, POSTA = 100, mod$ = 'film';
    var newVs = function () {
      var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, r = new Uint16Array(1); crypto.getRandomValues(r);
      return String(d.getFullYear()).slice(-2) + z(d.getMonth() + 1) + z(d.getDate()) + ('000' + r[0] % 10000).slice(-4);
    };
    var stepTo = function (pay) {
      of.hidden = pay; $('obPay').hidden = !pay; $('obNov').hidden = true; ob.classList.toggle('pay', pay); ob.setAttribute('aria-labelledby', pay ? 'obPayH' : 'obH');
      Array.prototype.forEach.call($('obSt').children, function (li, i) { if (i === (pay ? 1 : 0)) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      $('obM').scrollTop = 0;
    };
    // Kontrola polí česky a hned u pole.
    var RULES = [
      ['email', 'obEe', function (x) { return !x.value.trim() ? mod$ === 'film' ? 'Napiš e-mail, pošleme ti na něj film.' : 'Napiš svůj e-mail.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.value.trim()) ? 'E-mail nevypadá správně.' : ''; }],
      ['jmeno', 'obJe', function (x) { return x.value.trim() ? '' : 'Napiš jméno a příjmení.'; }],
      ['velikost_tricko', 'obVTe', function () { return $('obVT').hidden || f.velikost_tricko.value ? '' : 'Vyber velikost.'; }],
      ['velikost_mikina', 'obVMe', function () { return $('obVM').hidden || f.velikost_mikina.value ? '' : 'Vyber velikost.'; }],
      ['vydejna', 'obVye', function (x) { return $('obZas').hidden || x.value.trim() ? '' : 'Napiš výdejní místo.'; }],
      ['telefon', 'obTee', function (x) { return $('obZas').hidden || x.value.replace(/\D/g, '').length >= 9 ? '' : 'Napiš telefon, Zásilkovna ho potřebuje.'; }],
      ['souhlas', 'obSe', function (x) { return x.checked ? '' : mod$ === 'novinky' ? 'Bez souhlasu ti nemůžeme psát.' : 'Bez souhlasu to nejde.'; }]
    ];
    // Velikost je skupina tlačítek, chyba se zapisuje k první z nich.
    var pole = function (n) { return f[n] instanceof RadioNodeList ? f[n][0] : f[n]; };
    var check = function (r) {
      var x = pole(r[0]), t = r[2](x); $(r[1]).textContent = t;
      if (t) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid');
      return !t;
    };
    RULES.forEach(function (r) {
      var x = pole(r[0]);
      of.querySelectorAll('[name=' + r[0] + ']').forEach(function (y) { y.addEventListener(y.type === 'text' || y.type === 'email' || y.type === 'tel' ? 'input' : 'change', function () { if (x.getAttribute('aria-invalid')) check(r); }); });
    });
    // Překlep v e-mailu: nabídne opravu, film by jinak nedošel.
    var TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.cz': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'senam.cz': 'seznam.cz', 'sezanm.cz': 'seznam.cz', 'seznma.cz': 'seznam.cz', 'seznam.com': 'seznam.cz', 'seznam.cy': 'seznam.cz', 'emial.cz': 'email.cz', 'centum.cz': 'centrum.cz' };
    var typo = function () {
      var p = f.email.value.trim().split('@'), d = p.length === 2 && TYPO[p[1].toLowerCase()];
      $('obFix').hidden = !d; if (d) { $('obFix').textContent = 'Myslíš ' + p[0] + '@' + d + '?'; $('obFix').dataset.v = p[0] + '@' + d; }
    };
    f.email.addEventListener('blur', function () { if (f.email.value.trim()) check(RULES[0]); typo(); });
    f.email.addEventListener('input', function () { $('obFix').hidden = true; });
    $('obFix').addEventListener('click', function () { f.email.value = this.dataset.v; this.hidden = true; check(RULES[0]); f.jmeno.focus(); });
    // Jméno do titulků se vyplňuje samo podle jména, dokud ho člověk nezmění.
    f.jmeno.addEventListener('input', function () { if (!own && val$ >= 500) { f.titulky.value = f.jmeno.value.slice(0, 40); } });
    f.titulky.addEventListener('input', function () { own = true; });
    // Enter na telefonu přeskočí na další pole místo odeslání.
    [f.email, f.jmeno].forEach(function (x, i) { x.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); (i ? (val$ >= 500 ? f.titulky : f.souhlas) : f.jmeno).focus(); } }); });
    f.titulky.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); f.titulky.blur(); } });

    // Přepočet ceny a obsahu podle zaškrtnuté nabídky navíc.
    var total = function () {
      if (mod$ === 'novinky') { val$ = 0; f.castka.value = 0; f.obsah.value = 'Novinky o filmu'; $('obSum').textContent = '0 Kč'; $('obDor').hidden = $('obZas').hidden = $('obTit').hidden = $('obVT').hidden = $('obVM').hidden = true; f.titulky.value = f.vydejna.value = f.telefon.value = ''; own = false; f.jmeno.enterKeyHint = 'done'; $('obInfo').textContent = 'Píšeme jen o filmu. Odhlásíš se kdykoliv, stačí nám napsat.'; return; }
      var shop = mod$ !== 'film', what = [], sum = 0;
      val$ = shop ? 0 : f.povysit.checked ? up$.na : base$;
      var vip = VIP.volno && val$ >= VIP.cena, post = shop && f.doruceni.value === 'zasilkovna', tit = val$ >= 500;
      if (!shop) { what.push(get(val$)); sum = val$; }
      if (f.darek.checked) { what.push('lístek pro kamaráda'); sum += DAREK; }
      ['tricko', 'mikina'].forEach(function (k) {
        var on = mod$ === k || f[k].checked, box = $(k === 'tricko' ? 'obVT' : 'obVM');
        box.hidden = !on; if (!on) f['velikost_' + k].forEach(function (y) { y.checked = false; });
        if (on) { what.push(shop && !what.length ? ZBOZI[k][0] : ZBOZI[k][0].toLowerCase()); sum += ZBOZI[k][1]; }
      });
      if (post) { what.push('Zásilkovna'); sum += POSTA; }
      $('obDor').hidden = !shop; $('obZas').hidden = !post;
      if (!post) f.vydejna.value = f.telefon.value = '';
      f.castka.value = sum; f.obsah.value = what.join(' + ');
      if (vip) what[0] = 'VIP předpremiéra + všechno online'; else if (val$ >= VSE) what[0] = 'Všechno online';
      what$ = what; $('obSum').textContent = fmt(sum) + ' Kč';
      $('obInfo').textContent = shop ? 'Vyrobíme po uzavření předobjednávek, nejpozději do 31. 12. 2027. Do 14 dnů od převzetí můžeš zboží vrátit.'
        : vip ? 'Datum předpremiéry pošleme aspoň 30 dní předem. Když se ti nebude hodit, vrátíme peníze.'
        : 'Film pošleme, jakmile vyjde online, nejpozději 31. 12. 2027. Do 14 dnů můžeš nákup zrušit.';
      $('obTit').hidden = !tit;
      if (!tit) { f.titulky.value = ''; own = false; }
      else if (!f.titulky.value) { f.titulky.value = f.jmeno.value.slice(0, 40); own = false; }
      f.jmeno.enterKeyHint = tit ? 'next' : 'done';
    };
    [f.povysit, f.darek, f.tricko, f.mikina].concat(Array.prototype.slice.call(of.querySelectorAll('[name=doruceni]'))).forEach(function (x) { x.addEventListener('change', total); });
    of.querySelectorAll('.ob-vel input').forEach(function (y) { y.addEventListener('change', function () { if (mod$ !== 'film' && y.name === 'velikost_' + mod$) $('obMs').textContent = 'Velikost ' + y.value; }); });
    // Po přidání trička nebo mikiny rovnou ukázat výběr velikosti.
    [[f.tricko, 'obVT'], [f.mikina, 'obVM']].forEach(function (p) { p[0].addEventListener('change', function () { if (p[0].checked) $(p[1]).scrollIntoView({ block: 'center', behavior: mq.matches ? 'auto' : 'smooth' }); }); });
    // Nová objednávka: nic navíc není zaškrtnuté, doručení je zdarma.
    var reset = function () {
      wait = false; f.vs.value = newVs();
      f.povysit.checked = f.darek.checked = f.tricko.checked = f.mikina.checked = false; f.doruceni.value = 'osobne';
      RULES.forEach(function (r) { $(r[1]).textContent = ''; pole(r[0]).removeAttribute('aria-invalid'); });
      of.querySelectorAll('.ob-vel input').forEach(function (y) { y.checked = false; });
    };
    var show = function () {
      // Novinky = 0 Kč: stejné okno, jen bez nabídky navíc, podmínek nákupu a platby.
      var free = mod$ === 'novinky', shop = mod$ !== 'film' && !free;
      $('obUp').hidden = $('obSt').hidden = $('obSo').hidden = free; $('obSn').hidden = !free; f.souhlas.checked = false;
      of.querySelector('button[type=submit]').textContent = free ? 'Přihlásit se zdarma' : 'Objednat a zaplatit';
      if (shop) $('obU1').hidden = true;
      $('obU2').hidden = shop;
      // Tričko: k lístku na předpremiéru místo dalšího stupně, nebo k mikině. Mikina jen k tričku.
      $('obU3').hidden = !(mod$ === 'mikina' || !shop && VIP.volno && base$ >= VIP.cena); $('obU4').hidden = mod$ !== 'tricko';
      $('obU3').querySelector('small').textContent = shop ? '' : 'Dostaneš ho na předpremiéře.';
      ['tricko', 'mikina'].forEach(function (k, i) { $('obU' + (3 + i)).querySelector('em').textContent = '+' + fmt(ZBOZI[k][1]) + ' Kč'; });
      $('obPost').textContent = '+' + fmt(POSTA) + ' Kč';
      $('obH').textContent = free ? 'Buď u filmu od začátku' : shop ? 'Tvoje předobjednávka' : 'Tvoje objednávka';
      $('obKam').textContent = free ? 'Kam ti máme psát' : shop ? 'Kam to poslat' : 'Kam ti film pošleme';
      // Velikost patří vždy k té věci, ke které se vybírá.
      $(mod$ === 'tricko' ? 'obMain' : 'obU3').appendChild($('obVT')); $(mod$ === 'mikina' ? 'obMain' : 'obU4').appendChild($('obVM'));
      ob.querySelectorAll('[data-im]').forEach(function (s) { s.hidden = s.dataset.im !== (free ? 'film' : mod$); });
      var co = get(base$).split(' + '), vip = VIP.volno && base$ >= VIP.cena;
      $('obMb').textContent = free ? 'Novinky o filmu' : shop ? ZBOZI[mod$][0] : vip ? 'VIP předpremiéra' : base$ >= VSE ? 'Všechno online' : co[0];
      $('obMs').textContent = free ? 'Zákulisí a zpráva, až film vyjde' : shop ? 'Vyber velikost' : vip ? 'Vstup do kina a všechno online' : co.slice(base$ >= VSE ? 0 : 1).filter(function (c) { return !/^VIP/.test(c); }).join(', ').replace(' v ', ' v\u00a0');
      $('obMc').textContent = fmt(shop ? ZBOZI[mod$][1] : base$) + ' Kč';
      total();
      $('obMsg').textContent = ''; stepTo(false);
      ob.showModal(); $('obM').scrollTop = 0;
    };

    $('dnCta').addEventListener('click', function () {
      if (cur$ >= FIRMA) { location.href = 'mailto:leapparkour@seznam.cz?subject=' + encodeURIComponent('Partnerství s filmem Vše je možné: ' + fmt(cur$) + ' Kč'); return; }
      if (!cur$) { mod$ = 'novinky'; base$ = 0; up$ = null; reset(); show(); return; }
      if (!open$) { $('premiera').scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth' }); return; }
      var v = Math.max(cur$, MIN);
      // Odeslaná a zatím nezavřená objednávka na stejnou částku: znovu ukázat platbu.
      if (wait && mod$ === 'film' && v === base$) { ob.showModal(); return; }
      mod$ = 'film'; base$ = v; reset();
      up$ = STUPNE.filter(function (s) { return v < s.pod; })[0] || null;
      $('obU1').hidden = !up$;
      if (up$) {
        // U vyšších stupňů vypsat přesně to, co k vybranému lístku přibude.
        var plus = CENY.filter(function (c) { return c[0] > v && c[0] <= up$.na; }).map(function (c) { return c[1]; });
        var list = plus.length > 1 ? plus.slice(0, -1).join(', ') + ' a ' + plus[plus.length - 1] : plus[0] || '';
        $('obU1').querySelector('b').textContent = up$.na === 500 && plus.length > 1 ? 'Plakát a jméno v titulcích' : up$.na === VSE && plus.length === 1 ? 'Online premiéra' : up$.b;
        $('obU1').querySelector('small').textContent = up$.s || (plus.length === 1 ? 'Pustíme si film společně a živě odpovíme na otázky.' : 'Přidáš ' + list.replace(/premiéra$/, 'premiéru') + '.');
        $('obU1').querySelector('em').textContent = '+' + fmt(up$.na - v) + ' Kč';
      }
      $('obU2').querySelector('em').textContent = '+' + fmt(DAREK) + ' Kč';
      show();
    });
    // Tlačítka Předobjednat u trička a mikiny.
    document.querySelectorAll('[data-zbozi]').forEach(function (b) {
      if (!open$) b.textContent = 'Dejte mi vědět';
      b.addEventListener('click', function () {
        if (!open$) { $('premiera').scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth' }); return; }
        if (wait && mod$ === b.dataset.zbozi) { ob.showModal(); return; }
        mod$ = b.dataset.zbozi; base$ = 0; up$ = null; reset(); show();
      });
    });
    $('obX').addEventListener('click', function () { ob.close(); });
    ob.addEventListener('mousedown', function (e) { ob._bg = e.target === ob; });
    ob.addEventListener('click', function (e) { if (e.target === ob && ob._bg) ob.close(); });
    $('onOk').addEventListener('click', function () { ob.close(); });
    $('obOk').addEventListener('click', function () { wait = false; ob.close(); });
    of.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = RULES.filter(function (r) { return !check(r); });
      if (bad.length) { var x = pole(bad[0][0]); x.focus({ preventScroll: true }); x.closest('.ob-f').scrollIntoView({ block: 'center', behavior: mq.matches ? 'auto' : 'smooth' }); return; }
      f.email.value = f.email.value.trim();
      var msg = $('obMsg'), btn = of.querySelector('button[type=submit]'), lab = btn.textContent;
      btn.disabled = true; btn.textContent = 'Odesílám…'; msg.className = 'pr-msg'; msg.textContent = '';
      if (mod$ === 'novinky') {
        // Jde i při vypnutém prodeji. Posílá se do vlastního formuláře, ať se nemíchá s objednávkami.
        var nov = { 'form-name': 'novinky-zdarma', jmeno: f.jmeno.value.trim(), email: f.email.value, souhlas: 'ano', obor: f.obor.value };
        (local ? Promise.resolve({ ok: true }) : fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(nov).toString() })).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          try { localStorage.setItem('vjm-ceka', '1'); } catch (e) {}
          waiting(); $('onE').textContent = f.email.value;
          stepTo(true); $('obPay').hidden = true; $('obNov').hidden = false; ob.setAttribute('aria-labelledby', 'obNovH'); $('obNovH').focus({ preventScroll: true });
        }).catch(function () { msg.className = 'pr-msg err'; msg.textContent = 'Přihlášení se neodeslalo. Zkus to znovu, nebo napiš na leapparkour@seznam.cz.'; })
          .then(function () { btn.disabled = false; btn.textContent = lab; });
        return;
      }
      var send = demo ? Promise.resolve({ ok: true }) : fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(of)).toString() });
      send.then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var vs = f.vs.value, v = f.castka.value;
        $('opW').textContent = what$.map(function (w) { var k = /^tričko/i.test(w) ? 'tricko' : /^mikina/i.test(w) ? 'mikina' : ''; return k ? w + ' ' + f['velikost_' + k].value : w; }).join(' + ').replace(' v ', ' v\u00a0');
        $('opA').textContent = fmt(Number(v)) + ' Kč'; $('opA').dataset.v = v; $('opU').textContent = demo ? 'doplníme' : PRODEJ.ucet; $('opV').textContent = vs; $('opE').textContent = f.email.value;
        $('obQr').innerHTML = window.qrSvg(demo ? 'UKAZKA - NEPLATIT' : 'SPD*1.0*ACC:' + iban + '*AM:' + v + '.00*CC:CZK*X-VS:' + vs + '*MSG:VSE JE MOZNE');
        wait = true; stepTo(true); $('obPayH').focus({ preventScroll: true }); f.souhlas.checked = false;
      }).catch(function () { msg.className = 'pr-msg err'; msg.textContent = 'Objednávka se neodeslala. Zkus to znovu, nebo napiš na leapparkour@seznam.cz.'; })
        .then(function () { btn.disabled = false; btn.textContent = lab; });
    });
    // Platba: kopírování údajů a uložení QR kódu (na telefonu ho nejde naskenovat z vlastní obrazovky).
    ob.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = $(b.dataset.copy), say = function (t) { b.textContent = t; $('obLive').textContent = t; setTimeout(function () { b.textContent = 'Kopírovat'; }, 1600); };
        Promise.resolve().then(function () { return navigator.clipboard.writeText(d.dataset.v || d.textContent); }).then(function () { say('Zkopírováno'); }, function () { getSelection().selectAllChildren(d); say('Podrž a zkopíruj'); });
      });
    });
    $('obSave').addEventListener('click', function () {
      var s = $('obQr').querySelector('svg').cloneNode(true), im = new Image();
      s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 720); s.setAttribute('height', 720);
      im.onload = function () {
        var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 800; x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 800); x.drawImage(im, 40, 40, 720, 720);
        c.toBlob(function (bl) {
          var file = new File([bl], 'platba-vse-je-mozne.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
          var l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = file.name; l.click(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 5000);
        }, 'image/png');
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
    });
  }

  // Pro partnery: kinosál je jen obraz. Osobní odkaz pro oslovení firem partneri.html#firma=Název%20firmy
  // (část za # se neposílá na server) dá jméno na plátno a do formuláře.
  var sal = $('paSal');
  if (sal) {
    var firm = '', hm = location.hash.match(/^#firma=(.+)/);
    if (hm) try { firm = decodeURIComponent(hm[1]).trim().slice(0, 28); } catch (err) { firm = ''; }
    if (firm) {
      $('paOut').textContent = $('paFirma').value = firm;
      $('paOut').style.setProperty('--n', Math.max(10, firm.length));
    }
    var salSeen = false;
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !salSeen) { salSeen = true; sal.classList.add('run'); }
    }, { threshold: .45 }).observe(sal);
    onView($('paMap'), function () { $('paMap').classList.add('on'); }, .4);
    $('paShare').href = 'mailto:?subject=' + encodeURIComponent('Naše jméno ve filmu?') + '&body=' +
      encodeURIComponent('Dokument Vše je možné z Vysočiny hledá partnery. Premiéru bude mít v kině v Jihlavě a míří k desítkám tisíc diváků po celé republice: kina, školy, sítě i online. Od 5 000 Kč, smlouva a faktura.\n\nPodívejte se, jak bychom vypadali na plátně:\n' + location.href.split('#')[0] + (firm ? '#firma=' + encodeURIComponent(firm) : ''));
  }
})();

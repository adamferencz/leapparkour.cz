// Vše je možné – interaktivní části webu (sdílené pro index, partneri, skoly).
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fmt = function (n) { return n.toLocaleString('cs-CZ'); };
  var $ = function (id) { return document.getElementById(id); };

  // VIDEA: až budou hotová, dát soubory do složky video/ a sem napsat cestu.
  // TRAILER prázdný = na webu je „Brzy“. PROJEKT = Danovo video o filmu (export z pracovní timeline 22. 12.).
  var TRAILER = '';                      // např. '/vsejemozne/video/trailer.mp4'
  var PROJEKT = '';
  var PROJEKT_NAHLED = ''; // lehká verze bez zvuku do okénka

  // Prodej lístků. Až bude účet spolku: ucet: '123456789/0800' a zapnuto: true.
  var PRODEJ = { zapnuto: false, ucet: '' };

  // Menu na telefonu.
  var bg = $('burger');
  if (bg) {
    var nav = bg.closest('.nav');
    bg.addEventListener('click', function () {
      var o = nav.classList.toggle('open'); bg.setAttribute('aria-expanded', String(o));
    });
    nav.querySelectorAll('.tabs a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); }); });
  }

  // Řada záběrů: obsah se zdvojí, aby smyčka navazovala.
  document.querySelectorAll('[data-strip]').forEach(function (s) {
    Array.prototype.slice.call(s.children).forEach(function (c) {
      var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true');
      k.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
      s.appendChild(k);
    });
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
    var upd = function () {
      tick = false; var h = innerHeight;
      tilts.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = (h - r.top) / (h * .55);
        el.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
      });
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); upd();
  }

  // Titulky: sem patří jen skuteční podporovatelé, kteří se zveřejněním jména souhlasí.
  var roll = $('roll');
  if (roll) {
    var PEOPLE = [];
    var tryName = $('tryName');
    var build = function () {
      var me = (tryName && tryName.value.trim()) || 'Vaše jméno';
      var part = document.createElement('div'); part.className = 'roll-part';
      var add = function (tag, txt, cls) { var e = document.createElement(tag); e.textContent = txt; if (cls) e.className = cls; return e; };
      var logo = document.createElement('img'); logo.src = '/vsejemozne/img/logo_vjm_maly.png'; logo.alt = ''; part.appendChild(logo);
      part.appendChild(add('h5', 'Film vznikl díky'));
      part.appendChild(add('p', 'Hlavní partner · volné místo', 'free'));
      part.appendChild(add('h5', 'Partneři filmu'));
      ['volné místo', 'volné místo', 'volné místo'].forEach(function (t) { part.appendChild(add('p', t, 'free')); });
      part.appendChild(add('h5', 'Přátelé filmu'));
      var g = document.createElement('div'); g.className = 'names';
      PEOPLE.slice(0, 8).forEach(function (n) { g.appendChild(add('p', n)); });
      g.appendChild(add('p', me, 'you'));
      PEOPLE.slice(8).forEach(function (n) { g.appendChild(add('p', n)); });
      part.appendChild(g);
      part.appendChild(add('h5', 'Natočili'));
      part.appendChild(add('p', 'Leap parkour, z. s.'));
      roll.textContent = '';
      roll.appendChild(part); roll.appendChild(part.cloneNode(true)).setAttribute('aria-hidden', 'true');
    };
    build();
    var jumped = false, DUR = 38;
    var showMe = function () {
      // Posune titulky tak, aby jméno bylo uprostřed plátna, a pak jedou dál.
      var you = roll.querySelector('.you'), scr = roll.parentNode;
      var y = you.offsetTop + you.offsetHeight / 2 - scr.clientHeight / 2;
      var frac = Math.max(0, y) / (roll.offsetHeight / 2);
      roll.style.animation = 'none'; void roll.offsetWidth;
      roll.style.animation = ''; roll.style.animationDelay = (-frac * DUR) + 's';
    };
    if (tryName) tryName.addEventListener('input', function () {
      roll.querySelectorAll('.you').forEach(function (e) { e.textContent = tryName.value.trim() || 'Vaše jméno'; });
      if (!jumped && !mq.matches) { jumped = true; showMe(); }
    });
    if (tryName) tryName.addEventListener('blur', function () { jumped = false; });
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
      vids.forEach(function (v, k) { v.classList.toggle('on', k === i); playIf(v, stageOn && k === i); });
    };
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setStep(Number(e.target.dataset.i)); });
    }, { rootMargin: innerWidth < 900 ? '-62% 0px -28% 0px' : '-45% 0px -45% 0px' });
    steps.forEach(function (s) { sio.observe(s); });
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


  // Cinematic: svislý scroll posouvá pás snímků do strany.
  var pin = $('cinePin');
  if (pin) {
    var track = $('cineTrack'), fr = track.querySelectorAll('.cine-f'), prog = $('cineProg'), no = $('cineNo');
    var wide = function () { return innerWidth > 760; };
    var size = function () { pin.style.setProperty('--pin', wide() ? ((fr.length - 1) * innerHeight * .85 + innerHeight) + 'px' : 'auto'); };
    var mid = function (k) { return fr[k].offsetLeft + fr[k].offsetWidth / 2; };
    var last = -1, ct = false;
    var move = function () {
      ct = false;
      var r = pin.getBoundingClientRect(), span = pin.offsetHeight - innerHeight;
      var p = wide() ? Math.max(0, Math.min(1, -r.top / Math.max(1, span))) : 0;
      if (wide()) {
        var f = p * (fr.length - 1), k0 = Math.floor(f), k1 = Math.min(fr.length - 1, k0 + 1), e = f - k0;
        e = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; // zastaví se na každém snímku
        var c = mid(k0) + (mid(k1) - mid(k0)) * e;
        track.style.transform = 'translate3d(' + (innerWidth / 2 - c).toFixed(1) + 'px,0,0)';
      }
      prog.style.width = (p * 100) + '%';
      var i = wide() ? Math.min(fr.length - 1, Math.round(p * (fr.length - 1))) : -1;
      var near = r.top < innerHeight && r.bottom > 0;
      if (i !== last || !near) {
        last = i; no.textContent = ('0' + (i + 1)).slice(-2);
        fr.forEach(function (f, k) {
          f.classList.toggle('on', !wide() || k === i);
          var v = f.querySelector('video'); if (v) playIf(v, near && (wide() ? Math.abs(k - i) <= 1 : true));
        });
      }
    };
    if (!wide()) fr.forEach(function (f) { var v = f.querySelector('video'); if (v) vio.observe(v); });
    size(); move();
    addEventListener('scroll', function () { if (!ct) { ct = true; requestAnimationFrame(move); } }, { passive: true });
    addEventListener('resize', function () { size(); last = -1; move(); });
    addEventListener('load', function () { size(); move(); });
  }

  // Fotky: prohlížeč přes celou obrazovku.
  var lb = $('lb');
  if (lb) {
    var ph = Array.prototype.slice.call(document.querySelectorAll('.ph[data-full]')), at = 0;
    var show = function (i) { at = (i + ph.length) % ph.length; var b = ph[at]; $('lbImg').src = b.dataset.full; $('lbImg').alt = b.querySelector('img').alt; $('lbCap').textContent = b.querySelector('img').alt; };
    ph.forEach(function (b, i) { b.addEventListener('click', function () { show(i); lb.showModal(); }); });
    lb.addEventListener('click', function (e) {
      var a = e.target.dataset.lb; if (a === 'x' || e.target === lb) lb.close(); else if (a) show(at + Number(a));
    });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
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

  // Přehrávač: trailer a video o projektu.
  var bnm = $('bnm');
  if (bnm) {
    var bv = $('bnmV');
    // Dvě videa, obě se zvukem. Prázdné v = „Brzy“.
    var VT = { v: TRAILER, t: 'Trailer', m: TRAILER ? 'Oficiální trailer' : 'Brzy', d: 'Oficiální trailer filmu.' + (TRAILER ? '' : ' Pracujeme na něm.'), img: '/vsejemozne/video/hero_poster.jpg' };
    var VP = { v: PROJEKT, t: 'Úvodní slovo', m: 'Video o projektu', d: 'Dan za minutu dvacet: proč jsme film natočili a kam s ním chceme.', img: '/vsejemozne/video/hero_poster.jpg' };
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
    var pt = $('playTrailer');
    if (pt) pt.addEventListener('click', function (e) { e.preventDefault(); openB(VT); });
    $('bnmCta').addEventListener('click', function () { closeB(); });

    // Okénko vlevo dole: vyjede u sekce Lead by example (#vize), hraje lehkou verzi bez zvuku,
    // klik otevře velký přehrávač s plnou kvalitou a zvukem od začátku.
    var fv = $('fv'), seen = false;
    try { seen = sessionStorage.getItem('fvSeen') === '1'; } catch (e) {}
    if (fv && PROJEKT && !seen) {
      var fvV = $('fvV'), shown = false;
      var hideF = function () {
        fv.classList.remove('in'); fvV.pause(); removeEventListener('scroll', half);
        try { sessionStorage.setItem('fvSeen', '1'); } catch (e) {}
        setTimeout(function () { fv.hidden = true; }, 500);
      };
      var half = function () {
        var vz = $('vize');
        if (shown || (vz ? vz.getBoundingClientRect().top > innerHeight * 0.75 : scrollY < innerHeight)) return;
        shown = true; removeEventListener('scroll', half);
        fvV.src = PROJEKT_NAHLED || PROJEKT; fv.hidden = false;
        // Plnou verzi začne načítat dopředu, aby po kliknutí hned hrála.
        if (bv.src !== new URL(PROJEKT, location.href).href) { bv.preload = 'auto'; bv.src = PROJEKT; bv.load(); } void fv.offsetWidth; fv.classList.add('in');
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
      $('fvOpen').addEventListener('click', function () { hideF(); openB(VP); });
    }
    var closeB = function () { bv.pause(); bnm.close(); };
    $('bnmX').addEventListener('click', closeB);
    bnm.addEventListener('click', function (e) { if (e.target === bnm) closeB(); });
    bnm.addEventListener('close', function () { bv.pause(); });
  }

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
      cta.href = friend ? 'mailto:leapparkour@seznam.cz?subject=' + encodeURIComponent('Přítel filmu Vše je možné') : '/vsejemozne/partneri.html#balicky';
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


  // Lístek na film: posuvník ceny a objednávka.
  var dnR = $('dnRange');
  if (dnR) {
    var VALS = [200, 250, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 5000], MIN = VALS[0], FIRMA = 10000;
    var TIERS = [[200, 'Divák'], [300, 'Sběratel'], [500, 'V titulcích']];
    var CENY = [[200, 'Film online'], [300, 'plakát'], [500, 'jméno v titulcích']];
    var rws = Array.prototype.slice.call(document.querySelectorAll('#dnRw li[data-steps]'));
    rws.forEach(function (li) { li._s = JSON.parse(li.dataset.steps); });
    var ticks = $('dnTicks'), max = VALS.length - 1;
    TIERS.forEach(function (t) {
      var d = document.createElement('span');
      d.style.setProperty('--x', VALS.indexOf(t[0]) / max);
      d.innerHTML = '<i></i><small>' + fmt(t[0]) + '</small>';
      d._v = t[0]; ticks.appendChild(d);
    });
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
    var get = function (v) { return CENY.filter(function (c) { return v >= c[0]; }).map(function (c) { return c[1]; }).join(' + '); };
    var amt = $('dnAmt'), cur$ = VALS[Number(dnR.value)];
    var fit = function () { amt.style.width = '0'; amt.style.width = 'calc(' + amt.scrollWidth + 'px + .08em)'; };
    if (document.fonts) document.fonts.ready.then(function () { fit(); });
    window.addEventListener('resize', function () { fit(); });
    var render = function (v, fromInput) {
      cur$ = v;
      var txt = fmt(v);
      if (!fromInput) amt.value = txt;
      fit();
      var idx = 0; VALS.forEach(function (x, i) { if (v >= x) idx = i; });
      if (fromInput) dnR.value = idx;
      dnR.setAttribute('aria-valuetext', txt + ' Kč');
      dnR.style.setProperty('--f', (dnR.value / max * 100) + '%');
      Array.prototype.forEach.call(ticks.children, function (d) { d.classList.toggle('on', v >= d._v); });
      var firm = v >= FIRMA, tt = TIERS.filter(function (t) { return v >= t[0]; }).pop(), tier = firm ? 'Partner filmu' : tt ? tt[1] : 'Od ' + MIN + ' Kč';
      var tEl = $('dnTier'); if (tEl.textContent !== tier) { tEl.textContent = tier; tEl.classList.remove('pop'); void tEl.offsetWidth; tEl.classList.add('pop'); }
      rws.forEach(function (li) {
        var s = li._s[0], on = v >= s[0], was = li.classList.contains('on');
        li.querySelector('b').textContent = s[1];
        li.querySelector('em').textContent = on ? '' : 'od ' + fmt(s[0]) + ' Kč';
        if (on !== was) { li.classList.toggle('on', on); if (on) { li.classList.remove('up'); void li.offsetWidth; li.classList.add('up'); } }
      });
      $('dnPay').hidden = firm; $('dnFirm').hidden = !firm;
      $('dnGet').textContent = get(Math.max(v, MIN));
      $('dnCta').textContent = firm ? 'Napište nám' : open$ ? 'Koupit · ' + fmt(Math.max(v, MIN)) + ' Kč' : 'Dejte mi vědět, až to spustíte';
    };
    var upd = function () { render(VALS[Number(dnR.value)], false); };
    amt.addEventListener('input', function () {
      var n = Number(amt.value.replace(/\D/g, '').slice(0, 7)) || 0;
      amt.value = n ? fmt(n) : '';
      render(n, true);
    });
    amt.addEventListener('focus', function () { setTimeout(function () { amt.select(); }, 0); });
    amt.addEventListener('blur', function () { if (cur$ < MIN) render(MIN, true); amt.value = fmt(cur$); fit(); });
    amt.addEventListener('keydown', function (e) { if (e.key === 'Enter') amt.blur(); });
    dnR.addEventListener('input', upd); upd();

    // Objednávka: formulář, po odeslání QR platba.
    var ob = $('ob'), of = $('obForm'), f = of.elements, wait = false, own = false, val$ = 0;
    var newVs = function () {
      var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }, r = new Uint16Array(1); crypto.getRandomValues(r);
      return String(d.getFullYear()).slice(-2) + z(d.getMonth() + 1) + z(d.getDate()) + ('000' + r[0] % 10000).slice(-4);
    };
    // Náhled vedle formuláře: jméno v titulcích, u levnějšího lístku název filmu.
    var face = function () {
      var tit = val$ >= 500;
      $('obVs').textContent = tit ? 'Děkujeme' : 'Lístek na film';
      $('obVn').textContent = tit ? f.titulky.value.trim() || 'Tvoje jméno' : 'Vše je možné';
    };
    var stepTo = function (pay) {
      of.hidden = pay; $('obPay').hidden = !pay; ob.setAttribute('aria-labelledby', pay ? 'obPayH' : 'obH');
      Array.prototype.forEach.call($('obSt').children, function (li, i) { if (i === (pay ? 1 : 0)) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      $('obM').scrollTop = 0;
    };
    // Kontrola polí česky a hned u pole.
    var RULES = [
      ['email', 'obEe', function (x) { return !x.value.trim() ? 'Napiš e-mail, pošleme ti na něj film.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.value.trim()) ? 'E-mail nevypadá správně.' : ''; }],
      ['jmeno', 'obJe', function (x) { return x.value.trim() ? '' : 'Napiš jméno a příjmení.'; }],
      ['souhlas', 'obSe', function (x) { return x.checked ? '' : 'Bez souhlasu to nejde.'; }]
    ];
    var check = function (r) {
      var x = f[r[0]], t = r[2](x); $(r[1]).textContent = t;
      if (t) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid');
      return !t;
    };
    RULES.forEach(function (r) {
      var x = f[r[0]];
      x.addEventListener(r[0] === 'souhlas' ? 'change' : 'input', function () { if (x.getAttribute('aria-invalid')) check(r); });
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
    f.jmeno.addEventListener('input', function () { if (!own && val$ >= 500) { f.titulky.value = f.jmeno.value.slice(0, 40); face(); } });
    f.titulky.addEventListener('input', function () { own = true; face(); });
    // Enter na telefonu přeskočí na další pole místo odeslání.
    [f.email, f.jmeno].forEach(function (x, i) { x.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); (i ? (val$ >= 500 ? f.titulky : f.souhlas) : f.jmeno).focus(); } }); });
    f.titulky.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); f.titulky.blur(); } });

    $('dnCta').addEventListener('click', function () {
      if (cur$ >= FIRMA) { location.href = 'mailto:leapparkour@seznam.cz?subject=' + encodeURIComponent('Partnerství s filmem Vše je možné: ' + fmt(cur$) + ' Kč'); return; }
      if (!open$) { $('premiera').scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth' }); return; }
      var v = Math.max(cur$, MIN);
      // Odeslaná a zatím nezavřená objednávka na stejnou částku: znovu ukázat platbu.
      if (wait && v === val$) { ob.showModal(); return; }
      wait = false; val$ = v;
      f.castka.value = v; f.obsah.value = get(v); f.vs.value = newVs();
      $('obGet').textContent = get(v).replace(' v ', ' v\u00a0'); $('obSum').textContent = fmt(v) + ' Kč';
      var tit = v >= 500, tn = $('tryName') && $('tryName').value.trim(); $('obTit').hidden = !tit;
      if (!tit) { f.titulky.value = ''; own = false; }
      else if (!f.titulky.value) { f.titulky.value = tn || f.jmeno.value.slice(0, 40); own = !!tn; }
      f.jmeno.enterKeyHint = tit ? 'next' : 'done';
      $('obDemo').hidden = !demo; $('obMsg').textContent = ''; face(); stepTo(false);
      ob.showModal(); $('obM').scrollTop = 0;
    });
    $('obX').addEventListener('click', function () { ob.close(); });
    ob.addEventListener('mousedown', function (e) { ob._bg = e.target === ob; });
    ob.addEventListener('click', function (e) { if (e.target === ob && ob._bg) ob.close(); });
    $('obOk').addEventListener('click', function () { wait = false; ob.close(); });
    of.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = RULES.filter(function (r) { return !check(r); });
      if (bad.length) { var x = f[bad[0][0]]; x.focus({ preventScroll: true }); x.closest('.ob-f').scrollIntoView({ block: 'center', behavior: mq.matches ? 'auto' : 'smooth' }); return; }
      f.email.value = f.email.value.trim();
      var msg = $('obMsg'), btn = of.querySelector('button[type=submit]'), lab = btn.textContent;
      btn.disabled = true; btn.textContent = 'Odesílám…'; msg.className = 'pr-msg'; msg.textContent = '';
      var send = demo ? Promise.resolve({ ok: true }) : fetch('/__forms.html', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(of)).toString() });
      send.then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var vs = f.vs.value, v = f.castka.value;
        $('opA').textContent = fmt(Number(v)) + ' Kč'; $('opA').dataset.v = v; $('opU').textContent = demo ? 'doplníme' : PRODEJ.ucet; $('opV').textContent = vs; $('opE').textContent = f.email.value;
        $('obQr').innerHTML = window.qrSvg(demo ? 'UKAZKA - NEPLATIT' : 'SPD*1.0*ACC:' + iban + '*AM:' + v + '.00*CC:CZK*X-VS:' + vs + '*MSG:LISTEK VSE JE MOZNE');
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
  // (část za # se neposílá na server) dá jméno na plátno, do nadpisu i do formuláře.
  var sal = $('paSal');
  if (sal) {
    var firm = '', hm = location.hash.match(/^#firma=(.+)/);
    if (hm) try { firm = decodeURIComponent(hm[1]).trim().slice(0, 28); } catch (err) { firm = ''; }
    if (firm) {
      $('paOut').textContent = $('paReal').textContent = $('paFirma').value = firm;
      $('paOut').style.setProperty('--n', Math.max(10, firm.length));
    }
    var salSeen = false;
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting; playIf($('paBg'), v);
      if (v && !salSeen) { salSeen = true; sal.classList.add('run'); }
    }, { threshold: .45 }).observe(sal);
    onView($('paMap'), function () { $('paMap').classList.add('on'); }, .4);
    document.querySelectorAll('.pa-film video').forEach(function (v) { vio.observe(v); });
    document.querySelectorAll('[data-lv]').forEach(function (b) { b.addEventListener('click', function () { $('paSel').value = b.dataset.lv; }); });
    $('paShare').href = 'mailto:?subject=' + encodeURIComponent('Naše jméno ve filmu?') + '&body=' +
      encodeURIComponent('Celovečerní dokument z Vysočiny hledá partnery. V létě 2027 má premiéru v kině v Jihlavě a míří k desítkám tisíc diváků po celé republice: kina, školy, sítě i online. Od 5 000 Kč, smlouva a faktura.\n\nPodívejte se, jak bychom vypadali na plátně:\n' + location.href.split('#')[0] + (firm ? '#firma=' + encodeURIComponent(firm) : ''));
  }
})();

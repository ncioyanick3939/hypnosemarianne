/* Praxis Soleil: kleine Spielereien und Animationen (Design v2) */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Kopf: transparent auf der Startseite, sonst normal */
  var home = document.body.classList.contains('home');
  function onScroll() {
    document.body.classList.toggle('scrolled', window.scrollY > 40);
    var bar = $('#sunbar i');
    if (bar) {
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.style.top = 'calc(' + (p * 100) + '% - ' + (p * 24) + 'px)';
    }
    if (!reduce) {
      var h = $('#hero-img');
      if (h && scrollY < innerHeight * 1.2) h.style.transform = 'scale(1.08) translateY(' + (scrollY * 0.12) + 'px)';
      $$('[data-parallax]').forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = 'translateY(' + (k * -60) + 'px)';
      });
    }
  }
  if (home) document.body.classList.toggle('scrolled', false);
  else document.body.classList.add('scrolled');
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Sonnen-Fortschritt am Rand */
  if (!reduce) { var sb = document.createElement('div'); sb.id = 'sunbar'; sb.setAttribute('aria-hidden', 'true'); sb.innerHTML = '<i></i>'; document.body.appendChild(sb); onScroll(); }

  /* Reveal */
  if (!home) {
    $$('main section h2, main section .kicker, main section .cal, main section .svc, main section .offer, main section .steps li, main section .pillars li, main section details, main section .two > div, .svc-grid > *').forEach(function (e) { e.classList.add('reveal'); });
  }
  var els = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
    /* Sicherheitsnetz: nichts bleibt unsichtbar */
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 4000);
  } else { els.forEach(function (e) { e.classList.add('in'); }); }

  /* Licht folgt dem Mauszeiger im Hero */
  var hero = $('.hero2'), glow = $('#hero-glow');
  if (hero && glow && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      glow.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* Tabs der Ruhe-Ecke */
  var tabs = $$('.tab');
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    if (t.id !== 't1') stopBreath();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i + tabs.length - 1) % tabs.length];
      if (n) { e.preventDefault(); n.focus(); selectTab(n); }
    });
  });

  /* 1. Atem-Kreis: 4 s ein, 6 s aus, 5 Runden */
  var orb = $('#orb'), txt = $('#orb-txt'), sub = $('#orb-sub'), btn = $('#breath-btn'), dots = $$('#dots i');
  var timer = null, running = false, round = 0;
  function setDots(n) { dots.forEach(function (d, i) { d.classList.toggle('on', i < n); }); }
  function cycle() {
    if (!running) return;
    txt.textContent = 'Ein'; sub.textContent = 'atmen …';
    orb.style.transition = 'transform 4s ease-in-out'; orb.style.transform = 'scale(1.08)';
    timer = setTimeout(function () {
      if (!running) return;
      txt.textContent = 'Aus'; sub.textContent = 'atmen …';
      orb.style.transition = 'transform 6s ease-in-out'; orb.style.transform = 'scale(.6)';
      timer = setTimeout(function () {
        round++; setDots(round);
        if (round >= 5) { finish(); } else { cycle(); }
      }, 6000);
    }, 4000);
  }
  function finish() {
    running = false; btn.textContent = 'Nochmal';
    txt.textContent = 'Schön'; sub.textContent = 'Das war Ihre Minute';
    orb.style.transition = 'transform 2s ease'; orb.style.transform = 'scale(.8)';
  }
  function stopBreath() {
    running = false; clearTimeout(timer);
    if (btn) { btn.textContent = 'Starten'; }
    if (orb) { orb.style.transition = 'transform 1s ease'; orb.style.transform = 'scale(.6)'; txt.textContent = 'Bereit?'; sub.textContent = 'Tippen zum Start'; setDots(0); round = 0; }
  }
  function toggleBreath() {
    if (running) { stopBreath(); return; }
    running = true; round = 0; setDots(0); btn.textContent = 'Stopp'; cycle();
  }
  if (btn) { btn.addEventListener('click', toggleBreath); orb.addEventListener('click', toggleBreath); orb.style.cursor = 'pointer'; orb.style.transform = 'scale(.6)'; }

  /* 2. Sonnenlauf */
  var rng = $('#sky-range');
  if (rng) {
    var S0 = $('#s0'), S1 = $('#s1'), sunG = $('#sun-g'), stars = $('#stars'), sunC = $('#sun-c'), cap = $('#sky-cap'), cloud = $('#cloud');
    var stops = [ // t, top, bottom, sun colour
      [0,   [38, 48, 92],   [244, 160, 120], [255, 206, 140]],
      [.18, [120, 160, 214], [252, 204, 160], [255, 226, 154]],
      [.5,  [86, 156, 226],  [190, 225, 248], [255, 244, 190]],
      [.8,  [120, 120, 190], [250, 160, 110], [255, 190, 110]],
      [1,   [22, 30, 66],   [226, 110, 100], [255, 160, 100]]
    ];
    var caps = ['Morgenröte. Der Tag gehört noch Ihnen.', 'Der Morgen wird hell.', 'Mittag. Ein Moment zum Durchatmen.', 'Goldenes Licht am Nachmittag.', 'Abendrot. Der Tag darf ausklingen.'];
    var mix = function (a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }); };
    var col = function (c) { return 'rgb(' + c.join(',') + ')'; };
    function sky() {
      var t = rng.value / 100, i = 0;
      while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
      var a = stops[i], b = stops[i + 1], k = (t - a[0]) / (b[0] - a[0]);
      S0.setAttribute('stop-color', col(mix(a[1], b[1], k)));
      S1.setAttribute('stop-color', col(mix(a[2], b[2], k)));
      sunC.setAttribute('fill', col(mix(a[3], b[3], k)));
      var x = 40 + t * 560, y = 290 - Math.sin(Math.PI * t) * 220;
      sunG.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      stars.setAttribute('opacity', Math.max(0, Math.max(.9 - t * 6, t * 5 - 3.6)).toFixed(2));
      cloud.setAttribute('transform', 'translate(' + ((t - .5) * -80) + ' 0)');
      cap.textContent = caps[Math.min(4, Math.floor(t * 4.999))];
      rng.setAttribute('aria-valuetext', cap.textContent);
    }
    rng.addEventListener('input', sky); sky();
    /* sanfter Selbstlauf, bis jemand den Regler anfasst */
    var auto = null, touched = false;
    $('#t2').addEventListener('click', function () {
      if (touched || reduce) return;
      var v = 12; clearInterval(auto);
      auto = setInterval(function () { v += .5; if (v >= 70) clearInterval(auto); rng.value = v; sky(); }, 60);
    });
    ['pointerdown', 'keydown'].forEach(function (ev) { rng.addEventListener(ev, function () { touched = true; clearInterval(auto); }); });
  }

  /* 3. Stimmungs-Sonnen */
  var moodsEl = $('#moods');
  if (moodsEl) {
    var moods = [
      { n: 'Angespannt', m: 'Klingt nach einem vollen Tag. Vielleicht hilft schon eine kurze Pause. Probieren Sie oben den Atem-Kreis aus. Wenn Sie mögen, sprechen wir in einem Erstgespräch darüber.', mouth: 'M22 44q10-6 20 0', brow: 1 },
      { n: 'Unruhig', m: 'Wenn die Gedanken kreisen, darf es helfen, einmal alles auf den Tisch zu legen. Im Erstgespräch haben Sie dafür Raum, ganz ohne Verpflichtung.', mouth: 'M22 42q10-3 20 0', brow: 2 },
      { n: 'Müde', m: 'Müde Tage gibt es. Gönnen Sie sich heute etwas Ruhe. Wenn Sie wissen möchten, wie ich Sie begleiten kann: Das Erstgespräch ist kostenlos.', mouth: 'M24 43h16', brow: 3 },
      { n: 'Ganz okay', m: 'Schön. Wenn Sie aus einem guten Gefühl heraus etwas Neues anstossen möchten, kann Coaching ein guter Weg sein.', mouth: 'M22 40q10 6 20 0', brow: 0 },
      { n: 'Voller Tatendrang', m: 'Wunderbar! Nutzen Sie diese Energie. Vielleicht für ein Ziel, das Sie schon länger im Kopf haben? Ich begleite Sie gern dabei.', mouth: 'M20 38q12 12 24 0z', brow: 0 }
    ];
    var rayP = 'M32 4v7M32 53v7M4 32h7M53 32h7M12 12l5 5M47 47l5 5M12 52l5-5M47 17l5-5';
    var cols = ['#C9D3BE', '#D9D3A8', '#CFC6D6', '#F3D392', '#F0B45A'];
    moods.forEach(function (o, i) {
      var li = document.createElement('li');
      var brows = ['', '<path d="M19 25l8 3M45 25l-8 3"/>', '<path d="M19 27l8-2M45 27l-8-2"/>', '<path d="M19 27h8M37 27h8"/>'][o.brow] || '';
      li.innerHTML = '<button type="button" class="mood" aria-pressed="false"><svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#7B8975" stroke-width="3" stroke-linecap="round"><path d="' + rayP + '"/></g><circle cx="32" cy="32" r="18" fill="' + cols[i] + '"/><g stroke="#263D34" stroke-width="2.4" stroke-linecap="round" fill="none"><circle cx="25" cy="31" r=".6" fill="#263D34"/><circle cx="39" cy="31" r=".6" fill="#263D34"/>' + brows + '<path d="' + o.mouth + '" transform="translate(0 -2)"/></g></svg><span>' + o.n + '</span></button>';
      li.firstChild.addEventListener('click', function () {
        $$('.mood', moodsEl).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        this.setAttribute('aria-pressed', 'true');
        var out = $('#mood-out'); out.hidden = false; $('#mood-msg').textContent = o.m;
        $('#mood-link').textContent = i > 2 ? 'Coaching anfragen' : 'Erstgespräch vereinbaren';
        if (!reduce) out.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      });
      moodsEl.appendChild(li);
    });
  }

  /* Klick-Funken auf der Sonne im Logo (Osterei) */
  var logo = $('.brand svg');
  if (logo && !reduce) {
    logo.addEventListener('click', function (e) {
      for (var i = 0; i < 10; i++) {
        var s = document.createElement('i'), a = Math.PI * 2 * i / 10;
        s.style.cssText = 'position:fixed;z-index:200;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:8px;height:8px;border-radius:50%;background:#E2A94E;pointer-events:none';
        document.body.appendChild(s);
        s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * 60 + 'px,' + Math.sin(a) * 60 + 'px)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = (function (n) { return function () { n.remove(); }; })(s);
      }
    });
  }
})();

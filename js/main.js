/* 株式会社ニュクス — site script (no dependencies) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
   * お問い合わせ送信先
   * アドレスを変える場合は、ここ（1か所）を差し替えてください。
   * GitHub Pages は静的サイトのためサーバー送信ができません。
   * 現在は送信ボタンでメールソフトを起動し、入力内容を本文に入れる方式です。
   * 日本語・繁體中文（zh/）・英語（en/）の全お問い合わせページで共通です。
   * フォーム送信サービス（Formspree 等）を使う場合は、各 contact.html の
   * <form> に action を設定し、下の submit 処理を外してください。
   * --------------------------------------------------------------- */
  var CONTACT_EMAIL = 'info@nyxjapan.com';

  var root = document.documentElement;

  /* opening (top page, first visit in a session): aim the closing curtain at the moon;
     a click, key, wheel or touch skips straight to the finished hero */
  var opening = document.querySelector('.opening');
  if (opening && !root.classList.contains('intro-seen')) {
    var moon = document.querySelector('.ec-moon circle');
    var aim = function () {
      if (!moon) return;
      var r = moon.getBoundingClientRect();
      opening.style.setProperty('--mx', (r.left + r.width / 2) + 'px');
      opening.style.setProperty('--my', (r.top + r.height / 2) + 'px');
      opening.style.setProperty('--mr', (r.width / 2) + 'px');
    };
    aim();
    window.addEventListener('resize', aim);
    var skip = function () {
      root.classList.add('intro-seen');
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.removeEventListener(t, skip); });
    };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { window.addEventListener(t, skip, { passive: true }); });
    window.setTimeout(function () { window.removeEventListener('resize', aim); skip(); }, 5800);
  }

  /* header: transparent at the very top, frosted after scrolling */
  var setScrolled = function () { root.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', setScrolled, { passive: true });
  setScrolled();

  /* UI messages per language (html lang="ja" / "zh-Hant" / "en") */
  var I18N = {
    ja: {
      menuOpen: 'メニューを開く', menuClose: 'メニューを閉じる',
      invalid: '未入力または形式が正しくない項目があります。赤く表示された項目をご確認ください。',
      name: '【お名前】', company: '【会社名】', email: '【メールアドレス】', tel: '【電話番号】', category: '【お問い合わせ種別】', message: '【お問い合わせ内容】',
      subject: function (cat, name) { return '【お問い合わせ】' + cat + '（' + name + ' 様）'; },
      opened: 'メールソフトを起動しました。内容をご確認のうえ、メールソフトから送信してください。<br>起動しない場合は {mail} まで直接ご連絡ください。'
    },
    'zh-Hant': {
      menuOpen: '開啟選單', menuClose: '關閉選單',
      invalid: '部分項目尚未填寫或格式不正確，請檢查以紅色標示的項目。',
      name: '【姓名】', company: '【公司名稱】', email: '【電郵地址】', tel: '【電話號碼】', category: '【查詢類別】', message: '【查詢內容】',
      subject: function (cat, name) { return '【查詢】' + cat + '（' + name + '）'; },
      opened: '已開啟電郵程式。請確認內容後，從電郵程式發送。<br>如未能開啟，請直接發送電郵至 {mail} 與我們聯絡。'
    },
    en: {
      menuOpen: 'Open menu', menuClose: 'Close menu',
      invalid: 'Some fields are missing or invalid. Please check the fields highlighted in red.',
      name: 'Name: ', company: 'Company: ', email: 'Email: ', tel: 'Phone: ', category: 'Inquiry type: ', message: 'Message:',
      subject: function (cat, name) { return '[Inquiry] ' + cat + ' (' + name + ')'; },
      opened: 'Your email app has been opened. Please review the message and send it from your email app.<br>If it did not open, please contact us directly at {mail}.'
    }
  };
  var T = I18N[root.lang] || I18N.ja;

  /* phones: the header (and its language switcher) scrolls away, so the
     switcher is copied to the bottom of the menu as well (hidden on desktop) */
  var gnav = document.querySelector('.global-nav');
  var lsw = document.querySelector('.site-header .lang-switch');
  if (gnav && lsw) {
    var navLang = lsw.cloneNode(true);
    navLang.classList.add('nav-lang');
    gnav.appendChild(navLang);
  }

  /* language switcher: keep the current #section when switching language */
  document.querySelectorAll('.lang-switch a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash;
    });
  });

  /* mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = root.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
    });
    document.querySelectorAll('.global-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        root.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('nav-open')) {
        root.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* scroll reveal (skipped when the visitor prefers reduced motion) */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* hero: scroll-linked eclipse (--p 0→1) */
  var hero = document.querySelector('.hero');
  if (hero && !reduce) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var h = hero.offsetHeight || 1;
      var p = Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
      hero.style.setProperty('--p', p.toFixed(4));
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* SCROLL cue: the light travels down its line as the cue itself rises on screen,
     so it works the same whether the cue starts in view (PC) or below it (phones) */
  var cue = document.querySelector('.hero-cue');
  if (cue && !reduce) {
    var cueTick = false;
    var cueUpdate = function () {
      cueTick = false;
      var r = cue.getBoundingClientRect();
      var moved = window.innerHeight * 0.94 - r.bottom;           /* px risen past the start line */
      var t = Math.min(1, Math.max(0, moved / 200));                /* 200px of scroll = full line */
      var o = Math.min(1, Math.max(0, 1 - (moved - 230) / 120));    /* then fade over 120px */
      cue.style.setProperty('--cue', t.toFixed(3));
      cue.style.setProperty('--cue-o', o.toFixed(3));
    };
    window.addEventListener('scroll', function () {
      if (!cueTick) { cueTick = true; window.requestAnimationFrame(cueUpdate); }
    }, { passive: true });
    window.addEventListener('resize', cueUpdate);
    cueUpdate();
  }

  /* hero headline: the red word turns into media names (ポスター → 広告 → SNS → Web → back) */
  var rot = document.querySelector('.hero h1 em[data-rot]');
  if (rot && !reduce) {
    var words = rot.getAttribute('data-rot').split('|');
    var marks = document.querySelectorAll('.hero-media span');
    var h1 = rot.closest('h1');
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim()); /* screen readers keep the original line */
    var k = 0;
    var swap = function () {
      if (document.hidden) return;
      k = (k + 1) % words.length;
      rot.classList.remove('rot-in');
      rot.classList.add('rot-out');
      window.setTimeout(function () {
        rot.textContent = words[k];
        rot.classList.remove('rot-out');
        rot.classList.add('rot-in');
        for (var m = 0; m < marks.length; m++) marks[m].classList.toggle('on', m === k - 1);
      }, 400);
    };
    window.setTimeout(function () { swap(); window.setInterval(swap, 2600); }, root.classList.contains('intro-seen') ? 1600 : 5500);
  }

  /* cards: soft 桜色 light that follows the pointer */
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('a.biz-card').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- motion: 墨入れ / 夜になる / 速度で走る帯 / 文字ロール ----------
     参考: Motion Prompt #146 / #148 / #243 / #156 (MIT) https://showheyohtaki.github.io/motion-prompt/ */
  if (!reduce && window.CSS && CSS.supports('color', 'color-mix(in srgb, red, blue)')) {
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var jobs = [];
    var queued = false;
    var runJobs = function () { queued = false; for (var j = 0; j < jobs.length; j++) jobs[j](); };
    var kick = function () { if (!queued) { queued = true; window.requestAnimationFrame(runJobs); } };
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    window.addEventListener('load', kick);

    /* 墨入れ: character n darkness = clamp(p·(N+2) − n), p 0→1 while the heading
       rises from 92% to 42% of the screen (always finishing by the end of the page).
       Headings already on screen when the page opens are shown fully inked. */
    var inks = [];
    document.querySelectorAll('.section-title, .cta-band h2').forEach(function (el) {
      var chars = [];
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            Array.from(c.nodeValue).forEach(function (ch) {
              if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); return; }
              var s = document.createElement('span'); s.className = 'ink-ch'; s.textContent = ch; frag.appendChild(s); chars.push(s);
            });
            node.replaceChild(frag, c);
          } else if (c.nodeType === 1) walk(c);
        });
      };
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      walk(el);
      var done = el.getBoundingClientRect().top < window.innerHeight * 0.92;
      inks.push({ el: el, ch: chars, last: -1, done: done });
    });
    if (inks.length) {
      root.classList.add('fx-ink');
      inks.forEach(function (o) { if (o.done) o.ch.forEach(function (s) { s.style.setProperty('--k', 1); }); });
      jobs.push(function () {
        var H = window.innerHeight, maxY = document.documentElement.scrollHeight - H;
        inks.forEach(function (o) {
          if (o.done) return;
          var r = o.el.getBoundingClientRect();
          if (r.bottom < -50 || r.top > H + 50) return;
          var start = H * 0.92;
          var end = Math.max(H * 0.42, r.top - (maxY - window.scrollY) + 4);
          var p = clamp((start - r.top) / Math.max(1, start - end), 0, 1);
          if (Math.abs(p - o.last) < 0.002) return;
          o.last = p;
          var N = o.ch.length + 2;
          o.ch.forEach(function (s, n) { s.style.setProperty('--k', clamp(p * N - n, 0, 1).toFixed(3)); });
        });
      });
    }

    /* 夜になる: blend 0→1 over 5%–95% of the screen before the contact band (quadratic in-out) */
    var band = document.querySelector('.cta-band');
    if (band) {
      root.classList.add('fx-night');
      var stars = document.createElement('div');
      stars.className = 'fx-stars'; stars.setAttribute('aria-hidden', 'true');
      [[12, 18], [22, 74], [8, 52], [31, 36], [70, 14], [84, 62], [91, 30], [64, 84], [47, 9], [77, 44], [17, 90], [94, 80]].forEach(function (p) {
        var d = document.createElement('i'); d.style.left = p[0] + '%'; d.style.top = p[1] + '%'; stars.appendChild(d);
      });
      band.insertBefore(stars, band.firstChild);
      var logos = document.querySelectorAll('.site-header .logo-img, .site-footer .logo-img');
      var themeMeta = document.querySelector('meta[name="theme-color"]');
      var lastN = -1, night = false;
      jobs.push(function () {
        var H = window.innerHeight;
        var x = clamp(((H - band.getBoundingClientRect().top) / H - 0.05) / 0.9, 0, 1);
        var n = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        if (Math.abs(n - lastN) < 0.002) return;
        lastN = n;
        root.style.setProperty('--n', n.toFixed(3));
        if ((n > 0.5) !== night) {
          night = n > 0.5;
          logos.forEach(function (img) {
            var src = img.getAttribute('src');
            img.setAttribute('src', night ? src.replace('logo-nyx-dark.svg', 'logo-nyx.svg') : src.replace(/logo-nyx\.svg$/, 'logo-nyx-dark.svg'));
          });
          if (themeMeta) themeMeta.setAttribute('content', night ? '#0d0015' : '#fbfaf5');
        }
      });
    }

    /* 速度で走る帯: base speed as before plus the scroll speed, rows follow the scroll
       direction, and the big row leans clamp(v / 130, ±9)° */
    var mqEl = document.querySelector('.mq');
    if (mqEl) {
      root.classList.add('fx-mq');
      var rows = Array.prototype.map.call(mqEl.querySelectorAll('.mq-track'), function (tr, i) {
        return { el: tr, x: 0, dir: i ? 1 : -1, secs: i ? 60 : 48, lean: !i };
      });
      var lastY = window.scrollY, lastT = 0, vel = 0, sign = 1, onScreen = false;
      var tick = function (now) {
        if (!onScreen) { lastT = 0; return; }
        var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
        lastT = now;
        var v = (window.scrollY - lastY) / dt; lastY = window.scrollY;
        vel += (v - vel) * 0.18;
        if (Math.abs(vel) > 40) sign = vel > 0 ? 1 : -1;
        rows.forEach(function (r) {
          var half = r.el.scrollWidth / 2;
          r.x += r.dir * sign * (half / r.secs + Math.abs(vel) * 0.9) * dt;
          r.x = ((r.x % half) - half) % half;
          var sk = r.lean ? clamp(vel / 130, -9, 9) : 0;
          r.el.style.transform = 'translate3d(' + r.x.toFixed(2) + 'px,0,0) skewX(' + (-sk).toFixed(2) + 'deg)';
        });
        window.requestAnimationFrame(tick);
      };
      new IntersectionObserver(function (es) {
        var was = onScreen; onScreen = es[0].isIntersecting;
        if (onScreen && !was) { lastY = window.scrollY; window.requestAnimationFrame(tick); }
      }).observe(mqEl);
    }

    /* 文字ロール (mouse only): letters 0.035 s apart, 0.36 s each, cubic in-out */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      root.classList.add('fx-roll');
      document.querySelectorAll('.global-nav > a, .btn, .text-link').forEach(function (a) {
        var tn = Array.prototype.find.call(a.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
        if (!tn) return;
        var word = tn.nodeValue.trim();
        var wrap = document.createElement('span'); wrap.className = 'tr';
        ['tr-a', 'tr-b'].forEach(function (cls) {
          var layer = document.createElement('span'); layer.className = cls;
          if (cls === 'tr-b') layer.setAttribute('aria-hidden', 'true');
          Array.from(word).forEach(function (ch, i) { var e = document.createElement('i'); e.textContent = ch; e.style.setProperty('--i', i); layer.appendChild(e); });
          wrap.appendChild(layer);
        });
        a.replaceChild(wrap, tn);
      });
    }

    kick();
  }

  /* contact form */
  var form = document.getElementById('contact-form');
  if (!form) return;

  document.querySelectorAll('[data-contact-email]').forEach(function (el) {
    el.textContent = CONTACT_EMAIL;
  });

  var status = document.getElementById('form-status');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setInvalid(field, bad) {
    var wrap = field.closest('.field');
    if (wrap) wrap.classList.toggle('invalid', bad);
    field.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  function check(field) {
    var v = (field.value || '').trim();
    var bad = false;
    if (field.type === 'checkbox') bad = field.required && !field.checked;
    else if (field.required && !v) bad = true;
    else if (field.type === 'email' && v && !emailRe.test(v)) bad = true;
    setInvalid(field, bad);
    return !bad;
  }

  Array.prototype.forEach.call(form.elements, function (el) {
    if (!el.name) return;
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') check(el); });
    el.addEventListener('change', function () { check(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (!check(el) && !firstBad) firstBad = el;
    });
    if (firstBad) {
      status.className = 'form-status show';
      status.textContent = T.invalid;
      firstBad.focus();
      return;
    }

    var f = form.elements;
    var lines = [
      T.name + f.name.value.trim(),
      T.company + (f.company.value.trim() || '-'),
      T.email + f.email.value.trim(),
      T.tel + (f.tel.value.trim() || '-'),
      T.category + f.category.value,
      '',
      T.message,
      f.message.value.trim()
    ];
    var subject = T.subject(f.category.value, f.name.value.trim());
    var href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));

    status.className = 'form-status show ok';
    status.innerHTML = T.opened.replace('{mail}', '<a class="text-link" href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>');
    window.location.href = href;
  });
})();

/* 株式会社ニュクス — site script (no dependencies) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
   * お問い合わせ送信先
   * TODO: 正式なメールアドレスが決まったら、ここ（1か所）を差し替えてください。
   *   例) var CONTACT_EMAIL = 'info@nyx-xxxx.co.jp';
   * GitHub Pages は静的サイトのためサーバー送信ができません。
   * 現在は送信ボタンでメールソフトを起動し、入力内容を本文に入れる方式です。
   * 日本語・繁體中文（zh/）・英語（en/）の全お問い合わせページで共通です。
   * フォーム送信サービス（Formspree 等）を使う場合は、各 contact.html の
   * <form> に action を設定し、下の submit 処理を外してください。
   * --------------------------------------------------------------- */
  var CONTACT_EMAIL = 'info@example.com';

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

/* 株式会社ニュクス — site script (no dependencies) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
   * お問い合わせ送信先
   * TODO: 正式なメールアドレスが決まったら、ここ（1か所）を差し替えてください。
   *   例) var CONTACT_EMAIL = 'info@nyx-xxxx.co.jp';
   * GitHub Pages は静的サイトのためサーバー送信ができません。
   * 現在は送信ボタンでメールソフトを起動し、入力内容を本文に入れる方式です。
   * フォーム送信サービス（Formspree 等）を使う場合は、contact.html の
   * <form> に action を設定し、下の submit 処理を外してください。
   * --------------------------------------------------------------- */
  var CONTACT_EMAIL = 'info@example.com';

  var root = document.documentElement;

  /* mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = root.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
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
      status.textContent = '未入力または形式が正しくない項目があります。赤く表示された項目をご確認ください。';
      firstBad.focus();
      return;
    }

    var f = form.elements;
    var lines = [
      '【お名前】' + f.name.value.trim(),
      '【会社名】' + (f.company.value.trim() || '-'),
      '【メールアドレス】' + f.email.value.trim(),
      '【電話番号】' + (f.tel.value.trim() || '-'),
      '【お問い合わせ種別】' + f.category.value,
      '',
      '【お問い合わせ内容】',
      f.message.value.trim()
    ];
    var subject = '【お問い合わせ】' + f.category.value + '（' + f.name.value.trim() + ' 様）';
    var href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));

    status.className = 'form-status show ok';
    status.innerHTML = 'メールソフトを起動しました。内容をご確認のうえ、メールソフトから送信してください。<br>' +
      '起動しない場合は <a class="text-link" href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a> まで直接ご連絡ください。';
    window.location.href = href;
  });
})();

// "Install app" banner: shows when the site is opened in a phone browser.
// Android Chrome/Edge/Samsung: real Install button (beforeinstallprompt).
// iPhone/iPad or browsers without it: short how-to steps instead.
(function () {
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return; // already opened as the installed app

  var ua = navigator.userAgent;
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /android/i.test(ua);
  var inAppBrowser = /FBAN|FBAV|Instagram|Line\/|Snapchat|wv\)/i.test(ua);

  var banner = document.getElementById('installBanner');
  var text = document.getElementById('installText');
  var btn = document.getElementById('installBtn');
  var close = document.getElementById('installClose');
  if (!banner) return;

  var deferred = null;
  var shown = false;

  function show(message, withButton) {
    if (sessionStorage.getItem('installDismissed')) return;
    text.innerHTML = message;
    btn.classList.toggle('hidden', !withButton);
    banner.classList.remove('hidden');
    requestAnimationFrame(function () { banner.classList.add('show'); });
    shown = true;
  }

  function hide() {
    banner.classList.remove('show');
    setTimeout(function () { banner.classList.add('hidden'); }, 300);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    setTimeout(function () { show('Install the app for faster shopping', true); }, 1500);
  });

  btn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; hide(); });
  });

  close.addEventListener('click', function () {
    sessionStorage.setItem('installDismissed', '1');
    hide();
  });

  window.addEventListener('appinstalled', hide);

  // No install event (iPhone, in-app browsers, some Android browsers): show the steps.
  setTimeout(function () {
    if (shown || deferred) return;
    if (inAppBrowser) {
      show('Open this page in <b>Chrome</b> or <b>Safari</b> to install the app', false);
    } else if (isIOS) {
      show('Tap <b>Share</b> <span class="ios-share">⬆</span> then <b>Add to Home Screen</b>', false);
    } else if (isAndroid) {
      show('Tap the browser menu <b>⋮</b> then <b>Install app</b> / <b>Add to Home screen</b>', false);
    }
  }, 3500);
})();

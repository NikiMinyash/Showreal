(function () {
  // шоурилы: звук по клику, полный экран; ролик грузится только после клика
  var reels = [].slice.call(document.querySelectorAll('[data-reel]'));

  // длинный шоурил идёт кусочками (HLS): сам выбирает качество по скорости, играет почти сразу
  function attachHls(v) {
    var src = v.getAttribute('data-hls');
    if (!src) return;
    if (window.Hls && Hls.isSupported()) {
      var h = new Hls({ maxBufferLength: 8, maxMaxBufferLength: 10, maxBufferSize: 8 * 1000 * 1000, startLevel: 1, abrEwmaDefaultEstimate: 4000000 });
      h.loadSource(src); h.attachMedia(v);
    } else {
      v.src = src; // Safari и iPhone играют HLS сами
    }
  }

  reels.forEach(function (reel) {
    var v = reel.querySelector('video');
    var btn = reel.querySelector('.sound'), fs = reel.querySelector('.fs');
    if (v.hasAttribute('data-hls')) {
      // подгружаем первые секунды заранее, чтобы после клика видео пошло сразу
      var go = function () { attachHls(v); };
      if (document.readyState === 'complete') setTimeout(go, 300); else window.addEventListener('load', function () { setTimeout(go, 300); });
    }
    function start() {
      reels.forEach(function (o) { if (o !== reel) { o.querySelector('video').pause(); } });
      v.preload = 'auto'; v.muted = false; v.controls = true;
      reel.classList.add('sound-on');
      v.play().catch(function () {});
    }
    btn.addEventListener('click', start);
    fs.addEventListener('click', function () {
      start();
      var f = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen;
      if (f) { try { f.call(v); } catch (e) {} }
    });
  });

  // меню «Связаться»
  var cm = document.querySelector('.cmenu');
  if (cm) {
    var cb = cm.querySelector('.cbtn'), cp = cm.querySelector('.cpop');
    var cset = function (o) { cp.hidden = !o; cb.setAttribute('aria-expanded', o ? 'true' : 'false'); cm.classList.toggle('open', o); };
    cb.addEventListener('click', function (e) { e.stopPropagation(); cset(cp.hidden); });
    document.addEventListener('click', function (e) { if (!cm.contains(e.target)) cset(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cset(false); });
    cp.addEventListener('click', function () { cset(false); });
  }

  document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();

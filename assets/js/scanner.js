/* JustDry scanner – one input that works with:
   1) a handheld/Bluetooth barcode scanner (it "types" the code and presses Enter),
   2) the phone camera (BarcodeDetector where the browser has it, otherwise jsQR loaded on demand),
   3) typing the code by hand.
   Usage: JDScan.attach(element, code => { ... }) */
(function () {
  var JSQR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
  var RX = /JD-\d{5}-[0-9A-F]{6}/;
  function norm(v) { v = String(v || '').toUpperCase().trim(); var m = RX.exec(v); return m ? m[0] : v; }
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = JSQR; s.async = true;
      s.onload = function () { window.jsQR ? res(window.jsQR) : rej(new Error('jsQR')); };
      s.onerror = function () { rej(new Error('jsQR')); }; document.head.appendChild(s);
    });
  }
  var L = function (k, d) { return (window.JD_I18N && window.JD_I18N[k]) || d; };
  function attach(root, onCode, opts) {
    opts = opts || {};
    root.innerHTML = '<form class="jds" novalidate><label class="jds-l">' + (opts.label || 'Scan eller skriv koden på mærket') +
      '<input class="jds-in" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="' + (opts.numeric ? 'numeric" enterkeyhint="go' : 'text') + '" placeholder="' + (opts.placeholder || 'JD-00012-A1B2C3') + '"></label>' +
      '<div class="jds-row"><button class="jds-ok" type="submit">OK</button><button class="jds-cam" type="button">📷 ' + L('sc_cam', 'Kamera') + '</button></div>' +
      '<div class="jds-video" hidden><div class="jds-vw" style="position:relative;line-height:0"><video playsinline muted></video><i class="jds-fr" style="position:absolute;left:50%;top:50%;width:56%;aspect-ratio:1;transform:translate(-50%,-50%);border:4px solid #C9A45A;border-radius:18px;box-shadow:0 0 0 9999px rgba(0,0,0,.28);pointer-events:none;transition:border-color .15s"></i></div><button type="button" class="jds-stop">' + L('sc_close', 'Luk kamera') + '</button></div></form>';
    var f = root.querySelector('form'), inp = root.querySelector('.jds-in'), box = root.querySelector('.jds-video'),
        video = root.querySelector('video'), frame = root.querySelector('.jds-fr'), stream = null, timer = 0, last = '', lastAt = 0, busy = false, alive = true;
    function fire(v, fromCamera) {
      v = norm(v); if (!v) return;
      var now = Date.now(); if (fromCamera && v === last && now - lastAt < 2500) return; // the camera sees the same label many times a second
      last = v; lastAt = now; inp.value = '';
      if (fromCamera) { try { frame.style.borderColor = '#2EAD6B'; navigator.vibrate && navigator.vibrate(60); } catch (_) { } setTimeout(function () { frame.style.borderColor = '#C9A45A'; }, 700); }
      if (busy) return; busy = true; Promise.resolve(onCode(v)).finally(function () { busy = false; if (!stream) inp.focus(); });
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); fire(inp.value); });
    // opts.numeric: kun tal-tastatur, og OK-knappen holdes synlig over tastaturet
    if (opts.numeric) inp.addEventListener('focus', function () { setTimeout(function () { if (document.activeElement === inp) root.querySelector('.jds-ok').scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 400); });
    function stop() { alive = false; clearTimeout(timer); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; box.hidden = true; }
    root.querySelector('.jds-stop').addEventListener('click', stop);
    /* v12.67: skarpere og hurtigere kamera – Full HD, autofokus, læser ca. 10 gange i sekundet, guld ramme, kan starte af sig selv (opts.autoStart) */
    async function start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alertMsg(L('sc_nocam', 'Kameraet er ikke tilgængeligt i denne browser. Skriv koden i stedet.')); return; }
      if (stream) return; alive = true;
      try {
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }); }
        catch (_) { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
        if (!alive || !root.isConnected) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; return; }
        var tr = stream.getVideoTracks()[0];
        try { var cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.focusMode && cap.focusMode.indexOf('continuous') >= 0) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (_) { }
        video.srcObject = stream; await video.play(); box.hidden = false;
        var fm = ['qr_code'];
        // v12.55: renseriets egne mærker kan være almindelige stregkoder
        if (opts.formats && 'BarcodeDetector' in window) { try { var sup = await window.BarcodeDetector.getSupportedFormats(); fm = opts.formats.filter(function (x) { return sup.indexOf(x) >= 0; }); if (!fm.length) fm = ['qr_code']; } catch (_) { } }
        var detector = ('BarcodeDetector' in window) ? new window.BarcodeDetector({ formats: fm }) : null, decode = null, canvas = document.createElement('canvas');
        if (!detector) decode = await loadJsQR();
        var tick = async function () {
          if (!stream || !root.isConnected) { stop(); return; }
          try {
            if (video.videoWidth) {
              if (detector) { var r = await detector.detect(video); if (r && r[0]) fire(r[0].rawValue, true); }
              else {
                // midten af billedet (hvor rammen er) i høj opløsning – hurtigere og skarpere end hele billedet
                var vw = video.videoWidth, vh = video.videoHeight, sz = Math.round(Math.min(vw, vh) * 0.8), sx = (vw - sz) / 2, sy = (vh - sz) / 2, w = Math.min(800, sz);
                canvas.width = w; canvas.height = w; var cx = canvas.getContext('2d', { willReadFrequently: true });
                cx.drawImage(video, sx, sy, sz, sz, 0, 0, w, w); var img = cx.getImageData(0, 0, w, w), code = decode(img.data, w, w, { inversionAttempts: 'dontInvert' });
                if (code && code.data) fire(code.data, true);
              }
            }
          } catch (_) { /* keep trying */ }
          if (stream) timer = setTimeout(tick, 90);
        };
        tick();
      } catch (e) { stop(); alertMsg(L('sc_fail', 'Kameraet kunne ikke startes. Giv adgang til kameraet, eller skriv koden.')); }
    }
    root.querySelector('.jds-cam').addEventListener('click', start);
    if (opts.autoStart) setTimeout(start, 60);
    function alertMsg(m) { var p = root.querySelector('.jds-msg') || document.createElement('p'); p.className = 'jds-msg'; p.setAttribute('role', 'alert'); p.textContent = m; f.appendChild(p); }
    if (opts.autofocus !== false && !opts.autoStart) setTimeout(function () { inp.focus(); }, 50);
    return { stop: stop, start: start, focus: function () { inp.focus(); } };
  }
  window.JDScan = { attach: attach, normalize: norm };
})();

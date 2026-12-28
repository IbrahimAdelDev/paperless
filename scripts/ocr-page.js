(function () {
  function post(m) {
    var s = JSON.stringify(m);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent !== window) window.parent.postMessage(s, '*');
  }
  function bytes(id) {
    var el = document.getElementById(id), bin = atob(el.textContent), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    el.remove();
    return a;
  }
  // المحرك والـ worker في blob واحد: importScripts مش مسموحة من صفحة file://
  function workerUrl() {
    return URL.createObjectURL(new Blob([bytes('core'), '\n', bytes('worker')], { type: 'text/javascript' }));
  }

  var current = null, script = workerUrl(), ara = bytes('ara'), eng = bytes('eng');
  async function make(langs, track) {
    var w = await Tesseract.createWorker(langs, 1, {
      workerPath: script, corePath: 'inline.js', workerBlobURL: false, cacheMethod: 'none',
      logger: function (m) {
        if (track && m.status === 'recognizing text' && current) post({ type: 'progress', id: current, value: m.progress });
      },
      errorHandler: function (e) { post({ type: 'log', message: String(e) }); },
    });
    await w.setParameters({ tessedit_pageseg_mode: '4' });
    return w;
  }
  var ready = make([{ code: 'ara', data: ara }, { code: 'eng', data: eng }], true);
  var arabic = null, english = null; // قراءتين إضافيتين، بيشتغلوا أول ما يظهر مستند عربي

  function count(s, re) { return (s.match(re) || []).length; }
  var AR = /[\u0621-\u064a]/g, LA = /[A-Za-z]/g;
  function flat(data) {
    var out = [];
    (data.blocks || []).forEach(function (b, bi) {
      b.paragraphs.forEach(function (p, pi) {
        p.lines.forEach(function (l) {
          var s = l.text.replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
          if (s && l.confidence >= (count(s, /[\p{L}\p{N}]/gu) < 5 ? 60 : 25) && /[\p{L}\p{N}]/u.test(s)) {
            out.push({ s: s, c: l.confidence, b: l.bbox, p: bi + '-' + pi, w: l.words.map(function (x) { return { t: x.text.replace(/[\u200e\u200f\u202a-\u202e]/g, ''), c: x.confidence, b: x.bbox }; }) });
          }
        });
      });
    });
    return out;
  }
  // القراءة المختلطة بتغلط أحيانًا وتكتب كلمة عربية بحروف لاتيني، فناخد السطر من قراءة العربي لوحده
  function merge(mixed, pure) {
    mixed.forEach(function (m) {
      if (!count(m.s, LA)) return;
      var best = null, most = 0;
      pure.forEach(function (q) {
        var h = Math.min(m.b.y1, q.b.y1) - Math.max(m.b.y0, q.b.y0), w = Math.min(m.b.x1, q.b.x1) - Math.max(m.b.x0, q.b.x0);
        if (h > 0 && w > 0 && h * w > most) { most = h * w; best = q; }
      });
      if (!best) return;
      var area = (m.b.y1 - m.b.y0) * (m.b.x1 - m.b.x0);
      if (most > area * 0.6 && (count(m.s, AR) > count(m.s, LA) || best.c > m.c)) { m.s = best.s; m.c = best.c; m.w = best.w; }
    });
    return mixed;
  }

  function overlap(a, b) {
    var h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
    return h > 0 && w > 0 ? h * w : 0;
  }
  function size(b) { return (b.x1 - b.x0) * (b.y1 - b.y0) || 1; }
  // الأرقام أدق بكتير في نموذج الإنجليزي، فبناخد منه كل كلمة رقمية واثق فيها
  function numbers(lines, pure) {
    var nums = [];
    pure.forEach(function (l) { l.w.forEach(function (x) { if (x.c > 80 && /^[$]?\d[\d.,\/:%-]*$/.test(x.t)) nums.push(x); }); });
    lines.forEach(function (l) {
      if (/[\u0660-\u0669]/.test(l.s)) return;
      var changed = false;
      nums.forEach(function (n) {
        var hit = l.w.filter(function (x) { return overlap(x.b, n.b) > 0.5 * Math.min(size(x.b), size(n.b)); });
        if (!hit.length || hit.some(function (x) { return count(x.t, AR) > 1 && x.c > 60; })) return;
        if (hit.length === 1 && hit[0].t.replace(/[.,،؛]+$/, '') === n.t.replace(/[.,]+$/, '')) return;
        hit[0].t = n.t; changed = true;
        l.w = l.w.filter(function (x) { return x === hit[0] || hit.indexOf(x) < 0; });
      });
      if (changed) l.s = l.w.map(function (x) { return x.t; }).join(' ');
    });
  }

  // أبيض وأسود + حجم مناسب: ده بيفرق جدًا في دقة العربي
  function prepare(uri) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onerror = function () { reject(new Error('image')); };
      img.onload = function () {
        var k = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        var d = g.getImageData(0, 0, c.width, c.height), p = d.data;
        for (var i = 0; i < p.length; i += 4) {
          p[i] = p[i + 1] = p[i + 2] = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8;
        }
        g.putImageData(d, 0, 0);
        resolve(c);
      };
      img.src = uri;
    });
  }

  async function run(id, uri) {
    try {
      var w = await ready;
      var c = await prepare(uri);
      current = id;
      var r = await w.recognize(c, { rotateAuto: false }, { text: true, blocks: true });
      var found = flat(r.data), all = found.map(function (l) { return l.s; }).join(' ');
      if (count(all, AR) > count(all, LA)) {
        arabic = arabic || make([{ code: 'ara', data: ara }], false);
        english = english || make([{ code: 'eng', data: eng }], false);
        var both = await Promise.all([arabic, english].map(async function (x) {
          return flat((await (await x).recognize(c, {}, { text: true, blocks: true })).data);
        }));
        merge(found, both[0]);
        numbers(found, both[1]);
      }
      current = null;
      var text = '', last = null;
      found.forEach(function (l) {
        // سطر فاضي بس لما يكون فيه مسافة حقيقية بين السطرين في الورقة
        var far = last && l.b.y0 - last.y1 > 1.1 * Math.min(l.b.y1 - l.b.y0, last.y1 - last.y0);
        text += (last ? (far ? '\n\n' : '\n') : '') + l.s;
        last = l.b;
      });
      post({
        type: 'result', id: id, text: text, confidence: r.data.confidence,
        lines: found.map(function (l) {
          return { t: l.s, x: l.b.x0 / c.width, y: l.b.y0 / c.height, w: (l.b.x1 - l.b.x0) / c.width, h: (l.b.y1 - l.b.y0) / c.height };
        }),
      });
    } catch (e) {
      current = null;
      post({ type: 'error', id: id, message: String(e && e.message || e) });
    }
  }

  function onMessage(e) {
    var m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m && m.type === 'recognize') run(m.id, m.uri);
  }
  window.addEventListener('message', onMessage);
  document.addEventListener('message', onMessage);
  ready.then(function () { post({ type: 'ready' }); }, function (e) { post({ type: 'fatal', message: String(e && e.message || e) }); });
})();

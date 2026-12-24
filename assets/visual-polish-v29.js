/* CHRISTMAS AFTERGLOW — Visual Polish V1 (V2.7 overlay, V2.8 tuned,
   V3.0 final-scene quiet night: sparse slow snow, dim twinkling stars,
   a few gold dust motes drifting around the star, candle-warm halo
   plus a pale snow-glow at the horizon; no converging gather burst)
   纯视觉叠加层：不改粒子树/导航/音乐/进度逻辑，不写 localStorage。
   按当前场景切换环境氛围粒子（雪/余烬烟雾/台灯暖光/星空景深/
   结尾慢雪光尘），并给礼物/许愿/Secret 等点击加细腻的星尘反馈。
   性能：按设备宽度与 DPR 封顶粒子数，页面隐藏即暂停，
   prefers-reduced-motion 时只绘制一帧静态氛围。 */
(function () {
  'use strict';
  if (window.__caPolish) return;
  window.__caPolish = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }

  var SCENES = [
    ['THE ARRIVAL', 'arrival'],
    ['THE CHRISTMAS TREE', 'tree'],
    ['THE GIFT ROOM', 'gift'],
    ['THE CHRISTMAS LETTER', 'letter'],
    ['THE WISHING SKY', 'wishing'],
    ['THE FINAL MOMENT', 'final']
  ];
  var scene = 'arrival';

  function detectScene() {
    var foot = document.querySelector('footer');
    var text = (foot && foot.textContent) || '';
    for (var i = 0; i < SCENES.length; i++) {
      if (text.indexOf(SCENES[i][0]) !== -1) return SCENES[i][1];
    }
    var heads = document.querySelectorAll('section h1, section h2, section p');
    for (var j = 0; j < heads.length; j++) {
      for (var k = 0; k < SCENES.length; k++) {
        if ((heads[j].textContent || '').indexOf(SCENES[k][0]) !== -1) return SCENES[k][1];
      }
    }
    return scene;
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  var parts = [], bursts = [], meteors = [], nextMeteor = 0;

  function count(base) {
    var scale = Math.min(1, W / 1100) * (coarse ? 0.6 : 1);
    return Math.max(8, Math.round(base * scale));
  }

  function make(kind) {
    var p = { kind: kind, x: rand(0, W), y: rand(0, H), ph: rand(0, Math.PI * 2) };
    if (kind === 'snow') {
      p.r = rand(0.7, 2.6); p.vy = rand(14, 46) * (0.5 + p.r / 3);
      p.vx = rand(-9, 9); p.a = 0.14 + (p.r - 0.7) / 1.9 * 0.42 + rand(0, 0.08); p.sw = rand(8, 26);
    } else if (kind === 'star') {
      p.r = rand(0.6, 2.1); p.a = rand(0.25, 0.95); p.tw = rand(0.5, 1.8);
      p.y = rand(0, H * 0.85);
    } else if (kind === 'ember') {
      p.x = rand(W * 0.04, W * 0.5); p.y = rand(H * 0.55, H);
      p.r = rand(0.8, 2.4); p.vy = rand(-26, -11); p.vx = rand(-6, 10);
      p.a = rand(0.25, 0.8);
    } else if (kind === 'smoke') {
      p.x = rand(W * 0.08, W * 0.42); p.y = rand(H * 0.3, H * 0.95);
      p.r = rand(26, 70); p.vy = rand(-13, -6); p.vx = rand(2, 9);
      p.a = rand(0.025, 0.06);
    } else if (kind === 'gather') {
      var ang = rand(0, Math.PI * 2), d = rand(Math.min(W, H) * 0.32, Math.max(W, H) * 0.62);
      p.x = W / 2 + Math.cos(ang) * d; p.y = H * 0.44 + Math.sin(ang) * d * 0.72;
      p.r = rand(0.8, 2.6); p.a = rand(0.3, 0.9); p.sp = rand(0.008, 0.02);
    } else if (kind === 'spark') {
      p.r = rand(0.7, 1.9); p.a = rand(0.2, 0.7); p.tw = rand(0.6, 1.6);
    } else if (kind === 'dust') {
      /* V3.0 final: tiny gold motes on a slow wide orbit around the
         star, fading in and out — occasional, never over the text */
      p.ang = rand(0, Math.PI * 2);
      p.rad = rand(80, Math.max(120, Math.min(W, H) * 0.38));
      p.orbit = rand(0.008, 0.022) * (Math.random() < 0.5 ? -1 : 1);
      p.r = rand(0.7, 1.7); p.a = rand(0.14, 0.42); p.tw = rand(0.25, 0.6);
    }
    if (scene === 'final' && kind === 'snow') {
      p.r *= 0.8; p.vy *= 0.45; p.vx *= 0.6; p.a *= 0.55; p.sw *= 0.7;
    }
    if (scene === 'final' && kind === 'star') { p.a *= 0.65; p.tw *= 0.55; }
    return p;
  }

  function build() {
    parts = [];
    var recipe = {
      arrival: [['snow', 56], ['star', 34]],
      tree: [['spark', 16]],
      gift: [['ember', 26], ['smoke', 7], ['spark', 10]],
      letter: [['snow', 13], ['spark', 9]],
      wishing: [['star', 112]],
      final: [['snow', 20], ['star', 26], ['dust', 11]]
    }[scene] || [['snow', 40]];
    recipe.forEach(function (r) {
      for (var i = 0; i < count(r[1]); i++) parts.push(make(r[0]));
    });
  }

  function glow(x, y, r, color, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace('A', String(alpha)));
    g.addColorStop(1, color.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  var last = performance.now(), running = true;
  /* V2.8: ambience fades in on scene change instead of popping,
     and pauses behind an open dialog (only click stardust keeps
     drawing) so modals stay focused and low-end phones rest */
  var fade = 1, modalOpen = false, frameNo = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    if ((frameNo++ % 20) === 0) {
      modalOpen = !!document.querySelector('div[role="dialog"]');
    }
    fade = Math.min(1, fade + dt / 0.65);
    ctx.globalAlpha = fade * fade * (3 - 2 * fade);
    if (!modalOpen) {

    /* 场景暖光：Arrival 小屋灯 / Letter 台灯 / Gift 壁炉，微微呼吸闪烁 */
    if (scene === 'arrival') {
      glow(W * 0.62, H * 0.78, 190, 'rgba(255,186,92,A)', 0.10 + 0.025 * Math.sin(t * 2.1));
      glow(W * 0.86, H * 0.52, 150, 'rgba(255,196,110,A)', 0.09 + 0.02 * Math.sin(t * 2.7 + 1.3));
    } else if (scene === 'letter') {
      glow(W * 0.8, H * 0.3, 300, 'rgba(255,190,100,A)', 0.10 + 0.018 * Math.sin(t * 1.6));
    } else if (scene === 'gift') {
      glow(W * 0.2, H * 0.86, 280, 'rgba(255,140,60,A)', 0.11 + 0.035 * Math.sin(t * 5.2) * Math.sin(t * 1.7));
    } else if (scene === 'final') {
      /* candle-warm halo breathing very slowly around the star,
         plus a pale snow-glow low on the horizon */
      glow(W / 2, H * 0.37, Math.min(W, H) * 0.48, 'rgba(255,192,108,A)',
        0.085 + 0.02 * Math.sin(t * 0.85));
      glow(W / 2, H * 1.04, W * 0.58, 'rgba(188,208,238,A)', 0.055);
    }

    /* Arrival / Wishing 偶发流星 */
    if ((scene === 'arrival' || scene === 'wishing') && !reduced && now > nextMeteor) {
      meteors.push({ x: rand(W * 0.35, W * 0.95), y: rand(H * 0.04, H * 0.3), life: 1 });
      nextMeteor = now + rand(6000, 14000);
    }
    meteors = meteors.filter(function (m) { return m.life > 0; });
    meteors.forEach(function (m) {
      m.life -= dt * 0.9; m.x -= dt * 340; m.y += dt * 190;
      var grad = ctx.createLinearGradient(m.x, m.y, m.x + 110, m.y - 62);
      grad.addColorStop(0, 'rgba(255,244,214,' + (0.75 * m.life) + ')');
      grad.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.strokeStyle = grad; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + 110, m.y - 62); ctx.stroke();
    });

    parts.forEach(function (p) {
      if (p.kind === 'snow') {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(t + p.ph) * p.sw * 0.35) * dt;
        if (p.y > H + 6) { p.y = -6; p.x = rand(0, W); }
        if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
        ctx.fillStyle = 'rgba(243,240,232,' + p.a + ')';
      } else if (p.kind === 'star' || p.kind === 'spark') {
        var tw = 0.55 + 0.45 * Math.sin(t * p.tw * 2 + p.ph);
        ctx.fillStyle = 'rgba(255,240,205,' + (p.a * tw) + ')';
      } else if (p.kind === 'ember') {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * 2 + p.ph) * 7) * dt;
        if (p.y < H * 0.18) Object.assign(p, make('ember'), { y: rand(H * 0.8, H) });
        ctx.fillStyle = 'rgba(255,170,80,' + (p.a * (0.6 + 0.4 * Math.sin(t * 6 + p.ph))) + ')';
      } else if (p.kind === 'smoke') {
        p.y += p.vy * dt; p.x += p.vx * dt; p.r += dt * 3;
        if (p.y < -p.r) Object.assign(p, make('smoke'), { y: rand(H * 0.75, H) });
        glow(p.x, p.y, p.r, 'rgba(220,214,200,A)', p.a);
        return;
      } else if (p.kind === 'dust') {
        p.ang += p.orbit * dt;
        p.x = W / 2 + Math.cos(p.ang) * p.rad;
        p.y = H * 0.37 + Math.sin(p.ang) * p.rad * 0.62 + Math.sin(t * 0.5 + p.ph) * 5;
        var breathe = 0.5 + 0.5 * Math.sin(t * p.tw * 2 + p.ph);
        ctx.fillStyle = 'rgba(238,205,140,' + (p.a * breathe) + ')';
      } else if (p.kind === 'gather') {
        var cx = W / 2, cy = H * 0.44;
        p.x += (cx - p.x) * p.sp * dt * 3 + Math.sin(t + p.ph) * 6 * dt;
        p.y += (cy - p.y) * p.sp * dt * 3 + Math.cos(t * 0.8 + p.ph) * 5 * dt;
        if (Math.hypot(cx - p.x, cy - p.y) < 26) Object.assign(p, make('gather'));
        ctx.fillStyle = 'rgba(232,199,120,' + p.a + ')';
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });

    }
    /* 点击星尘 / 许愿飞行粒子 */
    bursts = bursts.filter(function (b) { return b.life > 0; });
    bursts.forEach(function (b) {
      b.life -= dt * (b.wish ? 0.42 : 1.15);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.wish) { b.vy -= dt * 46; b.vx += Math.sin(t * 3 + b.ph) * dt * 26; }
      else { b.vy += dt * 60; b.vx *= (1 - dt * 2.2); }
      ctx.fillStyle = 'rgba(240,214,150,' + Math.max(0, b.life) * 0.9 + ')';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    });

    ctx.globalAlpha = 1;
    if (!reduced) requestAnimationFrame(frame);
  }

  function burst(x, y, wish) {
    if (reduced) return;
    var n = wish ? 42 : 16;
    for (var i = 0; i < n; i++) {
      var ang = rand(0, Math.PI * 2), sp = wish ? rand(24, 130) : rand(30, 120);
      bursts.push({
        x: x, y: y, r: rand(0.9, 2.6), life: rand(0.55, 1), wish: !!wish,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (wish ? 70 : 26),
        ph: rand(0, Math.PI * 2)
      });
    }
  }

  /* 礼物开启 / Secret Message / 许愿成功等点击的细腻反馈（只读监听） */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    var label = (btn.getAttribute('aria-label') || '') + ' ' + (btn.textContent || '');
    if (/许愿|放飞|愿望成真|Make a Wish/i.test(label)) burst(e.clientX, e.clientY, true);
    else if (/礼物|盲盒|Secret|铃铛|翻开|星星|挂件|ENTER|继续探索/i.test(label)) burst(e.clientX, e.clientY, false);
  }, true);

  /* 场景切换：更新氛围配方 + body 标记（供 CSS 分场景微调） */
  var checkTimer = 0;
  function syncScene() {
    var next = detectScene();
    if (next !== scene) {
      scene = next;
      document.body.dataset.caScene = scene;
      fade = reduced ? 1 : 0;
      build();
      if (reduced) { last = performance.now(); frame(last); }
    }
  }
  var mo = new MutationObserver(function () {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(syncScene, 120);
  });
  mo.observe(document.body, { childList: true, subtree: true });

  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running && !reduced) { last = performance.now(); requestAnimationFrame(frame); }
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 160);
  });

  document.body.dataset.caScene = scene;
  resize();
  syncScene();
  requestAnimationFrame(frame);
})();

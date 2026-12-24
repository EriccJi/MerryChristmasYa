/* CHRISTMAS AFTERGLOW — Wonderland Journey V1 (V2.5)
   Turns the six scenes into one explorable little Christmas world:
   - Interactive Wonderland Map: an illustrated snowy world (gate, pine,
     gift cabin, letter post, wishing hill, golden pavilion) with a winding
     path; tap a place to travel there. Pan / pinch / wheel zoom on the map.
   - Free exploration: every place is always reachable from the map, the
     footer prev/next and the header; nothing is locked by skipping a scene.
     THE FINAL MOMENT keeps its existing rule (mystery box + letter + wish
     unlock the final blessing) and the map shows what is still missing,
     but the place itself can always be visited.
   - Cinematic transitions: a snow veil + soft light + scene title between
     scenes, themed per destination; light and quick, reduced on low-power
     devices and with prefers-reduced-motion.
   - Exploration progress: reads the app's own progress (visited scenes,
     gifts opened, Secret Message, wish, final seen) from its existing
     localStorage key and keeps a small supplement of its own (visited +
     last scene) so the map is accurate after refresh. It never writes the
     app's progress, gifts, secret or wish state.
   Navigation reuses the app's own scene-map dialog buttons, so visited
   marking, music and every scene system behave exactly as before.
   Static-host friendly: #/scene hash reflects the current scene. */
(function () {
  'use strict';
  if (window.__caWonderland) return;
  window.__caWonderland = true;

  var PROGRESS_KEY = 'christmas-afterglow:v1.2:progress';
  var OWN_KEY = 'christmas-afterglow:v1.2:wonderland';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lowPower = reduced || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.connection && navigator.connection.saveData);

  var SCENES = [
    { id: 'arrival', no: '01', en: 'THE ARRIVAL', zh: '圣诞夜的到来', place: '雪夜之门', x: 14, y: 74, theme: 'snow',
      line: '雪落下来，小木屋的灯还亮着。' },
    { id: 'tree', no: '02', en: 'THE CHRISTMAS TREE', zh: '互动圣诞树', place: '星光松林', x: 33, y: 46, theme: 'gold',
      line: '金色粒子绕着松树缓缓上升。' },
    { id: 'gifts', no: '03', en: 'THE GIFT ROOM', zh: '圣诞礼物房间', place: '礼物小屋', x: 55, y: 72, theme: 'warm',
      line: '壁炉边，五份礼物在等你拆开。' },
    { id: 'letter', no: '04', en: 'THE CHRISTMAS LETTER', zh: '圣诞来信', place: '来信邮局', x: 74, y: 48, theme: 'paper',
      line: '有一封信，写在圣诞夜里。' },
    { id: 'sky', no: '05', en: 'THE WISHING SKY', zh: '星空许愿', place: '许愿山丘', x: 86, y: 24, theme: 'star',
      line: '把愿望说给星星听。' },
    { id: 'final', no: '06', en: 'THE FINAL MOMENT', zh: '最终惊喜', place: '金色星亭', x: 52, y: 20, theme: 'aurora',
      line: '走完这一程，祝福在最后等你。' }
  ];
  var byId = {}, byEn = {};
  SCENES.forEach(function (s) { byId[s.id] = s; byEn[s.en] = s; });

  /* ---------- illustrated places (inline SVG, no external assets) ---------- */
  function pine(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-3" y="26" width="6" height="12" rx="2" fill="#4a3423"/>' +
      '<path d="M0-46 L20-8 L10-8 L26 22 L-26 22 L-10-8 L-20-8 Z" fill="' + c + '"/>' +
      '<path d="M0-46 L20-8 L10-8 L26 22 L0 22 Z" fill="rgba(255,255,255,.10)"/>' +
      '<ellipse cx="0" cy="24" rx="24" ry="5" fill="rgba(240,246,255,.85)"/></g>';
  }
  var ICONS = {
    arrival: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="84" rx="38" ry="7" fill="rgba(240,246,255,.9)"/>' +
      '<rect x="18" y="34" width="9" height="48" rx="3" fill="#5a4030"/><rect x="69" y="34" width="9" height="48" rx="3" fill="#5a4030"/>' +
      '<path d="M14 40 Q48 6 82 40 L82 30 Q48-2 14 30 Z" fill="#3f5a4c"/>' +
      '<path d="M14 32 Q48 0 82 32" fill="none" stroke="#eef4ff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="30" cy="34" r="4" fill="#ffd98a"/><circle cx="48" cy="27" r="4.5" fill="#ffb3a0"/><circle cx="66" cy="34" r="4" fill="#ffd98a"/>' +
      '<rect x="43" y="44" width="10" height="14" rx="4" fill="#ffca7a"/><rect x="46.5" y="40" width="3" height="5" fill="#8a6a3b"/>' +
      '<circle cx="48" cy="51" r="13" fill="rgba(255,202,122,.28)"/>' +
      '<path d="M48 62 l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7Z" fill="#e8c877"/></svg>',
    tree: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="86" rx="36" ry="7" fill="rgba(240,246,255,.9)"/>' +
      '<rect x="44" y="70" width="8" height="14" rx="2" fill="#4a3423"/>' +
      '<path d="M48 14 L66 44 L57 44 L74 70 L22 70 L39 44 L30 44 Z" fill="#2e5d47"/>' +
      '<path d="M48 14 L66 44 L57 44 L74 70 L48 70 Z" fill="rgba(255,255,255,.12)"/>' +
      '<path d="M48 4 l2.8 6 6.5.8-4.8 4.4 1.3 6.4L48 18.4 42.2 21.6 43.5 15.2 38.7 10.8 45.2 10Z" fill="#f2d492"/>' +
      '<circle cx="40" cy="42" r="3.4" fill="#e86a5e"/><circle cx="56" cy="50" r="3.4" fill="#ffd98a"/>' +
      '<circle cx="44" cy="60" r="3.4" fill="#ffd98a"/><circle cx="60" cy="64" r="3.2" fill="#a8d8ff"/>' +
      '<circle cx="34" cy="64" r="3" fill="#ffb3d9"/><path d="M30 52 Q48 62 66 52" fill="none" stroke="#e8c877" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/></svg>',
    gifts: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="86" rx="40" ry="7" fill="rgba(240,246,255,.9)"/>' +
      '<rect x="24" y="42" width="48" height="40" rx="3" fill="#6b4a34"/>' +
      '<path d="M18 46 L48 22 L78 46 L70 46 L48 30 L26 46 Z" fill="#8a3b34"/>' +
      '<path d="M18 44 L48 20 L78 44" fill="none" stroke="#eef4ff" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="58" y="26" width="8" height="14" fill="#54453c"/><circle cx="62" cy="20" r="4" fill="rgba(240,246,255,.75)"/><circle cx="66" cy="13" r="5" fill="rgba(240,246,255,.5)"/>' +
      '<rect x="31" y="52" width="14" height="14" rx="2" fill="#ffca7a"/><path d="M38 52v14M31 59h14" stroke="#8a6a3b" stroke-width="2"/>' +
      '<rect x="52" y="64" width="16" height="16" rx="2" fill="#b8453c"/><path d="M60 64v16M52 72h16" stroke="#f2d492" stroke-width="3"/>' +
      '<path d="M60 64 c-6-8-14-2-8 3 M60 64 c6-8 14-2 8 3" fill="none" stroke="#f2d492" stroke-width="2.6"/></svg>',
    letter: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="86" rx="36" ry="7" fill="rgba(240,246,255,.9)"/>' +
      '<rect x="44" y="52" width="8" height="32" rx="2" fill="#5a4030"/>' +
      '<rect x="22" y="24" width="52" height="36" rx="6" fill="#f3e7cf"/>' +
      '<path d="M24 28 L48 46 L72 28" fill="none" stroke="#c9a45c" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M22 30 Q48 14 74 30 L74 24 Q48 10 22 24 Z" fill="#eef4ff"/>' +
      '<circle cx="48" cy="48" r="7" fill="#b8453c"/><path d="M48 43.5 l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.6-2.8 1.6.6-3.1-2.3-2.1 3.1-.4Z" fill="#f6ecd2"/>' +
      '<circle cx="28" cy="70" r="3" fill="#ffd98a"/><circle cx="68" cy="70" r="3" fill="#ffd98a"/></svg>',
    sky: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<path d="M6 86 Q30 58 56 66 Q80 72 90 86 Z" fill="#dceaff"/>' +
      '<path d="M66 12 a17 17 0 1 0 12 26 a13.5 13.5 0 1 1-12-26Z" fill="#f6ecd2"/>' +
      '<path d="M22 18 l1.8 4 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-2.9 4.2-.5Z" fill="#f2d492"/>' +
      '<circle cx="40" cy="30" r="2.2" fill="#fff"/><circle cx="14" cy="40" r="1.8" fill="#cfe2ff"/><circle cx="84" cy="52" r="2" fill="#fff"/>' +
      '<g transform="rotate(-24 42 62)"><rect x="26" y="57" width="34" height="9" rx="4" fill="#8a6a3b"/><rect x="54" y="55.5" width="9" height="12" rx="3" fill="#c9a45c"/></g>' +
      '<path d="M42 68 L34 84 M42 68 L50 84" stroke="#5a4030" stroke-width="3.4" stroke-linecap="round"/></svg>',
    final: '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="86" rx="38" ry="7" fill="rgba(240,246,255,.9)"/>' +
      '<rect x="24" y="44" width="7" height="38" rx="3" fill="#7a5c33"/><rect x="65" y="44" width="7" height="38" rx="3" fill="#7a5c33"/>' +
      '<path d="M16 48 Q48 18 80 48 L72 48 Q48 28 24 48 Z" fill="#3f5a4c"/>' +
      '<path d="M16 46 Q48 16 80 46" fill="none" stroke="#eef4ff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="48" cy="56" r="19" fill="rgba(242,212,146,.30)"/>' +
      '<path d="M48 38 l4.6 10 11 1.4-8.1 7.6 2.1 10.9L48 62.4l-9.6 5.5L40.5 57l-8.1-7.6 11-1.4Z" fill="#f2d492"/>' +
      '<circle cx="27" cy="66" r="3" fill="#ffb3a0"/><circle cx="69" cy="66" r="3" fill="#a8d8ff"/></svg>'
  };

  function mapBackdrop() {
    var trees = '';
    var spots = [[60, 300, .8], [120, 210, .65], [215, 520, .9], [255, 180, .7], [395, 300, .6],
      [430, 590, .85], [640, 610, .8], [655, 250, .65], [800, 560, .9], [905, 430, .75],
      [940, 640, .95], [70, 640, .7], [350, 640, .65], [585, 350, .55], [770, 140, .6], [180, 120, .55]];
    spots.forEach(function (p, i) { trees += pine(p[0], p[1], p[2], i % 3 ? '#24473a' : '#2c5545'); });
    var stars = '';
    for (var i = 0; i < 46; i++) {
      var sx = (i * 173) % 1000, sy = (i * 97) % 300 + 14, r = 1 + (i % 3) * .7;
      stars += '<circle cx="' + sx + '" cy="' + sy + '" r="' + r + '" fill="#fff" opacity="' + (.35 + (i % 5) * .13) + '"/>';
    }
    return '<svg class="ca-wl-back" viewBox="0 0 1000 760" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="caWlSky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0b1730"/><stop offset=".55" stop-color="#12264a"/><stop offset="1" stop-color="#1b3358"/></linearGradient>' +
      '<linearGradient id="caWlSnow" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#dfeaf8"/><stop offset="1" stop-color="#a9c2de"/></linearGradient></defs>' +
      '<rect width="1000" height="760" fill="url(#caWlSky)"/>' + stars +
      '<circle cx="905" cy="86" r="34" fill="#f6ecd2"/><circle cx="905" cy="86" r="58" fill="rgba(246,236,210,.16)"/>' +
      '<path d="M0 330 L150 190 L280 320 L420 180 L560 330 L700 210 L840 340 L1000 230 L1000 760 L0 760Z" fill="#16294a" opacity=".85"/>' +
      '<path d="M0 430 Q240 340 470 420 Q720 500 1000 400 L1000 760 L0 760Z" fill="url(#caWlSnow)"/>' +
      '<path d="M0 560 Q300 480 560 550 Q800 615 1000 545 L1000 760 L0 760Z" fill="#c7d9ee" opacity=".8"/>' +
      '<ellipse cx="455" cy="470" rx="86" ry="24" fill="#9fc6e8" opacity=".75"/>' +
      '<ellipse cx="455" cy="466" rx="86" ry="22" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="2"/>' +
      trees +
      '<path d="M140 562 C240 470 260 430 330 350 C400 440 470 520 550 547 C630 505 685 435 740 365 C795 300 845 240 880 182" fill="none" stroke="#c9a45c" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 15" opacity=".95"/>' +
      '<path d="M330 350 C395 245 455 195 520 152 C610 200 685 275 740 365" fill="none" stroke="#e8c877" stroke-width="4" stroke-linecap="round" stroke-dasharray="0.1 14" opacity=".7"/>' +
      '</svg>';
  }

  /* ---------- styles ---------- */
  var css = [
    '#ca-wonderland{position:fixed;inset:0;z-index:115;display:none;flex-direction:column;color:#f0e7d3;',
    'background:radial-gradient(ellipse 90% 60% at 50% 0%,#1a3057 0%,#0a1428 62%,#060d1d 100%);',
    'font-family:inherit;overscroll-behavior:contain}',
    '#ca-wonderland.open{display:flex;animation:caWlIn .45s ease both}',
    '@keyframes caWlIn{from{opacity:0}to{opacity:1}}',
    '.ca-wl-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;',
    'padding:calc(max(env(safe-area-inset-top,0px),10px) + 8px) 18px 4px}',
    '.ca-wl-kicker{font-size:10px;letter-spacing:.42em;color:#d5b46a}',
    '.ca-wl-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:clamp(24px,4.6vw,38px);',
    'letter-spacing:.14em;line-height:1.15;color:#f6ecd2;margin-top:2px}',
    '.ca-wl-sub{font-size:12.5px;color:rgba(233,224,208,.72);margin-top:3px}',
    '.ca-wl-close{flex:none;width:44px;height:44px;border-radius:999px;border:1px solid rgba(213,180,106,.45);',
    'background:rgba(13,24,48,.72);color:#f0e7d3;font-size:17px;cursor:pointer;backdrop-filter:blur(8px)}',
    '.ca-wl-close:active{transform:scale(.94)}',
    '.ca-wl-view{position:relative;flex:1;min-height:0;overflow:clip;touch-action:none;cursor:grab;',
    'display:flex;align-items:center;justify-content:center}',
    '.ca-wl-view.dragging{cursor:grabbing}',
    '.ca-wl-stage{position:relative;flex:none;width:min(1120px,97vw,calc((100dvh - 196px)*1.316));aspect-ratio:1000/760;',
    'transform-origin:center;border-radius:26px;box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 0 0 1px rgba(213,180,106,.35);overflow:hidden}',
    '@media (max-height:560px){.ca-wl-title{font-size:22px}.ca-wl-sub{display:none}}',
    '.ca-wl-back{position:absolute;inset:0;width:100%;height:100%}',
    '.ca-wl-node{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;',
    'background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.ca-wl-ico{position:relative;width:clamp(58px,10.5vw,94px);height:clamp(58px,10.5vw,94px);border-radius:999px;',
    'background:radial-gradient(circle at 50% 38%,rgba(28,48,86,.92),rgba(10,20,42,.94));',
    'border:1.5px solid rgba(213,180,106,.55);box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 26px rgba(255,202,122,.16);',
    'display:flex;align-items:center;justify-content:center;transition:transform .25s ease,box-shadow .25s ease}',
    '.ca-wl-ico svg{width:88%;height:88%}',
    '.ca-wl-node:hover .ca-wl-ico,.ca-wl-node:focus-visible .ca-wl-ico{transform:translateY(-3px) scale(1.05);',
    'box-shadow:0 16px 38px rgba(0,0,0,.55),0 0 40px rgba(255,202,122,.38)}',
    '.ca-wl-node.unvisited .ca-wl-ico{filter:saturate(.72) brightness(.86)}',
    '.ca-wl-node.current .ca-wl-ico{border-color:#f2d492;box-shadow:0 0 0 3px rgba(242,212,146,.35),0 0 44px rgba(242,212,146,.5)}',
    '.ca-wl-node.current .ca-wl-ico::after{content:"";position:absolute;inset:-9px;border-radius:999px;',
    'border:1.5px solid rgba(242,212,146,.65);animation:caWlPulse 2.2s ease-out infinite}',
    '@keyframes caWlPulse{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.22);opacity:0}}',
    '.ca-wl-node.ready .ca-wl-ico{border-color:#ffe2a0;box-shadow:0 0 0 3px rgba(255,226,160,.3),0 0 52px rgba(255,202,122,.65)}',
    '.ca-wl-badge{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 5px;border-radius:999px;',
    'background:linear-gradient(#e6c987,#c9a45c);color:#2a1f08;font-size:12px;font-weight:700;',
    'display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.45);z-index:2}',
    '.ca-wl-plate{margin-top:5px;text-align:center;background:rgba(8,16,34,.78);border:1px solid rgba(213,180,106,.34);',
    'border-radius:12px;padding:4px 9px 5px;backdrop-filter:blur(6px);max-width:34vw}',
    '.ca-wl-plate .en{display:block;font-size:8.5px;letter-spacing:.18em;color:#d5b46a;white-space:nowrap}',
    '.ca-wl-plate .zh{display:block;font-size:12.5px;color:#f6ecd2;white-space:nowrap;margin-top:1px}',
    '.ca-wl-plate .st{display:block;font-size:10px;color:rgba(233,224,208,.75);white-space:nowrap;margin-top:1px}',
    '@media (max-width:560px){.ca-wl-plate{padding:3px 7px 4px}.ca-wl-plate .en{display:none}',
    '.ca-wl-plate .place{display:none}.ca-wl-plate .zh{font-size:11.5px}.ca-wl-plate .st{font-size:9.5px}}',
    '.ca-wl-zoom{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;gap:8px;z-index:5}',
    '.ca-wl-zoom button{width:44px;height:44px;border-radius:999px;border:1px solid rgba(213,180,106,.5);',
    'background:rgba(13,24,48,.82);color:#f0e7d3;font-size:19px;cursor:pointer;backdrop-filter:blur(8px)}',
    '.ca-wl-zoom button:active{transform:scale(.93)}',
    '.ca-wl-hint{position:absolute;left:14px;bottom:16px;font-size:11px;color:rgba(233,224,208,.66);',
    'background:rgba(8,16,34,.55);padding:5px 10px;border-radius:999px;pointer-events:none}',
    '.ca-wl-foot{padding:8px 18px calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),12px) + 6px)}',
    '.ca-wl-bar{height:6px;border-radius:999px;background:rgba(233,224,208,.16);overflow:hidden}',
    '.ca-wl-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#c9a45c,#f2d492);transition:width .6s ease}',
    '.ca-wl-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
    '.ca-wl-chip{font-size:11.5px;color:rgba(233,224,208,.85);border:1px solid rgba(213,180,106,.32);',
    'background:rgba(13,24,48,.66);border-radius:999px;padding:4px 10px;white-space:nowrap}',
    '.ca-wl-chip b{color:#f2d492;font-weight:600}',
    '.ca-wl-chip.done{border-color:rgba(242,212,146,.65);color:#f6ecd2}',
    /* transition veil */
    '#ca-wl-veil{position:fixed;inset:0;z-index:130;pointer-events:none;opacity:0;visibility:hidden;',
    'display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}',
    '#ca-wl-veil.on{visibility:visible;pointer-events:auto}',
    '#ca-wl-veil .bg{position:absolute;inset:0;opacity:0;transition:opacity .34s ease}',
    '#ca-wl-veil.in .bg{opacity:1}#ca-wl-veil.out .bg{opacity:0;transition-duration:.46s}',
    '#ca-wl-veil[data-theme="snow"] .bg{background:radial-gradient(ellipse 80% 60% at 50% 42%,rgba(190,216,248,.5),transparent 65%),linear-gradient(180deg,rgba(16,32,62,.97),rgba(8,16,36,.98))}',
    '#ca-wl-veil[data-theme="gold"] .bg{background:radial-gradient(ellipse 75% 58% at 50% 44%,rgba(242,212,146,.42),transparent 66%),linear-gradient(180deg,rgba(14,28,52,.97),rgba(8,16,36,.98))}',
    '#ca-wl-veil[data-theme="warm"] .bg{background:radial-gradient(ellipse 75% 58% at 50% 56%,rgba(255,170,110,.4),transparent 66%),linear-gradient(180deg,rgba(24,22,44,.97),rgba(12,14,34,.98))}',
    '#ca-wl-veil[data-theme="paper"] .bg{background:radial-gradient(ellipse 75% 58% at 50% 44%,rgba(243,231,207,.36),transparent 66%),linear-gradient(180deg,rgba(20,26,50,.97),rgba(9,15,34,.98))}',
    '#ca-wl-veil[data-theme="star"] .bg{background:radial-gradient(ellipse 80% 60% at 68% 22%,rgba(168,216,255,.4),transparent 64%),linear-gradient(180deg,rgba(8,16,40,.98),rgba(6,10,28,.98))}',
    '#ca-wl-veil[data-theme="aurora"] .bg{background:radial-gradient(ellipse 85% 55% at 50% 18%,rgba(140,255,205,.34),transparent 62%),radial-gradient(ellipse 70% 55% at 50% 62%,rgba(242,212,146,.4),transparent 66%),linear-gradient(180deg,rgba(10,24,48,.97),rgba(7,13,32,.98))}',
    '#ca-wl-veil .ttl{position:relative;opacity:0;transform:translateY(14px) scale(.985);transition:opacity .4s ease,transform .55s cubic-bezier(.2,.8,.25,1)}',
    '#ca-wl-veil.in .ttl{opacity:1;transform:none}',
    '#ca-wl-veil.out .ttl{opacity:0;transform:translateY(-10px);transition-duration:.36s}',
    '#ca-wl-veil .no{font-size:11px;letter-spacing:.5em;color:#d5b46a}',
    '#ca-wl-veil .en{font-family:"Cormorant Garamond",Georgia,serif;font-size:clamp(30px,7vw,56px);',
    'letter-spacing:.22em;color:#f6ecd2;margin-top:10px;text-shadow:0 4px 40px rgba(0,0,0,.8)}',
    '#ca-wl-veil .zh{font-size:clamp(16px,4vw,22px);color:#f0e7d3;margin-top:8px;letter-spacing:.3em}',
    '#ca-wl-veil .line{font-size:13px;color:rgba(233,224,208,.78);margin-top:12px}',
    '#ca-wl-veil .flake{position:absolute;top:-4vh;border-radius:999px;background:#fff;pointer-events:none;',
    'animation:caWlFall linear infinite}',
    '@keyframes caWlFall{to{transform:translate3d(var(--sway,20px),112vh,0)}}',
    'body.ca-wl-navigating div[role="dialog"]{opacity:0 !important;pointer-events:none !important}',
    '@media (prefers-reduced-motion:reduce){#ca-wonderland.open{animation:none}',
    '.ca-wl-node.current .ca-wl-ico::after{animation:none}#ca-wl-veil .flake{display:none}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- state ---------- */
  function readJSON(key, fallback) {
    try { var v = window.localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function mainProgress() { return readJSON(PROGRESS_KEY, {}) || {}; }
  function ownState() {
    var o = readJSON(OWN_KEY, {}) || {};
    return { visited: Array.isArray(o.visited) ? o.visited : [], lastScene: o.lastScene || null };
  }
  function saveOwn(patch) {
    var o = ownState();
    Object.keys(patch).forEach(function (k) { o[k] = patch[k]; });
    try { window.localStorage.setItem(OWN_KEY, JSON.stringify(o)); } catch (e) {}
    return o;
  }
  function exploration() {
    var p = mainProgress(), own = ownState();
    var visited = {};
    (Array.isArray(p.visited) ? p.visited : []).forEach(function (id) { if (byId[id]) visited[id] = true; });
    own.visited.forEach(function (id) { if (byId[id]) visited[id] = true; });
    if (current) visited[current] = true;
    var gifts = Array.isArray(p.giftsOpened) ? p.giftsOpened : [];
    var missing = [];
    if (gifts.indexOf('gift-5') === -1) missing.push('打开神秘盒子');
    if (!p.letterRead) missing.push('读完圣诞来信');
    if (!p.wishMade) missing.push('在星空许一个愿');
    var visitedCount = Object.keys(visited).length;
    var pct = Math.round(visitedCount / 6 * 30 + Math.min(gifts.length, 5) / 5 * 30 +
      (p.secretFound ? 10 : 0) + (p.wishMade ? 15 : 0) + (p.finalSeen ? 15 : 0));
    return {
      visited: visited, visitedCount: visitedCount, gifts: Math.min(gifts.length, 5),
      secret: !!p.secretFound, wish: !!p.wishMade, letter: !!p.letterRead,
      finalSeen: !!p.finalSeen, finalReady: missing.length === 0, missing: missing, pct: pct
    };
  }

  /* ---------- current scene detection ---------- */
  var current = null, bypass = false, transitioning = false, suppressPost = false;
  function footerMapBtn() { return document.querySelector('footer button[aria-label="打开场景地图"]'); }
  function detectScene() {
    var btn = footerMapBtn();
    if (!btn) return null;
    var m = (btn.textContent || '').match(/THE [A-Z ]+/);
    if (!m) return null;
    var s = byEn[m[0].trim()];
    return s ? s.id : null;
  }
  function relabelFooter() {
    var btn = footerMapBtn();
    if (!btn) return;
    var spans = btn.querySelectorAll('span span, span');
    for (var i = 0; i < spans.length; i++) {
      if (spans[i].textContent.indexOf('⌃ 地图') !== -1) spans[i].textContent = '✦ Wonderland 地图';
    }
  }
  function setHash(id) {
    try {
      if (window.location.hash !== '#/' + id) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/' + id);
      }
    } catch (e) {}
  }

  /* ---------- transition veil ---------- */
  var veil = document.createElement('div');
  veil.id = 'ca-wl-veil';
  veil.setAttribute('aria-hidden', 'true');
  var flakes = '';
  if (!lowPower) {
    for (var fi = 0; fi < 42; fi++) {
      var size = 2 + Math.random() * 4;
      flakes += '<span class="flake" style="left:' + (Math.random() * 100) + '%;width:' + size + 'px;height:' + size +
        'px;opacity:' + (.35 + Math.random() * .6) + ';--sway:' + (Math.random() * 70 - 35) +
        'px;animation-duration:' + (2.6 + Math.random() * 2.6) + 's;animation-delay:-' + (Math.random() * 3) + 's"></span>';
    }
  }
  veil.innerHTML = '<div class="bg"></div>' + flakes +
    '<div class="ttl"><div class="no"></div><div class="en"></div><div class="zh"></div><div class="line"></div></div>';
  document.body.appendChild(veil);

  function playTransition(scene, swap) {
    if (transitioning) { if (swap) swap(); return; }
    transitioning = true;
    suppressPost = true;
    veil.dataset.theme = scene.theme;
    veil.querySelector('.no').textContent = scene.no + ' · ' + scene.place;
    veil.querySelector('.en').textContent = scene.en;
    veil.querySelector('.zh').textContent = scene.zh;
    veil.querySelector('.line').textContent = scene.line;
    veil.className = 'on';
    var inMs = reduced ? 60 : 340, holdMs = reduced ? 160 : 520, outMs = reduced ? 160 : 480;
    requestAnimationFrame(function () { requestAnimationFrame(function () { veil.classList.add('in'); }); });
    setTimeout(function () {
      if (swap) swap();
      setTimeout(function () {
        veil.classList.remove('in'); veil.classList.add('out');
        setTimeout(function () {
          veil.className = ''; transitioning = false;
          setTimeout(function () { suppressPost = false; }, 120);
        }, outMs);
      }, holdMs);
    }, inMs);
  }

  /* ---------- navigation via the app's own scene dialog ---------- */
  function swapTo(id) {
    var scene = byId[id];
    var btn = footerMapBtn();
    if (!btn || !scene) return;
    document.body.classList.add('ca-wl-navigating');
    bypass = true;
    btn.click();
    bypass = false;
    var tries = 0;
    (function poll() {
      /* #root only: our own map nodes carry the same aria-label */
      var target = document.querySelector('#root button[aria-label^="前往场景：' + scene.zh + '"]');
      if (target) {
        target.click();
        setTimeout(function () { document.body.classList.remove('ca-wl-navigating'); }, 350);
        return;
      }
      if (++tries > 60) { /* give up: close the dialog again */
        bypass = true; btn.click(); bypass = false;
        document.body.classList.remove('ca-wl-navigating');
        return;
      }
      setTimeout(poll, 25);
    })();
  }
  function goTo(id) {
    closeMap();
    if (!byId[id] || id === current) return;
    playTransition(byId[id], function () { swapTo(id); });
  }

  /* ---------- map overlay ---------- */
  var map = document.createElement('div');
  map.id = 'ca-wonderland';
  map.setAttribute('role', 'dialog');
  map.setAttribute('aria-modal', 'true');
  map.setAttribute('aria-label', 'Wonderland Journey 圣诞小世界地图');
  map.innerHTML =
    '<div class="ca-wl-head"><div>' +
    '<div class="ca-wl-kicker">WONDERLAND JOURNEY</div>' +
    '<div class="ca-wl-title">圣诞小世界</div>' +
    '<div class="ca-wl-sub">六个地方，随意逛。点一处灯火，就去那里。</div></div>' +
    '<button type="button" class="ca-wl-close" aria-label="关闭地图">✕</button></div>' +
    '<div class="ca-wl-view"><div class="ca-wl-stage">' + mapBackdrop() +
    SCENES.map(function (s) {
      return '<button type="button" class="ca-wl-node" data-scene="' + s.id + '" ' +
        'style="left:' + s.x + '%;top:' + s.y + '%" aria-label="前往场景：' + s.zh + '">' +
        '<span class="ca-wl-ico">' + ICONS[s.id] + '<span class="ca-wl-badge" hidden></span></span>' +
        '<span class="ca-wl-plate"><span class="en">' + s.no + ' · ' + s.en + '</span>' +
        '<span class="zh"><span class="place">' + s.place + ' · </span>' + s.zh + '</span>' +
        '<span class="st"></span></span></button>';
    }).join('') +
    '</div>' +
    '<div class="ca-wl-hint">拖动平移 · 双指/滚轮缩放</div>' +
    '<div class="ca-wl-zoom"><button type="button" data-zoom="in" aria-label="放大地图">+</button>' +
    '<button type="button" data-zoom="out" aria-label="缩小地图">−</button>' +
    '<button type="button" data-zoom="reset" aria-label="重置地图视角">⌂</button></div></div>' +
    '<div class="ca-wl-foot"><div class="ca-wl-bar"><i style="width:0%"></i></div>' +
    '<div class="ca-wl-chips"></div></div>';
  document.body.appendChild(map);

  var view = map.querySelector('.ca-wl-view');
  var stage = map.querySelector('.ca-wl-stage');
  var viewState = { s: 1, tx: 0, ty: 0 };
  function applyView() {
    var w = stage.offsetWidth, h = stage.offsetHeight;
    var maxX = w * viewState.s / 2, maxY = h * viewState.s / 2;
    viewState.tx = Math.max(-maxX, Math.min(maxX, viewState.tx));
    viewState.ty = Math.max(-maxY, Math.min(maxY, viewState.ty));
    stage.style.transform = 'translate(' + viewState.tx + 'px,' + viewState.ty +
      'px) scale(' + viewState.s + ')';
  }
  function zoomTo(ns, cx, cy) {
    ns = Math.max(0.8, Math.min(2.6, ns));
    if (cx != null) {
      var r = view.getBoundingClientRect();
      var dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      var k = ns / viewState.s;
      viewState.tx = dx - (dx - viewState.tx) * k;
      viewState.ty = dy - (dy - viewState.ty) * k;
    }
    viewState.s = ns;
    applyView();
  }

  function refreshMap() {
    var ex = exploration();
    SCENES.forEach(function (s) {
      var node = map.querySelector('[data-scene="' + s.id + '"]');
      var badge = node.querySelector('.ca-wl-badge');
      var st = node.querySelector('.st');
      var isCurrent = s.id === current, visited = !!ex.visited[s.id];
      node.classList.toggle('current', isCurrent);
      node.classList.toggle('unvisited', !visited && !isCurrent);
      node.classList.toggle('ready', s.id === 'final' && ex.finalReady && !ex.finalSeen);
      if (isCurrent) { badge.hidden = false; badge.textContent = '✦'; st.textContent = '你在这里'; }
      else if (s.id === 'final' && ex.finalSeen) { badge.hidden = false; badge.textContent = '✓'; st.textContent = '最终祝福已抵达'; }
      else if (s.id === 'final' && ex.finalReady) { badge.hidden = false; badge.textContent = '★'; st.textContent = '最终祝福已解锁'; }
      else if (s.id === 'final') { badge.hidden = false; badge.textContent = '☾';
        st.textContent = window.innerWidth < 560 ? '还差 ' + ex.missing.length + ' 步解锁祝福'
          : '还差：' + ex.missing.join('、'); }
      else if (visited) { badge.hidden = false; badge.textContent = '✓'; st.textContent = '来过这里'; }
      else { badge.hidden = true; st.textContent = '还没去过'; }
      node.setAttribute('aria-label', '前往场景：' + s.zh + (isCurrent ? '（你在这里）' : ''));
    });
    map.querySelector('.ca-wl-bar i').style.width = ex.pct + '%';
    var chips = [
      ['探索进度', ex.pct + '%', ex.pct >= 100],
      ['已访场景', ex.visitedCount + ' / 6', ex.visitedCount >= 6],
      ['已开礼物', ex.gifts + ' / 5', ex.gifts >= 5],
      ['Secret Message', ex.secret ? '已发现 ✓' : '还没发现', ex.secret],
      ['星空许愿', ex.wish ? '已许愿 ✓' : '还没许愿', ex.wish],
      ['最终祝福', ex.finalSeen ? '已抵达 ✓' : ex.finalReady ? '已解锁 ★' : '还差 ' + ex.missing.length + ' 步', ex.finalSeen]
    ];
    map.querySelector('.ca-wl-chips').innerHTML = chips.map(function (c) {
      return '<span class="ca-wl-chip' + (c[2] ? ' done' : '') + '">' + c[0] + ' <b>' + c[1] + '</b></span>';
    }).join('');
  }

  var mapOpen = false;
  function openMap() {
    refreshMap();
    map.classList.add('open');
    mapOpen = true;
    viewState = { s: 1, tx: 0, ty: 0 };
    applyView();
    /* focus the close button, not a node: focusing inside the transformed
       stage makes the browser scroll the map viewport and shift the world */
    map.querySelector('.ca-wl-close').focus({ preventScroll: true });
  }
  function closeMap() {
    if (!mapOpen) return;
    map.classList.remove('open');
    mapOpen = false;
  }
  map.querySelector('.ca-wl-close').addEventListener('click', closeMap);
  map.querySelectorAll('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-zoom');
      if (k === 'reset') { viewState = { s: 1, tx: 0, ty: 0 }; applyView(); }
      else zoomTo(viewState.s * (k === 'in' ? 1.3 : 1 / 1.3));
    });
  });
  document.addEventListener('keydown', function (e) {
    if (!mapOpen) return;
    if (e.key === 'Escape') closeMap();
    else if (e.key === '+' || e.key === '=') zoomTo(viewState.s * 1.25);
    else if (e.key === '-') zoomTo(viewState.s / 1.25);
  });

  /* pan / pinch / wheel; 7px threshold separates tap from drag */
  var pointers = {}, dragMoved = false, lastPinch = 0;
  view.addEventListener('pointerdown', function (e) {
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    dragMoved = false;
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', function (e) {
    var p = pointers[e.pointerId];
    if (!p) return;
    var ids = Object.keys(pointers);
    if (ids.length === 1) {
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (Math.abs(dx) + Math.abs(dy) > 7) dragMoved = true;
      if (dragMoved) {
        view.classList.add('dragging');
        viewState.tx += dx; viewState.ty += dy;
        applyView();
      }
      p.x = e.clientX; p.y = e.clientY;
    } else if (ids.length === 2) {
      p.x = e.clientX; p.y = e.clientY;
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch > 0 && d > 0) {
        dragMoved = true;
        zoomTo(viewState.s * d / lastPinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      lastPinch = d;
    }
  });
  function endPointer(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) lastPinch = 0;
    if (Object.keys(pointers).length === 0) view.classList.remove('dragging');
  }
  view.addEventListener('pointerup', endPointer);
  view.addEventListener('pointercancel', endPointer);
  view.addEventListener('wheel', function (e) {
    e.preventDefault();
    zoomTo(viewState.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
  }, { passive: false });
  view.addEventListener('dblclick', function () {
    viewState = { s: 1, tx: 0, ty: 0 }; applyView();
  });
  map.querySelectorAll('.ca-wl-node').forEach(function (node) {
    node.addEventListener('click', function () {
      if (dragMoved) { dragMoved = false; return; }
      goTo(node.getAttribute('data-scene'));
    });
  });

  /* ---------- intercept existing navigation for transitions ---------- */
  document.addEventListener('click', function (e) {
    if (bypass || transitioning) return;
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var label = btn.getAttribute('aria-label') || '';
    if (label === '打开场景地图') {
      e.preventDefault(); e.stopPropagation();
      mapOpen ? closeMap() : openMap();
      return;
    }
    var target = null;
    var idx = SCENES.findIndex(function (s) { return s.id === current; });
    if (label === '下一个场景' && idx >= 0 && idx < SCENES.length - 1) target = SCENES[idx + 1];
    else if (label === '上一个场景' && idx > 0) target = SCENES[idx - 1];
    else if (label === '回到开场场景' && current !== 'arrival') target = byId.arrival;
    if (target) {
      e.preventDefault(); e.stopPropagation();
      playTransition(target, function () {
        bypass = true; btn.click(); bypass = false;
      });
    }
  }, true);

  /* ---------- observe scene changes (in-scene buttons etc.) ---------- */
  var firstSeen = true, checkQueued = false;
  function checkScene() {
    checkQueued = false;
    relabelFooter();
    var id = detectScene();
    if (!id || id === current) return;
    var prev = current;
    current = id;
    var own = ownState();
    if (own.visited.indexOf(id) === -1) own.visited.push(id);
    saveOwn({ visited: own.visited, lastScene: id });
    setHash(id);
    if (mapOpen) refreshMap();
    if (firstSeen) {
      firstSeen = false;
      var m = (window.location.hash || '').match(/^#\/(\w+)$/);
      if (m && byId[m[1]] && m[1] !== id) {
        setTimeout(function () { goTo(m[1]); }, 650);
      }
      return;
    }
    if (prev && !suppressPost && !transitioning) {
      /* scene changed through an in-scene button: light veil + title */
      playTransition(byId[id], null);
    }
  }
  function queueCheck() {
    if (checkQueued) return;
    checkQueued = true;
    requestAnimationFrame(checkScene);
  }
  new MutationObserver(queueCheck).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener('hashchange', function () {
    var m = (window.location.hash || '').match(/^#\/(\w+)$/);
    if (m && byId[m[1]] && m[1] !== current) goTo(m[1]);
  });
  queueCheck();

  window.__caWonderlandApi = { openMap: openMap, closeMap: closeMap, goTo: goTo, exploration: exploration,
    current: function () { return current; } };
})();

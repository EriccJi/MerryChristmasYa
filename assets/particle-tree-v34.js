/* CHRISTMAS AFTERGLOW — Magical Particle Christmas Tree
   Enhances only THE CHRISTMAS TREE scene: replaces the flat SVG tree with a
   canvas particle tree (green / warm-white / gold particles, golden spiral
   ribbon, twinkling lights, falling snow, glowing top star) while keeping
   every original control in place — the star button, the six ornaments,
   the silver Secret Message ornament, the lights toggle and the light show
   all stay the app's own DOM, layered above this canvas.
   State is read from the existing UI (lights toggle label, LIGHT SHOW
   banner), so progress saving, music and scene logic are untouched.
   Animation runs only while the tree scene is mounted; particle count
   scales with device size/power; prefers-reduced-motion gets a still tree.

   True 3D observation: every particle, spiral point, fairy light, DOM
   ornament, the top star and the silver Secret Message has a 3D position
   on the cone (azimuth + radius + height). Each frame applies yaw
   (continuous 360°) and pitch (clamped ±35°) rotation plus perspective
   projection; canvas sprites are depth-shaded/sized and DOM buttons are
   placed at their projected point with depth scale, opacity and z-index,
   so ornaments swing around the tree and fade toward the back.
   Plain drag rotates, Shift+drag pans, wheel zooms, two-finger pinch
   zooms and pans by its midpoint. One view state {s, tx, ty, yaw, pitch}
   drives canvas and DOM together, so nothing can separate. Click vs drag
   is split by a 7px threshold; the click that ends a drag is suppressed
   so ornaments / the star never fire by accident. A small reset-view
   button eases angle, position and zoom back without touching progress.
   Background stars and snow stay untransformed (ambience).

   Light Show Modes: Golden Dream (default) / Aurora / Starlight /
   Christmas Explosion share this one particle system — switching only
   cross-fades palette, motion, halo and rhythm parameters over ~1.2s,
   never rebuilds particles and never touches yaw/pitch/zoom/pan.
   A pill panel under the stage selects modes; Auto Show cycles every
   6s until a manual pick stops it, and leaving the scene destroys the
   instance (and the timer with it).

   Mobile fit (V1.5, deterministic): on phones the canvas box IS the
   stage box — same left/top/width/height in explicit pixels, no
   oversized-canvas offset arithmetic at all — and every drawing
   coordinate is computed from that one stage box, with the backing
   store (CSS size x DPR) kept strictly separate. The stage height is
   fitted from window.innerHeight only (no visualViewport/dvh mixing).
   The earlier 220%x160% oversized canvas rendered correctly in
   simulated viewports but was squeezed to the left edge in the real
   iPhone webview (its CSS width evidently capped back to the stage
   width while drawing still assumed 220%), stranding the ornaments
   in the centre; same-box canvas makes that failure impossible.
   Desktop keeps the oversized canvas so a dragged/zoomed tree is
   not clipped at the stage edge. window.__caTreeMeasure() reports
   stage/canvas rects and ornament/star centres vs the tree axis
   for quantitative alignment checks.

   Free Viewing Mode (V1.7): a Free View pill on the stage fades out
   every piece of UI (header, footer, scene title, mode panel, action
   row, stage controls) via a body class, fades in a deep starfield
   layer (layered stars, slow back snow, occasional meteors) behind
   the stage, and eases the whole stage box to the viewport centre
   with a gentle scale-up. The particle system, the same-box canvas
   and the stage fitting are untouched: yaw/pitch/offset/scale and
   the light mode carry in and out exactly, pointer maths divides by
   the free-view scale so drag/pinch/wheel feel identical, and the
   stage is not refitted while transformed. Auto Rotate advances the
   existing yaw slowly, pauses the instant a drag starts, and resumes
   a few seconds after release only if its switch is still on. Exit
   via the corner button or Esc; leaving the scene cleans everything
   up. Reduced motion gets instant transitions, a still sky and
   Auto Rotate off by default. V1.8: the centring transform is
   computed once on entry and only recomputed when the viewport
   really changes size (never by the 1.2s state poll, DOM mutations
   or mid-drag), and recomputing restores the stage's current pose
   before transitioning, so the tree can no longer snap back to its
   uncentred pose and ease in again — the "跳一跳" jump.

   Cinematic Mode (V1.9): an 18s five-stage auto performance
   (Opening / Awakening / Orbit / The Star / Finale) that drives the
   existing yaw/pitch/offset/scale and light-mode parameters with
   eased keyframes — no new particle system, no stage-box recompute
   per frame. Enterable from the tree scene or Free Viewing; the
   saved view + light mode + Auto Show state are restored on exit,
   skip or natural end, then manual control resumes immediately.

   Music Experience (V2.0, playlist V2.1): Music Reactive + Music
   Performance modes analyse the existing synthesized music box
   (tapped from its own musicGain in the app's single AudioContext —
   no second context, the original music switch stays authoritative
   through a small bridge the app bundle exposes), the built-in
   four-song Christmas playlist (assets/music-0*.mp3, 128kbps,
   loaded on demand only when the playlist source is chosen, one
   song ends and the next starts, wrapping from the fourth back to
   the first; the next track is warmed up in the last 40s), or a
   user-imported local audio file (object URL + MediaElementSource
   in that same context, never uploaded, released on replace/exit).
   Playlist and local files share the volume/mute state. Bass spreads the
   cone and lifts overall glow, mid drives particle flow and the
   golden spiral, treble sparkles the top star and gold particles;
   Performance adds an energy/phase-driven camera orbit, palette
   journey and beat bursts (Opening / Build-up / Peak / Release /
   Finale inferred from live energy and progress, never faked).
   Reactive, Performance and Cinematic are mutually exclusive;
   entering saves view + light mode + Auto Show and exiting
   restores them, without destroying the particle tree.

   Header playlist (V2.2): the four-song Christmas playlist is one
   page-global player (PL below), shared by the header music menu
   (injected into the app's own top-right menu in every scene:
   music-box / playlist source switch, tap a song, prev/next, loop,
   progress) and the tree Music panel (same audio element, song,
   progress and the header volume/mute — never two playbacks).
   Playlist vs music box are mutually exclusive background sources;
   the playlist keeps playing across scenes and after the Music
   panel closes, and the tree only taps it for analysis while the
   Music Experience is open.

   Playlist only (V2.6): the built-in synthesized music box is
   removed — its startMusic is disabled on the app engine (the
   bell/gift/star sound effects are a separate method and stay),
   the header menu and tree Music panel no longer offer it, and
   the Christmas playlist is the one background source (local
   file import stays in the tree panel). Tapping ENTER THE
   WONDERLAND / CONTINUE THE JOURNEY starts the playlist's first
   song inside that user gesture and it loops 1->2->3->4->1;
   a direct-entry path that skips Arrival starts it on the first
   tap instead. Volume/mute still ride the app bridge state.

   Ornament artwork (V3.5): the seven ornaments are pure HTML/CSS
   divs (radial-gradient glass balls, CSS bow / bell / gift / photo
   frame), built here with createElement and appended inside the
   app's own ornament buttons — never SVG injection, never innerHTML
   replacing the original node (the original SVG stays in the DOM,
   hidden by the head stylesheet only while the CSS art is present).
   V3.2/V3.3 (external SVG-art script) and V3.4 (inlined SVG-art
   script) all rendered in a clean browser yet stayed invisible in
   the user's inline preview across three screenshots, so V3.5 uses
   only the two channels proven to run there: this script (the
   particle canvas + button projection visibly work in that preview)
   creates the divs, and the artwork CSS lives in index.html's head
   <style> (the Final Moment / Wish Box head CSS visibly applies
   there). Critical box styles are also set inline on each wrapper,
   so even a stylesheet failure leaves a visible ornament. The div
   rides inside the button, so the existing per-frame 3D projection
   (position / scale / opacity / z-index 10-20, above the z-1 canvas,
   below z-90 dialogs) carries it with no extra sync loop.

   Golden Particle Star (V3.6): the flat top-star icon is replaced by
   a true 3D star drawn in this same proven particle canvas — a
   faceted solid (raised front/back centres, extruded side walls, so
   front, profile and back all read correctly through a 360° turn)
   surfaced with fine gold particles, flowing inner particles, a
   layered breathing halo, drifting stardust and warm light spilling
   onto the tree apex. It rotates with the tree's yaw/pitch through
   the shared projection, sways very slightly on its own, and its
   tint follows the light modes (Golden warm gold / Aurora teal
   reflection / Starlight pale champagne + more stardust / Explosion
   brighter amber) and the Customizer star colour/glow. The original
   star button stays exactly where it was and keeps every click; its
   flat SVG is hidden only after the particle star has drawn
   successfully, and any failure restores it — never a blank top.
   Renamed particle-tree-v34.js so no WebView cache serves the old
   file. */
(function () {
  'use strict';
  var STAR_LABEL = '点亮树顶星星';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MIN_S = 0.6, MAX_S = 1.8, DRAG_THRESHOLD = 7;
  var MAX_PITCH = 0.61;          // ±35° vertical observation limit
  var FOCAL = 2.6;               // perspective camera distance (stage-width units)
  var YAW_PER_PX = 0.0055;       // ~1140px of drag for a full 360° turn
  var PITCH_PER_PX = 0.0038;

  /* ---------- glow sprites (pre-rendered for performance) ---------- */
  function makeSprite(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.18, 'rgba(' + rgb + ',0.95)');
    grad.addColorStop(0.45, 'rgba(' + rgb + ',0.38)');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var SPR = {
    deep: makeSprite('34,110,66'),
    pine: makeSprite('52,160,92'),
    mint: makeSprite('140,230,170'),
    warm: makeSprite('255,240,205'),
    gold: makeSprite('245,205,110'),
    amber: makeSprite('232,168,66'),
    red: makeSprite('255,96,84'),
    rose: makeSprite('255,170,190'),
    sky: makeSprite('150,200,255'),
    silver: makeSprite('225,235,245'),
    emerald: makeSprite('24,190,140'),
    teal: makeSprite('32,205,195'),
    cyan: makeSprite('90,205,255'),
    ice: makeSprite('195,228,255'),
    pearl: makeSprite('242,240,228'),
    champagne: makeSprite('246,222,162'),
    sage: makeSprite('150,195,168'),
    crimson: makeSprite('225,52,60')
  };
  var TREE_COLORS = ['deep', 'deep', 'pine', 'pine', 'pine', 'mint', 'warm', 'gold'];
  var LIGHT_COLORS = ['red', 'gold', 'sky', 'rose', 'warm'];

  /* ---------- Light Show Modes ----------
     Each mode remaps the existing particle colour roles to its own
     palette and sets motion/rhythm parameters; numeric params lerp
     during the switch, palettes cross-fade, so transitions are smooth
     and the particle system is never rebuilt. */
  var MODES = [
    { id: 'golden', name: 'Golden Dream', short: 'Golden',
      desc: '金色粒子向上流动，螺旋光带缓缓盘旋——温暖璀璨。',
      dot: 'linear-gradient(135deg,#3fae6a,#f0cd78)',
      tree: { deep: 'deep', pine: 'pine', mint: 'mint', warm: 'warm', gold: 'gold' },
      lights: { red: 'red', gold: 'gold', sky: 'sky', rose: 'rose', warm: 'warm' },
      spiral: { gold: 'gold', warm: 'warm' },
      flow: 1, aurora: 0, starField: 0.35, starBoost: 1, explode: 0,
      twSpeed: 1, twAmp: 0.28, spiralSpeed: 1, spiralBoost: 1.18, glow: 1,
      haloA: [90, 190, 120], haloB: [213, 180, 106] },
    { id: 'aurora', name: 'Aurora', short: 'Aurora',
      desc: '青绿极光在树旁起伏流动，金色光带仍在。',
      dot: 'linear-gradient(135deg,#18be8c,#5acdff)',
      tree: { deep: 'emerald', pine: 'teal', mint: 'cyan', warm: 'ice', gold: 'gold' },
      lights: { red: 'cyan', gold: 'gold', sky: 'cyan', rose: 'teal', warm: 'ice' },
      spiral: { gold: 'gold', warm: 'ice' },
      flow: 0.3, aurora: 1, starField: 0.55, starBoost: 1.1, explode: 0,
      twSpeed: 0.7, twAmp: 0.18, spiralSpeed: 0.6, spiralBoost: 0.92, glow: 0.95,
      haloA: [32, 205, 195], haloB: [90, 160, 255] },
    { id: 'starlight', name: 'Starlight', short: 'Starlight',
      desc: '暖白银白缓慢闪烁，小星星漂浮，树顶星更亮。',
      dot: 'linear-gradient(135deg,#f2f0e4,#c9a45c)',
      tree: { deep: 'sage', pine: 'ice', mint: 'pearl', warm: 'warm', gold: 'champagne' },
      lights: { red: 'champagne', gold: 'champagne', sky: 'ice', rose: 'pearl', warm: 'warm' },
      spiral: { gold: 'champagne', warm: 'pearl' },
      flow: 0.15, aurora: 0, starField: 1, starBoost: 1.7, explode: 0,
      twSpeed: 0.45, twAmp: 0.5, spiralSpeed: 0.45, spiralBoost: 0.78, glow: 0.9,
      haloA: [200, 220, 245], haloB: [240, 220, 170] },
    { id: 'explosion', name: 'Christmas Explosion', short: 'Explosion',
      desc: '金红粒子向外绽放，烟花在树旁绽开又落下。',
      dot: 'linear-gradient(135deg,#e1343c,#f0cd78 55%,#3fae6a)',
      tree: { deep: 'deep', pine: 'pine', mint: 'gold', warm: 'warm', gold: 'amber' },
      lights: { red: 'crimson', gold: 'gold', sky: 'mint', rose: 'red', warm: 'warm' },
      spiral: { gold: 'gold', warm: 'red' },
      flow: 0.6, aurora: 0, starField: 0.4, starBoost: 1.35, explode: 1,
      twSpeed: 1.6, twAmp: 0.35, spiralSpeed: 2.6, spiralBoost: 1.28, glow: 1.15,
      haloA: [225, 90, 70], haloB: [240, 200, 110] }
  ];
  var MODE_MS = 6000;      // Auto Show dwell per mode
  var BLEND_MS = 1200;     // palette/parameter cross-fade
  function lerp(a, b, k) { return a + (b - a) * k; }
  function modeParams(from, to, k) {
    var p = {}, keys = ['flow', 'aurora', 'starField', 'starBoost', 'explode',
                        'twSpeed', 'twAmp', 'spiralSpeed', 'spiralBoost', 'glow'];
    for (var i = 0; i < keys.length; i++) p[keys[i]] = lerp(from[keys[i]], to[keys[i]], k);
    p.haloA = [0, 1, 2].map(function (j) { return Math.round(lerp(from.haloA[j], to.haloA[j], k)); });
    p.haloB = [0, 1, 2].map(function (j) { return Math.round(lerp(from.haloB[j], to.haloB[j], k)); });
    return p;
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  /* Tree geometry, matched to the original 400x560 stage so the existing
     ornaments (x 23%-66%, y 30%-80%) keep floating on the tree body. */
  var APEX = 0.055, BASE = 0.965;
  function halfW(t) { return 0.012 + 0.425 * Math.pow(t, 0.92); } // fraction of width

  /* V2.8 distribution quality: height + azimuth come from a
     low-discrepancy (R2 / golden-angle) sequence instead of pure
     random, so particles cannot clump into bright knots or leave
     bare holes at any yaw — and any prefix of the pool (the
     Customizer density subset) stays evenly spread too. A small
     jitter keeps it organic, never crystalline. */
  var GOLDEN_ANG = Math.PI * (3 - Math.sqrt(5));
  function frac(x) { return x - Math.floor(x); }
  function buildParticles(count) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      var u = frac((i + 0.5) * 0.7548776662 + rand(-0.003, 0.003));
      var t = Math.pow(u, 0.82);                        // denser toward base
      var edge = Math.random() < 0.72;                  // mostly on the cone shell
      pts.push({
        t: t,
        ang: i * GOLDEN_ANG + rand(-0.07, 0.07),
        rf: edge ? rand(0.82, 1.0) : Math.sqrt(Math.random()) * 0.82,
        /* smaller sprites near the apex (tiny circumference there,
           full-size sprites blob together), fuller toward the base */
        size: rand(0.55, 1.5) * (0.78 + 0.4 * t),
        col: pick(TREE_COLORS),
        tw: rand(0.6, 2.4), ph: rand(0, Math.PI * 2),
        mg: Math.random(),             // music-response gate (subset reacts)
        drift: rand(0.5, 1.4),
        sx: rand(-0.5, 1.5), sy: rand(-0.2, 1.1),      // entrance start (scattered)
        delay: rand(0, 0.45)
      });
    }
    return pts;
  }
  function buildLights(count) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      /* same even-coverage sequence: fairy lights ring the whole
         cone at every rotation instead of clustering on one side */
      var u = frac((i + 0.5) * 0.7548776662 + 0.37 + rand(-0.01, 0.01));
      pts.push({
        t: 0.06 + 0.91 * Math.pow(u, 0.85),
        ang: i * GOLDEN_ANG * 1.7 + rand(-0.12, 0.12), rf: rand(0.9, 1.02),
        size: rand(0.9, 1.7), col: pick(LIGHT_COLORS),
        tw: rand(1.2, 3.2), ph: rand(0, Math.PI * 2), mg: Math.random(),
        delay: rand(0.2, 0.7)
      });
    }
    return pts;
  }
  function buildSpiral(count) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      /* arc-length spacing: ribbon circumference grows with t, so
         uniform-t sampling blobs at the apex and gaps at the base;
         sqrt spacing keeps the bead density even along the ribbon */
      var t = Math.sqrt((i + 0.5) / count);
      pts.push({
        t: t, jitter: rand(-0.006, 0.006),
        size: rand(0.7, 1.6) * (0.8 + 0.45 * t),
        col: Math.random() < 0.75 ? 'gold' : 'warm',
        tw: rand(1.5, 3.5), ph: rand(0, Math.PI * 2), mg: Math.random()
      });
    }
    return pts;
  }
  function buildSnow(count) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({ x: Math.random(), y: Math.random(), r: rand(0.7, 2.4),
                 v: rand(0.008, 0.03), sway: rand(0.4, 1.2), ph: rand(0, 6.28) });
    }
    return pts;
  }
  function buildStars(count) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({ x: Math.random(), y: Math.random() * 0.9, r: rand(0.5, 1.4),
                 tw: rand(0.4, 1.6), ph: rand(0, 6.28) });
    }
    return pts;
  }

  /* ---------- Golden Particle Star geometry (V3.6) ----------
     Local unit space: outer radius 1, x right, y up, z toward the
     viewer. The solid is a faceted gem-star: rim vertices extruded
     to z=+-0.15 (real side walls / thickness), front and back faces
     raised to centre points at z=+-0.36, so every viewing angle —
     front, edge-on profile, back — shows a thick five-pointed star.
     STAR_R is the outer radius in stage-width units and
     STAR_CENTER_Y its centre as a stage-height fraction: the top
     point just reaches the stage top (never over the title, which
     also sits above it), the lower points nestle into the tree apex
     (APEX 0.055) so the star grows out of the tree. */
  var STAR_R = 0.068;
  var STAR_CENTER_Y = 0.046;
  var STAR_VERTS = [];
  for (var svi = 0; svi < 10; svi++) {
    var svAng = Math.PI / 2 - svi * Math.PI / 5;
    var svRad = svi % 2 === 0 ? 1 : 0.42;
    STAR_VERTS.push({ x: Math.cos(svAng) * svRad, y: Math.sin(svAng) * svRad });
  }
  var STAR_FRONT_Z = 0.15, STAR_BACK_Z = -0.15, STAR_CORE_Z = 0.36;
  /* facet list: front triangles, back triangles, side quads */
  var STAR_FACETS = [];
  for (var sfi = 0; sfi < 10; sfi++) {
    var sfA = STAR_VERTS[sfi], sfB = STAR_VERTS[(sfi + 1) % 10];
    STAR_FACETS.push({ kind: 'front', pts: [
      [0, 0, STAR_CORE_Z], [sfA.x, sfA.y, STAR_FRONT_Z],
      [sfB.x, sfB.y, STAR_FRONT_Z]] });
    STAR_FACETS.push({ kind: 'back', pts: [
      [0, 0, -STAR_CORE_Z], [sfB.x, sfB.y, STAR_BACK_Z],
      [sfA.x, sfA.y, STAR_BACK_Z]] });
    STAR_FACETS.push({ kind: 'side', pts: [
      [sfA.x, sfA.y, STAR_FRONT_Z], [sfB.x, sfB.y, STAR_FRONT_Z],
      [sfB.x, sfB.y, STAR_BACK_Z], [sfA.x, sfA.y, STAR_BACK_Z]] });
  }
  function starFacetNormal(pts) {
    var ux = pts[1][0] - pts[0][0], uy = pts[1][1] - pts[0][1],
        uz = pts[1][2] - pts[0][2];
    var vx = pts[2][0] - pts[0][0], vy = pts[2][1] - pts[0][1],
        vz = pts[2][2] - pts[0][2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
    var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    return [nx / len, ny / len, nz / len];
  }
  for (var sni = 0; sni < STAR_FACETS.length; sni++) {
    STAR_FACETS[sni].normal = starFacetNormal(STAR_FACETS[sni].pts);
  }
  var STAR_COLS = ['gold', 'gold', 'champagne', 'warm', 'amber', 'champagne'];
  function buildGoldenStar(count) {
    var particles = [], i, kind, edge, a, b, c, p, n;
    for (i = 0; i < count; i++) {
      var roll = Math.random();
      kind = roll < 0.34 ? 'front' : roll < 0.68 ? 'back'
           : roll < 0.80 ? 'side' : roll < 0.90 ? 'rim' : 'inner';
      edge = (Math.random() * 10) | 0;
      var va = STAR_VERTS[edge], vb = STAR_VERTS[(edge + 1) % 10];
      if (kind === 'front' || kind === 'back') {
        var sgn = kind === 'front' ? 1 : -1;
        a = Math.random(); b = Math.random();
        if (a + b > 1) { a = 1 - a; b = 1 - b; }
        c = 1 - a - b;
        p = [va.x * a + vb.x * b,
             va.y * a + vb.y * b,
             sgn * (STAR_FRONT_Z * (a + b) + STAR_CORE_Z * c)];
        n = starFacetNormal([[0, 0, sgn * STAR_CORE_Z],
          [va.x, va.y, sgn * STAR_FRONT_Z],
          [vb.x, vb.y, sgn * STAR_FRONT_Z]]);
        if (n[2] * sgn < 0) n = [-n[0], -n[1], -n[2]];
      } else if (kind === 'side') {
        var u = Math.random(), v = Math.random();
        p = [va.x + (vb.x - va.x) * u, va.y + (vb.y - va.y) * u,
             STAR_FRONT_Z + (STAR_BACK_Z - STAR_FRONT_Z) * v];
        var ex = vb.x - va.x, ey = vb.y - va.y;
        n = [ey, -ex, 0];
        if (n[0] * p[0] + n[1] * p[1] < 0) n = [-n[0], -n[1], 0];
        var nl = Math.sqrt(n[0] * n[0] + n[1] * n[1]) || 1;
        n = [n[0] / nl, n[1] / nl, 0];
      } else if (kind === 'rim') {
        var ru = Math.random(), rsgn = Math.random() < 0.5 ? 1 : -1;
        p = [va.x + (vb.x - va.x) * ru, va.y + (vb.y - va.y) * ru,
             rsgn * STAR_FRONT_Z];
        var rl = Math.sqrt(p[0] * p[0] + p[1] * p[1]) || 1;
        n = [p[0] / rl * 0.55, p[1] / rl * 0.55, rsgn * 0.84];
      } else { /* inner: slow-flowing particles inside the volume */
        a = Math.random(); b = Math.random();
        if (a + b > 1) { a = 1 - a; b = 1 - b; }
        var ix = va.x * a + vb.x * b, iy = va.y * a + vb.y * b;
        var ir = Math.sqrt(ix * ix + iy * iy);
        p = [ix, iy, rand(-1, 1) * 0.16 * (1 - ir * 0.55)];
        n = [0, 0, p[2] >= 0 ? 1 : -1];
      }
      particles.push({
        x: p[0], y: p[1], z: p[2], nx: n[0], ny: n[1], nz: n[2],
        kind: kind,
        size: kind === 'rim' ? rand(0.5, 0.85)
            : kind === 'inner' ? rand(0.45, 0.8) : rand(0.55, 1.15),
        col: pick(STAR_COLS), gate: Math.random(),
        tw: rand(0.5, 1.6), ph: rand(0, Math.PI * 2)
      });
    }
    /* stardust drifting slowly outward around the star */
    var dust = [];
    for (i = 0; i < 84; i++) {
      dust.push({ ang: rand(0, Math.PI * 2), z: rand(-0.5, 0.5),
                  speed: rand(0.55, 1.15), ph: Math.random(),
                  size: rand(0.35, 0.8),
                  col: pick(['champagne', 'warm', 'gold', 'pearl']),
                  gate: Math.random(), tw: rand(0.6, 1.8) });
    }
    /* gold motes the starlight catches on the tree apex */
    var apex = [];
    for (i = 0; i < 90; i++) {
      apex.push({ t: Math.pow(Math.random(), 1.6) * 0.17,
                  ang: rand(0, Math.PI * 2), rf: rand(0.3, 1.02),
                  size: rand(0.5, 1.1), ph: rand(0, Math.PI * 2),
                  col: pick(['gold', 'champagne', 'warm']) });
    }
    return { particles: particles, dust: dust, apex: apex };
  }

  var active = null; // current mounted tree instance

  /* Mode panel + mobile-fit styles, injected once. The panel flows
     under the stage (never overlays the tree); on phones it collapses
     to one compact pill row with short names. */
  function ensureStyles() {
    if (document.getElementById('ca-light-modes-style')) return;
    var st = document.createElement('style');
    st.id = 'ca-light-modes-style';
    st.textContent =
      '.ca-light-panel{position:relative;z-index:10;margin:10px 0 0 50%;transform:translateX(-50%);width:min(600px,94vw);box-sizing:border-box;' +
      'background:rgba(16,27,50,0.55);border:1px solid rgba(213,180,106,0.28);border-radius:18px;' +
      'padding:9px 10px 8px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);}' +
      '.ca-light-row{display:flex;gap:6px;align-items:stretch;}' +
      '.ca-light-btn{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;' +
      'padding:7px 4px;border-radius:999px;border:1px solid rgba(233,224,208,0.18);background:rgba(255,255,255,0.04);' +
      'color:rgba(233,224,208,0.85);font-size:12px;letter-spacing:0.02em;cursor:pointer;white-space:nowrap;' +
      'transition:background 0.35s ease,color 0.35s ease,border-color 0.35s ease;}' +
      '.ca-light-btn .ca-dot{width:9px;height:9px;border-radius:999px;flex:none;box-shadow:0 0 8px rgba(255,230,180,0.55);}' +
      '.ca-light-btn[aria-pressed="true"]{background:linear-gradient(135deg,#e8cf92,#c9a45c);color:#241a08;' +
      'border-color:rgba(240,215,150,0.9);font-weight:600;}' +
      '.ca-light-auto{flex:0 0 auto;padding:7px 12px;}' +
      '.ca-light-desc{margin:7px 4px 0;text-align:center;font-size:12px;line-height:1.55;color:rgba(233,224,208,0.72);}' +
      '.ca-light-btn .ca-name-short{display:none;}' +
      '.ca-tree-actions{padding-bottom:6px !important;margin-top:10px !important;}' +
      '@media (max-width:430px){' +
      '.ca-light-panel{margin-top:8px;padding:8px 8px 7px;border-radius:16px;}' +
      '.ca-light-btn{font-size:11px;padding:7px 2px;gap:4px;}' +
      '.ca-light-btn .ca-name-full{display:none;}' +
      '.ca-light-btn .ca-name-short{display:inline;}' +
      '.ca-light-auto{padding:7px 9px;}' +
      '.ca-light-desc{font-size:11px;margin-top:6px;}' +
      '.ca-tree-actions{gap:8px !important;}' +
      '.ca-tree-actions button{padding:7px 13px !important;font-size:13px !important;white-space:nowrap;}' +
      '}' +
      /* Free Viewing Mode: UI fades (layout untouched, so the stage
         box and every coordinate stay exactly as fitted), a deep
         starfield layer fades in behind the stage, and only Exit /
         Auto Rotate / a fading hint remain. */
      'header,footer,.ca-tree-title,.ca-light-panel,.ca-tree-actions{' +
      'transition:opacity 0.65s ease,visibility 0s linear 0s;}' +
      'body.ca-free-view header,body.ca-free-view footer,body.ca-free-view .ca-tree-title,' +
      'body.ca-free-view .ca-light-panel,body.ca-free-view .ca-tree-actions,' +
      'body.ca-free-view p[role="status"]{opacity:0 !important;visibility:hidden;' +
      'pointer-events:none !important;transition:opacity 0.65s ease,visibility 0s linear 0.65s !important;}' +
      '.ca-stage-ctl{transition:opacity 0.5s ease,visibility 0s linear 0s;}' +
      'body.ca-free-view .ca-stage-ctl{opacity:0 !important;visibility:hidden;' +
      'pointer-events:none !important;transition:opacity 0.5s ease,visibility 0s linear 0.5s !important;}' +
      '.ca-free-sky{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;' +
      'transition:opacity 1s ease;background:' +
      'radial-gradient(ellipse 75% 55% at 50% 42%,rgba(50,74,120,0.55),rgba(10,18,38,0) 68%),' +
      'radial-gradient(ellipse 120% 90% at 50% 115%,rgba(24,38,70,0.55),rgba(4,7,15,0) 60%),' +
      'linear-gradient(180deg,#03050d 0%,#071021 52%,#04070f 100%);}' +
      '.ca-free-sky canvas{position:absolute;inset:0;width:100%;height:100%;}' +
      'body.ca-free-view .ca-free-sky{opacity:1;}' +
      '.ca-free-ui{position:fixed;inset:0;z-index:80;pointer-events:none;opacity:0;' +
      'visibility:hidden;transition:opacity 0.7s ease 0.15s,visibility 0s linear 0.85s;}' +
      'body.ca-free-view .ca-free-ui{opacity:1;visibility:visible;' +
      'transition:opacity 0.7s ease 0.25s,visibility 0s linear 0s;}' +
      '.ca-free-ui button{pointer-events:auto;font:inherit;}' +
      '.ca-free-exit{position:absolute;right:14px;' +
      'top:calc(max(env(safe-area-inset-top,0px),12px) + 4px);min-height:44px;' +
      'display:flex;align-items:center;gap:7px;padding:10px 18px;border-radius:999px;' +
      'background:rgba(10,18,36,0.42);border:1px solid rgba(213,180,106,0.32);' +
      'color:rgba(246,236,210,0.92);font-size:13px;letter-spacing:0.14em;cursor:pointer;' +
      'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'transition:opacity 0.8s ease,background 0.3s ease,transform 0.15s ease;}' +
      '.ca-free-exit:hover{background:rgba(16,27,50,0.66);}' +
      '.ca-free-exit:active{transform:scale(0.96);}' +
      '.ca-free-bottom{position:absolute;left:50%;transform:translateX(-50%);' +
      'bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),14px) + 8px);' +
      'display:flex;flex-direction:column;align-items:center;gap:10px;' +
      'transition:opacity 0.8s ease;}' +
      '.ca-free-hint{font-size:11px;letter-spacing:0.12em;color:rgba(233,224,208,0.66);' +
      'text-shadow:0 1px 10px rgba(0,0,0,0.9);white-space:nowrap;transition:opacity 0.8s ease;}' +
      '.ca-free-auto{min-height:42px;display:flex;align-items:center;gap:8px;' +
      'padding:9px 18px;border-radius:999px;background:rgba(10,18,36,0.42);' +
      'border:1px solid rgba(233,224,208,0.22);color:rgba(233,224,208,0.88);' +
      'font-size:13px;letter-spacing:0.06em;cursor:pointer;white-space:nowrap;' +
      'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'transition:background 0.35s ease,color 0.35s ease,border-color 0.35s ease,transform 0.15s ease;}' +
      '.ca-free-auto:active{transform:scale(0.96);}' +
      '.ca-free-auto .ca-auto-dot{width:8px;height:8px;border-radius:999px;flex:none;' +
      'background:rgba(233,224,208,0.35);transition:background 0.35s ease,box-shadow 0.35s ease;}' +
      '.ca-free-auto[aria-pressed="true"]{background:linear-gradient(135deg,#e8cf92,#c9a45c);' +
      'color:#241a08;border-color:rgba(240,215,150,0.9);font-weight:600;}' +
      '.ca-free-auto[aria-pressed="true"] .ca-auto-dot{background:#241a08;' +
      'box-shadow:0 0 0 3px rgba(36,26,8,0.18);}' +
      /* idle: hints and controls recede but stay tappable */
      '.ca-free-ui.ca-free-idle .ca-free-exit{opacity:0.38;}' +
      '.ca-free-ui.ca-free-idle .ca-free-bottom{opacity:0.42;}' +
      '.ca-free-ui.ca-free-idle .ca-free-hint{opacity:0;}' +
      /* Cinematic Mode: same UI-hiding treatment as free view, plus
         letterbox bars and a bottom control bar. Exit never fades
         away on touch devices. */
      'body.ca-cinematic header,body.ca-cinematic footer,body.ca-cinematic .ca-tree-title,' +
      'body.ca-cinematic .ca-light-panel,body.ca-cinematic .ca-tree-actions,' +
      'body.ca-cinematic p[role="status"],body.ca-cinematic .ca-stage-ctl,' +
      'body.ca-cinematic .ca-free-ui{opacity:0 !important;visibility:hidden;' +
      'pointer-events:none !important;transition:opacity 0.65s ease,visibility 0s linear 0.65s !important;}' +
      'body.ca-cinematic .ca-free-sky{opacity:1;}' +
      '.ca-cine-bars{position:fixed;inset:0;z-index:65;pointer-events:none;opacity:0;' +
      'transition:opacity 1.1s ease;background:' +
      'linear-gradient(180deg,rgba(2,4,10,0.88) 0,rgba(2,4,10,0.55) 4.5vh,rgba(2,4,10,0) 9vh),' +
      'linear-gradient(0deg,rgba(2,4,10,0.88) 0,rgba(2,4,10,0.55) 4.5vh,rgba(2,4,10,0) 9vh);}' +
      'body.ca-cinematic .ca-cine-bars{opacity:1;}' +
      '.ca-cine-ui{position:fixed;inset:0;z-index:90;pointer-events:none;opacity:0;' +
      'visibility:hidden;transition:opacity 0.7s ease,visibility 0s linear 0.7s;}' +
      'body.ca-cinematic .ca-cine-ui{opacity:1;visibility:visible;' +
      'transition:opacity 0.7s ease 0.2s,visibility 0s linear 0s;}' +
      '.ca-cine-ui button{pointer-events:auto;font:inherit;}' +
      '.ca-cine-exit{position:absolute;right:14px;' +
      'top:calc(max(env(safe-area-inset-top,0px),12px) + 4px);min-height:44px;min-width:44px;' +
      'display:flex;align-items:center;gap:7px;padding:10px 18px;border-radius:999px;' +
      'background:rgba(10,18,36,0.5);border:1px solid rgba(213,180,106,0.4);' +
      'color:rgba(246,236,210,0.95);font-size:13px;letter-spacing:0.14em;cursor:pointer;' +
      'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'transition:opacity 0.8s ease,background 0.3s ease,transform 0.15s ease;}' +
      '.ca-cine-exit:active{transform:scale(0.96);}' +
      '.ca-cine-stage{position:absolute;left:16px;' +
      'top:calc(max(env(safe-area-inset-top,0px),12px) + 8px);pointer-events:none;' +
      'transition:opacity 0.8s ease;}' +
      '.ca-cine-stage .ca-cine-kicker{font-size:10px;letter-spacing:0.34em;' +
      'color:rgba(213,180,106,0.85);text-transform:uppercase;}' +
      '.ca-cine-stage .ca-cine-name{margin-top:3px;font-size:17px;letter-spacing:0.06em;' +
      'color:rgba(246,236,210,0.95);text-shadow:0 1px 12px rgba(0,0,0,0.9);}' +
      '.ca-cine-bottom{position:absolute;left:50%;transform:translateX(-50%);' +
      'bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),12px) + 6px);' +
      'width:min(560px,94vw);box-sizing:border-box;padding:10px 12px 11px;border-radius:20px;' +
      'background:rgba(10,18,36,0.52);border:1px solid rgba(213,180,106,0.28);' +
      'backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);' +
      'transition:opacity 0.8s ease;}' +
      '.ca-cine-progress{height:3px;border-radius:999px;background:rgba(233,224,208,0.16);' +
      'overflow:hidden;margin:2px 4px 10px;}' +
      '.ca-cine-progress i{display:block;height:100%;width:100%;border-radius:999px;' +
      'background:linear-gradient(90deg,#c9a45c,#f0d896);transform-origin:0 50%;transform:scaleX(0);}' +
      '.ca-cine-row{display:flex;align-items:center;gap:8px;}' +
      '.ca-cine-btn{flex:1 1 0;min-width:0;min-height:44px;display:flex;align-items:center;' +
      'justify-content:center;gap:6px;padding:9px 6px;border-radius:999px;' +
      'background:rgba(255,255,255,0.05);border:1px solid rgba(233,224,208,0.22);' +
      'color:rgba(246,236,210,0.92);font-size:12.5px;letter-spacing:0.05em;cursor:pointer;' +
      'white-space:nowrap;transition:background 0.3s ease,transform 0.15s ease,opacity 0.3s ease;}' +
      '.ca-cine-btn:active{transform:scale(0.96);}' +
      '.ca-cine-btn[disabled]{opacity:0.38;pointer-events:none;}' +
      '.ca-cine-btn.ca-cine-main{background:linear-gradient(135deg,#e8cf92,#c9a45c);' +
      'color:#241a08;border-color:rgba(240,215,150,0.9);font-weight:600;flex:1.25 1 0;}' +
      '.ca-cine-time{flex:none;font-size:11px;letter-spacing:0.08em;' +
      'color:rgba(233,224,208,0.7);min-width:74px;text-align:center;font-variant-numeric:tabular-nums;}' +
      /* idle while playing: controls recede, Exit stays reachable */
      '.ca-cine-ui.ca-cine-idle .ca-cine-bottom{opacity:0;pointer-events:none;}' +
      '.ca-cine-ui.ca-cine-idle .ca-cine-bottom button{pointer-events:none;}' +
      '.ca-cine-ui.ca-cine-idle .ca-cine-stage{opacity:0.35;}' +
      '@media (hover:hover){.ca-cine-ui.ca-cine-idle .ca-cine-exit{opacity:0.4;}}' +
      '@media (max-width:430px){.ca-cine-btn{font-size:11.5px;padding:9px 3px;gap:4px;}' +
      '.ca-cine-time{display:none;}.ca-cine-stage .ca-cine-name{font-size:15px;}}' +
      /* Music Experience panel: deep-blue glass, gold hairline,
         green/gold/silver band meters — same family as the stage
         pills, never a generic player. Desktop floats at the right
         edge; phones get a bottom sheet that can collapse to a slim
         bar so the tree stays visible while it reacts. */
      '.ca-music-panel{position:fixed;z-index:85;right:18px;top:50%;transform:translateY(-50%);' +
      'width:360px;max-width:calc(100vw - 24px);box-sizing:border-box;' +
      'max-height:calc(100dvh - max(env(safe-area-inset-top,0px),12px) - max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),12px) - 24px);' +
      'overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;' +
      'padding:14px 15px 13px;border-radius:22px;color:rgba(246,236,210,0.95);' +
      'background:linear-gradient(165deg,rgba(18,32,58,0.88),rgba(8,15,32,0.9));' +
      'border:1px solid rgba(213,180,106,0.38);' +
      'box-shadow:0 18px 50px rgba(0,0,0,0.5),inset 0 1px 0 rgba(246,236,210,0.08);' +
      'backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);' +
      'transition:opacity 0.45s ease,transform 0.45s ease,visibility 0s linear 0s;}' +
      '.ca-music-panel[hidden]{display:none;}' +
      'body.ca-cinematic .ca-music-panel{opacity:0;visibility:hidden;pointer-events:none;}' +
      '.ca-music-head{display:flex;align-items:center;gap:8px;}' +
      '.ca-music-title{flex:1;min-width:0;}' +
      '.ca-music-kicker{font-size:9px;letter-spacing:0.22em;color:rgba(213,180,106,0.9);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-music-name{margin-top:2px;font-size:15px;letter-spacing:0.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-music-phase{flex:none;font-size:10px;letter-spacing:0.05em;padding:4px 8px;border-radius:999px;' +
      'border:1px solid rgba(140,230,170,0.4);color:rgba(190,240,205,0.95);background:rgba(52,160,92,0.16);white-space:nowrap;}' +
      '.ca-music-icon{flex:none;width:36px;height:36px;border-radius:999px;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(255,255,255,0.05);border:1px solid rgba(233,224,208,0.22);color:rgba(246,236,210,0.92);cursor:pointer;font:inherit;}' +
      '.ca-music-icon:active{transform:scale(0.95);}' +
      '.ca-music-body{margin-top:12px;}' +
      '.ca-music-panel.ca-collapsed .ca-music-body{display:none;}' +
      '.ca-music-seg{display:flex;gap:5px;padding:4px;border-radius:999px;background:rgba(255,255,255,0.045);' +
      'border:1px solid rgba(233,224,208,0.14);}' +
      '.ca-music-seg button{flex:1 1 0;min-width:0;min-height:40px;padding:7px 3px;border-radius:999px;border:1px solid transparent;' +
      'background:transparent;color:rgba(233,224,208,0.82);font:inherit;font-size:12px;letter-spacing:0.03em;cursor:pointer;white-space:nowrap;' +
      'transition:background 0.3s ease,color 0.3s ease,border-color 0.3s ease;}' +
      '.ca-music-seg button[aria-pressed="true"]{background:linear-gradient(135deg,#e8cf92,#c9a45c);color:#241a08;' +
      'border-color:rgba(240,215,150,0.9);font-weight:600;}' +
      '.ca-music-source{margin-top:9px;}' +
      '.ca-music-import{flex:1.15 1 0 !important;border-style:dashed !important;border-color:rgba(213,180,106,0.45) !important;color:rgba(240,216,150,0.95) !important;}' +
      '.ca-music-track{margin-top:11px;font-size:13px;letter-spacing:0.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-music-status{margin-top:3px;min-height:34px;font-size:11.5px;line-height:1.5;color:rgba(233,224,208,0.72);}' +
      '.ca-music-status.ca-music-error{color:rgba(255,180,160,0.96);}' +
      '.ca-music-progress{display:flex;align-items:center;gap:9px;margin-top:7px;}' +
      '.ca-music-time{flex:none;font-size:10.5px;letter-spacing:0.04em;color:rgba(233,224,208,0.72);font-variant-numeric:tabular-nums;white-space:nowrap;}' +
      '.ca-music-panel input[type="range"]{flex:1;min-width:0;height:28px;margin:0;accent-color:#d5b46a;cursor:pointer;}' +
      '.ca-music-controls{display:flex;align-items:center;gap:8px;margin-top:5px;}' +
      '.ca-music-play{flex:none;min-width:104px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:7px;' +
      'padding:9px 16px;border-radius:999px;border:1px solid rgba(240,215,150,0.9);cursor:pointer;font:inherit;' +
      'background:linear-gradient(135deg,#e8cf92,#c9a45c);color:#241a08;font-size:13px;font-weight:600;letter-spacing:0.05em;}' +
      '.ca-music-play:active{transform:scale(0.97);}' +
      '.ca-music-vol-label{flex:none;font-size:11px;color:rgba(233,224,208,0.72);letter-spacing:0.06em;}' +
      '.ca-music-meters{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:11px;}' +
      '.ca-music-meter span{display:block;font-size:9.5px;letter-spacing:0.18em;color:rgba(233,224,208,0.62);text-transform:uppercase;}' +
      '.ca-music-meter i{display:block;height:3px;margin-top:5px;border-radius:999px;background:rgba(233,224,208,0.14);overflow:hidden;}' +
      '.ca-music-meter b{display:block;height:100%;border-radius:999px;transform-origin:0 50%;transform:scaleX(0);}' +
      '.ca-music-meter[data-band="bass"] b{background:linear-gradient(90deg,#2e9e62,#8ce6aa);}' +
      '.ca-music-meter[data-band="mid"] b{background:linear-gradient(90deg,#c9a45c,#f0d896);}' +
      '.ca-music-meter[data-band="treble"] b{background:linear-gradient(90deg,#b9c9d4,#ffffff);}' +
      '.ca-music-note{margin-top:10px;font-size:10.5px;line-height:1.55;color:rgba(233,224,208,0.55);}' +
      /* Christmas playlist: four compact rows, current song lit gold
         with a tiny equaliser mark; prev/next only exist here */
      '.ca-music-list{margin-top:9px;display:flex;flex-direction:column;gap:4px;}' +
      '.ca-music-list[hidden]{display:none;}' +
      '.ca-music-row{display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;' +
      'min-height:38px;padding:6px 10px;border-radius:13px;border:1px solid rgba(233,224,208,0.12);' +
      'background:rgba(255,255,255,0.035);color:rgba(233,224,208,0.85);font:inherit;text-align:left;cursor:pointer;' +
      'transition:background 0.3s ease,border-color 0.3s ease,color 0.3s ease;}' +
      '.ca-music-row:active{transform:scale(0.99);}' +
      '.ca-music-row[aria-current="true"]{background:linear-gradient(135deg,rgba(232,207,146,0.22),rgba(201,164,92,0.14));' +
      'border-color:rgba(213,180,106,0.65);color:#f6ecd2;}' +
      '.ca-music-row-num{flex:none;width:16px;font-size:10.5px;letter-spacing:0.06em;' +
      'color:rgba(213,180,106,0.9);font-variant-numeric:tabular-nums;text-align:center;}' +
      '.ca-music-row-main{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-music-row-title{font-size:12.5px;letter-spacing:0.03em;}' +
      '.ca-music-row-artist{font-size:11px;color:rgba(233,224,208,0.6);margin-left:6px;}' +
      '.ca-music-row[aria-current="true"] .ca-music-row-artist{color:rgba(240,216,150,0.85);}' +
      '.ca-music-row-dur{flex:none;font-size:10.5px;color:rgba(233,224,208,0.55);font-variant-numeric:tabular-nums;}' +
      '.ca-music-eq{flex:none;display:none;align-items:flex-end;gap:2px;height:11px;}' +
      '.ca-music-row[aria-current="true"] .ca-music-eq{display:flex;}' +
      '.ca-music-eq i{width:2.5px;border-radius:2px;background:#e8cf92;height:4px;}' +
      '.ca-music-panel.ca-music-playing .ca-music-row[aria-current="true"] .ca-music-eq i{animation:ca-music-eq 0.9s ease-in-out infinite;}' +
      '.ca-music-panel.ca-music-playing .ca-music-row[aria-current="true"] .ca-music-eq i:nth-child(2){animation-delay:0.25s;}' +
      '.ca-music-panel.ca-music-playing .ca-music-row[aria-current="true"] .ca-music-eq i:nth-child(3){animation-delay:0.5s;}' +
      '@keyframes ca-music-eq{0%,100%{height:4px;}50%{height:11px;}}' +
      '.ca-music-step{display:none;}' +
      '.ca-music-panel.ca-music-playlist .ca-music-step{display:flex;}' +
      '.ca-music-panel.ca-music-playlist .ca-music-play{min-width:88px;}' +
      '.ca-music-panel button:focus-visible,.ca-music-panel input:focus-visible{outline:2px solid rgba(240,216,150,0.9);outline-offset:2px;}' +
      /* one system owns the light/camera at a time */
      'body.ca-music-open .ca-free-ui .ca-free-bottom{opacity:0 !important;pointer-events:none !important;}' +
      'body.ca-music-open button[data-ca-cine-btn]{opacity:0.42;}' +
      'body.ca-music-performance .ca-light-panel{opacity:0.42 !important;pointer-events:none !important;}' +
      '@media (max-width:1100px){' +
      '.ca-music-panel{left:50%;right:auto;top:auto;transform:translateX(-50%);width:min(620px,94vw);' +
      'bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),10px) + 6px);' +
      'max-height:min(54dvh,460px);padding:12px 13px 11px;border-radius:20px;}' +
      '.ca-music-body{margin-top:9px;}.ca-music-seg button{min-height:40px;font-size:12px;}' +
      '.ca-music-source{margin-top:7px;}.ca-music-track{margin-top:8px;}' +
      '.ca-music-status{min-height:17px;}.ca-music-progress{margin-top:3px;}' +
      '.ca-music-controls{margin-top:2px;}.ca-music-meters{margin-top:8px;}' +
      '.ca-music-icon{width:38px;height:38px;}.ca-music-note{display:none;}' +
      /* playlist sheet: compact rows so prev/play/next stay reachable
         without scrolling the panel on phones; meters yield to list */
      '.ca-music-panel.ca-music-playlist{max-height:min(60dvh,520px);}' +
      '.ca-music-list{margin-top:7px;gap:3px;}' +
      '.ca-music-row{min-height:34px;padding:4px 10px;border-radius:11px;}' +
      '.ca-music-panel.ca-music-playlist .ca-music-status{min-height:16px;}' +
      '.ca-music-panel.ca-music-playlist .ca-music-meters{display:none;}' +
      '}' +
      '@media (max-width:430px){' +
      '.ca-music-name{font-size:15px;}.ca-music-phase{font-size:10px;padding:4px 7px;}' +
      '.ca-music-seg button{font-size:11.5px;padding:7px 1px;}' +
      '.ca-music-play{min-width:92px;padding:9px 12px;}' +
      '.ca-music-meters{gap:8px;}' +
      '}' +
      '@media (max-width:900px) and (max-height:720px){' +
      '.ca-music-meters{display:none;}.ca-music-track{margin-top:8px;}' +
      '.ca-music-status{min-height:15px;}' +
      '}' +
      '@media (max-width:900px) and (max-height:500px){' +
      '.ca-music-panel{width:min(700px,96vw);max-height:82dvh;}' +
      '.ca-music-meters{display:none;}' +
      '}' +
      '@media (min-width:641px) and (max-height:500px){' +
      '.ca-music-panel{left:auto;right:12px;top:50%;bottom:auto;transform:translateY(-50%);' +
      'width:340px;max-height:94dvh;}' +
      '}' +
      /* Header music menu (V2.2): the app's own top-right menu,
         widened and height-capped so the playlist fits phones and
         landscape without covering the footer; rows/seg/play reuse
         the Music panel classes above. */
      '.ca-head-menu{width:min(320px,calc(100vw - 32px)) !important;' +
      'background:linear-gradient(165deg,rgba(18,32,58,0.93),rgba(8,15,32,0.95)) !important;' +
      'max-height:calc(100dvh - max(env(safe-area-inset-top,0px),0px) - 108px);' +
      'overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}' +
      '.ca-head-music{margin-bottom:2px;}' +
      '.ca-head-title{display:flex;align-items:baseline;gap:8px;margin-bottom:9px;' +
      'font-size:13px;letter-spacing:0.14em;color:#f0d896;}' +
      '.ca-head-title span{font-size:11px;letter-spacing:0.04em;color:rgba(233,224,208,0.55);}' +
      '.ca-head-music .ca-music-list{margin-top:0;}' +
      '.ca-head-music .ca-music-row{min-height:40px;padding:6px 10px;}' +
      '.ca-head-controls{display:flex;align-items:center;gap:8px;margin-top:10px;}' +
      '.ca-head-controls .ca-music-step{display:flex;width:40px;height:40px;}' +
      '.ca-head-controls .ca-music-play{flex:1;min-width:0;}' +
      '.ca-head-progress{display:flex;align-items:center;gap:9px;margin-top:8px;}' +
      '.ca-head-bar{flex:1;min-width:0;height:22px;display:flex;align-items:center;' +
      'background:none;border:0;padding:0;cursor:pointer;font:inherit;}' +
      '.ca-head-bar i{display:block;width:100%;height:3px;border-radius:999px;' +
      'background:rgba(233,224,208,0.16);position:relative;overflow:hidden;}' +
      '.ca-head-bar b{position:absolute;inset:0;border-radius:999px;' +
      'background:linear-gradient(90deg,#c9a45c,#f0d896);transform-origin:0 50%;transform:scaleX(0);}' +
      '.ca-head-status{min-height:15px;margin-top:6px;font-size:11px;line-height:1.5;' +
      'color:rgba(233,224,208,0.62);}' +
      '.ca-head-status.ca-music-error{color:rgba(255,180,160,0.96);}' +
      '.ca-head-music.ca-head-playing .ca-music-row[aria-current="true"] .ca-music-eq i' +
      '{animation:ca-music-eq 0.9s ease-in-out infinite;}' +
      '.ca-head-music.ca-head-playing .ca-music-row[aria-current="true"] .ca-music-eq i:nth-child(2)' +
      '{animation-delay:0.25s;}' +
      '.ca-head-music.ca-head-playing .ca-music-row[aria-current="true"] .ca-music-eq i:nth-child(3)' +
      '{animation-delay:0.5s;}' +
      '.ca-head-music button:focus-visible{outline:2px solid rgba(240,216,150,0.9);outline-offset:2px;}' +
      /* Tree Customizer panel (V2.3): same deep-blue glass family;
         desktop floats left (tree stays centre, Music panel right),
         phones get a collapsible bottom sheet like Music. */
      '.ca-custom-panel{position:fixed;z-index:86;left:18px;top:50%;transform:translateY(-50%);' +
      'width:352px;max-width:calc(100vw - 24px);box-sizing:border-box;' +
      'max-height:calc(100dvh - max(env(safe-area-inset-top,0px),12px) - max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),12px) - 76px);' +
      'overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;' +
      'padding:14px 15px 13px;border-radius:22px;color:rgba(246,236,210,0.95);' +
      'background:linear-gradient(165deg,rgba(18,32,58,0.9),rgba(8,15,32,0.92));' +
      'border:1px solid rgba(213,180,106,0.38);' +
      'box-shadow:0 18px 50px rgba(0,0,0,0.5),inset 0 1px 0 rgba(246,236,210,0.08);' +
      'backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);' +
      'transition:opacity 0.45s ease,transform 0.45s ease,visibility 0s linear 0s;}' +
      '.ca-custom-panel[hidden]{display:none;}' +
      'body.ca-free-view .ca-custom-panel,body.ca-cinematic .ca-custom-panel' +
      '{opacity:0;visibility:hidden;pointer-events:none;}' +
      '.ca-custom-panel.ca-collapsed .ca-custom-body{display:none;}' +
      '.ca-custom-sec{margin-top:14px;}' +
      '.ca-custom-sec-title{display:flex;align-items:baseline;gap:8px;margin-bottom:8px;}' +
      '.ca-custom-sec-title b{font-size:13px;font-weight:600;letter-spacing:0.06em;}' +
      '.ca-custom-sec-title span{font-size:9px;letter-spacing:0.22em;color:rgba(213,180,106,0.85);text-transform:uppercase;}' +
      '.ca-custom-presets{display:grid;grid-template-columns:1fr 1fr;gap:7px;}' +
      '.ca-custom-preset{display:flex;align-items:center;gap:8px;min-height:46px;padding:8px 10px;' +
      'border-radius:14px;border:1px solid rgba(233,224,208,0.16);background:rgba(255,255,255,0.04);' +
      'color:rgba(246,236,210,0.92);font:inherit;text-align:left;cursor:pointer;' +
      'transition:border-color 0.3s ease,background 0.3s ease,transform 0.15s ease;}' +
      '.ca-custom-preset:active{transform:scale(0.98);}' +
      '.ca-custom-preset[aria-pressed="true"]{border-color:rgba(213,180,106,0.8);' +
      'background:linear-gradient(135deg,rgba(232,207,146,0.2),rgba(201,164,92,0.12));}' +
      '.ca-custom-preset .ca-dot{width:20px;height:20px;border-radius:999px;flex:none;' +
      'box-shadow:0 0 10px rgba(255,230,180,0.45),inset 0 0 0 1px rgba(255,255,255,0.25);}' +
      '.ca-custom-preset-main{min-width:0;}' +
      '.ca-custom-preset-name{display:block;font-size:12px;letter-spacing:0.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-custom-preset-zh{display:block;margin-top:1px;font-size:10.5px;color:rgba(233,224,208,0.6);}' +
      '.ca-custom-row{display:flex;align-items:center;gap:9px;margin-top:7px;}' +
      '.ca-custom-label{flex:0 0 86px;min-width:0;}' +
      '.ca-custom-label b{display:block;font-size:12px;font-weight:500;letter-spacing:0.03em;white-space:nowrap;}' +
      '.ca-custom-label span{display:block;font-size:9px;letter-spacing:0.14em;color:rgba(233,224,208,0.5);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-custom-panel input[type="range"]{flex:1;min-width:0;height:30px;margin:0;accent-color:#d5b46a;cursor:pointer;}' +
      '.ca-custom-val{flex:0 0 42px;text-align:right;font-size:11px;color:rgba(240,216,150,0.95);font-variant-numeric:tabular-nums;}' +
      '.ca-custom-swatches{display:flex;align-items:center;gap:6px;flex:1;min-width:0;flex-wrap:wrap;}' +
      '.ca-custom-swatch{width:24px !important;height:24px !important;min-width:24px;min-height:24px;max-height:24px;aspect-ratio:1;padding:0 !important;border-radius:999px;border:1px solid rgba(255,255,255,0.28);' +
      'padding:0;cursor:pointer;flex:none;transition:transform 0.15s ease,box-shadow 0.2s ease;}' +
      '.ca-custom-swatch:active{transform:scale(0.92);}' +
      '.ca-custom-swatch[aria-pressed="true"]{box-shadow:0 0 0 2px rgba(240,216,150,0.95),0 0 10px rgba(255,230,180,0.5);}' +
      '.ca-custom-color{width:30px !important;height:30px !important;min-width:30px;min-height:30px;max-height:30px;aspect-ratio:1;flex:none;padding:0;border:1px dashed rgba(213,180,106,0.6);' +
      'border-radius:999px;background:transparent;cursor:pointer;}' +
      '.ca-custom-color::-webkit-color-swatch-wrapper{padding:2px;}' +
      '.ca-custom-color::-webkit-color-swatch{border:none;border-radius:999px;}' +
      '.ca-custom-color::-moz-color-swatch{border:none;border-radius:999px;}' +
      '.ca-custom-atmo{display:grid;grid-template-columns:1fr 1fr;gap:7px;}' +
      '.ca-custom-atmo button{min-height:42px;padding:7px 9px;border-radius:13px;' +
      'border:1px solid rgba(233,224,208,0.16);background:rgba(255,255,255,0.04);' +
      'color:rgba(233,224,208,0.88);font:inherit;text-align:left;cursor:pointer;' +
      'transition:border-color 0.3s ease,background 0.3s ease,transform 0.15s ease;}' +
      '.ca-custom-atmo button:active{transform:scale(0.98);}' +
      '.ca-custom-atmo button[aria-pressed="true"]{border-color:rgba(213,180,106,0.8);' +
      'background:linear-gradient(135deg,rgba(232,207,146,0.2),rgba(201,164,92,0.12));color:#f6ecd2;}' +
      '.ca-custom-atmo b{display:block;font-size:11.5px;font-weight:600;letter-spacing:0.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-custom-atmo span{display:block;margin-top:1px;font-size:10.5px;color:rgba(233,224,208,0.6);}' +
      '.ca-custom-actions{display:flex;gap:7px;margin-top:4px;}' +
      '.ca-custom-actions button{flex:1;min-height:42px;padding:8px 6px;border-radius:999px;' +
      'border:1px solid rgba(213,180,106,0.5);background:rgba(213,180,106,0.1);' +
      'color:#f0d896;font:inherit;font-size:12.5px;letter-spacing:0.05em;cursor:pointer;white-space:nowrap;}' +
      '.ca-custom-actions button:active{transform:scale(0.97);}' +
      '.ca-custom-actions .ca-custom-random{background:linear-gradient(135deg,#e8cf92,#c9a45c);' +
      'color:#241a08;border-color:rgba(240,215,150,0.9);font-weight:600;}' +
      '.ca-custom-save-row{display:flex;gap:7px;margin-top:8px;}' +
      '.ca-custom-save-row input{flex:1;min-width:0;min-height:40px;padding:8px 13px;border-radius:999px;' +
      'border:1px solid rgba(233,224,208,0.22);background:rgba(255,255,255,0.05);' +
      'color:rgba(246,236,210,0.95);font:inherit;font-size:12.5px;outline:none;}' +
      '.ca-custom-save-row input::placeholder{color:rgba(233,224,208,0.42);}' +
      '.ca-custom-save-row button{flex:none;min-height:40px;padding:8px 16px;border-radius:999px;' +
      'border:1px solid rgba(240,215,150,0.9);background:linear-gradient(135deg,#e8cf92,#c9a45c);' +
      'color:#241a08;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;}' +
      '.ca-custom-saves{margin-top:8px;display:flex;flex-direction:column;gap:5px;}' +
      '.ca-custom-save{display:flex;align-items:center;gap:8px;min-height:38px;padding:5px 6px 5px 12px;' +
      'border-radius:12px;border:1px solid rgba(233,224,208,0.13);background:rgba(255,255,255,0.035);}' +
      '.ca-custom-save .ca-dot{width:14px;height:14px;border-radius:999px;flex:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.25);}' +
      '.ca-custom-save-name{flex:1;min-width:0;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.ca-custom-save button{flex:none;min-height:32px;padding:5px 12px;border-radius:999px;' +
      'border:1px solid rgba(233,224,208,0.22);background:rgba(255,255,255,0.05);' +
      'color:rgba(246,236,210,0.9);font:inherit;font-size:11.5px;cursor:pointer;}' +
      '.ca-custom-save .ca-custom-del{color:rgba(255,180,160,0.9);padding:5px 10px;}' +
      '.ca-custom-status{min-height:16px;margin-top:9px;font-size:11.5px;line-height:1.5;color:rgba(233,224,208,0.72);}' +
      '.ca-custom-note{margin-top:6px;font-size:10.5px;line-height:1.55;color:rgba(233,224,208,0.5);}' +
      '.ca-custom-panel button:focus-visible,.ca-custom-panel input:focus-visible' +
      '{outline:2px solid rgba(240,216,150,0.9);outline-offset:2px;}' +
      '@media (max-width:1100px){' +
      '.ca-custom-panel{left:50%;right:auto;top:auto;transform:translateX(-50%);width:min(620px,94vw);' +
      'bottom:calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px),10px) + 6px);' +
      'max-height:min(44dvh,470px);padding:12px 13px 11px;border-radius:20px;z-index:86;}' +
      '.ca-custom-sec{margin-top:11px;}.ca-custom-note{display:none;}' +
      '.ca-custom-label{flex-basis:78px;}' +
      '}' +
      '@media (max-width:430px){' +
      '.ca-custom-label{flex-basis:70px;}.ca-custom-val{flex-basis:38px;}' +
      '.ca-custom-swatch{width:23px;height:23px;}' +
      '}' +
      '@media (min-width:641px) and (max-height:500px){' +
      '.ca-custom-panel{left:12px;right:auto;top:50%;bottom:auto;transform:translateY(-50%);' +
      'width:330px;max-height:94dvh;}' +
      '}' +
      /* V2.4 mobile declutter: the four stage entries become a slim
         icon column hugging the left edge (icon over a tiny label),
         clear of the tree cone, star and ornaments — the old wide
         pills stacked across the tree's centre on phones. */
      '@media (max-width:640px){' +
      'button[data-ca-free-btn],button[data-ca-cine-btn],button[data-ca-music-btn],' +
      'button[data-ca-custom-btn]{left:8px !important;width:54px;height:46px !important;' +
      'padding:5px 2px !important;flex-direction:column;justify-content:center;' +
      'gap:2px !important;border-radius:16px !important;font-size:8.5px !important;' +
      'letter-spacing:0.02em !important;}' +
      'button[data-ca-free-btn]{top:8px !important;}' +
      'button[data-ca-cine-btn]{top:60px !important;}' +
      'button[data-ca-music-btn]{top:112px !important;}' +
      'button[data-ca-custom-btn]{top:164px !important;}' +
      'button[data-ca-free-btn] span,button[data-ca-cine-btn] span,' +
      'button[data-ca-music-btn] span,button[data-ca-custom-btn] span' +
      '{line-height:1.1;white-space:nowrap;}' +
      'button[data-ca-free-btn] svg,button[data-ca-cine-btn] svg,' +
      'button[data-ca-music-btn] svg,button[data-ca-custom-btn] svg' +
      '{width:15px;height:15px;flex:none;}' +
      '}' +
      /* Customizer open on a bottom-sheet layout: title, light panel,
         action row, footer and stage entries fade out (layout kept,
         so coordinates never move) and the stage itself eases up
         above the sheet — the whole tree stays visible while tuning.
         Panel head sticks so collapse/close are always reachable. */
      '@media (max-width:1100px){' +
      'body.ca-custom-open .ca-tree-title,body.ca-custom-open .ca-light-panel,' +
      'body.ca-custom-open .ca-tree-actions,body.ca-custom-open footer,' +
      'body.ca-custom-open p[role="status"],body.ca-custom-open .ca-stage-ctl' +
      '{opacity:0 !important;visibility:hidden;pointer-events:none !important;' +
      'transition:opacity 0.5s ease,visibility 0s linear 0.5s !important;}' +
      '.ca-custom-panel .ca-music-head{position:sticky;top:-12px;z-index:2;' +
      'margin:-12px -13px 0;padding:12px 13px 10px;border-radius:20px 20px 0 0;' +
      'background:linear-gradient(165deg,rgba(18,32,58,0.97),rgba(13,23,44,0.97));}' +
      '}' +
      '@media (prefers-reduced-motion: reduce){' +
      'header,footer,.ca-tree-title,.ca-light-panel,.ca-tree-actions,.ca-stage-ctl,' +
      '.ca-free-sky,.ca-free-ui,.ca-cine-ui,.ca-cine-bars,.ca-music-panel,.ca-custom-panel{transition-duration:0.01s !important;transition-delay:0s !important;}' +
      '.ca-music-eq i{animation:none !important;}}';
    document.head.appendChild(st);
  }

  /* ---------- Christmas playlist: one global player (V2.2) ----------
     Four songs Eric supplied, transcoded to 128kbps MP3 (39MB ->
     16MB total) and loaded on demand — nothing is fetched until the
     playlist is chosen, then one track at a time (next warmed in
     the last 40s). Paths are relative to the page, so GitHub Pages
     subpaths keep working. Durations are the real file lengths,
     shown in the lists before metadata arrives.
     PL is the single playback state shared by the header music
     menu (every scene) and the tree Music panel: one <audio>, one
     song/progress, volume/mute read from the app bridge (the header
     slider), loop 1->2->3->4->1 forever. It is the only background
     source (V2.6 removed the music box). The audio
     routes through a MediaElementSource in the app's own
     AudioContext so the tree can tap it for Reactive/Performance
     analysis; without Web Audio the element still plays directly. */
  var PLAYLIST = [
    { title: '圣诞结', artist: '陈奕迅', dur: 282,
      src: 'assets/music-01-shengdanjie.mp3' },
    { title: 'Last Christmas', artist: 'Wham!', dur: 267,
      src: 'assets/music-02-last-christmas.mp3' },
    { title: '初雪', artist: 'EXO', dur: 208,
      src: 'assets/music-03-first-snow.mp3' },
    { title: 'All I Want for Christmas Is You', artist: 'Mariah Carey',
      dur: 242, src: 'assets/music-04-all-i-want-for-christmas-is-you.mp3' }
  ];
  function fmtClock(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function musicBridge() { return window.__caMusicControl || null; }
  function bridgeState() {
    var b = musicBridge();
    return b && b.getState ? b.getState()
      : { playing: false, muted: false, volume: 0.7 };
  }
  /* the mounted tree (if any) follows background-source changes so
     its Music panel never disagrees with the header menu */
  function bgHook() {
    if (window.__caTreeMusicHook) window.__caTreeMusicHook();
  }

  var PL = {
    selected: true, index: 0, audio: null, sourceNode: null, gain: null,
    ctx: null, ownCtx: false, tap: false, warm: null, warmFor: -1,
    errors: 0, error: '', subs: [],
    track: function () { return PLAYLIST[this.index]; },
    playing: function () {
      return !!(this.audio && !this.audio.paused && !this.audio.ended);
    },
    duration: function () {
      return this.audio && isFinite(this.audio.duration) &&
        this.audio.duration > 0 ? this.audio.duration : this.track().dur;
    },
    time: function () { return this.audio ? this.audio.currentTime || 0 : 0; },
    progress: function () {
      var d = this.duration();
      return d > 0 ? Math.max(0, Math.min(1, this.time() / d)) : 0;
    },
    subscribe: function (fn) { this.subs.push(fn); },
    unsubscribe: function (fn) {
      var i = this.subs.indexOf(fn);
      if (i >= 0) this.subs.splice(i, 1);
    },
    notify: function (ev) {
      var subs = this.subs.slice();
      for (var i = 0; i < subs.length; i++) {
        try { subs[i](ev); } catch (e) {}
      }
    },
    /* volume/mute come from the header slider via the app bridge */
    volumeValue: function () {
      var b = bridgeState();
      return b.muted ? 0 : Math.max(0, Math.min(1, b.volume));
    },
    applyVolume: function () {
      var v = this.volumeValue();
      if (this.gain && this.ctx) {
        try { this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.04); }
        catch (e) { this.gain.gain.value = v; }
      }
      if (this.audio) this.audio.volume = v;
    },
    /* the app still flips its own "playing" flag on ENTER; keep it
       honest (and silent) even though startMusic is disabled */
    stopBox: function () {
      var b = musicBridge();
      if (b && bridgeState().playing) b.setPlaying(false);
    },
    ensureEl: function () {
      if (!this.audio) {
        this.audio = document.createElement('audio');
        this.audio.preload = 'auto';
        this.bind(this.audio);
      }
      return this.audio;
    },
    bind: function (audio) {
      var self = this;
      audio.addEventListener('ended', function () {
        if (self.audio !== audio || !self.selected) return;
        self.loadTrack(self.index + 1, true);   // loop, 4th -> 1st
      });
      audio.addEventListener('error', function () {
        if (self.audio !== audio || !self.selected ||
            !audio.getAttribute('src')) return;
        self.errors++;
        if (self.errors < PLAYLIST.length) {
          self.error = '《' + self.track().title + '》加载失败，自动跳到下一首。';
          self.loadTrack(self.index + 1, true);
        } else {
          self.error = '圣诞歌单加载失败，请检查网络后再点播放。';
          self.notify('error');
        }
      });
      audio.addEventListener('playing', function () {
        if (self.audio === audio) {
          self.errors = 0; self.error = ''; self.notify('play');
        }
      });
      audio.addEventListener('pause', function () {
        if (self.audio === audio) self.notify('pause');
      });
      audio.addEventListener('loadedmetadata', function () {
        if (self.audio === audio) self.notify('meta');
      });
      /* warm the next song in the last 40s so the loop turn is
         smooth; earlier than that nothing extra is downloaded */
      audio.addEventListener('timeupdate', function () {
        if (self.audio !== audio || !self.selected || audio.paused) return;
        if (!isFinite(audio.duration) ||
            audio.duration - audio.currentTime > 40) return;
        var next = (self.index + 1) % PLAYLIST.length;
        if (self.warmFor === next) return;
        self.warmFor = next;
        if (!self.warm) {
          self.warm = document.createElement('audio');
          self.warm.preload = 'auto';
        }
        self.warm.src = PLAYLIST[next].src;
      });
    },
    ensureChain: function () {
      this.ensureEl();
      var b = musicBridge(), ctx = null;
      if (b && b.engine && b.engine.ensure) ctx = b.engine.ensure();
      if (!ctx) {
        if (this.ctx && this.ownCtx) ctx = this.ctx;
        else {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return false;   // element still plays directly
          try { ctx = new AC(); this.ownCtx = true; }
          catch (e) { return false; }
        }
      }
      if (ctx.state === 'suspended') {
        var rp = ctx.resume();
        if (rp && rp.catch) rp.catch(function () {});
      }
      if (this.sourceNode && this.sourceNode.context !== ctx) {
        /* context changed under us: rebuild the element (a
           MediaElementSource is bound for life), keeping the song,
           position and playing state */
        var wasPlaying = this.playing(), pos = this.time();
        var hadSrc = !!this.audio.getAttribute('src');
        try { this.sourceNode.disconnect(); } catch (e) {}
        try { if (this.gain) this.gain.disconnect(); } catch (e) {}
        this.sourceNode = null; this.gain = null; this.tap = false;
        var fresh = document.createElement('audio');
        fresh.preload = 'auto';
        if (hadSrc) fresh.src = this.track().src;
        this.audio = fresh;
        this.bind(fresh);
        if (hadSrc && pos > 0) {
          var self = this;
          fresh.addEventListener('loadedmetadata', function restore() {
            fresh.removeEventListener('loadedmetadata', restore);
            try { fresh.currentTime = pos; } catch (e) {}
            if (wasPlaying && self.selected) self.play();
          });
        }
      }
      this.ctx = ctx;
      if (!this.sourceNode) {
        try {
          this.sourceNode = ctx.createMediaElementSource(this.audio);
          this.gain = ctx.createGain();
          this.gain.gain.value = this.volumeValue();
          this.sourceNode.connect(this.gain);
          this.gain.connect(ctx.destination);
          this.tap = false;
        } catch (e) {
          this.sourceNode = null; this.gain = null;
          return false;
        }
      }
      this.applyVolume();
      return true;
    },
    loadTrack: function (index, autoplay) {
      this.index = ((index % PLAYLIST.length) + PLAYLIST.length) %
        PLAYLIST.length;
      this.warmFor = -1;
      this.ensureChain();
      var audio = this.audio, want = this.track().src;
      if (audio.getAttribute('src') !== want) {
        audio.src = want;
        audio.load();
      } else {
        try { audio.currentTime = 0; } catch (e) {}  // re-tap restarts
      }
      this.applyVolume();
      if (autoplay) this.playAudio();
      this.notify('track');
    },
    playAudio: function () {
      var self = this;
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      this.applyVolume();
      var p = this.audio.play();
      if (p && p.catch) p.catch(function () {
        self.error = '浏览器没能开始播放《' + self.track().title +
          '》，请再点一次播放。';
        self.notify('error');
      });
    },
    /* resume the current song (loading it if needed) */
    play: function () {
      this.selected = true;
      this.stopBox();
      bgHook();
      this.ensureChain();
      if (!this.audio.getAttribute('src')) this.loadTrack(this.index, true);
      else this.playAudio();
      this.notify('play');
    },
    playTrack: function (index) {
      this.selected = true;
      this.stopBox();
      bgHook();
      this.loadTrack(index, true);
    },
    step: function (dir) { this.playTrack(this.index + dir); },
    pause: function () {
      if (this.audio) this.audio.pause();
      if (this.warm) {
        this.warm.removeAttribute('src');
        try { this.warm.load(); } catch (e) {}
      }
      this.warmFor = -1;
      this.notify('pause');
    },
    seek: function (frac) {
      frac = Math.max(0, Math.min(1, frac));
      if (this.audio && this.duration() > 0) {
        try { this.audio.currentTime = frac * this.duration(); } catch (e) {}
        this.warmFor = -1;
        this.notify('seek');
      }
    }
  };
  window.__caPlaylist = PL;

  /* ---------- music box removal + playlist autoplay (V2.6) ----------
     The app bundle's engine synthesizes a music-box melody via
     startMusic (on ENTER and its old play toggle); disabling that
     one method removes the music box for good while sfx() — bells,
     gifts, the star — keeps working. Applied as soon as the bridge
     appears and re-checked on the sync interval, long before any
     ENTER tap can start it. */
  function removeMusicBox() {
    var b = musicBridge();
    if (!b || !b.engine || b.engine.__caBoxRemoved) return;
    var e = b.engine;
    e.__caBoxRemoved = true;
    if (e.playing && e.stopMusic) e.stopMusic();
    e.startMusic = function () {};
  }
  /* ENTER / CONTINUE is the user gesture browsers require: start
     the first song right inside it (resume instead if a song was
     already chosen/paused earlier). Direct-entry paths that skip
     Arrival (hash restore, map) start on the first tap anywhere,
     once — pausing afterwards is respected, never auto-restarted
     except by an explicit ENTER tap. */
  var autoplayArmed = true;
  function startPlaylistOnEnter() {
    removeMusicBox();
    autoplayArmed = false;
    if (PL.playing()) return;
    if (PL.audio && PL.audio.getAttribute('src')) PL.play();
    else PL.playTrack(0);
  }
  function enterButtonOnScreen() {
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || '').trim();
      if (t === 'ENTER THE WONDERLAND' || t === 'CONTINUE THE JOURNEY') {
        return true;
      }
    }
    return false;
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var t = (btn.textContent || '').trim();
    if (t === 'ENTER THE WONDERLAND' || t === 'CONTINUE THE JOURNEY') {
      startPlaylistOnEnter();
    }
  }, true);
  document.addEventListener('pointerdown', function () {
    if (!autoplayArmed || enterButtonOnScreen()) return;
    /* app must have rendered (not a tap on the loading screen) */
    if (!document.querySelector('header button[aria-label="音乐与音量设置"]')) return;
    startPlaylistOnEnter();
  }, true);

  /* ---------- header music menu: playlist in every scene ----------
     The app's top-right ♪ button opens its own menu (play/pause,
     volume, mute, done). We inject the playlist into that menu and
     hide the app's play button/note, which our section replaces;
     the volume slider, mute and done buttons stay the app's and
     drive the playlist (PL reads the same bridge state). React
     recreates the menu on every open, so syncHeaderMusic
     re-injects whenever it (re)appears and keeps the ♪ icon honest
     about whether the playlist is playing. */
  var headUi = null;
  function headSetText(el, txt) {
    if (el && el.textContent !== txt) el.textContent = txt;
  }
  function buildHeaderMusic(menu) {
    ensureStyles();
    menu.classList.add('ca-head-menu');
    var reactPlay = menu.querySelector(
      'button[aria-label="播放背景音乐"],button[aria-label="暂停背景音乐"]');
    if (reactPlay) reactPlay.style.display = 'none';
    var notes = menu.querySelectorAll(':scope > p');
    for (var i = 0; i < notes.length; i++) notes[i].style.display = 'none';
    var section = document.createElement('div');
    section.className = 'ca-head-music';
    section.innerHTML =
      '<div class="ca-head-title">圣诞歌单<span>四首循环播放</span></div>' +
      '<div class="ca-head-pane">' +
        '<div class="ca-music-list" data-head="list" role="group" ' +
          'aria-label="圣诞歌单，四首循环播放"></div>' +
        '<div class="ca-head-controls">' +
          '<button type="button" class="ca-music-icon ca-music-step" ' +
            'data-head="prev" aria-label="歌单上一首">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="M6 5h2.4v14H6zM20 5.5v13L9.5 12z"/></svg></button>' +
          '<button type="button" class="ca-music-play" data-head="pl-play" ' +
            'aria-label="播放歌单"></button>' +
          '<button type="button" class="ca-music-icon ca-music-step" ' +
            'data-head="next" aria-label="歌单下一首">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="M15.6 5H18v14h-2.4zM4 5.5v13L14.5 12z"/></svg></button>' +
        '</div>' +
        '<div class="ca-head-progress">' +
          '<button type="button" class="ca-head-bar" data-head="bar" ' +
            'aria-label="歌单播放进度，点击跳转"><i><b data-head="bar-fill"></b></i></button>' +
          '<span class="ca-music-time" data-head="time">0:00 / 0:00</span>' +
        '</div>' +
        '<div class="ca-head-status" data-head="status" role="status" ' +
          'aria-live="polite"></div>' +
      '</div>';
    menu.insertBefore(section, menu.firstChild);
    var el = {
      list: section.querySelector('[data-head="list"]'),
      prev: section.querySelector('[data-head="prev"]'),
      next: section.querySelector('[data-head="next"]'),
      plPlay: section.querySelector('[data-head="pl-play"]'),
      bar: section.querySelector('[data-head="bar"]'),
      barFill: section.querySelector('[data-head="bar-fill"]'),
      time: section.querySelector('[data-head="time"]'),
      status: section.querySelector('[data-head="status"]'),
      plPlayState: ''
    };
    el.rows = PLAYLIST.map(function (t, idx) {
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'ca-music-row';
      row.setAttribute('aria-current', 'false');
      row.setAttribute('aria-label',
        '歌单播放第' + (idx + 1) + '首 ' + t.title + '，' + t.artist);
      row.innerHTML = '<span class="ca-music-row-num">' + (idx + 1) + '</span>' +
        '<span class="ca-music-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="ca-music-row-main"><span class="ca-music-row-title"></span>' +
        '<span class="ca-music-row-artist"></span></span>' +
        '<span class="ca-music-row-dur">' + fmtClock(t.dur) + '</span>';
      row.querySelector('.ca-music-row-title').textContent = t.title;
      row.querySelector('.ca-music-row-artist').textContent = t.artist;
      row.addEventListener('click', function () { PL.playTrack(idx); });
      el.list.appendChild(row);
      return row;
    });
    el.prev.addEventListener('click', function () { PL.step(-1); });
    el.next.addEventListener('click', function () { PL.step(1); });
    el.plPlay.addEventListener('click', function () {
      if (PL.playing()) PL.pause(); else PL.play();
    });
    el.bar.addEventListener('click', function (e) {
      var r = el.bar.getBoundingClientRect();
      if (!r.width || !e.clientX) return;   // keyboard click: no position
      PL.seek((e.clientX - r.left) / r.width);
    });
    /* the app's volume slider / mute button drive the playlist too */
    menu.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'volume-range') {
        requestAnimationFrame(function () { PL.applyVolume(); });
      }
    });
    menu.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('button') : null;
      var label = t && t.getAttribute('aria-label');
      if (label === '静音' || label === '取消静音') {
        requestAnimationFrame(function () {
          PL.applyVolume();
          syncHeaderMusic();
        });
      }
    });
    headUi = { menu: menu, section: section, el: el };
  }
  function updateHeaderMusic() {
    if (!headUi) return;
    var el = headUi.el, playing = PL.playing();
    headUi.section.classList.toggle('ca-head-playing', playing);
    el.rows.forEach(function (row, idx) {
      var cur = idx === PL.index ? 'true' : 'false';
      if (row.getAttribute('aria-current') !== cur) {
        row.setAttribute('aria-current', cur);
      }
    });
    var playState = playing ? 'pause' : 'play';
    if (el.plPlayState !== playState) {
      el.plPlayState = playState;
      el.plPlay.innerHTML = playing
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><span>暂停</span>'
        : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M7 4.5v15l13-7.5z"/></svg><span>播放</span>';
      el.plPlay.setAttribute('aria-label', playing ? '暂停歌单' : '播放歌单');
    }
    headSetText(el.status, PL.error || (playing
      ? '圣诞歌单循环播放中 · 第 ' + (PL.index + 1) + ' 首《' +
        PL.track().title + '》，点歌名可直接切歌。'
      : '四首循环播放，点歌名直接播放。'));
    el.status.classList.toggle('ca-music-error', !!PL.error);
    el.barFill.style.transform = 'scaleX(' + PL.progress().toFixed(3) + ')';
    headSetText(el.time, fmtClock(PL.time()) + ' / ' + fmtClock(PL.duration()));
  }
  function syncHeaderMusic() {
    var btn = document.querySelector(
      'header button[aria-label="音乐与音量设置"]');
    if (btn) {
      /* the ♪ icon reflects whether the playlist is playing */
      var span = btn.querySelector('span');
      var any = PL.playing();
      if (span) {
        var op = any ? '1' : '0.45', td = any ? 'none' : 'line-through';
        if (span.style.opacity !== op) span.style.opacity = op;
        if (span.style.textDecoration !== td) span.style.textDecoration = td;
      }
    }
    var wrap = btn ? btn.parentElement : null, menu = null;
    if (wrap) {
      for (var i = 0; i < wrap.children.length; i++) {
        if (wrap.children[i].tagName === 'DIV') { menu = wrap.children[i]; break; }
      }
    }
    if (!menu) { headUi = null; return; }
    if (!headUi || headUi.menu !== menu || !headUi.section.isConnected) {
      buildHeaderMusic(menu);
    }
    updateHeaderMusic();
  }
  PL.subscribe(function () { syncHeaderMusic(); });

  /* ---------- Tree Customizer: global parameter state (V2.3) ----------
     One parameter set for the page, persisted in localStorage
     (parameters only — never photos or progress). `target` is what
     the UI shows; `cur` is what the draw loop renders, eased
     toward target every frame so colour picks, sliders, presets
     and Randomize all transition smoothly with no rebuild and no
     flash. Defaults reproduce the original tree exactly: custom
     colour blends sit at 0 until a colour actually changes. */
  var CUSTOM_KEY = 'ca-tree-customizer-v1';
  var CUSTOM_DEFAULT = {
    primary: '#34a05c', secondary: '#f5cd6e',
    density: 1, size: 1, brightness: 1, flow: 1,
    spiralColor: '#f5cd6e', spiralBright: 1, spiralSpeed: 1,
    starColor: '#ffd98a', starGlow: 1, sparkle: 1,
    atmosphere: 'snowy'
  };
  var CUSTOM_RANGES = {
    density: [0.4, 1.7], size: [0.5, 1.8], brightness: [0.4, 1.8],
    flow: [0.1, 2.5], spiralBright: [0.2, 2], spiralSpeed: [0.1, 2.5],
    starGlow: [0.2, 2.2], sparkle: [0.2, 2.5]
  };
  var CUSTOM_COLORS = ['primary', 'secondary', 'spiralColor', 'starColor'];
  /* atmosphere: canvas wash + glow + snow/star density & speed,
     cross-faded in draw; only the tree scene canvas is touched */
  var ATMOSPHERES = {
    snowy: { name: 'Snowy Night', zh: '雪夜',
      wash: 0, top: [8, 16, 36], mid: [14, 28, 54],
      glow: [120, 170, 220], glowA: 0, snowK: 1, snowSpeed: 1, starK: 1 },
    galaxy: { name: 'Golden Galaxy', zh: '金色星河',
      wash: 0.5, top: [26, 14, 38], mid: [52, 30, 44],
      glow: [240, 190, 100], glowA: 0.16, snowK: 0.35, snowSpeed: 0.6, starK: 1.9 },
    frozen: { name: 'Frozen Wonderland', zh: '冰雪仙境',
      wash: 0.46, top: [10, 30, 52], mid: [24, 62, 92],
      glow: [150, 220, 255], glowA: 0.15, snowK: 1.55, snowSpeed: 1.25, starK: 0.8 },
    eve: { name: 'Christmas Eve', zh: '平安夜',
      wash: 0.42, top: [16, 20, 34], mid: [44, 34, 30],
      glow: [255, 190, 110], glowA: 0.18, snowK: 0.8, snowSpeed: 0.85, starK: 1.25 }
  };
  var CUSTOM_PRESETS = [
    { id: 'classic', name: 'Classic Christmas', zh: '经典圣诞',
      dot: 'linear-gradient(135deg,#2f9e63,#f2c96d)',
      params: { primary: '#2f9e63', secondary: '#f2c96d', density: 1.05,
        size: 1, brightness: 1.08, flow: 1, spiralColor: '#f2c96d',
        spiralBright: 1.15, spiralSpeed: 1, starColor: '#ffd98a',
        starGlow: 1.15, sparkle: 1, atmosphere: 'eve' } },
    { id: 'frozen', name: 'Frozen Dream', zh: '冰雪之梦',
      dot: 'linear-gradient(135deg,#2fa8c8,#cfe9ff)',
      params: { primary: '#2fa8c8', secondary: '#cfe9ff', density: 0.9,
        size: 0.95, brightness: 1.02, flow: 0.6, spiralColor: '#a8dcff',
        spiralBright: 1.05, spiralSpeed: 0.6, starColor: '#eaf6ff',
        starGlow: 1.35, sparkle: 0.7, atmosphere: 'frozen' } },
    { id: 'golden', name: 'Golden Celebration', zh: '金色庆典',
      dot: 'linear-gradient(135deg,#1f7a4d,#ffcf5e)',
      params: { primary: '#1f7a4d', secondary: '#ffcf5e', density: 1.25,
        size: 1.1, brightness: 1.28, flow: 1.4, spiralColor: '#ffcf5e',
        spiralBright: 1.45, spiralSpeed: 1.5, starColor: '#ffe29a',
        starGlow: 1.55, sparkle: 1.4, atmosphere: 'galaxy' } },
    { id: 'galaxy', name: 'Galaxy Magic', zh: '星河魔法',
      dot: 'linear-gradient(135deg,#5b4bc4,#7ee0ff)',
      params: { primary: '#5b4bc4', secondary: '#7ee0ff', density: 1.15,
        size: 0.9, brightness: 1.18, flow: 0.8, spiralColor: '#b18cff',
        spiralBright: 1.25, spiralSpeed: 0.8, starColor: '#cfe8ff',
        starGlow: 1.65, sparkle: 1.8, atmosphere: 'galaxy' } }
  ];
  function hexRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return [255, 255, 255];
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbHex(rgb) {
    return '#' + rgb.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }
  function shadeRgb(rgb, k) {   // k<1 darken toward black, k>1 lighten
    return rgb.map(function (v) {
      return k <= 1 ? v * k : v + (255 - v) * (k - 1);
    });
  }
  function hslHex(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    var f = function (n) {
      var k = (n + h * 12) % 12;
      var a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return rgbHex([f(0), f(8), f(4)]);
  }
  function sanitizeCustom(raw) {
    var out = {}, k;
    raw = raw || {};
    for (k in CUSTOM_DEFAULT) out[k] = CUSTOM_DEFAULT[k];
    CUSTOM_COLORS.forEach(function (key) {
      if (/^#[0-9a-f]{6}$/i.test(String(raw[key] || ''))) {
        out[key] = String(raw[key]).toLowerCase();
      }
    });
    for (k in CUSTOM_RANGES) {
      var v = Number(raw[k]);
      if (isFinite(v)) {
        out[k] = Math.max(CUSTOM_RANGES[k][0],
                          Math.min(CUSTOM_RANGES[k][1], v));
      }
    }
    if (ATMOSPHERES[raw.atmosphere]) out.atmosphere = raw.atmosphere;
    return out;
  }
  function customCurFrom(params) {
    var cur = { atmo: null, blendP: 0, blendS: 0, blendSpiral: 0, blendStar: 0 };
    for (var k in CUSTOM_RANGES) cur[k] = params[k];
    CUSTOM_COLORS.forEach(function (key) { cur[key] = hexRgb(params[key]); });
    var a = ATMOSPHERES[params.atmosphere];
    cur.atmo = { wash: a.wash, top: a.top.slice(), mid: a.mid.slice(),
                 glow: a.glow.slice(), glowA: a.glowA, snowK: a.snowK,
                 snowSpeed: a.snowSpeed, starK: a.starK };
    return cur;
  }
  var CUSTOM = {
    target: sanitizeCustom(null),
    cur: null, saves: [], sprites: null, spriteAt: 0, persistTimer: 0
  };
  (function loadCustom() {
    try {
      var raw = window.localStorage &&
        window.localStorage.getItem(CUSTOM_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      CUSTOM.target = sanitizeCustom(data.current);
      if (Array.isArray(data.saves)) {
        CUSTOM.saves = data.saves.filter(function (sv) {
          return sv && typeof sv.name === 'string' && sv.name;
        }).slice(0, 12).map(function (sv) {
          return { name: String(sv.name).slice(0, 24),
                   params: sanitizeCustom(sv.params),
                   ts: Number(sv.ts) || 0 };
        });
      }
    } catch (e) { /* private mode / corrupt: defaults, still works */ }
  })();
  CUSTOM.cur = customCurFrom(CUSTOM.target);
  function persistCustom() {
    clearTimeout(CUSTOM.persistTimer);
    CUSTOM.persistTimer = setTimeout(function () {
      try {
        window.localStorage.setItem(CUSTOM_KEY, JSON.stringify({
          current: CUSTOM.target, saves: CUSTOM.saves
        }));
      } catch (e) { /* storage unavailable: session-only */ }
    }, 250);
  }
  function setCustomTarget(params) {
    CUSTOM.target = sanitizeCustom(params);
    persistCustom();
  }
  /* harmonious random look: curated primary hue families, secondary
     complementary/analogous and bright, numbers in safe ranges */
  function randomCustomParams() {
    var families = [135, 152, 168, 188, 208, 232, 262, 292, 330, 8];
    var hue = families[(Math.random() * families.length) | 0] +
              rand(-14, 14);
    var warm = Math.random() < 0.55;
    var secHue = warm ? rand(36, 52) : hue + rand(120, 190);
    var primary = hslHex(hue, rand(0.45, 0.72), rand(0.3, 0.44));
    var secondary = hslHex(secHue, rand(0.68, 0.95), rand(0.62, 0.78));
    var atmoKeys = Object.keys(ATMOSPHERES);
    return sanitizeCustom({
      primary: primary, secondary: secondary,
      density: rand(0.75, 1.35), size: rand(0.8, 1.25),
      brightness: rand(0.88, 1.3), flow: rand(0.5, 1.6),
      spiralColor: hslHex(secHue + rand(-16, 16), rand(0.7, 0.95),
                           rand(0.6, 0.76)),
      spiralBright: rand(0.85, 1.45), spiralSpeed: rand(0.5, 1.6),
      starColor: hslHex(secHue, rand(0.55, 0.9), rand(0.74, 0.86)),
      starGlow: rand(0.85, 1.65), sparkle: rand(0.55, 1.8),
      atmosphere: atmoKeys[(Math.random() * atmoKeys.length) | 0]
    });
  }
  window.__caCustom = CUSTOM;

  /* ---------- V3.5 ornament artwork: pure HTML/CSS divs ----------
     Built with createElement and appended inside the app's own
     ornament buttons (and beside the dialog's large ornament SVG).
     The original SVG node is never replaced or removed; the head
     stylesheet hides it only while .ca-orn-css is on the button, so
     any failure here degrades to the original flat ornament, never
     to a blank. Kind comes from the button's aria-label (stable,
     language of the app itself), not from SVG internals. */
  var ORN_KIND_BY_LABEL = [
    ['挂件：红彩球', 'ball-red'], ['挂件：金彩球', 'ball-gold'],
    ['挂件：蝴蝶结', 'bow'], ['挂件：小铃铛', 'bell'],
    ['挂件：小礼物挂饰', 'gift'], ['挂件：照片挂件', 'photo'],
    ['一枚小小的银色挂件', 'secret-bell']
  ];
  /* tree size / dialog size, px; inner shapes are % geometry so the
     same markup scales to the dialog */
  var ORN_SIZE = {
    'ball-red': [[36, 44], [50, 62]], 'ball-gold': [[36, 44], [50, 62]],
    'bow': [[44, 36], [62, 50]], 'bell': [[34, 42], [48, 60]],
    'secret-bell': [[27, 33], [38, 47]], 'gift': [[40, 40], [56, 56]],
    'photo': [[38, 44], [54, 62]]
  };
  /* child divs per kind, in paint order (see head CSS .ca-o-*) */
  var ORN_PARTS = {
    'ball-red': ['hang', 'body', 'cap'],
    'ball-gold': ['hang', 'body', 'cap'],
    'bow': ['tail-l', 'tail-r', 'loop-l', 'loop-r', 'knot'],
    'bell': ['hang', 'body', 'rim', 'clapper'],
    'secret-bell': ['hang', 'body', 'rim', 'clapper'],
    'gift': ['bow-l', 'bow-r', 'box', 'lid', 'knot'],
    'photo': ['hang', 'frame']
  };
  /* inline background on the main body: visible even if the head
     stylesheet somehow fails to apply in some preview */
  var ORN_BODY_BG = {
    'ball-red': 'radial-gradient(circle at 34% 28%,#f2a08e 0,#c94a42 30%,#93222e 58%,#4d0d18 100%)',
    'ball-gold': 'radial-gradient(circle at 34% 28%,#fff3d0 0,#f3d894 32%,#c99b45 62%,#7d5a20 100%)',
    'bow': 'radial-gradient(ellipse at 38% 32%,#e08a7a,#9c2b33 62%,#63141d)',
    'bell': 'linear-gradient(100deg,#8a6428,#f7e3ae 34%,#d9ae5c 58%,#7d5a20)',
    'secret-bell': 'linear-gradient(100deg,#5f7684,#eef6fb 36%,#a9bfcc 60%,#546a78)',
    'gift': 'linear-gradient(155deg,#2f7d53,#175232 58%,#0d3520)',
    'photo': 'linear-gradient(160deg,#f4dc9e,#c99b45 55%,#8a6428)'
  };
  function ornKindOfLabel(label) {
    for (var i = 0; i < ORN_KIND_BY_LABEL.length; i++) {
      if (label.indexOf(ORN_KIND_BY_LABEL[i][0]) === 0) return ORN_KIND_BY_LABEL[i][1];
    }
    return null;
  }
  function buildOrnamentDiv(kind, dialog) {
    var size = ORN_SIZE[kind][dialog ? 1 : 0];
    var wrap = document.createElement('div');
    wrap.className = 'ca-orn-css-art ca-orn-css--' + kind +
      (dialog ? ' ca-orn-css-art--dialog' : '');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.setAttribute('data-ca-orn-kind', kind);
    /* critical box inline: size/position/z/opacity never depend on
       the stylesheet alone */
    wrap.style.cssText = 'position:relative;z-index:5;display:block;' +
      'width:' + size[0] + 'px;height:' + size[1] + 'px;' +
      'margin-left:auto;margin-right:auto;pointer-events:none;' +
      'opacity:1;visibility:visible;';
    var parts = ORN_PARTS[kind];
    for (var i = 0; i < parts.length; i++) {
      var part = document.createElement('div');
      part.className = 'ca-o-' + parts[i];
      if (parts[i] === 'body' || parts[i] === 'box' || parts[i] === 'frame' ||
          parts[i] === 'loop-l') {
        part.style.background = ORN_BODY_BG[kind];
      }
      if (kind === 'photo' && parts[i] === 'frame') {
        var scene = document.createElement('div');
        scene.className = 'ca-o-scene';
        var caption = document.createElement('div');
        caption.className = 'ca-o-caption';
        part.appendChild(scene);
        part.appendChild(caption);
      }
      wrap.appendChild(part);
    }
    return wrap;
  }
  /* tree ornaments: one div inside each ornament button's sway span.
     Idempotent; re-run from syncState so a React re-render that
     drops the div self-heals within one poll. */
  function ensureOrnamentDivs(container) {
    if (!container) return;
    var btns = container.querySelectorAll(':scope > button');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var kind = ornKindOfLabel(btn.getAttribute('aria-label') || '');
      if (!kind) continue;
      btn.classList.add('ca-orn-btn');
      if (kind === 'secret-bell') btn.classList.add('ca-orn-btn--secret');
      if (btn.querySelector('.ca-orn-css-art')) {
        btn.classList.add('ca-orn-css');
        continue;
      }
      var host = btn.querySelector(':scope > span') || btn;
      host.appendChild(buildOrnamentDiv(kind, false));
      btn.classList.add('ca-orn-css');
      btn.setAttribute('data-ca-orn-kind', kind);
    }
    ensureDialogOrnamentDiv();
  }
  /* dialog large ornament: same CSS art beside the dialog SVG,
     kind read from the SVG viewBox (the only signal there) */
  var ORN_KIND_BY_VIEWBOX = {
    '0 0 34 42': 'ball', '0 0 42 34': 'bow', '0 0 32 40': 'bell',
    '0 0 38 38': 'gift', '0 0 36 42': 'photo'
  };
  function ensureDialogOrnamentDiv() {
    var svgs = document.querySelectorAll('div[role="dialog"] svg[viewBox]');
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      var kind = ORN_KIND_BY_VIEWBOX[svg.getAttribute('viewBox') || ''];
      if (!kind || !svg.parentElement) continue;
      if (kind === 'ball') {
        var c = svg.querySelector('circle');
        kind = c && c.getAttribute('fill') === '#d5b46a' ? 'ball-gold' : 'ball-red';
      }
      if (kind === 'bell' && svg.getAttribute('width') === '22') kind = 'secret-bell';
      var parent = svg.parentElement;
      if (parent.querySelector(':scope > .ca-orn-css-art')) {
        parent.classList.add('ca-orn-css-dialog');
        continue;
      }
      parent.insertBefore(buildOrnamentDiv(kind, true), svg);
      parent.classList.add('ca-orn-css-dialog');
    }
  }
  function removeOrnamentDivs(container) {
    var scope = container || document;
    var arts = scope.querySelectorAll('.ca-orn-css-art');
    for (var i = 0; i < arts.length; i++) arts[i].remove();
    var btns = scope.querySelectorAll('button.ca-orn-css');
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.remove('ca-orn-css', 'ca-orn-btn', 'ca-orn-btn--secret');
    }
    var wraps = document.querySelectorAll('.ca-orn-css-dialog');
    for (var k = 0; k < wraps.length; k++) wraps[k].classList.remove('ca-orn-css-dialog');
  }
  /* verification hook: computed-style evidence for every CSS ornament */
  window.__caOrnamentCss = function () {
    var arts = document.querySelectorAll('.ca-orn-css-art');
    var items = [];
    for (var i = 0; i < arts.length; i++) {
      var el = arts[i], r = el.getBoundingClientRect();
      var cs = window.getComputedStyle(el);
      var btn = el.closest ? el.closest('button') : null;
      var bcs = btn ? window.getComputedStyle(btn) : null;
      items.push({
        kind: el.getAttribute('data-ca-orn-kind'),
        dialog: el.classList.contains('ca-orn-css-art--dialog'),
        w: Math.round(r.width), h: Math.round(r.height),
        x: Math.round(r.left), y: Math.round(r.top),
        display: cs.display, opacity: cs.opacity,
        visibility: cs.visibility, zIndex: cs.zIndex,
        position: cs.position,
        buttonZIndex: bcs ? bcs.zIndex : null,
        buttonOpacity: bcs ? bcs.opacity : null,
        svgHidden: btn ? !btn.querySelector('svg') ||
          window.getComputedStyle(btn.querySelector('svg')).display === 'none' : null
      });
    }
    var star = document.querySelector('button[aria-label="' + STAR_LABEL + '"]');
    var starInfo = null;
    if (star) {
      var sr = star.getBoundingClientRect();
      var h2 = document.querySelector('section h2');
      var hr = h2 ? h2.getBoundingClientRect() : null;
      starInfo = {
        w: Math.round(sr.width), h: Math.round(sr.height),
        top: Math.round(sr.top), bottom: Math.round(sr.bottom),
        zIndex: window.getComputedStyle(star).zIndex,
        titleBottom: hr ? Math.round(hr.bottom) : null,
        titleZIndex: h2 ? window.getComputedStyle(h2).zIndex : null,
        overlapsTitle: hr ? sr.top < hr.bottom && sr.bottom > hr.top : null
      };
    }
    return { count: items.length, items: items, star: starInfo };
  };
  /* Golden Particle Star verification hook */
  window.__caGoldenStar = function () {
    if (!active || !active.starInfo) return null;
    var btn = active.starBtn;
    var svg = btn ? btn.querySelector('svg') : null;
    var out = {}, k;
    for (k in active.starInfo) out[k] = active.starInfo[k];
    out.mode = MODES[active.modeTo].id;
    out.yaw = +active.yaw.toFixed(3);
    out.pitch = +active.pitch.toFixed(3);
    out.drawn = active.starDrawn;
    out.failed = active.starFailed;
    out.buttonClass = btn ? btn.className : null;
    out.svgOpacity = svg ? window.getComputedStyle(svg).opacity : null;
    out.svgVisibility = svg ? window.getComputedStyle(svg).visibility : null;
    return out;
  };

  function mount(container, svg) {
    ensureStyles();
    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    /* Canvas box, sized in explicit pixels from the measured stage box
       in resize(): on phones exactly the stage box (left/top 0, same
       width/height — see header); on desktop oversized (220% x 160%,
       offset -60%/-30%) so a dragged or zoomed tree is not clipped at
       the stage edge while the DOM ornaments travel outside it.
       max-width/max-height are forced off so no host-webview stylesheet
       can cap the canvas CSS size away from what drawing assumes. */
    canvas.style.cssText = 'position:absolute;left:0;top:0;z-index:1;pointer-events:none;';
    canvas.style.setProperty('max-width', 'none', 'important');
    canvas.style.setProperty('max-height', 'none', 'important');
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return null; }

    var small = Math.min(window.innerWidth, window.innerHeight) < 640;
    var cores = navigator.hardwareConcurrency || 4;
    var scale = small ? 0.52 : (cores <= 4 ? 0.75 : 1);
    /* Customizer density pool: built once at the device cap, the
       drawn subset eases with the density parameter — sliders
       never rebuild or destroy particles */
    var densityCap = small ? 1.3 : (cores <= 4 ? 1.45 : 1.7);
    var treeBase = Math.round(2700 * scale);
    var snowBase = Math.round(110 * scale) + 30;
    var inst = {
      container: container, canvas: canvas, ctx: ctx, svg: svg,
      treeBase: treeBase, snowBase: snowBase, densityCap: densityCap,
      tree: buildParticles(Math.round(treeBase * densityCap)),
      lights: buildLights(Math.round(150 * scale)),
      spiral: buildSpiral(Math.round(460 * scale)),
      snow: buildSnow(Math.round(snowBase * 1.7)),
      flowPhase: 16, spiralPhase: 14,
      custom: { open: false, collapsed: false, panel: null,
                entryBtn: null, el: null, status: '', savesSig: '' },
      stars: buildStars(70),
      goldenStar: buildGoldenStar(Math.round(680 * scale)),
      starBtn: null, starDrawn: false, starFailed: false,
      starHover: 0, starHoverTarget: 0, starInfo: null,
      bursts: [], ripples: [],
      born: performance.now(),
      lightsOn: true, show: 0, showTarget: 0,
      raf: 0, last: 0, W: 0, H: 0, dpr: 1, dead: false, hiddenSvg: false,
      /* unified view state: screen = {tx,ty} + s * projected (container px),
         yaw/pitch rotate the 3D tree before projection.
         view/yaw/pitch = rendered now, *T = target (gestures ease toward it). */
      view: { s: 1, tx: 0, ty: 0 }, viewT: { s: 1, tx: 0, ty: 0 },
      yaw: 0, pitch: 0, yawT: 0, pitchT: 0,
      yawVel: 0, pitchVel: 0,   // release inertia (rad/ms), fast decay
      dragging: false, dragGlow: 0, resetting: false,
      pointers: {}, gesture: null,
      suppressClick: false, suppressClickUntil: 0, hintGone: false,
      /* light-show mode state: from/to indices + blend start; auto
         cycles until a manual pick; modeSince drives Explosion's
         burst/calm envelope */
      modeFrom: 0, modeTo: 0, modeBlendAt: 0, modeSince: performance.now(),
      auto: false, autoElapsed: 0, fwNext: 0,
      panel: null, panelBtns: [], autoBtn: null, descEl: null,
      fittedW: 0, fittedH: 0,
      /* canvas box factors vs the stage box, set in resize():
         phones sameBox (1x1, no offset), desktop oversized */
      sameBox: false, boxFx: 2.2, boxFy: 1.6, oxF: 0.6, oyF: 0.3,
      /* Free Viewing Mode state: freeScale is the CSS scale on the
         stage box (1 outside free view) used to keep pointer maths
         in layout pixels; autoRotate only ever advances yawT */
      freeView: false, freeScale: 1, freeDx: 0, freeDy: 0, freeBlend: 0,
      freeVw: 0, freeVh: 0,   // viewport size the centring was computed for
      /* Customizer bottom-sheet stage pose (V2.4): while the sheet is
         open on phones/tablets the stage box is transformed above it
         with the same translate+scale mechanism as Free Viewing, so
         canvas, ornaments and pointer maths travel together. */
      customStage: false, customFitVw: 0, customFitVh: 0,
      autoRotate: false, autoRotateTouched: false, autoResumeAt: 0,
      freeBtn: null, freeUi: null, freeSky: null, autoBtnFree: null,
      skyRaf: 0, skyStopTimer: 0, idleTimer: 0, autoTimer: 0, recenterTimer: 0,
      /* Cinematic Mode state (see startCine) */
      timeShift: 0,
      cine: { active: false, playing: false, restoring: false, elapsed: 0,
              stage: -1, burstDone: false, wasFree: false, saved: null,
              entryFrom: null, restoreFrom: null, restoreStart: 0, restoreDur: 900,
              keys: null, lastSparkle: 0 },
      cineFx: { glow: 1, spiral: 1, star: 1, sky: 1, snow: 1, ring: 0,
                speed: 1, litBase: 1, litSweep: -1 },
      cineBtn: null, cineUi: null, cineBars: null, cineIdleTimer: 0, cineTimer: 0,
      /* Music Experience state (see openMusic / musicTick). Levels are
         smoothed 0..1 band energies; musicFx is the neutral-by-default
         visual mapping the draw loop multiplies in, so stopping the
         music decays every effect back to the untouched tree. */
      musicTimeShift: 0,
      musicFx: { spread: 0, glow: 1, flow: 1, spiralGlow: 1, spiralSpeed: 1,
                 star: 1, sparkle: 0, breath: 0 },
      music: { open: false, mode: 'off', source: 'playlist', saved: null,
               collapsed: false, pendingPerformance: false,
               bgWasPlaying: false,
               ctx: null, ownCtx: false, analyser: null, freq: null, wave: null,
               localAudio: null, localSource: null,
               localGain: null, localUrl: null, localName: '', localReady: false,
               localVolume: 0.8, localMuted: false, localEnded: false,
               status: '', error: '', uiTimer: 0, stillTimer: 0,
               levels: { bass: 0, mid: 0, treble: 0, energy: 0 },
               peaks: { bass: 0.2, mid: 0.2, treble: 0.2, energy: 0.2 },
               bassPulse: 0, beatPulse: 0, treblePulse: 0,
               energyLong: 0, beatAvg: 0, lastBeatAt: 0, lastTrebleAt: 0,
               lastAnalysisAt: 0, lastBurstAt: 0, quality: 1, slowFrames: 0,
               phase: 'idle', phaseSince: 0, phaseTarget: 'idle',
               phaseTargetSince: 0, perfStartedAt: 0, finaleUntil: 0,
               cameraHoldUntil: 0, restore: null, entryBtn: null, panel: null }
    };

    /* ---------- view transform shared by canvas + DOM buttons ---------- */
    function clampView(v) {
      v.s = Math.max(MIN_S, Math.min(MAX_S, v.s));
      if (!inst.W || !inst.H) return v;
      /* keep the tree centre inside the stage so a pinch-pan can never
         strand the ornaments at one edge with the tree off-screen */
      var W = inst.W, H = inst.H;
      v.tx = Math.max(0.1 * W - 0.5 * W * v.s, Math.min(0.9 * W - 0.5 * W * v.s, v.tx));
      v.ty = Math.max(0.06 * H - 0.51 * H * v.s, Math.min(0.94 * H - 0.51 * H * v.s, v.ty));
      return v;
    }
    function isIdentity(v) {
      return Math.abs(v.s - 1) < 0.001 && Math.abs(v.tx) < 0.5 && Math.abs(v.ty) < 0.5;
    }
    function isDefaultView() {
      var yawOff = Math.abs(((inst.yawT % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      return isIdentity(inst.viewT) && yawOff < 0.01 && Math.abs(inst.pitchT) < 0.01;
    }

    /* 3D -> 2D: world X/Z in stage-width units, Y up in the same units.
       Yaw spins around the tree axis, pitch tilts the viewpoint, then a
       perspective divide (camera at +Z) gives x/y as stage fractions,
       depth (larger = nearer) and the perspective scale factor. */
    function project(X, Y, Z) {
      var cy = Math.cos(inst.yaw), sy = Math.sin(inst.yaw);
      var cp = Math.cos(inst.pitch), sp = Math.sin(inst.pitch);
      var x1 = X * cy + Z * sy;
      var z1 = -X * sy + Z * cy;
      var y2 = Y * cp - z1 * sp;
      var z2 = Y * sp + z1 * cp;
      var persp = FOCAL / Math.max(0.4, FOCAL - z2);
      var aspect = inst.W && inst.H ? inst.W / inst.H : 0.714;
      return {
        x: 0.5 + x1 * persp,
        y: 0.51 - y2 * aspect * persp,
        depth: z2, persp: persp
      };
    }
    inst.project = project;
    /* Cone-surface point: t = 0 apex .. 1 base, ang = azimuth, rf = radius
       fraction. yBob adds the gentle vertical drift in stage fractions. */
    function conePoint(t, ang, rf, yBob) {
      var r = halfW(t) * rf;
      var yFrac = APEX + t * (BASE - APEX) + (yBob || 0);
      var aspect = inst.W && inst.H ? inst.W / inst.H : 0.714;
      return project(Math.cos(ang) * r, (0.51 - yFrac) / aspect, Math.sin(ang) * r);
    }
    inst.conePoint = conePoint;

    /* Push the view onto the DOM buttons. Each ornament's original
       left/top gives its height on the cone and its front-hemisphere
       azimuth (all start facing the viewer, spread by their x), so at
       yaw/pitch 0 the projection lands exactly where the app placed it;
       rotating then swings it around the tree with depth scale/opacity.
       The star sits on the axis. Buttons use left/top % plus a Tailwind
       `translate` property, so a CSS `transform` composes cleanly and
       translate(dx,dy) moves the button centre by exactly (dx,dy). */
    function applyView() {
      var v = inst.view;
      if (svg) {
        svg.style.transformOrigin = '0 0';
        svg.style.transform = isIdentity(v) ? '' :
          'translate(' + v.tx + 'px,' + v.ty + 'px) scale(' + v.s + ')';
      }
      if (!inst.W || !inst.H) return;
      var aspect = inst.W / inst.H;
      var btns = container.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (el.hasAttribute('data-ca-view-reset') || el.hasAttribute('data-ca-free-btn') ||
            el.hasAttribute('data-ca-cine-btn') || el.hasAttribute('data-ca-music-btn') ||
            el.hasAttribute('data-ca-custom-btn')) continue;
        var h = el.offsetHeight;
        var uy = el.getAttribute('aria-label') === STAR_LABEL ? -0.08 * h : -h / 2;
        var px = el.offsetLeft;                    // -translate-x-1/2 => centre x = left
        var py = el.offsetTop + h / 2 + uy;        // centre y in base px
        var xFrac = px / inst.W, yFrac = py / inst.H;
        var X, Y, Z, p0 = 1, dn0 = 1;
        var isStar = el.getAttribute('aria-label') === STAR_LABEL;
        if (isStar) {
          X = 0; Z = 0; Y = (0.51 - yFrac) / aspect;
        } else {
          var t = Math.max(0, Math.min(1, (yFrac - APEX) / (BASE - APEX)));
          var r = Math.max(halfW(t), Math.abs(xFrac - 0.5) * 1.04, 0.03);
          X = xFrac - 0.5;
          Z = Math.sqrt(Math.max(0, r * r - X * X)) * 0.92;  // front hemisphere
          /* pre-divide by the default perspective so yaw/pitch 0 is exact */
          p0 = FOCAL / (FOCAL - Z);
          X /= p0; Z /= p0;
          Y = (0.51 - yFrac) / aspect / p0;
          dn0 = Math.max(0, Math.min(1, (Z / 0.45 + 1) / 2));
        }
        var q = project(X, Y, Z);
        var sx = v.tx + v.s * q.x * inst.W;
        var sy = v.ty + v.s * q.y * inst.H;
        /* the star sits on the axis and stays the focal point at full
           size/brightness; ornaments are normalised so the default view
           is exactly scale 1 / opacity 1, then shrink and fade to the back */
        var dn = isStar ? 1 : Math.max(0, Math.min(1, (q.depth / 0.45 + 1) / 2));
        var scale = v.s * (q.persp / p0) * (0.8 + 0.2 * dn) / (0.8 + 0.2 * dn0);
        el.style.transition = 'none';              // no lag behind the canvas
        el.style.transform = 'translate(' + (sx - px) + 'px,' + (sy - py) + 'px) scale(' + scale + ')';
        el.style.opacity = String(Math.min(1, (0.45 + 0.55 * dn) / (0.45 + 0.55 * dn0)));
        el.style.filter = 'brightness(' + Math.min(1, (0.72 + 0.28 * dn) / (0.72 + 0.28 * dn0)) + ')';
        el.style.zIndex = String(10 + Math.round(dn * 10));
        /* V3.2 ornament refinement bridge: publish depth + golden-spiral
           echo as CSS vars for the head ornament CSS (halo / motes).
           The ribbon azimuth at the ornament's cone height is
           t*4.6 turns + 0.9 (same formula as drawSpiral); echo peaks
           when the ribbon passes the ornament's azimuth while the
           travelling light wave is there, and fades with depth and
           with the lights toggle. Purely presentational: projection,
           click targets and z-order above are untouched. */
        if (!isStar) {
          var az = Math.atan2(Z, X);
          var spiralAz = t * 4.6 * Math.PI * 2 + 0.9;
          var dAz = Math.atan2(Math.sin(az - spiralAz), Math.cos(az - spiralAz));
          var prox = Math.exp(-(dAz * dAz) / 0.18);
          var travel = Math.max(0, Math.sin((1 - t) * 26 - inst.spiralPhase));
          var echo = prox * (0.35 + 0.65 * travel * travel) * dn *
            (inst.lightsOn ? 1 : 0.35);
          el.style.setProperty('--ca-orn-echo', echo.toFixed(3));
          el.style.setProperty('--ca-orn-depth', dn.toFixed(3));
        }
      }
      if (inst.resetBtn) inst.resetBtn.style.opacity = isDefaultView() ? '0.55' : '1';
    }
    inst.applyView = applyView;

    /* Quantitative alignment check: stage vs canvas rects (identical
       on phones), tree axis vs star centre and ornament-cluster
       bounding-box centre. Exposed for on-device verification. */
    function measure() {
      var c = container.getBoundingClientRect(), cv = canvas.getBoundingClientRect();
      var k = inst.W ? c.width / inst.W : 1;
      var axisX = c.left + (inst.view.tx + inst.view.s * 0.5 * inst.W) * k;
      var btns = container.querySelectorAll('button');
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, star = null, n = 0;
      var echoMax = 0, refined = 0;
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (el.hasAttribute('data-ca-view-reset') || el.hasAttribute('data-ca-free-btn') ||
            el.hasAttribute('data-ca-cine-btn') || el.hasAttribute('data-ca-music-btn') ||
            el.hasAttribute('data-ca-custom-btn')) continue;
        var r = el.getBoundingClientRect();
        if (el.getAttribute('aria-label') === STAR_LABEL) {
          star = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        } else {
          n++;
          if (r.left < minX) minX = r.left;
          if (r.right > maxX) maxX = r.right;
          if (r.top < minY) minY = r.top;
          if (r.bottom > maxY) maxY = r.bottom;
          var echoV = parseFloat(el.style.getPropertyValue('--ca-orn-echo'));
          if (echoV > echoMax) echoMax = echoV;
          if (el.querySelector('.ca-orn-css-art')) refined++;
        }
      }
      return {
        sameBox: inst.sameBox, W: inst.W, H: inst.H, dpr: inst.dpr,
        stage: { left: c.left, top: c.top, width: c.width, height: c.height },
        canvas: { left: cv.left, top: cv.top, width: cv.width, height: cv.height },
        canvasStageDelta: { dx: cv.left - c.left, dy: cv.top - c.top,
                            dw: cv.width - c.width, dh: cv.height - c.height },
        backing: { width: canvas.width, height: canvas.height },
        treeAxisX: axisX,
        starCenter: star,
        starDxFromAxis: star ? star.x - axisX : null,
        ornamentCount: n,
        ornamentBBox: n ? { left: minX, right: maxX, top: minY, bottom: maxY,
                            centerX: (minX + maxX) / 2, centerY: (minY + maxY) / 2 } : null,
        ornamentCenterDxFromAxis: n ? (minX + maxX) / 2 - axisX : null,
        ornamentRefined: refined, ornamentEchoMax: +echoMax.toFixed(3),
        goldenStar: inst.starInfo ? {
          drawn: inst.starDrawn, failed: inst.starFailed,
          particles: inst.starInfo.particles,
          facets: inst.starInfo.facets,
          dustVisible: inst.starInfo.dustVisible,
          radiusPx: inst.starInfo.radiusPx,
          centerYFrac: inst.starInfo.centerYFrac,
          facing: inst.starInfo.facing } : null,
        view: { s: inst.view.s, tx: inst.view.tx, ty: inst.view.ty },
        yaw: inst.yaw, pitch: inst.pitch, yawT: inst.yawT, pitchT: inst.pitchT,
        mode: MODES[inst.modeTo].id, autoShow: inst.auto,
        freeView: inst.freeView, freeScale: inst.freeScale,
        autoRotate: inst.autoRotate,
        cinematic: { active: inst.cine.active, playing: inst.cine.playing,
                     restoring: inst.cine.restoring,
                     elapsed: Math.round(inst.cine.elapsed),
                     stage: inst.cine.stage },
        custom: { open: inst.custom.open,
                  atmosphere: CUSTOM.target.atmosphere,
                  density: +CUSTOM.cur.density.toFixed(3),
                  densityTarget: CUSTOM.target.density,
                  densityCap: inst.densityCap,
                  treeBase: inst.treeBase, treePool: inst.tree.length,
                  primary: CUSTOM.target.primary,
                  secondary: CUSTOM.target.secondary },
        music: { open: inst.music.open, mode: inst.music.mode,
                 source: inst.music.source, phase: inst.music.phase,
                 levels: { bass: +inst.music.levels.bass.toFixed(3),
                           mid: +inst.music.levels.mid.toFixed(3),
                           treble: +inst.music.levels.treble.toFixed(3),
                           energy: +inst.music.levels.energy.toFixed(3) } }
      };
    }
    inst.measure = measure;
    window.__caTreeMeasure = measure;

    /* ---------- Golden Particle Star button bridge ----------
       The app's own star button keeps its place, size and click (the
       light show); only its flat SVG is hidden, and only after the
       particle star has drawn successfully in the canvas. Inline
       styles are used (the channel applyView already proves in every
       preview), with the head .ca-star-particle rule as a second
       belt. Any failure or teardown restores the original icon. */
    inst.onStarEnter = function () { inst.starHoverTarget = 1; };
    inst.onStarLeave = function () { inst.starHoverTarget = 0; };
    function starButton() {
      if (inst.starBtn && inst.starBtn.isConnected &&
          container.contains(inst.starBtn)) return inst.starBtn;
      var btn = container.querySelector(
        'button[aria-label="' + STAR_LABEL + '"]');
      if (btn !== inst.starBtn) {
        if (inst.starBtn) {
          inst.starBtn.removeEventListener('pointerenter', inst.onStarEnter);
          inst.starBtn.removeEventListener('pointerleave', inst.onStarLeave);
          inst.starBtn.removeEventListener('pointerdown', inst.onStarEnter);
        }
        inst.starBtn = btn;
        inst.starDrawn = false;   // new node: icon visible until we draw
        if (btn) {
          btn.addEventListener('pointerenter', inst.onStarEnter);
          btn.addEventListener('pointerleave', inst.onStarLeave);
          btn.addEventListener('pointerdown', inst.onStarEnter);
        }
      }
      return btn;
    }
    inst.ensureStarButton = starButton;
    function setStarSvgHidden(hidden) {
      var btn = starButton();
      if (!btn) return;
      btn.classList.toggle('ca-star-particle', hidden);
      var svg = btn.querySelector('svg');
      if (svg) {
        svg.style.opacity = hidden ? '0' : '';
        svg.style.visibility = hidden ? 'hidden' : '';
      }
    }
    function ensureStarSvgHidden() {
      var btn = starButton();
      if (!btn) return;
      var svg = btn.querySelector('svg');
      if (!btn.classList.contains('ca-star-particle') ||
          (svg && svg.style.opacity !== '0')) setStarSvgHidden(true);
    }
    inst.restoreStarSvg = function () {
      setStarSvgHidden(false);
      if (inst.starBtn) {
        inst.starBtn.removeEventListener('pointerenter', inst.onStarEnter);
        inst.starBtn.removeEventListener('pointerleave', inst.onStarLeave);
        inst.starBtn.removeEventListener('pointerdown', inst.onStarEnter);
      }
      inst.starBtn = null;
      inst.starDrawn = false;
      inst.starHoverTarget = 0;
    };

    /* ---------- hint pill + reset-view button (blend into existing UI) ---------- */
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var hint = document.createElement('div');
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = coarse ? '✦ 拖动旋转 · 双指缩放' : '✦ 拖动旋转 · Shift 移动 · 滚轮缩放';
    hint.className = 'ca-stage-ctl';
    hint.style.cssText = 'position:absolute;right:8px;top:52px;z-index:20;pointer-events:none;' +
      'font-size:10.5px;letter-spacing:0.08em;color:rgba(233,224,208,0.85);' +
      'background:rgba(16,27,50,0.5);border:1px solid rgba(213,180,106,0.25);' +
      'padding:4px 9px;border-radius:999px;backdrop-filter:blur(10px);' +
      '-webkit-backdrop-filter:blur(10px);transition:opacity 0.7s ease;white-space:nowrap;';
    container.appendChild(hint);
    inst.hint = hint;
    function hideHint() {
      if (inst.hintGone) return;
      inst.hintGone = true;
      hint.style.opacity = '0';
      setTimeout(function () { hint.remove(); }, 800);
    }

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.setAttribute('data-ca-view-reset', '1');
    resetBtn.setAttribute('aria-label', '重置视图');
    resetBtn.title = '重置视图';
    resetBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 12a9 9 0 1 0 2.6-6.4"/><path d="M3 4v5h5"/></svg>';
    resetBtn.className = 'ca-stage-ctl';
    resetBtn.style.cssText = 'position:absolute;right:10px;top:10px;z-index:20;width:34px;height:34px;' +
      'border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0;' +
      'background:rgba(16,27,50,0.62);border:1px solid rgba(213,180,106,0.35);color:#d5b46a;' +
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;' +
      'opacity:0.55;transition:opacity 0.3s ease,transform 0.15s ease;';
    resetBtn.addEventListener('mouseenter', function () { resetBtn.style.transform = 'scale(1.1)'; });
    resetBtn.addEventListener('mouseleave', function () { resetBtn.style.transform = ''; });
    resetBtn.addEventListener('click', function () {
      if (inst.music.mode === 'performance') {
        inst.music.cameraHoldUntil = performance.now() + 4000;
      }
      inst.viewT = { s: 1, tx: 0, ty: 0 };
      /* unwind yaw to the nearest full turn so it eases the short way home */
      inst.yawT = Math.round(inst.yawT / (Math.PI * 2)) * Math.PI * 2;
      inst.pitchT = 0;
      inst.yawVel = 0; inst.pitchVel = 0;
      inst.resetting = true;
      hideHint();
      if (inst.burst) inst.burst(0.5, 0.45, 26, true);
      if (reduced) {
        inst.view = { s: 1, tx: 0, ty: 0 }; inst.yaw = inst.yawT; inst.pitch = 0;
        inst.resetting = false; applyView(); draw(performance.now(), true);
      } else applyView();
    });
    container.appendChild(resetBtn);
    inst.resetBtn = resetBtn;

    /* ---------- Free Viewing Mode ----------
       UI hides by body class (opacity/visibility only, layout and the
       fitted stage box never move), a starfield layer fades in behind
       the stage, and the whole stage box eases to the viewport centre
       with a gentle scale. Canvas and ornaments share that box, so
       they travel together and yaw/pitch/offset/scale/light mode are
       preserved exactly in both directions. */
    var wrapEl = container.parentElement;
    var titleEl = wrapEl ? wrapEl.previousElementSibling : null;
    if (titleEl && titleEl.textContent.indexOf('THE CHRISTMAS TREE') !== -1) {
      titleEl.classList.add('ca-tree-title');
    }
    var freeBtn = document.createElement('button');
    freeBtn.type = 'button';
    freeBtn.className = 'ca-stage-ctl';
    freeBtn.setAttribute('data-ca-free-btn', '1');
    freeBtn.setAttribute('aria-label', '进入自由欣赏模式 Free View');
    freeBtn.title = 'Free View · 自由欣赏';
    freeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/>' +
      '<path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>' +
      '<span>Free View</span>';
    freeBtn.style.cssText = 'position:absolute;left:10px;top:10px;z-index:20;height:34px;' +
      'display:flex;align-items:center;gap:6px;padding:0 13px;border-radius:999px;' +
      'background:rgba(16,27,50,0.62);border:1px solid rgba(213,180,106,0.4);color:#f0d896;' +
      'font-size:12px;letter-spacing:0.08em;backdrop-filter:blur(10px);' +
      '-webkit-backdrop-filter:blur(10px);cursor:pointer;' +
      'transition:opacity 0.5s ease,visibility 0s linear 0s,transform 0.15s ease;';
    freeBtn.addEventListener('mouseenter', function () { freeBtn.style.transform = 'scale(1.06)'; });
    freeBtn.addEventListener('mouseleave', function () { freeBtn.style.transform = ''; });
    freeBtn.addEventListener('click', function () { enterFree(); });
    container.appendChild(freeBtn);
    inst.freeBtn = freeBtn;

    /* deep starfield: three star depths, slow back snow, rare meteors.
       Its own small canvas, animated only while free view is up
       (plus the fade-out), still under prefers-reduced-motion. The
       app's fixed snow and the stage snow stay as mid/foreground. */
    var skyStars = [], skySnow = [], skyCtx = null, skyCanvas = null;
    var meteor = null, meteorNext = 0, skyLast = 0;
    inst.skyFadeUntil = 0;
    function buildSky() {
      var n = small ? 110 : 190;
      skyStars = [];
      for (var i = 0; i < n; i++) {
        var depth = Math.random();
        skyStars.push({ x: Math.random(), y: Math.random(), depth: depth,
          r: 0.5 + depth * 1.5, tw: rand(0.3, 1.4), ph: rand(0, 6.28),
          warm: Math.random() < 0.22 });
      }
      skySnow = [];
      var m = small ? 42 : 70;
      for (var j = 0; j < m; j++) {
        skySnow.push({ x: Math.random(), y: Math.random(), r: rand(0.6, 1.7),
          v: rand(0.006, 0.02), sway: rand(0.3, 0.9), ph: rand(0, 6.28) });
      }
    }
    function skySize() {
      if (!skyCanvas) return;
      var d = Math.min(window.devicePixelRatio || 1, 1.6);
      skyCanvas.width = Math.round(window.innerWidth * d);
      skyCanvas.height = Math.round(window.innerHeight * d);
      skyCanvas.setAttribute('data-dpr', String(d));
    }
    function skyDraw(now, still) {
      if (!skyCtx || !skyCanvas) return;
      var d = parseFloat(skyCanvas.getAttribute('data-dpr') || '1');
      var vw = window.innerWidth, vh = window.innerHeight;
      var dt = Math.min(50, now - (skyLast || now));
      skyLast = now;
      skyCtx.setTransform(d, 0, 0, d, 0, 0);
      skyCtx.clearRect(0, 0, vw, vh);
      skyCtx.globalCompositeOperation = 'lighter';
      var i, st, tw, a;
      for (i = 0; i < skyStars.length; i++) {
        st = skyStars[i];
        tw = still ? 0.75 : 0.45 + 0.55 * Math.abs(Math.sin(now * 0.0006 * st.tw + st.ph));
        a = (0.18 + 0.62 * st.depth) * tw;
        skyCtx.globalAlpha = a;
        skyCtx.fillStyle = st.warm ? 'rgb(246,222,162)' : 'rgb(225,235,250)';
        skyCtx.beginPath();
        skyCtx.arc(st.x * vw, st.y * vh, st.r, 0, Math.PI * 2);
        skyCtx.fill();
        if (st.depth > 0.86) {           // a few bright stars get a halo
          skyCtx.globalAlpha = a * 0.16;
          skyCtx.beginPath();
          skyCtx.arc(st.x * vw, st.y * vh, st.r * 4.2, 0, Math.PI * 2);
          skyCtx.fill();
        }
      }
      for (i = 0; i < skySnow.length; i++) {
        var f = skySnow[i];
        if (!still) {
          f.y += f.v * dt * 0.001;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        }
        var fx = (f.x + Math.sin(now * 0.0005 * f.sway + f.ph) * 0.008) * vw;
        skyCtx.globalAlpha = 0.32;
        skyCtx.fillStyle = 'rgb(235,242,252)';
        skyCtx.beginPath();
        skyCtx.arc(fx, f.y * vh, f.r, 0, Math.PI * 2);
        skyCtx.fill();
      }
      /* occasional meteor, never more than one, never under reduced motion */
      if (!still && (inst.freeView || inst.cine.active) && !meteor && now >= meteorNext) {
        var dir = Math.random() < 0.5 ? 1 : -1;
        meteor = { x: vw * rand(0.2, 0.8), y: vh * rand(0.04, 0.3),
          vx: dir * rand(0.32, 0.46), vy: rand(0.16, 0.24),
          born: now, life: rand(900, 1300) };
        meteorNext = now + rand(7000, 15000);
      }
      if (meteor) {
        var mt = (now - meteor.born) / meteor.life;
        if (mt >= 1 || still) meteor = null;
        else {
          var hx = meteor.x + meteor.vx * (now - meteor.born);
          var hy = meteor.y + meteor.vy * (now - meteor.born);
          var tail = 130;
          var mag = Math.hypot(meteor.vx, meteor.vy);
          var tx2 = hx - meteor.vx / mag * tail, ty2 = hy - meteor.vy / mag * tail;
          var grad = skyCtx.createLinearGradient(hx, hy, tx2, ty2);
          var ma = Math.sin(Math.min(1, mt) * Math.PI) * 0.85;
          grad.addColorStop(0, 'rgba(255,248,225,' + ma + ')');
          grad.addColorStop(0.25, 'rgba(240,215,150,' + (ma * 0.45) + ')');
          grad.addColorStop(1, 'rgba(240,215,150,0)');
          skyCtx.globalAlpha = 1;
          skyCtx.strokeStyle = grad;
          skyCtx.lineWidth = 2;
          skyCtx.lineCap = 'round';
          skyCtx.beginPath(); skyCtx.moveTo(hx, hy); skyCtx.lineTo(tx2, ty2); skyCtx.stroke();
          skyCtx.globalAlpha = ma;
          skyCtx.fillStyle = 'rgb(255,250,235)';
          skyCtx.beginPath(); skyCtx.arc(hx, hy, 2.1, 0, Math.PI * 2); skyCtx.fill();
        }
      }
      skyCtx.globalAlpha = 1;
      skyCtx.globalCompositeOperation = 'source-over';
    }
    function skyFrame(now) {
      if (!inst.freeView && !inst.cine.active && now > inst.skyFadeUntil) { inst.skyRaf = 0; return; }
      if (!document.hidden) skyDraw(now, false);
      inst.skyRaf = requestAnimationFrame(skyFrame);
    }
    function skyStart() {
      skySize();
      if (reduced) { skyDraw(performance.now(), true); return; }
      meteorNext = performance.now() + rand(2500, 6000);
      if (!inst.skyRaf) inst.skyRaf = requestAnimationFrame(skyFrame);
    }

    function ensureFreeDom() {
      if (inst.freeSky && inst.freeUi) return;
      buildSky();
      var sky = document.createElement('div');
      sky.className = 'ca-free-sky';
      sky.setAttribute('aria-hidden', 'true');
      skyCanvas = document.createElement('canvas');
      sky.appendChild(skyCanvas);
      skyCtx = skyCanvas.getContext('2d');
      document.body.appendChild(sky);
      inst.freeSky = sky;
      var ui = document.createElement('div');
      ui.className = 'ca-free-ui';
      var exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'ca-free-exit';
      exitBtn.setAttribute('aria-label', '退出自由欣赏模式 Exit');
      exitBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M6 6l12 12M18 6L6 18"/></svg><span>Exit</span>';
      exitBtn.addEventListener('click', function () { exitFree(); });
      ui.appendChild(exitBtn);
      var bottom = document.createElement('div');
      bottom.className = 'ca-free-bottom';
      var hintEl = document.createElement('div');
      hintEl.className = 'ca-free-hint';
      hintEl.setAttribute('aria-hidden', 'true');
      hintEl.textContent = coarse ? '✦ 拖动旋转 · 双指缩放 · Shift 移动'
                                  : '✦ 拖动旋转 · Shift 移动 · 滚轮缩放 · Esc 退出';
      bottom.appendChild(hintEl);
      var autoBtn = document.createElement('button');
      autoBtn.type = 'button';
      autoBtn.className = 'ca-free-auto';
      autoBtn.setAttribute('aria-label', '自动旋转 Auto Rotate');
      autoBtn.setAttribute('aria-pressed', 'false');
      autoBtn.innerHTML = '<span class="ca-auto-dot" aria-hidden="true"></span>' +
        '<span class="ca-auto-label">Auto Rotate · Off</span>';
      autoBtn.addEventListener('click', function () {
        inst.autoRotate = !inst.autoRotate;
        inst.autoRotateTouched = true;
        if (inst.autoRotate) inst.autoResumeAt = performance.now();
        syncFreeUi();
        pokeFreeUi();
        syncAutoTimer();
      });
      var btnRow = document.createElement('div');
      btnRow.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;';
      btnRow.appendChild(autoBtn);
      var cineBtnFree = document.createElement('button');
      cineBtnFree.type = 'button';
      cineBtnFree.className = 'ca-free-auto';
      cineBtnFree.setAttribute('aria-label', '电影模式 Cinematic Mode');
      cineBtnFree.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M7 4.5v15l13-7.5z"/></svg><span>Cinematic</span>';
      cineBtnFree.addEventListener('click', function () { startCine(); });
      btnRow.appendChild(cineBtnFree);
      var musicBtnFree = document.createElement('button');
      musicBtnFree.type = 'button';
      musicBtnFree.className = 'ca-free-auto';
      musicBtnFree.setAttribute('aria-label', '音乐体验 Music Experience');
      musicBtnFree.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>' +
        '<span>Music</span>';
      musicBtnFree.addEventListener('click', function () { openMusic(musicBtnFree); });
      btnRow.appendChild(musicBtnFree);
      inst.musicFreeBtn = musicBtnFree;
      bottom.appendChild(btnRow);
      ui.appendChild(bottom);
      document.body.appendChild(ui);
      inst.freeUi = ui;
      inst.autoBtnFree = autoBtn;
    }
    function syncFreeUi() {
      if (!inst.autoBtnFree) return;
      inst.autoBtnFree.setAttribute('aria-pressed', inst.autoRotate ? 'true' : 'false');
      var label = inst.autoBtnFree.querySelector('.ca-auto-label');
      if (label) label.textContent = 'Auto Rotate · ' + (inst.autoRotate ? 'On' : 'Off');
    }
    function pokeFreeUi() {
      if (!inst.freeView || !inst.freeUi) return;
      inst.freeUi.classList.remove('ca-free-idle');
      clearTimeout(inst.idleTimer);
      inst.idleTimer = setTimeout(function () {
        if (inst.freeUi) inst.freeUi.classList.add('ca-free-idle');
      }, 3600);
    }
    var lastPoke = 0;
    inst.onFreePoke = function (e) {
      if (!inst.freeView) return;
      var now = performance.now();
      if (e.type === 'pointermove' && now - lastPoke < 400) return;
      lastPoke = now;
      pokeFreeUi();
    };
    window.addEventListener('pointermove', inst.onFreePoke);
    window.addEventListener('pointerdown', inst.onFreePoke);
    window.addEventListener('touchstart', inst.onFreePoke, { passive: true });
    inst.onFreeKey = function (e) {
      if (!inst.freeView || inst.cine.active || inst.music.open) return;
      pokeFreeUi();
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (document.querySelector('div[role="dialog"]')) return; // dialog first
        exitFree();
      }
    };
    window.addEventListener('keydown', inst.onFreeKey);

    /* reduced motion has no rAF loop: an explicitly enabled Auto
       Rotate still turns, stepped from a slow interval */
    function syncAutoTimer() {
      clearInterval(inst.autoTimer);
      inst.autoTimer = 0;
      if (reduced && inst.freeView && inst.autoRotate) {
        inst.autoTimer = setInterval(function () {
          if (!inst.freeView || !inst.autoRotate || inst.dragging ||
              performance.now() < inst.autoResumeAt) return;
          inst.yawT += 0.0042;
          inst.yaw = inst.yawT;
          applyView();
          draw(performance.now(), true);
        }, 60);
      }
    }

    /* measure the untransformed stage, then centre + gently scale it.
       The stage's current pose (computed transform, mid-transition
       included) is restored before anything paints, so the transition
       in applyFreeTransform starts from where the stage actually is —
       never from the cleared measuring pose. Clearing without the
       restore was the free-view jump: the tree snapped back to its
       uncentred size/position and eased in again on every recompute. */
    function computeFreeTransform() {
      var pose = window.getComputedStyle(container).transform;
      container.style.transition = 'none';
      container.style.transform = '';
      var r = container.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      var w = inst.W || r.width, h = inst.H || r.height;
      var k = Math.max(0.8, Math.min(1.28, Math.min(vw * 0.96 / w, vh * 0.94 / h)));
      container.style.transform = pose && pose !== 'none' ? pose : '';
      void container.offsetWidth;   // commit the restored pose
      inst.freeVw = vw; inst.freeVh = vh;
      return { dx: vw / 2 - (r.left + r.width / 2),
               dy: vh / 2 - (r.top + r.height / 2), k: k };
    }
    function applyFreeTransform(t, ms) {
      inst.freeDx = t.dx; inst.freeDy = t.dy; inst.freeScale = t.k;
      container.style.transition = reduced ? 'none'
        : 'transform ' + ms + 'ms cubic-bezier(0.22,0.61,0.21,1)';
      container.style.transform = 'translate(' + t.dx + 'px,' + t.dy + 'px) scale(' + t.k + ')';
    }
    /* Customizer sheet pose: shrink + lift the whole stage into the
       band between the header and the sheet's top edge, so the full
       tree (star to base) stays visible while parameters change.
       Measured exactly like computeFreeTransform — current pose
       restored before paint, so the ease starts where the tree is. */
    function customSheetMode() {
      return window.innerWidth <= 1100 && window.innerHeight > 500 &&
        !inst.freeView && !inst.cine.active;
    }
    function computeCustomTransform() {
      var pose = window.getComputedStyle(container).transform;
      container.style.transition = 'none';
      container.style.transform = '';
      var r = container.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      var w = inst.W || r.width, h = inst.H || r.height;
      var panel = inst.custom.panel;
      var panelTop = panel && !panel.hidden
        ? panel.getBoundingClientRect().top : vh * 0.56;
      var header = document.querySelector('header');
      var bandTop = header ? header.getBoundingClientRect().bottom + 4 : 60;
      var bandH = Math.max(170, panelTop - 10 - bandTop);
      var k = Math.min(1, vw * 0.97 / w, bandH / h);
      k = Math.max(0.4, k);
      container.style.transform = pose && pose !== 'none' ? pose : '';
      void container.offsetWidth;
      inst.customFitVw = vw; inst.customFitVh = vh;
      return { dx: vw / 2 - (r.left + r.width / 2),
               dy: bandTop + bandH / 2 - (r.top + r.height / 2), k: k };
    }
    function applyCustomStage(ms) {
      if (!customSheetMode() || inst.dead) return;
      inst.customStage = true;
      applyFreeTransform(computeCustomTransform(), ms || 650);
    }
    function clearCustomStage(ms) {
      if (!inst.customStage) return;
      inst.customStage = false;
      inst.customFitVw = 0; inst.customFitVh = 0;
      inst.freeScale = 1;
      container.style.transition = reduced ? 'none'
        : 'transform ' + (ms || 650) + 'ms cubic-bezier(0.22,0.61,0.21,1)';
      container.style.transform = '';
    }
    function enterFree() {
      if (inst.freeView || inst.dead || inst.cine.active) return;
      ensureFreeDom();
      hideHint();
      inst.freeView = true;
      inst.customStage = false;   // free centring supersedes the sheet pose
      document.body.classList.add('ca-free-view');
      if (!inst.autoRotateTouched && !reduced) inst.autoRotate = true;
      inst.autoResumeAt = performance.now() + 700;
      syncFreeUi();
      skyStart();
      var t = computeFreeTransform();
      inst.freeScale = t.k;
      requestAnimationFrame(function () {
        if (inst.freeView) applyFreeTransform(t, 950);
      });
      pokeFreeUi();
      syncAutoTimer();
      if (reduced) { inst.freeBlend = 1; draw(performance.now(), true); }
    }
    function exitFree() {
      if (!inst.freeView || inst.cine.active) return;
      inst.freeView = false;
      document.body.classList.remove('ca-free-view');
      inst.freeScale = 1;
      inst.freeVw = 0; inst.freeVh = 0;
      clearTimeout(inst.recenterTimer);
      if (inst.custom.open && customSheetMode()) {
        applyCustomStage(900);   // back above the still-open sheet
      } else {
        container.style.transition = reduced ? 'none'
          : 'transform 900ms cubic-bezier(0.22,0.61,0.21,1)';
        container.style.transform = '';
      }
      clearTimeout(inst.idleTimer);
      if (inst.freeUi) inst.freeUi.classList.remove('ca-free-idle');
      inst.skyFadeUntil = performance.now() + 1050; // sky keeps drawing through its fade
      syncAutoTimer();
      if (reduced) { inst.freeBlend = 0; draw(performance.now(), true); }
      /* refit only once the stage is back where fitStage expects it */
      setTimeout(function () { if (!inst.dead && !inst.freeView) resize(); }, 980);
    }
    inst.enterFree = enterFree;
    inst.exitFree = exitFree;
    window.__caTreeFree = function (on) {
      if (on) enterFree(); else exitFree();
      return inst.freeView;
    };
    inst.onFreeResize = function () {
      /* resize() also runs from the 1.2s state poll, DOM mutations and
         the per-frame stage check — none of those may recentre the
         stage. Only a real viewport size change recomputes the
         centring transform, and never while the user is dragging. */
      if (window.innerWidth === inst.freeVw &&
          window.innerHeight === inst.freeVh) return;
      clearTimeout(inst.recenterTimer);
      inst.recenterTimer = setTimeout(function recenter() {
        if ((!inst.freeView && !inst.cine.active) || inst.dead) return;
        if (inst.dragging) {   // hands on the tree: wait for release
          inst.recenterTimer = setTimeout(recenter, 300);
          return;
        }
        if (window.innerWidth === inst.freeVw &&
            window.innerHeight === inst.freeVh) return;
        skySize();
        applyFreeTransform(computeFreeTransform(), 450);
        if (reduced) skyDraw(performance.now(), true);
      }, 220);
    };


    /* ---------- Cinematic Mode ----------
       18s, five stages, one camera: eased keyframes drive the same
       yaw/pitch/{s,tx,ty} the gestures use, stage effects scale the
       existing particle/spiral/star/snow alphas and the light-mode
       blend, and the deep sky layer from Free Viewing becomes the
       backdrop. Nothing is rebuilt and the stage box is centred
       exactly once on entry (never per frame), so the mobile
       same-box coordinates and the V1.8 no-jump fix are untouched.
       The pre-show view, light mode and Auto Show state are saved
       and restored on exit / skip / natural end. */
    var CINE_TOTAL = 18000;
    var CINE_STAGES = [
      { until: 3200,  en: 'Stage 1 · Opening',   zh: '星夜降临', mode: 2 },
      { until: 7000,  en: 'Stage 2 · Awakening', zh: '圣诞树苏醒', mode: 0 },
      { until: 11500, en: 'Stage 3 · Orbit',     zh: '环绕奇观', mode: 1 },
      { until: 14800, en: 'Stage 4 · The Star',  zh: '星星点亮', mode: 2 },
      { until: 18000, en: 'Stage 5 · Finale',    zh: '最终定格', mode: 0 }
    ];
    function smooth(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
    function currentPose() {
      return { yaw: inst.yaw, pitch: inst.pitch,
               s: inst.view.s, tx: inst.view.tx, ty: inst.view.ty };
    }
    function applyPose(pose) {
      inst.yaw = inst.yawT = pose.yaw;
      inst.pitch = inst.pitchT = pose.pitch;
      inst.view = clampView({ s: pose.s, tx: pose.tx, ty: pose.ty });
      inst.viewT = { s: inst.view.s, tx: inst.view.tx, ty: inst.view.ty };
      inst.yawVel = 0; inst.pitchVel = 0;
    }
    function mixPose(a, b, k) {
      return { yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k),
               s: lerp(a.s, b.s, k), tx: lerp(a.tx, b.tx, k), ty: lerp(a.ty, b.ty, k) };
    }
    function cineKeys(yaw0) {
      var H = inst.H || 560;
      var orbit = reduced ? 0.7 : (small ? 1.9 : 2.7); // gentler on phones
      return [
        [0,     yaw0 - 0.55, 0.10, 0.78, 0, 0.015 * H],
        [3200,  yaw0 - 0.15, 0.03, 0.93, 0, 0],
        [7000,  yaw0 + 0.30, -0.03, 1.0, 0, 0],
        [11500, yaw0 + 0.30 + orbit, 0.14, 1.07, 0, -0.01 * H],
        [14800, yaw0 + 0.65 + orbit, 0.30, 1.34, 0, 0.235 * H],
        [18000, yaw0 + 0.95 + orbit, 0.05, 1.0, 0, 0]
      ];
    }
    function cinePoseAt(elapsed) {
      var keys = inst.cine.keys;
      var i = 0;
      while (i < keys.length - 2 && elapsed > keys[i + 1][0]) i++;
      var a = keys[i], b = keys[i + 1];
      var k = smooth((elapsed - a[0]) / Math.max(1, b[0] - a[0]));
      return { yaw: lerp(a[1], b[1], k), pitch: lerp(a[2], b[2], k),
               s: lerp(a[3], b[3], k), tx: lerp(a[4], b[4], k), ty: lerp(a[5], b[5], k) };
    }
    function cineStageAt(elapsed) {
      for (var i = 0; i < CINE_STAGES.length; i++) {
        if (elapsed < CINE_STAGES[i].until) return i;
      }
      return CINE_STAGES.length - 1;
    }
    function cineFxAt(elapsed, stage) {
      var start = stage === 0 ? 0 : CINE_STAGES[stage - 1].until;
      var p = Math.max(0, Math.min(1, (elapsed - start) / (CINE_STAGES[stage].until - start)));
      var fx = { glow: 1, spiral: 1, star: 1, sky: 1, snow: 1, ring: 0,
                 speed: 1, litBase: 1, litSweep: -1 };
      if (stage === 0) {            // Opening: dim tree, sky arrives
        fx.glow = 0.55 + 0.35 * p; fx.spiral = 0.1 + 0.35 * p;
        fx.sky = 0.4 + 0.9 * p; fx.star = 0.6 + 0.3 * p;
        fx.snow = 1.25; fx.speed = 1.15; fx.litBase = 0.35 + 0.4 * p;
      } else if (stage === 1) {     // Awakening: light sweeps base -> apex
        fx.glow = 0.9 + 0.25 * p; fx.spiral = 0.45 + 0.55 * p;
        fx.star = 0.9 + 0.2 * p; fx.speed = 1.25; fx.litSweep = p;
      } else if (stage === 2) {     // Orbit: ribbon + flow surge
        fx.glow = 1.1; fx.spiral = 1.18; fx.star = 1.1; fx.speed = 1.7;
      } else if (stage === 3) {     // The Star: gather, burst, ring, settle
        fx.glow = 1.1; fx.spiral = 1.05; fx.speed = 0.8;
        fx.star = 1.1 + 1.25 * Math.sin(Math.PI * Math.min(1, p * 1.12));
        fx.ring = Math.max(0, Math.min(1, (elapsed - 13550) / 1500));
      } else {                      // Finale: bright, calm, gold snow
        fx.glow = 1.18; fx.spiral = 1.1; fx.star = 1.25;
        fx.snow = 1.5; fx.speed = 0.9;
        fx.ring = Math.max(0, 1 - (elapsed - 14800) / 900);
      }
      if (reduced) fx.speed = 1;
      return fx;
    }
    /* per-particle awakening factor: regions light up in sequence */
    function cineLit(t) {
      var fx = inst.cineFx;
      if (!inst.cine.active) return 1;
      if (fx.litSweep >= 0) {
        return 0.18 + 0.82 * smooth((fx.litSweep * 1.35 - (1 - t)) / 0.3);
      }
      return fx.litBase;
    }

    var cineBtn = document.createElement('button');
    cineBtn.type = 'button';
    cineBtn.className = 'ca-stage-ctl';
    cineBtn.setAttribute('data-ca-cine-btn', '1');
    cineBtn.setAttribute('aria-label', '电影模式 Cinematic Mode');
    cineBtn.title = 'Cinematic Mode · 电影模式';
    cineBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M7 4.5v15l13-7.5z"/></svg><span>Cinematic</span>';
    cineBtn.style.cssText = 'position:absolute;left:10px;top:52px;z-index:20;height:34px;' +
      'display:flex;align-items:center;gap:6px;padding:0 13px;border-radius:999px;' +
      'background:rgba(16,27,50,0.62);border:1px solid rgba(213,180,106,0.4);color:#f0d896;' +
      'font-size:12px;letter-spacing:0.08em;backdrop-filter:blur(10px);' +
      '-webkit-backdrop-filter:blur(10px);cursor:pointer;' +
      'transition:opacity 0.5s ease,visibility 0s linear 0s,transform 0.15s ease;';
    cineBtn.addEventListener('mouseenter', function () { cineBtn.style.transform = 'scale(1.06)'; });
    cineBtn.addEventListener('mouseleave', function () { cineBtn.style.transform = ''; });
    cineBtn.addEventListener('click', function () { startCine(); });
    container.appendChild(cineBtn);
    inst.cineBtn = cineBtn;

    function ensureCineDom() {
      if (inst.cineUi) return;
      var bars = document.createElement('div');
      bars.className = 'ca-cine-bars';
      bars.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bars);
      inst.cineBars = bars;
      var ui = document.createElement('div');
      ui.className = 'ca-cine-ui';
      var stageEl = document.createElement('div');
      stageEl.className = 'ca-cine-stage';
      stageEl.innerHTML = '<div class="ca-cine-kicker">Cinematic Mode</div>' +
        '<div class="ca-cine-name" role="status"></div>';
      ui.appendChild(stageEl);
      var exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'ca-cine-exit';
      exitBtn.setAttribute('aria-label', '退出电影模式 Exit');
      exitBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M6 6l12 12M18 6L6 18"/></svg><span>Exit</span>';
      exitBtn.addEventListener('click', function () { exitCine(); });
      ui.appendChild(exitBtn);
      var bottom = document.createElement('div');
      bottom.className = 'ca-cine-bottom';
      bottom.innerHTML =
        '<div class="ca-cine-progress" aria-hidden="true"><i></i></div>' +
        '<div class="ca-cine-row">' +
        '<button type="button" class="ca-cine-btn ca-cine-main" data-cine="play" ' +
        'aria-label="暂停 Pause"></button>' +
        '<button type="button" class="ca-cine-btn" data-cine="replay" aria-label="重播 Replay">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 12a9 9 0 1 0 2.6-6.4"/><path d="M3 4v5h5"/></svg><span>Replay</span></button>' +
        '<span class="ca-cine-time" aria-hidden="true">0:00 / 0:18</span>' +
        '<button type="button" class="ca-cine-btn" data-cine="skip" aria-label="跳过 Skip">' +
        '<span>Skip</span><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M5 5v14l9-7z"/><path d="M15 5h3v14h-3z"/></svg></button>' +
        '</div>';
      ui.appendChild(bottom);
      document.body.appendChild(ui);
      inst.cineUi = ui;
      inst.cineStageName = stageEl.querySelector('.ca-cine-name');
      inst.cineProgress = bottom.querySelector('.ca-cine-progress i');
      inst.cineTime = bottom.querySelector('.ca-cine-time');
      inst.cinePlayBtn = bottom.querySelector('[data-cine="play"]');
      inst.cineReplayBtn = bottom.querySelector('[data-cine="replay"]');
      inst.cineSkipBtn = bottom.querySelector('[data-cine="skip"]');
      inst.cinePlayBtn.addEventListener('click', function () { toggleCinePlay(); });
      inst.cineReplayBtn.addEventListener('click', function () { replayCine(); });
      inst.cineSkipBtn.addEventListener('click', function () { skipCine(); });
    }
    function fmtTime(ms) {
      var sec = Math.max(0, Math.min(18, Math.round(ms / 1000)));
      return '0:' + (sec < 10 ? '0' : '') + sec + ' / 0:18';
    }
    function syncCineUi() {
      if (!inst.cineUi) return;
      var cine = inst.cine;
      var playing = cine.playing && !cine.restoring;
      inst.cinePlayBtn.innerHTML = playing
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><span>Pause</span>'
        : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M7 4.5v15l13-7.5z"/></svg><span>' +
          (cine.elapsed > 0 && cine.elapsed < CINE_TOTAL ? 'Resume' : 'Play') + '</span>';
      inst.cinePlayBtn.setAttribute('aria-label', playing ? '暂停 Pause' : '播放 Play');
      inst.cinePlayBtn.disabled = cine.restoring;
      inst.cineSkipBtn.disabled = cine.restoring;
      inst.cineReplayBtn.disabled = false;
    }
    function pokeCineUi() {
      if (!inst.cine.active || !inst.cineUi) return;
      inst.cineUi.classList.remove('ca-cine-idle');
      clearTimeout(inst.cineIdleTimer);
      inst.cineIdleTimer = setTimeout(function () {
        if (inst.cineUi && inst.cine.playing && !inst.cine.restoring) {
          inst.cineUi.classList.add('ca-cine-idle');
        }
      }, 2800);
    }
    var lastCinePoke = 0;
    inst.onCinePoke = function (e) {
      if (!inst.cine.active) return;
      var now = performance.now();
      if (e.type === 'pointermove' && now - lastCinePoke < 400) return;
      lastCinePoke = now;
      pokeCineUi();
    };
    window.addEventListener('pointermove', inst.onCinePoke);
    window.addEventListener('pointerdown', inst.onCinePoke);
    window.addEventListener('touchstart', inst.onCinePoke, { passive: true });
    inst.onCineKey = function (e) {
      if (!inst.cine.active) return;
      pokeCineUi();
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (document.querySelector('div[role="dialog"]')) return;
        exitCine();
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        toggleCinePlay();
      }
    };
    window.addEventListener('keydown', inst.onCineKey);

    function startCine() {
      var cine = inst.cine;
      if (cine.active || inst.dead) return;
      if (inst.music.open) {
        setMusicStatus('请先退出音乐体验，再进入 Cinematic Mode。');
        return;
      }
      finishRestoreInstant();
      ensureFreeDom();
      ensureCineDom();
      hideHint();
      cine.saved = { yaw: inst.yawT, pitch: inst.pitchT,
                     s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty,
                     mode: inst.modeTo, auto: inst.auto };
      cine.entryFrom = currentPose();
      cine.keys = cineKeys(cine.saved.yaw);
      cine.wasFree = inst.freeView;
      inst.customStage = false;   // cinematic centring supersedes the sheet pose
      cine.active = true;
      cine.playing = true;
      cine.restoring = false;
      cine.elapsed = 0;
      cine.stage = -1;
      cine.burstDone = false;
      cine.lastSparkle = 0;
      inst.dragging = false;
      inst.pointers = {};
      inst.gesture = null;
      document.body.classList.add('ca-cinematic');
      if (!cine.wasFree) {
        /* centre the stage once, exactly like Free Viewing entry;
           from Free Viewing the existing transform is kept as-is */
        var t = computeFreeTransform();
        inst.freeScale = t.k;
        requestAnimationFrame(function () {
          if (inst.cine.active && !inst.cine.wasFree) applyFreeTransform(t, 950);
        });
      }
      skyStart();
      setMode(CINE_STAGES[0].mode, { auto: true });  // temp palette, restored later
      syncCineUi();
      pokeCineUi();
      if (reduced) {
        clearInterval(inst.cineTimer);
        inst.cineTimer = setInterval(function () {
          if (inst.cine.active) draw(performance.now(), false);
        }, 50);
      }
    }
    function replayCine() {
      var cine = inst.cine;
      if (!cine.active) return;
      cine.restoring = false;
      cine.playing = true;
      cine.elapsed = 0;
      cine.stage = -1;
      cine.burstDone = false;
      cine.lastSparkle = 0;
      cine.entryFrom = currentPose();
      setMode(CINE_STAGES[0].mode, { auto: true });
      syncCineUi();
      pokeCineUi();
    }
    function toggleCinePlay() {
      var cine = inst.cine;
      if (!cine.active || cine.restoring) return;
      if (!cine.playing && cine.elapsed >= CINE_TOTAL) { replayCine(); return; }
      cine.playing = !cine.playing;
      syncCineUi();
      pokeCineUi();
    }
    function startRestore(dur) {
      var cine = inst.cine;
      if (!cine.active || cine.restoring) return;
      cine.restoring = true;
      cine.playing = false;
      cine.restoreFrom = currentPose();
      cine.restoreStart = performance.now();
      cine.restoreDur = dur;
      setMode(cine.saved.mode, { auto: true });
      inst.auto = cine.saved.auto;
      inst.autoDeadline = performance.now() + MODE_MS;
      syncPanel();
      if (inst.cineStageName) inst.cineStageName.textContent = 'Returning · 回到你的视角';
      syncCineUi();
      pokeCineUi();
    }
    function skipCine() { startRestore(650); }
    function exitCine() {
      var cine = inst.cine;
      if (!cine.active) return;
      if (cine.restoring) {           // second tap: leave right now
        applyPose(cine.saved);
        finishCine();
        return;
      }
      startRestore(650);
    }
    function finishCine() {
      var cine = inst.cine;
      cine.active = false;
      cine.playing = false;
      cine.restoring = false;
      inst.cineFx = { glow: 1, spiral: 1, star: 1, sky: 1, snow: 1, ring: 0,
                      speed: 1, litBase: 1, litSweep: -1 };
      document.body.classList.remove('ca-cinematic');
      clearTimeout(inst.cineIdleTimer);
      clearInterval(inst.cineTimer);
      inst.cineTimer = 0;
      if (inst.cineUi) inst.cineUi.classList.remove('ca-cine-idle');
      inst.skyFadeUntil = performance.now() + 1050;
      if (cine.wasFree) {
        /* back to Free Viewing with the saved angle; Auto Rotate
           resumes after a quiet spell if its switch is on */
        inst.autoResumeAt = performance.now() + 1500;
        pokeFreeUi();
      } else if (inst.custom.open && customSheetMode()) {
        inst.freeVw = 0; inst.freeVh = 0;
        applyCustomStage(900);   // back above the still-open sheet
        setTimeout(function () {
          if (!inst.dead && !inst.freeView && !inst.cine.active) resize();
        }, 980);
      } else {
        inst.freeScale = 1;
        inst.freeVw = 0; inst.freeVh = 0;
        container.style.transition = reduced ? 'none'
          : 'transform 900ms cubic-bezier(0.22,0.61,0.21,1)';
        container.style.transform = '';
        setTimeout(function () {
          if (!inst.dead && !inst.freeView && !inst.cine.active) resize();
        }, 980);
      }
      applyView();
      if (reduced) draw(performance.now(), true);
    }
    /* driven from the existing draw loop — no extra rAF */
    function cineTick(now, dt) {
      var cine = inst.cine;
      if (!cine.active) return;
      if (cine.restoring) {
        var rk = smooth((now - cine.restoreStart) / cine.restoreDur);
        applyPose(mixPose(cine.restoreFrom, cine.saved, rk));
        inst.timeShift -= dt;   // particles settle while the camera returns
        if (rk >= 1) finishCine();
        return;
      }
      if (cine.playing && !document.hidden) cine.elapsed += dt;
      var stage = cineStageAt(cine.elapsed);
      inst.cineFx = cineFxAt(cine.elapsed, stage);
      /* particle clock: speed up in Orbit, freeze while paused */
      inst.timeShift += cine.playing ? dt * (inst.cineFx.speed - 1) : -dt;
      if (stage !== cine.stage) {
        cine.stage = stage;
        setMode(CINE_STAGES[stage].mode, { auto: true });
        if (inst.cineStageName) {
          inst.cineStageName.textContent =
            CINE_STAGES[stage].en + ' · ' + CINE_STAGES[stage].zh;
        }
        syncCineUi();
      }
      var pose = cinePoseAt(Math.min(cine.elapsed, CINE_TOTAL));
      if (cine.elapsed < 900) {   // ease in from wherever the user was
        pose = mixPose(cine.entryFrom, pose, smooth(cine.elapsed / 900));
      }
      applyPose(pose);
      if (cine.playing && !cine.burstDone && cine.elapsed >= 13550) {
        cine.burstDone = true;
        if (!reduced) {
          burst(0.5, 0.04, small ? 46 : 72, true);
          inst.ripples.push({ x: 0.5, y: 0.04, born: now, big: true });
        }
      }
      if (cine.playing && stage === 4 && !reduced &&
          now - cine.lastSparkle > 750 && inst.bursts.length < 200) {
        cine.lastSparkle = now;   // gentle gold fall for the Finale
        burst(rand(0.3, 0.7), rand(0.12, 0.55), 6, true, ['gold', 'warm', 'amber']);
      }
      if (inst.cineProgress) {
        inst.cineProgress.style.transform =
          'scaleX(' + Math.min(1, cine.elapsed / CINE_TOTAL) + ')';
      }
      if (inst.cineTime) inst.cineTime.textContent = fmtTime(cine.elapsed);
      if (cine.playing && cine.elapsed >= CINE_TOTAL) startRestore(950);
    }
    inst.startCine = startCine;
    inst.exitCine = exitCine;
    window.__caTreeCine = function (action) {
      if (action === 'play') startCine();
      else if (action === 'pause' || action === 'resume') toggleCinePlay();
      else if (action === 'replay') replayCine();
      else if (action === 'skip') skipCine();
      else if (action === 'exit') exitCine();
      var cine = inst.cine;
      return { active: cine.active, playing: cine.playing,
               restoring: cine.restoring, elapsed: Math.round(cine.elapsed),
               stage: cine.stage, wasFree: cine.wasFree };
    };

    /* ---------- Music Experience ----------
       Reactive / Performance analysis of the background source —
       the global Christmas playlist (PL, shared with the header
       music menu in every scene) or an imported local file —
       driving this same particle system.
       Taps read the app's own AudioContext (exposed through
       window.__caMusicControl by the bundle); local files play
       through a MediaElementSource in that same context and are
       never uploaded. The playlist itself outlives this scene:
       closing the panel or leaving only removes the analysis tap,
       the song keeps playing as background music.

   Tree Customizer (V2.3): live parameters over this same particle
   system — primary/secondary colours (custom sprites cross-faded
   with the light-show palette, so modes keep their character and
   never fight the customiser for a property), density (a particle
   pool built once at the device cap, drawn subset eased), size,
   brightness, flow speed, spiral colour/brightness/speed, star
   colour/glow, sparkle frequency, four atmospheres, four full
   presets, harmonious Randomize, and named saves in localStorage
   (parameters only; current look survives refresh). Every value
   eases current->target in the draw loop, so sliders, presets and
   randomise never rebuild the tree or flash. Multipliers compose
   with light-show, music and cinematic factors instead of
   replacing them; Free Viewing / Cinematic hide the panel and
   keep the custom look. */
    var MUSIC_PHASE_LABEL = { idle: '待机', opening: 'Opening · 柔和点亮',
      build: 'Build-up · 逐渐活跃', peak: 'Peak · 金色绽放',
      release: 'Release · 缓缓收敛', finale: 'Finale · 稳定展示' };
    var MUSIC_PHASE_ENV = { idle: 0, opening: 0.58, build: 0.92,
      peak: 1.38, release: 0.72, finale: 0.86 };
    var MUSIC_PHASE_MODE = { opening: 2, build: 0, peak: 3, release: 1, finale: 2 };

    function setMusicStatus(msg, isError) {
      inst.music.status = msg || '';
      inst.music.error = isError ? (msg || '') : '';
      syncMusicUi();
    }
    function playlistTrack() { return PL.track(); }
    function fileAudio() {   // the <audio> behind local / playlist sources
      var m = inst.music;
      return m.source === 'local' ? m.localAudio : PL.audio;
    }
    function musicPlaying() {
      var m = inst.music;
      if (m.source === 'local') {
        return !!(m.localAudio && m.localReady && !m.localAudio.paused && !m.localEnded);
      }
      return PL.playing();
    }
    function musicDuration() {
      var m = inst.music;
      if (m.source === 'local') {
        return m.localAudio && isFinite(m.localAudio.duration) ? m.localAudio.duration : 0;
      }
      return PL.duration();
    }
    function musicTimeSec() {
      var m = inst.music;
      if (m.source === 'local') return m.localAudio ? m.localAudio.currentTime || 0 : 0;
      return PL.time();
    }
    function musicProgress() {
      var d = musicDuration();
      return d > 0 ? Math.max(0, Math.min(1, musicTimeSec() / d)) : 0;
    }

    function ensureMusicPanel() {
      var m = inst.music;
      if (m.panel) return m.panel;
      var panel = document.createElement('div');
      panel.className = 'ca-music-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', '音乐体验 Music Experience');
      panel.hidden = true;
      panel.innerHTML =
        '<div class="ca-music-head">' +
          '<div class="ca-music-title"><div class="ca-music-kicker">Music Experience</div>' +
          '<div class="ca-music-name">音乐律动 · 圣诞树</div></div>' +
          '<span class="ca-music-phase" data-music="phase">待机</span>' +
          '<button type="button" class="ca-music-icon" data-music="collapse" ' +
            'aria-label="折叠音乐面板" aria-expanded="true">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>' +
          '<button type="button" class="ca-music-icon" data-music="exit" aria-label="退出音乐体验">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>' +
        '<div class="ca-music-body">' +
          '<div class="ca-music-seg" role="group" aria-label="音乐模式">' +
            '<button type="button" data-music-mode="off" aria-pressed="false">关闭</button>' +
            '<button type="button" data-music-mode="reactive" aria-pressed="true">Reactive 律动</button>' +
            '<button type="button" data-music-mode="performance" aria-pressed="false">Performance 演出</button>' +
          '</div>' +
          '<div class="ca-music-seg ca-music-source" role="group" aria-label="音乐来源">' +
            '<button type="button" data-music-source="playlist" aria-pressed="true">圣诞歌单</button>' +
            '<button type="button" data-music-source="local" aria-pressed="false">本地音乐</button>' +
            '<button type="button" class="ca-music-import" data-music="import">导入文件</button>' +
          '</div>' +
          '<div class="ca-music-list" data-music="list" role="group" ' +
            'aria-label="圣诞歌单，四首循环播放"></div>' +
          '<input type="file" data-music="file" accept="audio/*,.mp3,.wav,.ogg,.oga,.m4a,.aac,.flac" hidden>' +
          '<div class="ca-music-track" data-music="track">圣诞歌单</div>' +
          '<div class="ca-music-status" data-music="status" role="status" aria-live="polite"></div>' +
          '<div class="ca-music-progress">' +
            '<input type="range" data-music="progress" min="0" max="1000" value="0" aria-label="播放进度">' +
            '<span class="ca-music-time" data-music="time">0:00 / 0:13</span>' +
          '</div>' +
          '<div class="ca-music-controls">' +
            '<button type="button" class="ca-music-icon ca-music-step" data-music="prev" aria-label="上一首">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
              '<path d="M6 5h2.4v14H6zM20 5.5v13L9.5 12z"/></svg></button>' +
            '<button type="button" class="ca-music-play" data-music="play" aria-label="播放音乐"></button>' +
            '<button type="button" class="ca-music-icon ca-music-step" data-music="next" aria-label="下一首">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
              '<path d="M15.6 5H18v14h-2.4zM4 5.5v13L14.5 12z"/></svg></button>' +
            '<button type="button" class="ca-music-icon" data-music="mute" aria-label="静音" aria-pressed="false"></button>' +
            '<span class="ca-music-vol-label">音量</span>' +
            '<input type="range" data-music="volume" min="0" max="100" value="70" aria-label="音乐音量">' +
          '</div>' +
          '<div class="ca-music-meters" aria-hidden="true">' +
            '<div class="ca-music-meter" data-band="bass"><span>Bass 低频</span><i><b></b></i></div>' +
            '<div class="ca-music-meter" data-band="mid"><span>Mid 中频</span><i><b></b></i></div>' +
            '<div class="ca-music-meter" data-band="treble"><span>Treble 高频</span><i><b></b></i></div>' +
          '</div>' +
          '<div class="ca-music-note">圣诞歌单四首循环播放，点歌名可直接切歌，' +
          '右上角的音乐按钮里也能选歌；本地文件只在本机浏览器播放，不会上传。' +
          '退出音乐体验后视角与灯光会恢复，音乐会继续播放。</div>' +
        '</div>';
      document.body.appendChild(panel);
      m.panel = panel;
      m.el = {
        phase: panel.querySelector('[data-music="phase"]'),
        collapse: panel.querySelector('[data-music="collapse"]'),
        exit: panel.querySelector('[data-music="exit"]'),
        modeBtns: panel.querySelectorAll('[data-music-mode]'),
        sourceBtns: panel.querySelectorAll('[data-music-source]'),
        importBtn: panel.querySelector('[data-music="import"]'),
        list: panel.querySelector('[data-music="list"]'),
        prev: panel.querySelector('[data-music="prev"]'),
        next: panel.querySelector('[data-music="next"]'),
        file: panel.querySelector('[data-music="file"]'),
        track: panel.querySelector('[data-music="track"]'),
        status: panel.querySelector('[data-music="status"]'),
        progress: panel.querySelector('[data-music="progress"]'),
        time: panel.querySelector('[data-music="time"]'),
        play: panel.querySelector('[data-music="play"]'),
        mute: panel.querySelector('[data-music="mute"]'),
        volume: panel.querySelector('[data-music="volume"]'),
        meters: { bass: panel.querySelector('[data-band="bass"] b'),
                  mid: panel.querySelector('[data-band="mid"] b'),
                  treble: panel.querySelector('[data-band="treble"] b') }
      };
      m.el.collapse.addEventListener('click', function () {
        m.collapsed = !m.collapsed;
        panel.classList.toggle('ca-collapsed', m.collapsed);
        m.el.collapse.setAttribute('aria-expanded', m.collapsed ? 'false' : 'true');
        m.el.collapse.setAttribute('aria-label', m.collapsed ? '展开音乐面板' : '折叠音乐面板');
        if (!inst.freeView && !inst.cine.active) resize();
      });
      m.el.exit.addEventListener('click', function () { closeMusic(); });
      Array.prototype.forEach.call(m.el.modeBtns, function (b) {
        b.addEventListener('click', function () { setMusicMode(b.getAttribute('data-music-mode')); });
      });
      Array.prototype.forEach.call(m.el.sourceBtns, function (b) {
        b.addEventListener('click', function () {
          var src = b.getAttribute('data-music-source');
          if (src === 'local' && !m.localReady) { m.el.file.click(); return; }
          setMusicSource(src);
        });
      });
      m.el.importBtn.addEventListener('click', function () { m.el.file.click(); });
      m.el.file.addEventListener('change', function () {
        var f = m.el.file.files && m.el.file.files[0];
        m.el.file.value = '';
        if (f) importLocalFile(f);
      });
      /* playlist rows: tap a song to play it now, list loops 1->4->1 */
      m.el.rows = PLAYLIST.map(function (t, i) {
        var row = document.createElement('button');
        row.type = 'button';
        row.className = 'ca-music-row';
        row.setAttribute('aria-current', 'false');
        row.setAttribute('aria-label', '播放第' + (i + 1) + '首 ' + t.title + '，' + t.artist);
        row.innerHTML = '<span class="ca-music-row-num">' + (i + 1) + '</span>' +
          '<span class="ca-music-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="ca-music-row-main"><span class="ca-music-row-title"></span>' +
          '<span class="ca-music-row-artist"></span></span>' +
          '<span class="ca-music-row-dur">' + fmtClock(t.dur) + '</span>';
        row.querySelector('.ca-music-row-title').textContent = t.title;
        row.querySelector('.ca-music-row-artist').textContent = t.artist;
        row.addEventListener('click', function () { selectPlaylistTrack(i); });
        m.el.list.appendChild(row);
        return row;
      });
      m.el.prev.addEventListener('click', function () { playlistStep(-1); });
      m.el.next.addEventListener('click', function () { playlistStep(1); });
      m.el.play.addEventListener('click', function () { toggleMusicPlay(); });
      m.el.mute.addEventListener('click', function () { toggleMusicMute(); });
      m.el.progress.addEventListener('pointerdown', function () { m.scrubbing = true; });
      m.el.progress.addEventListener('focus', function () { m.scrubbing = true; });
      m.el.progress.addEventListener('blur', function () { m.scrubbing = false; });
      m.onWindowPointerUp = function () { m.scrubbing = false; m.volScrubbing = false; };
      window.addEventListener('pointerup', m.onWindowPointerUp);
      m.el.progress.addEventListener('input', function () {
        var frac = Number(m.el.progress.value) / 1000;
        m.el.time.textContent = fmtClock(frac * musicDuration()) + ' / ' + fmtClock(musicDuration());
      });
      m.el.progress.addEventListener('change', function () {
        seekMusic(Number(m.el.progress.value) / 1000);
        m.scrubbing = false;
      });
      m.el.volume.addEventListener('pointerdown', function () { m.volScrubbing = true; });
      m.el.volume.addEventListener('focus', function () { m.volScrubbing = true; });
      m.el.volume.addEventListener('blur', function () { m.volScrubbing = false; });
      m.el.volume.addEventListener('input', function () {
        setMusicVolume(Number(m.el.volume.value) / 100);
      });
      return panel;
    }

    function syncMusicUi() {
      var m = inst.music;
      if (!m.panel || !m.el) return;
      Array.prototype.forEach.call(m.el.modeBtns, function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-music-mode') === m.mode ? 'true' : 'false');
      });
      Array.prototype.forEach.call(m.el.sourceBtns, function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-music-source') === m.source ? 'true' : 'false');
      });
      m.el.phase.textContent = m.mode === 'performance'
        ? (MUSIC_PHASE_LABEL[m.phase] || 'Performance')
        : (m.mode === 'reactive' ? 'Reactive · 律动中' : '待机');
      m.panel.classList.toggle('ca-music-playlist', m.source === 'playlist');
      m.panel.classList.toggle('ca-music-playing', musicPlaying());
      if (m.el.list) m.el.list.hidden = m.source !== 'playlist';
      if (m.el.rows) {
        m.el.rows.forEach(function (row, i) {
          row.setAttribute('aria-current', i === PL.index ? 'true' : 'false');
        });
      }
      m.el.track.textContent = m.source === 'local'
        ? (m.localName || '本地音乐 · 尚未导入')
        : '圣诞歌单 · ' + (PL.index + 1) + '/' + PLAYLIST.length +
          ' 《' + playlistTrack().title + '》— ' + playlistTrack().artist;
      m.el.track.title = m.el.track.textContent;
      m.el.status.textContent = m.error || m.status || '';
      m.el.status.classList.toggle('ca-music-error', !!m.error);
      var playing = musicPlaying();
      m.el.play.innerHTML = playing
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><span>暂停</span>'
        : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="M7 4.5v15l13-7.5z"/></svg><span>' +
          (m.source === 'local' && m.localEnded ? '重播' : '播放') + '</span>';
      m.el.play.setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
      var muted = m.source === 'local' ? m.localMuted : !!bridgeState().muted;
      m.el.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
      m.el.mute.setAttribute('aria-label', muted ? '取消静音' : '静音');
      m.el.mute.innerHTML = muted
        ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M16 9l5 6M21 9l-5 6"/></svg>'
        : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>';
      if (!m.scrubbing) {
        m.el.progress.value = String(Math.round(musicProgress() * 1000));
        m.el.time.textContent = fmtClock(musicTimeSec()) + ' / ' + fmtClock(musicDuration());
      }
      if (!m.volScrubbing) {
        var vol = m.source === 'local' ? m.localVolume : bridgeState().volume;
        m.el.volume.value = String(Math.round(Math.max(0, Math.min(1, vol)) * 100));
      }
      m.el.meters.bass.style.transform = 'scaleX(' + m.levels.bass.toFixed(3) + ')';
      m.el.meters.mid.style.transform = 'scaleX(' + m.levels.mid.toFixed(3) + ')';
      m.el.meters.treble.style.transform = 'scaleX(' + m.levels.treble.toFixed(3) + ')';
    }

    /* --- audio graph: one context, one analyser, taps per source --- */
    function ensureAudio() {
      var m = inst.music;
      var b = musicBridge();
      if (b && b.engine && b.engine.ensure) {
        var ctx = b.engine.ensure();
        if (ctx) { m.ctx = ctx; m.ownCtx = false; return ctx; }
      }
      if (m.ctx && m.ownCtx) {
        if (m.ctx.state === 'suspended') m.ctx.resume();
        return m.ctx;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        m.ctx = new AC();
        m.ownCtx = true;
        if (m.ctx.state === 'suspended') m.ctx.resume();
        return m.ctx;
      } catch (e) { return null; }
    }
    function ensureAnalyser() {
      var m = inst.music;
      var ctx = ensureAudio();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      }
      if (!m.analyser || m.analyser.context !== ctx) {
        m.analyser = ctx.createAnalyser();
        m.analyser.fftSize = small ? 1024 : 2048;
        m.analyser.smoothingTimeConstant = 0.72;
        m.analyser.minDecibels = -82;
        m.analyser.maxDecibels = -16;
        m.freq = new Uint8Array(m.analyser.frequencyBinCount);
        m.wave = new Uint8Array(m.analyser.fftSize);
        m.localTap = false;
        PL.tap = false;
      }
      return m.analyser;
    }
    function setAnalysisConnected(on) {
      var m = inst.music;
      if (on && !ensureAnalyser()) return false;
      if (!m.analyser) return false;
      try {
        if (m.localSource) {
          if (on && !m.localTap) { m.localSource.connect(m.analyser); m.localTap = true; }
          if (!on && m.localTap) { m.localSource.disconnect(m.analyser); m.localTap = false; }
        }
      } catch (e) { /* tap already in the desired state */ }
      try {
        if (on && m.source === 'playlist' && !PL.sourceNode) PL.ensureChain();
        if (PL.sourceNode && PL.sourceNode.context === m.analyser.context) {
          if (on && !PL.tap) { PL.sourceNode.connect(m.analyser); PL.tap = true; }
          if (!on && PL.tap) { PL.sourceNode.disconnect(m.analyser); PL.tap = false; }
        }
      } catch (e) { /* tap already in the desired state */ }
      return true;
    }
    function ensureLocalChain() {
      var m = inst.music;
      if (!m.localAudio) return false;
      var ctx = ensureAudio();
      if (!ctx) return false;   // element still plays directly, no analysis
      ensureAnalyser();
      if (m.localSource && m.localSource.context !== ctx) {
        releaseLocalNodes();
        var fresh = document.createElement('audio');
        fresh.preload = 'auto';
        fresh.src = m.localUrl;
        bindLocalAudio(fresh);
        m.localAudio = fresh;
      }
      if (!m.localSource) {
        try {
          m.localSource = ctx.createMediaElementSource(m.localAudio);
          m.localGain = ctx.createGain();
          m.localGain.gain.value = m.localMuted ? 0 : m.localVolume;
          m.localSource.connect(m.localGain);
          m.localGain.connect(ctx.destination);
          m.localTap = false;
        } catch (e) {
          m.localSource = null; m.localGain = null;
          return false;
        }
      }
      if (m.open && m.mode !== 'off') setAnalysisConnected(true);
      return true;
    }
    function bindLocalAudio(audio) {
      audio.addEventListener('ended', function () {
        var m = inst.music;
        if (m.localAudio !== audio) return;
        m.localEnded = true;
        if (m.mode === 'performance') {
          m.phase = 'finale';
          m.phaseSince = performance.now();
          m.finaleUntil = performance.now() + 3400;
          setMode(MUSIC_PHASE_MODE.finale, { auto: true });
          setMusicStatus('演出进入 Finale，稍后恢复你的视角与灯光。');
        } else {
          setMusicStatus('本地音乐播放结束，点「重播」可以再听一遍。');
        }
        syncMusicUi();
      });
      audio.addEventListener('error', function () {
        var m = inst.music;
        if (m.localAudio !== audio || !m.localReady) return;
        setMusicStatus('这首本地音乐播放时出错了，请换一个文件再试。', true);
      });
    }
    function releaseLocalNodes() {
      var m = inst.music;
      try { if (m.localSource) m.localSource.disconnect(); } catch (e) {}
      try { if (m.localGain) m.localGain.disconnect(); } catch (e) {}
      m.localSource = null; m.localGain = null; m.localTap = false;
    }
    function releaseLocal() {
      var m = inst.music;
      if (m.localAudio) {
        try { m.localAudio.pause(); } catch (e) {}
        m.localAudio.removeAttribute('src');
        try { m.localAudio.load(); } catch (e) {}
      }
      releaseLocalNodes();
      if (m.localUrl) { URL.revokeObjectURL(m.localUrl); m.localUrl = null; }
      m.localAudio = null; m.localName = ''; m.localReady = false; m.localEnded = false;
    }

    /* --- Christmas playlist rows delegate to the global player
       (PL): same song/progress/volume as the header music menu --- */
    function selectPlaylistTrack(index) {
      var m = inst.music;
      if (m.source !== 'playlist') setMusicSource('playlist', { noPlay: true });
      PL.playTrack(index);
      if (m.mode !== 'off') setAnalysisConnected(true);
      setMusicStatus(m.mode === 'performance'
        ? '演出进行中，灯光与镜头跟随《' + playlistTrack().title + '》。'
        : '圣诞歌单循环播放中 · 第 ' + (PL.index + 1) + ' 首《' +
          playlistTrack().title + '》— ' + playlistTrack().artist);
      syncMusicUi();
    }
    function playlistStep(dir) {
      selectPlaylistTrack(PL.index + dir);
    }

    function playCurrent() {
      var m = inst.music;
      if (m.source === 'playlist') {
        PL.play();   // resumes the shared song
        if (m.mode !== 'off') setAnalysisConnected(true);
        setMusicStatus(m.mode === 'performance'
          ? '演出进行中，灯光与镜头跟随《' + playlistTrack().title + '》。'
          : '圣诞歌单循环播放中 · 第 ' + (PL.index + 1) + ' 首《' +
            playlistTrack().title + '》— ' + playlistTrack().artist);
        syncMusicUi();
        return true;
      }
      if (m.source === 'local') {
        if (!m.localReady || !m.localAudio) {
          setMusicStatus('先导入一首本地音乐，树就会跟着它律动。');
          if (m.el) m.el.file.click();
          return false;
        }
        ensureLocalChain();
        if (m.ctx && m.ctx.state === 'suspended') m.ctx.resume();
        m.localAudio.volume = m.localMuted ? 0 : m.localVolume;
        if (m.localEnded) { m.localAudio.currentTime = 0; m.localEnded = false; m.finaleUntil = 0; }
        var p = m.localAudio.play();
        if (p && p.catch) p.catch(function () {
          setMusicStatus('浏览器没能开始播放这首本地音乐，请再点一次播放。', true);
        });
        setMusicStatus(m.mode === 'performance' ? '演出进行中，灯光与镜头跟随音乐。'
          : '本地音乐播放中，粒子树正在响应它。');
        syncMusicUi();
        return true;
      }
      return false;
    }
    function pauseCurrent() {
      var m = inst.music;
      if (m.source === 'playlist') {
        PL.pause();
        setMusicStatus('歌单已暂停，粒子效果会平滑回到安静状态。');
      } else if (m.source === 'local') {
        if (m.localAudio) m.localAudio.pause();
        setMusicStatus('已暂停，粒子效果会平滑回到安静状态。');
      }
      syncMusicUi();
    }
    function toggleMusicPlay() {
      if (musicPlaying()) pauseCurrent(); else playCurrent();
    }
    function toggleMusicMute() {
      var m = inst.music;
      if (m.source === 'local') {
        m.localMuted = !m.localMuted;
        applyFileVolume();
      } else {
        /* playlist mute is the header mute */
        var b = musicBridge();
        if (b) b.setMuted(!bridgeState().muted);
        PL.applyVolume();
      }
      syncMusicUi();
    }
    /* local files keep their own volume/mute; the playlist uses
       the header slider (PL.applyVolume) */
    function applyFileVolume() {
      var m = inst.music;
      var v = m.localMuted ? 0 : m.localVolume;
      if (m.ctx && m.localGain) {
        m.localGain.gain.setTargetAtTime(v, m.ctx.currentTime, 0.04);
      }
      if (m.localAudio) m.localAudio.volume = v;
    }
    function setMusicVolume(v) {
      var m = inst.music;
      v = Math.max(0, Math.min(1, v));
      if (m.source === 'local') {
        m.localVolume = v;
        if (v > 0) m.localMuted = false;
        applyFileVolume();
      } else {
        var b = musicBridge();
        if (b) b.setVolume(v);   // also unmutes when v > 0
        PL.applyVolume();
      }
      syncMusicUi();
    }
    function seekMusic(frac) {
      var m = inst.music;
      frac = Math.max(0, Math.min(1, frac));
      if (m.source === 'playlist') {
        PL.seek(frac);
        m.finaleUntil = 0;
      } else if (m.source === 'local') {
        var audio = fileAudio();
        if (audio && musicDuration() > 0) {
          try { audio.currentTime = frac * musicDuration(); } catch (e) {}
          m.localEnded = false;
          m.finaleUntil = 0;
        }
      }
      syncMusicUi();
    }
    /* Switching source plays the new source and stops the other, so
       exactly one source ever sounds. Local is panel-only: entering
       it remembers whether the playlist was playing so closing the
       panel can resume it. */
    function setMusicSource(src, opts) {
      opts = opts || {};
      var m = inst.music;
      if (src !== 'local') src = 'playlist';   // only playlist / local exist
      if (src === m.source) { syncMusicUi(); return; }
      if (src === 'local' && !m.localReady) { if (m.el) m.el.file.click(); return; }
      if (src !== 'local' && m.localAudio) m.localAudio.pause();
      if (src === 'playlist') {
        m.source = 'playlist';
        if (!opts.noPlay) playCurrent();
      } else {
        m.bgWasPlaying = PL.playing();
        PL.pause();
        m.source = 'local';
        ensureLocalChain();
        if (!opts.noPlay) playCurrent();
      }
      if (m.mode !== 'off') setAnalysisConnected(true);
      /* playlist list changes the sheet height: refit the stage */
      if (!inst.freeView && !inst.cine.active) resize();
      syncMusicUi();
    }
    function importLocalFile(file) {
      var m = inst.music;
      ensureAudio();
      var url = URL.createObjectURL(file);
      var probe = document.createElement('audio');
      probe.preload = 'metadata';
      var done = false;
      var timer = setTimeout(function () { finish(false); }, 12000);
      function finish(ok) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        probe.removeAttribute('src');
        if (!ok) {
          URL.revokeObjectURL(url);
          setMusicStatus('无法解码「' + file.name + '」，请换 MP3、WAV、OGG 等浏览器支持的格式。', true);
          return;
        }
        m.bgWasPlaying = PL.playing();
        PL.pause();
        releaseLocal();               // old file's URL/nodes released here
        var audio = document.createElement('audio');
        audio.preload = 'auto';
        audio.src = url;
        bindLocalAudio(audio);
        m.localAudio = audio;
        m.localUrl = url;
        m.localName = file.name;
        m.localReady = true;
        m.localEnded = false;
        m.source = 'local';
        ensureLocalChain();
        if (m.pendingPerformance) {
          m.pendingPerformance = false;
          startPerformance();
        } else {
          playCurrent();
        }
        syncMusicUi();
      }
      probe.addEventListener('loadedmetadata', function () { finish(true); });
      probe.addEventListener('canplay', function () { finish(true); });
      probe.addEventListener('error', function () { finish(false); });
      probe.src = url;
      setMusicStatus('正在读取「' + file.name + '」…');
    }

    function startPoseRestore(dur, full) {
      var m = inst.music;
      if (!m.saved) return;
      m.restore = { from: currentPose(),
        to: { yaw: m.saved.yaw, pitch: m.saved.pitch, s: m.saved.s,
              tx: m.saved.tx, ty: m.saved.ty },
        start: performance.now(), dur: reduced ? 1 : dur, full: !!full };
    }
    function finishRestoreInstant() {
      var m = inst.music;
      if (!m.restore || !m.saved) { m.restore = null; return; }
      applyPose(m.restore.to);
      var full = m.restore.full;
      m.restore = null;
      if (full) m.saved = null;
      applyView();
    }
    function openMusic(fromBtn) {
      var m = inst.music;
      if (inst.dead) return false;
      if (inst.cine.active) return false;   // Cinematic owns light/camera
      if (m.open) { syncMusicUi(); return true; }
      finishRestoreInstant();
      ensureMusicPanel();
      hideHint();
      /* view + light + Auto Show are restored on exit; the music
         itself is background state shared with the header menu and
         is never rewound by entering/leaving the panel */
      m.saved = { yaw: inst.yawT, pitch: inst.pitchT,
                  s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty,
                  mode: inst.modeTo, auto: inst.auto };
      m.open = true;
      m.source = 'playlist';
      m.mode = 'off';
      m.phase = 'idle';
      m.collapsed = false;
      m.panel.classList.remove('ca-collapsed');
      m.panel.hidden = false;
      m.lastEntry = fromBtn || m.entryBtn;
      document.body.classList.add('ca-music-open');
      inst.auto = false;                    // Auto Show pauses, restored on exit
      syncPanel();
      var ctx = ensureAudio();
      if (!ctx) {
        setMusicStatus('此浏览器不支持 Web Audio，音乐可以播放，但树不会随之律动。', true);
      }
      setMusicMode('reactive');
      if (ctx && !musicPlaying()) {
        setMusicStatus('点「播放」，圣诞歌单响起，粒子树随之律动。');
      } else if (ctx) {
        setMusicStatus('圣诞歌单播放中，粒子树正在响应它。');
      }
      clearInterval(m.uiTimer);
      m.uiTimer = setInterval(function () {
        if (m.open) {
          PL.applyVolume();   // header slider/mute reach the playlist
        }
        syncMusicUi();
      }, 220);
      if (reduced) {
        clearInterval(m.stillTimer);
        m.stillTimer = setInterval(function () {
          if (m.open && (m.mode !== 'off' || m.restore)) draw(performance.now(), true);
        }, 130);
      }
      if (!inst.freeView) resize();         // stage refits above the sheet
      syncMusicUi();
      return true;
    }
    function closeMusic(opts) {
      opts = opts || {};
      var m = inst.music;
      if (!m.open && !m.saved) return;
      var saved = m.saved;
      var wasLocal = m.source === 'local';
      m.mode = 'off';
      m.phase = 'idle';
      m.pendingPerformance = false;
      m.open = false;
      document.body.classList.remove('ca-music-open');
      document.body.classList.remove('ca-music-performance');
      document.body.classList.remove('ca-music-reactive');
      if (m.panel) m.panel.hidden = true;
      clearInterval(m.uiTimer); m.uiTimer = 0;
      clearInterval(m.stillTimer); m.stillTimer = 0;
      setAnalysisConnected(false);
      releaseLocal();
      /* background music carries on: a playing playlist is left
         exactly as it is; only a local file (released above) hands
         back to the playlist it interrupted */
      if (wasLocal && m.bgWasPlaying) PL.play();
      m.bgWasPlaying = false;
      m.source = 'playlist';
      if (saved) {
        setMode(saved.mode, { auto: true });
        inst.auto = saved.auto;
        inst.autoDeadline = performance.now() + MODE_MS;
        syncPanel();
        if (opts.immediate) {
          applyPose({ yaw: saved.yaw, pitch: saved.pitch, s: saved.s,
                      tx: saved.tx, ty: saved.ty });
          m.restore = null;
          m.saved = null;
          applyView();
        } else {
          startPoseRestore(750, true);
        }
      }
      if (!inst.freeView && !inst.cine.active && !opts.fromDestroy) resize();
      if (reduced && !opts.fromDestroy) draw(performance.now(), true);
      if (!opts.fromDestroy && m.lastEntry && m.lastEntry.isConnected &&
          !inst.freeView) {
        try { m.lastEntry.focus({ preventScroll: true }); } catch (e) {}
      }
      syncMusicUi();
    }
    function startPerformance() {
      var m = inst.music;
      m.mode = 'performance';
      m.phase = 'opening';
      m.phaseTarget = 'opening';
      m.phaseSince = performance.now();
      m.phaseTargetSince = performance.now();
      m.perfStartedAt = performance.now();
      m.finaleUntil = 0;
      m.cameraHoldUntil = 0;
      document.body.classList.add('ca-music-performance');
      document.body.classList.remove('ca-music-reactive');
      setMode(MUSIC_PHASE_MODE.opening, { auto: true });
      setAnalysisConnected(true);
      if (m.source === 'local' && !m.localReady) {
        m.pendingPerformance = true;
        setMusicStatus('导入一首本地音乐，演出就会随它开始。');
        if (m.el) m.el.file.click();
      } else {
        playCurrent();
      }
      syncMusicUi();
    }
    function setMusicMode(mode) {
      var m = inst.music;
      if (!m.open || inst.cine.active) return;
      if (mode === m.mode) { syncMusicUi(); return; }
      var wasPerformance = m.mode === 'performance';
      if (mode === 'performance') { startPerformance(); return; }
      m.mode = mode;
      m.phase = 'idle';
      m.pendingPerformance = false;
      document.body.classList.remove('ca-music-performance');
      document.body.classList.toggle('ca-music-reactive', mode === 'reactive');
      if (wasPerformance && m.saved) {
        setMode(m.saved.mode, { auto: true });   // palette back to the user's
        startPoseRestore(700, false);            // camera back to the user's
      }
      if (mode === 'reactive') {
        setAnalysisConnected(true);
        setMusicStatus(musicPlaying()
          ? 'Reactive 律动中：拖动旋转、滚轮或双指缩放都可以继续用。'
          : 'Reactive 已开启，点「播放」后粒子树开始律动。');
      } else {
        setAnalysisConnected(false);
        setMusicStatus('音乐律动已关闭，树回到安静状态；音乐本身不受影响。');
      }
      syncMusicUi();
    }

    /* --- analysis: bands -> smoothed levels -> pulses --- */
    function bandPower(loHz, hiHz) {
      var m = inst.music;
      if (!m.analyser || !m.freq || !m.ctx) return 0;
      var binHz = m.ctx.sampleRate / m.analyser.fftSize;
      var lo = Math.max(1, Math.floor(loHz / binHz));
      var hi = Math.min(m.freq.length - 1, Math.ceil(hiHz / binHz));
      if (hi <= lo) return 0;
      var sum = 0, n = 0;
      for (var i = lo; i <= hi; i++) {
        var v = m.freq[i] / 255;
        sum += v * v; n++;
      }
      return Math.sqrt(sum / Math.max(1, n));
    }
    function smoothLevel(cur, raw, dt) {
      var tau = raw > cur ? 75 : 280;
      return cur + (raw - cur) * (1 - Math.exp(-dt / tau));
    }
    function analyseMusic(now, dt) {
      var m = inst.music;
      var playing = m.open && m.mode !== 'off' && musicPlaying();
      var raw = { bass: 0, mid: 0, treble: 0, energy: 0 };
      if (playing && m.analyser && !document.hidden) {
        m.analyser.getByteFrequencyData(m.freq);
        m.analyser.getByteTimeDomainData(m.wave);
        raw.bass = bandPower(20, 180);
        raw.mid = bandPower(180, 2600);
        raw.treble = bandPower(3800, 14000);
        var sum = 0;
        for (var i = 0; i < m.wave.length; i += 4) {
          var v = (m.wave[i] - 128) / 128;
          sum += v * v;
        }
        var rms = Math.sqrt(sum / Math.max(1, m.wave.length / 4));
        raw.energy = Math.min(1, rms * 3.4 + (raw.bass + raw.mid + raw.treble) * 0.12);
      }
      var bands = ['bass', 'mid', 'treble', 'energy'];
      for (var j = 0; j < bands.length; j++) {
        var key = bands[j];
        m.peaks[key] = Math.max(raw[key], m.peaks[key] * Math.exp(-dt / 6500), 0.16);
        var norm = Math.min(1, raw[key] / Math.max(0.16, m.peaks[key] * 0.92));
        if (raw[key] < 0.025) norm *= raw[key] / 0.025;   // silence gate
        m.levels[key] = smoothLevel(m.levels[key], playing ? norm : 0, dt);
      }
      m.energyLong += (m.levels.energy - m.energyLong) *
        (1 - Math.exp(-dt / 2600));
      /* beat / treble onsets against a rolling average */
      var metric = raw.bass * 0.65 + raw.energy * 0.35;
      if (playing && metric > m.beatAvg * 1.38 + 0.07 && metric > 0.16 &&
          now - m.lastBeatAt > 260) {
        m.lastBeatAt = now;
        m.beatPulse = 1;
        m.bassPulse = Math.max(m.bassPulse, Math.min(1, m.levels.bass + 0.35));
        if (!reduced && m.mode === 'performance' &&
            (m.phase === 'peak' || m.phase === 'build') &&
            now - m.lastBurstAt > 560 && inst.bursts.length < 230) {
          m.lastBurstAt = now;
          burst(rand(0.3, 0.7), rand(0.16, 0.52), small ? 14 : 22, true,
                ['gold', 'warm', 'amber']);
        }
      }
      m.beatAvg += (metric - m.beatAvg) * (1 - Math.exp(-dt / 1400));
      if (playing && raw.treble > (m.prevTreble || 0) * 1.55 + 0.05 &&
          raw.treble > 0.14 && now - m.lastTrebleAt > 340) {
        m.lastTrebleAt = now;
        m.treblePulse = 1;
        if (!reduced && now - m.lastBurstAt > 700 && inst.bursts.length < 230) {
          m.lastBurstAt = now;
          burst(0.5, 0.05, small ? 9 : 15, true, ['gold', 'warm', 'champagne']);
        }
      }
      m.prevTreble = raw.treble;
      m.bassPulse = Math.max(m.bassPulse * Math.exp(-dt / 240),
                             playing ? m.levels.bass * 0.82 : 0);
      m.beatPulse *= Math.exp(-dt / 300);
      m.treblePulse *= Math.exp(-dt / 260);
    }

    /* --- Performance phase: live energy + progress, with hysteresis.
       No claim of exact song-structure detection. --- */
    function updateMusicPhase(now) {
      var m = inst.music;
      if (m.mode !== 'performance') return;
      if (m.finaleUntil && now >= m.finaleUntil) {
        m.finaleUntil = 0;
        m.mode = 'off';
        m.phase = 'idle';
        document.body.classList.remove('ca-music-performance');
        if (m.saved) {
          setMode(m.saved.mode, { auto: true });
          startPoseRestore(800, false);
        }
        setAnalysisConnected(false);
        setMusicStatus('演出结束，已恢复你的视角与灯光。');
        syncMusicUi();
        return;
      }
      if (!musicPlaying()) return;      // paused: phase and camera hold
      var elapsed = now - m.perfStartedAt;
      var frac = musicProgress();
      var trend = m.levels.energy - m.energyLong;
      var target;
      if (m.localEnded || (m.source === 'local' && frac > 0.965)) target = 'finale';
      else if (elapsed < 4200 || frac < 0.06) target = 'opening';
      else if (m.energyLong > 0.62 && m.levels.bass > 0.45) target = 'peak';
      else if (m.phase === 'peak' && m.energyLong > 0.5) target = 'peak';
      else if (trend < -0.1 && m.energyLong < 0.46 && elapsed > 9000) target = 'release';
      else if (m.source !== 'local' && frac > 0.93) target = 'release';
      else target = 'build';
      if (target !== m.phaseTarget) {
        m.phaseTarget = target;
        m.phaseTargetSince = now;
      }
      var dwell = m.phase === 'peak' ? 2600 : 750;
      if (target !== m.phase && now - m.phaseTargetSince > 650 &&
          now - m.phaseSince > dwell) {
        m.phase = target;
        m.phaseSince = now;
        if (MUSIC_PHASE_MODE[target] !== undefined) {
          setMode(MUSIC_PHASE_MODE[target], { auto: true });
        }
        syncMusicUi();
      }
    }
    function musicCameraTick(now, dt) {
      var m = inst.music;
      if (m.mode !== 'performance' || reduced || !musicPlaying()) return;
      if (inst.dragging || now < m.cameraHoldUntil || document.hidden) return;
      var env = MUSIC_PHASE_ENV[m.phase] || 0.9;
      var yawSpeed = 0.018 + env * 0.045 + m.levels.energy * 0.02;
      inst.yawT += dt / 1000 * yawSpeed;
      var pitchTarget = m.phase === 'peak' ? 0.13
        : m.phase === 'opening' ? 0.08
        : m.phase === 'release' ? 0.04
        : m.phase === 'finale' ? 0.02 : -0.02;
      pitchTarget += (m.levels.mid - 0.4) * 0.05;
      var k = 1 - Math.exp(-dt / 1400);
      inst.pitchT += (Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitchTarget)) - inst.pitchT) * k;
      var scaleTarget = (m.phase === 'peak' ? 1.12
        : m.phase === 'opening' ? 0.93
        : m.phase === 'build' ? 1.03 : 1.0) + m.bassPulse * 0.025;
      var s = inst.viewT.s + (scaleTarget - inst.viewT.s) * k;
      inst.viewT.s = Math.max(MIN_S, Math.min(MAX_S, s));
      if (inst.W && inst.H) {
        inst.viewT.tx += ((inst.W / 2) * (1 - inst.viewT.s) - inst.viewT.tx) * k;
        inst.viewT.ty += ((inst.H * 0.51) * (1 - inst.viewT.s) - inst.viewT.ty) * k;
        clampView(inst.viewT);
      }
    }
    function applyMusicFx(now, dt) {
      var m = inst.music;
      var fx = inst.musicFx;
      var active = m.open && m.mode !== 'off';
      var playing = active && musicPlaying();
      var amp = reduced ? 0.35 : 1;
      var env = m.mode === 'performance' ? (MUSIC_PHASE_ENV[m.phase] || 0.9) : 1;
      var strength = active ? amp * env : 0;
      var breath = playing
        ? (0.5 + 0.5 * Math.sin(now * 0.0011)) * (0.012 + m.levels.energy * 0.026) * amp
        : 0;
      fx.spread = strength * (m.bassPulse * 0.046 + m.levels.bass * 0.018 +
                              m.beatPulse * 0.012) + breath * 0.22;
      fx.glow = 1 + strength * (m.levels.bass * 0.11 + m.beatPulse * 0.16 +
                                m.levels.energy * 0.06 +
                                (m.mode === 'performance' ? (env - 1) * 0.12 : 0)) + breath;
      fx.flow = 1 + (playing ? strength * (m.levels.mid * 0.85 + m.beatPulse * 0.2) : 0);
      fx.spiralGlow = 1 + strength * (m.levels.mid * 0.3 + m.beatPulse * 0.34);
      fx.spiralSpeed = 1 + strength * m.levels.mid * 0.75;
      fx.star = 1 + strength * (m.levels.treble * 0.75 + m.treblePulse * 0.65 +
                                (m.mode === 'performance' && m.phase === 'peak' ? 0.25 : 0));
      fx.sparkle = strength * m.levels.treble;
      fx.beat = strength * m.beatPulse;
      fx.breath = breath;
      if (playing) inst.musicTimeShift += dt * (fx.flow - 1);
      if (m.open && m.el && now - (m.lastMeterAt || 0) > 80) {
        m.lastMeterAt = now;
        m.el.meters.bass.style.transform = 'scaleX(' + m.levels.bass.toFixed(3) + ')';
        m.el.meters.mid.style.transform = 'scaleX(' + m.levels.mid.toFixed(3) + ')';
        m.el.meters.treble.style.transform = 'scaleX(' + m.levels.treble.toFixed(3) + ')';
      }
    }
    /* driven from the existing draw loop — no extra rAF */
    function musicTick(now, dt) {
      var m = inst.music;
      if (dt > 28 && !document.hidden) {
        if (++m.slowFrames > 110) m.quality = 0.55;
      } else if (dt < 19 && m.slowFrames > 0) {
        if (--m.slowFrames === 0) m.quality = 1;
      }
      if (m.restore) {
        var rk = smooth((now - m.restore.start) / Math.max(1, m.restore.dur));
        applyPose(mixPose(m.restore.from, m.restore.to, rk));
        applyView();
        if (rk >= 1) {
          var full = m.restore.full;
          m.restore = null;
          if (full) m.saved = null;
        }
      }
      var interval = (reduced ? 100 : small ? 50 : 33) / m.quality;
      if (now - m.lastAnalysisAt >= interval) {
        var adt = Math.min(140, Math.max(8, now - (m.lastAnalysisAt || now - interval)));
        m.lastAnalysisAt = now;
        analyseMusic(now, adt);
      } else if (!m.open || m.mode === 'off') {
        analyseMusic(now, Math.min(50, Math.max(1, dt)));  // decay to neutral
      }
      updateMusicPhase(now);
      musicCameraTick(now, Math.min(50, Math.max(0, dt)));
      applyMusicFx(now, Math.min(50, Math.max(0, dt)));
    }
    inst.openMusic = openMusic;
    inst.closeMusic = closeMusic;
    window.__caTreeMusic = function (action, arg) {
      if (action === 'open') openMusic();
      else if (action === 'close') closeMusic();
      else if (action === 'mode') setMusicMode(arg);
      else if (action === 'source') setMusicSource(arg);
      else if (action === 'play') playCurrent();
      else if (action === 'pause') pauseCurrent();
      else if (action === 'next') playlistStep(1);
      else if (action === 'prev') playlistStep(-1);
      else if (action === 'track') selectPlaylistTrack(Number(arg) || 0);
      var m = inst.music;
      return { open: m.open, mode: m.mode, source: m.source, phase: m.phase,
               playing: musicPlaying(),
               track: m.source === 'local' ? m.localName
                 : playlistTrack().title + ' — ' + playlistTrack().artist,
               playlistIndex: PL.index, playlistLength: PLAYLIST.length,
               progress: +musicProgress().toFixed(3),
               levels: { bass: +m.levels.bass.toFixed(3), mid: +m.levels.mid.toFixed(3),
                         treble: +m.levels.treble.toFixed(3),
                         energy: +m.levels.energy.toFixed(3) },
               fx: { spread: +inst.musicFx.spread.toFixed(4),
                     glow: +inst.musicFx.glow.toFixed(3),
                     star: +inst.musicFx.star.toFixed(3) },
               status: m.error || m.status };
    };

    /* shared-state wiring: song changes (including the loop turn
       and header-menu picks) update the panel and restart the
       Performance arc per song; the header menu starting the
       playlist moves the panel with it, pausing a local file if
       one was playing */
    function onPlaylistEvent(ev) {
      var m = inst.music;
      if (ev === 'track' && m.open && m.source === 'playlist') {
        if (m.mode === 'performance') {
          m.perfStartedAt = performance.now();
          m.finaleUntil = 0;
        }
        if (!PL.error) {
          setMusicStatus(m.mode === 'performance'
            ? '演出进行中，灯光与镜头跟随《' + playlistTrack().title + '》。'
            : '圣诞歌单循环播放中 · 第 ' + (PL.index + 1) + ' 首《' +
              playlistTrack().title + '》— ' + playlistTrack().artist);
        }
      }
      if (ev === 'error' && m.open && m.source === 'playlist' && PL.error) {
        setMusicStatus(PL.error, true);
      }
      syncMusicUi();
    }
    inst.onPlaylistEvent = onPlaylistEvent;
    PL.subscribe(onPlaylistEvent);
    window.__caTreeMusicHook = function () {
      var m = inst.music;
      if (!m.open || m.source === 'playlist') return;
      if (m.source === 'local' && m.localAudio) m.localAudio.pause();
      m.source = 'playlist';
      if (m.mode !== 'off') setAnalysisConnected(true);
      if (!inst.freeView && !inst.cine.active) resize();
      syncMusicUi();
    };

    var musicBtn = document.createElement('button');
    musicBtn.type = 'button';
    musicBtn.className = 'ca-stage-ctl';
    musicBtn.setAttribute('data-ca-music-btn', '1');
    musicBtn.setAttribute('aria-label', '音乐体验 Music Experience');
    musicBtn.title = 'Music Experience · 音乐律动';
    musicBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>' +
      '<span>Music</span>';
    musicBtn.style.cssText = 'position:absolute;left:10px;top:94px;z-index:20;height:34px;' +
      'display:flex;align-items:center;gap:6px;padding:0 13px;border-radius:999px;' +
      'background:rgba(16,27,50,0.62);border:1px solid rgba(213,180,106,0.4);color:#f0d896;' +
      'font-size:12px;letter-spacing:0.08em;backdrop-filter:blur(10px);' +
      '-webkit-backdrop-filter:blur(10px);cursor:pointer;' +
      'transition:opacity 0.5s ease,visibility 0s linear 0s,transform 0.15s ease;';
    musicBtn.addEventListener('mouseenter', function () { musicBtn.style.transform = 'scale(1.06)'; });
    musicBtn.addEventListener('mouseleave', function () { musicBtn.style.transform = ''; });
    musicBtn.addEventListener('click', function () { openMusic(musicBtn); });
    container.appendChild(musicBtn);
    inst.music.entryBtn = musicBtn;
    inst.onMusicKey = function (e) {
      if (!inst.music.open) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (document.querySelector('div[role="dialog"]')) return;
        e.preventDefault();
        closeMusic();
      }
    };
    window.addEventListener('keydown', inst.onMusicKey);


    /* ---------- Tree Customizer panel ----------
       Live parameters over the existing particle system (see CUSTOM
       state above): preset gallery, tree appearance, light design,
       atmospheres, harmonious Randomize, named local saves. The
       panel only writes CUSTOM.target; the draw loop eases the
       rendered values toward it, so nothing rebuilds or flashes.
       Desktop floats left with the tree centre-stage; phones get a
       collapsible bottom sheet and the stage refits above it. */
    var CUSTOM_SWATCHES = {
      primary: ['#1f7a4d', '#2f9e63', '#18be8c', '#2fa8c8',
                '#3a6bd5', '#5b4bc4', '#c44b7a', '#d64541'],
      secondary: ['#f2c96d', '#ffd98a', '#fff1cf', '#ffb3c8',
                  '#a8dcff', '#b8f0d0', '#ff9d6c', '#e8e4ff'],
      spiralColor: ['#f2c96d', '#ffd98a', '#fff1cf', '#ffb3c8',
                    '#a8dcff', '#b18cff', '#7ee0ff', '#ff9d6c'],
      starColor: ['#ffd98a', '#fff1cf', '#ffffff', '#ffe29a',
                  '#cfe8ff', '#ffd3e8', '#d8ffe8', '#e8e4ff']
    };
    var CUSTOM_SLIDERS = [
      { key: 'density', zh: '粒子密度', en: 'Density', sec: 'appearance',
        min: 0.4, max: inst.densityCap, step: 0.01 },
      { key: 'size', zh: '粒子大小', en: 'Particle Size', sec: 'appearance',
        min: 0.5, max: 1.8, step: 0.01 },
      { key: 'brightness', zh: '树体亮度', en: 'Brightness', sec: 'appearance',
        min: 0.4, max: 1.8, step: 0.01 },
      { key: 'flow', zh: '流动速度', en: 'Flow Speed', sec: 'appearance',
        min: 0.1, max: 2.5, step: 0.01 },
      { key: 'spiralBright', zh: '光带亮度', en: 'Spiral Glow', sec: 'light',
        min: 0.2, max: 2, step: 0.01 },
      { key: 'spiralSpeed', zh: '光带速度', en: 'Spiral Speed', sec: 'light',
        min: 0.1, max: 2.5, step: 0.01 },
      { key: 'starGlow', zh: '星星发光', en: 'Star Glow', sec: 'light',
        min: 0.2, max: 2.2, step: 0.01 },
      { key: 'sparkle', zh: '闪烁频率', en: 'Sparkle', sec: 'light',
        min: 0.2, max: 2.5, step: 0.01 }
    ];
    var CUSTOM_COLOR_ROWS = [
      { key: 'primary', zh: '主色', en: 'Primary', sec: 'appearance' },
      { key: 'secondary', zh: '辅色', en: 'Secondary', sec: 'appearance' },
      { key: 'spiralColor', zh: '光带颜色', en: 'Spiral', sec: 'light' },
      { key: 'starColor', zh: '星星颜色', en: 'Star', sec: 'light' }
    ];
    function customStatus(msg) {
      inst.custom.status = msg || '';
      syncCustomUi();
    }
    function applyCustom(params, msg) {
      setCustomTarget(params);
      if (CUSTOM.target.density > inst.densityCap) {
        CUSTOM.target.density = inst.densityCap;   // device cap
      }
      if (msg) inst.custom.status = msg;
      syncCustomUi();
      if (reduced) draw(performance.now(), true);
    }
    function patchCustom(patch) {
      var next = {}, k;
      for (k in CUSTOM.target) next[k] = CUSTOM.target[k];
      for (k in patch) next[k] = patch[k];
      applyCustom(next);
    }
    function ensureCustomPanel() {
      var cu = inst.custom;
      if (cu.panel) return cu.panel;
      var panel = document.createElement('div');
      panel.className = 'ca-custom-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', '圣诞树定制 Tree Customizer');
      panel.hidden = true;
      panel.innerHTML =
        '<div class="ca-music-head">' +
          '<div class="ca-music-title"><div class="ca-music-kicker">Tree Customizer</div>' +
          '<div class="ca-music-name">装扮你的圣诞树</div></div>' +
          '<button type="button" class="ca-music-icon" data-custom="collapse" ' +
            'aria-label="折叠定制面板" aria-expanded="true">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>' +
          '<button type="button" class="ca-music-icon" data-custom="exit" aria-label="关闭定制面板">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>' +
        '<div class="ca-custom-body">' +
          '<div class="ca-custom-sec">' +
            '<div class="ca-custom-sec-title"><b>预设画廊</b><span>Preset Gallery</span></div>' +
            '<div class="ca-custom-presets" data-custom="presets"></div>' +
          '</div>' +
          '<div class="ca-custom-sec" data-custom-sec="appearance">' +
            '<div class="ca-custom-sec-title"><b>树体外观</b><span>Tree Appearance</span></div>' +
          '</div>' +
          '<div class="ca-custom-sec" data-custom-sec="light">' +
            '<div class="ca-custom-sec-title"><b>灯光设计</b><span>Light Design</span></div>' +
          '</div>' +
          '<div class="ca-custom-sec">' +
            '<div class="ca-custom-sec-title"><b>氛围</b><span>Atmosphere</span></div>' +
            '<div class="ca-custom-atmo" data-custom="atmo"></div>' +
          '</div>' +
          '<div class="ca-custom-sec">' +
            '<div class="ca-custom-sec-title"><b>我的圣诞树</b><span>Save My Tree</span></div>' +
            '<div class="ca-custom-actions">' +
              '<button type="button" class="ca-custom-random" data-custom="random">✦ 随机搭配</button>' +
              '<button type="button" data-custom="reset">恢复默认</button>' +
            '</div>' +
            '<div class="ca-custom-save-row">' +
              '<input type="text" data-custom="save-name" maxlength="24" ' +
                'placeholder="给这棵树起个名字" aria-label="保存名称">' +
              '<button type="button" data-custom="save">保存</button>' +
            '</div>' +
            '<div class="ca-custom-saves" data-custom="saves"></div>' +
            '<div class="ca-custom-status" data-custom="status" role="status" aria-live="polite"></div>' +
            '<div class="ca-custom-note">搭配只保存在这台设备的浏览器里，刷新后还在；' +
            '灯光秀、音乐律动和电影模式会在你的搭配之上叠加。</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(panel);
      cu.panel = panel;
      var el = {
        collapse: panel.querySelector('[data-custom="collapse"]'),
        exit: panel.querySelector('[data-custom="exit"]'),
        presets: panel.querySelector('[data-custom="presets"]'),
        atmo: panel.querySelector('[data-custom="atmo"]'),
        random: panel.querySelector('[data-custom="random"]'),
        reset: panel.querySelector('[data-custom="reset"]'),
        saveName: panel.querySelector('[data-custom="save-name"]'),
        save: panel.querySelector('[data-custom="save"]'),
        saves: panel.querySelector('[data-custom="saves"]'),
        status: panel.querySelector('[data-custom="status"]'),
        sliders: {}, vals: {}, colors: {}, swatches: {}
      };
      cu.el = el;
      el.presetBtns = CUSTOM_PRESETS.map(function (preset) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ca-custom-preset';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', '应用预设 ' + preset.name + ' ' + preset.zh);
        b.innerHTML = '<span class="ca-dot" style="background:' + preset.dot + '"></span>' +
          '<span class="ca-custom-preset-main">' +
          '<span class="ca-custom-preset-name"></span>' +
          '<span class="ca-custom-preset-zh"></span></span>';
        b.querySelector('.ca-custom-preset-name').textContent = preset.name;
        b.querySelector('.ca-custom-preset-zh').textContent = preset.zh;
        b.addEventListener('click', function () {
          applyCustom(preset.params,
            '已应用 ' + preset.name + ' · ' + preset.zh + '，所有参数已同步。');
        });
        el.presets.appendChild(b);
        return b;
      });
      CUSTOM_COLOR_ROWS.forEach(function (row) {
        var sec = panel.querySelector('[data-custom-sec="' + row.sec + '"]');
        var div = document.createElement('div');
        div.className = 'ca-custom-row';
        div.innerHTML = '<div class="ca-custom-label"><b>' + row.zh + '</b>' +
          '<span>' + row.en + '</span></div>' +
          '<div class="ca-custom-swatches"></div>';
        var wrap = div.querySelector('.ca-custom-swatches');
        el.swatches[row.key] = CUSTOM_SWATCHES[row.key].map(function (hex) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'ca-custom-swatch';
          b.style.background = hex;
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-label', row.zh + '推荐色 ' + hex);
          b.addEventListener('click', function () {
            var patch = {}; patch[row.key] = hex; patchCustom(patch);
          });
          wrap.appendChild(b);
          return b;
        });
        var input = document.createElement('input');
        input.type = 'color';
        input.className = 'ca-custom-color';
        input.setAttribute('aria-label', row.zh + '颜色选择器');
        input.addEventListener('input', function () {
          var patch = {}; patch[row.key] = input.value; patchCustom(patch);
        });
        wrap.appendChild(input);
        el.colors[row.key] = input;
        sec.appendChild(div);
      });
      CUSTOM_SLIDERS.forEach(function (cfg) {
        var sec = panel.querySelector('[data-custom-sec="' + cfg.sec + '"]');
        var div = document.createElement('div');
        div.className = 'ca-custom-row';
        div.innerHTML = '<div class="ca-custom-label"><b>' + cfg.zh + '</b>' +
          '<span>' + cfg.en + '</span></div>' +
          '<input type="range" min="' + cfg.min + '" max="' + cfg.max +
          '" step="' + cfg.step + '" aria-label="' + cfg.zh + '">' +
          '<span class="ca-custom-val"></span>';
        var input = div.querySelector('input');
        input.addEventListener('input', function () {
          var patch = {}; patch[cfg.key] = Number(input.value);
          patchCustom(patch);
        });
        el.sliders[cfg.key] = input;
        el.vals[cfg.key] = div.querySelector('.ca-custom-val');
        sec.appendChild(div);
      });
      el.atmoBtns = Object.keys(ATMOSPHERES).map(function (key) {
        var a = ATMOSPHERES[key];
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', '氛围 ' + a.name + ' ' + a.zh);
        b.innerHTML = '<b></b><span></span>';
        b.querySelector('b').textContent = a.name;
        b.querySelector('span').textContent = a.zh;
        b.addEventListener('click', function () {
          patchCustom({ atmosphere: key });
          customStatus('氛围已切换为 ' + a.name + ' · ' + a.zh + '。');
        });
        el.atmo.appendChild(b);
        return b;
      });
      el.collapse.addEventListener('click', function () {
        cu.collapsed = !cu.collapsed;
        panel.classList.toggle('ca-collapsed', cu.collapsed);
        el.collapse.setAttribute('aria-expanded', cu.collapsed ? 'false' : 'true');
        el.collapse.setAttribute('aria-label',
          cu.collapsed ? '展开定制面板' : '折叠定制面板');
        if (customSheetMode()) applyCustomStage(550);
        else if (!inst.freeView && !inst.cine.active) resize();
      });
      el.exit.addEventListener('click', function () { closeCustom(); });
      el.random.addEventListener('click', function () {
        var next = randomCustomParams();
        if (next.primary === CUSTOM.target.primary) next = randomCustomParams();
        applyCustom(next, '✦ 随机搭配好了，不喜欢可以再点一次。');
      });
      el.reset.addEventListener('click', function () {
        applyCustom(CUSTOM_DEFAULT, '已恢复默认的圣诞树。');
      });
      el.save.addEventListener('click', function () { saveCustomTree(); });
      el.saveName.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') saveCustomTree();
      });
      el.saves.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        var idx = Number(b.getAttribute('data-save-index'));
        if (b.hasAttribute('data-save-load')) loadCustomTree(idx);
        else if (b.hasAttribute('data-save-del')) deleteCustomTree(idx);
      });
      return panel;
    }
    function saveCustomTree(nameArg) {
      var cu = inst.custom;
      var name = (nameArg || (cu.el && cu.el.saveName.value) || '').trim();
      if (!name) name = '我的圣诞树 ' + (CUSTOM.saves.length + 1);
      name = name.slice(0, 24);
      var existing = -1;
      CUSTOM.saves.forEach(function (sv, i) {
        if (sv.name === name) existing = i;
      });
      var entry = { name: name, params: sanitizeCustom(CUSTOM.target),
                    ts: Date.now() };
      if (existing >= 0) CUSTOM.saves[existing] = entry;
      else CUSTOM.saves.unshift(entry);
      CUSTOM.saves = CUSTOM.saves.slice(0, 12);
      persistCustom();
      if (cu.el) cu.el.saveName.value = '';
      customStatus('已保存「' + name + '」，下次打开还在。');
    }
    function loadCustomTree(idx) {
      var sv = CUSTOM.saves[idx];
      if (!sv) return;
      applyCustom(sv.params, '已加载「' + sv.name + '」。');
    }
    function deleteCustomTree(idx) {
      var sv = CUSTOM.saves[idx];
      if (!sv) return;
      CUSTOM.saves.splice(idx, 1);
      persistCustom();
      customStatus('已删除「' + sv.name + '」。');
    }
    function paramsMatch(a, b) {
      var k;
      for (k in CUSTOM_DEFAULT) {
        if (typeof CUSTOM_DEFAULT[k] === 'number') {
          if (Math.abs(a[k] - b[k]) > 0.005) return false;
        } else if (a[k] !== b[k]) return false;
      }
      return true;
    }
    function syncCustomUi() {
      var cu = inst.custom;
      if (!cu.panel || !cu.el) return;
      var el = cu.el, tgt = CUSTOM.target;
      CUSTOM_SLIDERS.forEach(function (cfg) {
        var input = el.sliders[cfg.key];
        if (document.activeElement !== input) input.value = String(tgt[cfg.key]);
        el.vals[cfg.key].textContent = Math.round(tgt[cfg.key] * 100) + '%';
      });
      CUSTOM_COLOR_ROWS.forEach(function (row) {
        if (document.activeElement !== el.colors[row.key]) {
          el.colors[row.key].value = tgt[row.key];
        }
        el.swatches[row.key].forEach(function (b, i) {
          b.setAttribute('aria-pressed',
            CUSTOM_SWATCHES[row.key][i] === tgt[row.key] ? 'true' : 'false');
        });
      });
      el.presetBtns.forEach(function (b, i) {
        b.setAttribute('aria-pressed',
          paramsMatch(tgt, CUSTOM_PRESETS[i].params) ? 'true' : 'false');
      });
      Object.keys(ATMOSPHERES).forEach(function (key, i) {
        el.atmoBtns[i].setAttribute('aria-pressed',
          tgt.atmosphere === key ? 'true' : 'false');
      });
      var sig = CUSTOM.saves.map(function (sv) {
        return sv.name + '@' + sv.ts;
      }).join('|');
      if (sig !== cu.savesSig) {
        cu.savesSig = sig;
        el.saves.innerHTML = '';
        CUSTOM.saves.forEach(function (sv, i) {
          var div = document.createElement('div');
          div.className = 'ca-custom-save';
          div.innerHTML = '<span class="ca-dot"></span>' +
            '<span class="ca-custom-save-name"></span>' +
            '<button type="button" data-save-load data-save-index="' + i +
              '" aria-label="加载保存的圣诞树">加载</button>' +
            '<button type="button" class="ca-custom-del" data-save-del ' +
              'data-save-index="' + i + '" aria-label="删除保存的圣诞树">删除</button>';
          div.querySelector('.ca-dot').style.background =
            'linear-gradient(135deg,' + sv.params.primary + ',' +
            sv.params.secondary + ')';
          div.querySelector('.ca-custom-save-name').textContent = sv.name;
          div.querySelector('[data-save-load]').setAttribute(
            'aria-label', '加载「' + sv.name + '」');
          div.querySelector('[data-save-del]').setAttribute(
            'aria-label', '删除「' + sv.name + '」');
          el.saves.appendChild(div);
        });
      }
      el.status.textContent = cu.status || '';
    }
    function openCustom() {
      var cu = inst.custom;
      if (inst.dead || inst.cine.active) return false;
      ensureCustomPanel();
      hideHint();
      cu.open = true;
      cu.collapsed = false;
      cu.panel.classList.remove('ca-collapsed');
      cu.panel.hidden = false;
      document.body.classList.add('ca-custom-open');
      if (customSheetMode()) {
        /* lift + shrink the stage above the sheet, title/panel/actions
           fade via body class — whole tree visible while tuning */
        requestAnimationFrame(function () {
          if (inst.custom.open) applyCustomStage(650);
        });
      } else if (!inst.freeView) resize();
      syncCustomUi();
      return true;
    }
    function closeCustom() {
      var cu = inst.custom;
      if (!cu.open) return;
      cu.open = false;
      if (cu.panel) cu.panel.hidden = true;
      document.body.classList.remove('ca-custom-open');
      if (inst.customStage) {
        clearCustomStage(650);
        /* refit only once the stage has eased back to its fitted box */
        setTimeout(function () {
          if (!inst.dead && !inst.freeView && !inst.cine.active &&
              !inst.customStage) resize();
        }, reduced ? 30 : 700);
      } else if (!inst.freeView && !inst.cine.active) resize();
      if (cu.entryBtn && cu.entryBtn.isConnected && !inst.freeView) {
        try { cu.entryBtn.focus({ preventScroll: true }); } catch (e) {}
      }
    }
    inst.openCustom = openCustom;
    inst.closeCustom = closeCustom;
    window.__caTreeCustom = function (action, arg) {
      if (action === 'open') openCustom();
      else if (action === 'close') closeCustom();
      else if (action === 'preset') {
        CUSTOM_PRESETS.forEach(function (preset) {
          if (preset.id === arg) applyCustom(preset.params);
        });
      } else if (action === 'random') applyCustom(randomCustomParams());
      else if (action === 'reset') applyCustom(CUSTOM_DEFAULT);
      else if (action === 'atmosphere') patchCustom({ atmosphere: arg });
      else if (action === 'save') saveCustomTree(arg);
      else if (action === 'load') loadCustomTree(Number(arg) || 0);
      else if (action === 'delete') deleteCustomTree(Number(arg) || 0);
      else if (action === 'set' && arg) patchCustom(arg);
      return { open: inst.custom.open, target: CUSTOM.target,
               saves: CUSTOM.saves.map(function (sv) { return sv.name; }),
               densityCap: inst.densityCap,
               cur: { density: +CUSTOM.cur.density.toFixed(3),
                      brightness: +CUSTOM.cur.brightness.toFixed(3) } };
    };
    var customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = 'ca-stage-ctl';
    customBtn.setAttribute('data-ca-custom-btn', '1');
    customBtn.setAttribute('aria-label', '装扮圣诞树 Tree Customizer');
    customBtn.title = 'Tree Customizer · 装扮圣诞树';
    customBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/>' +
      '<path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></svg>' +
      '<span>Customize</span>';
    customBtn.style.cssText = 'position:absolute;left:10px;top:136px;z-index:20;height:34px;' +
      'display:flex;align-items:center;gap:6px;padding:0 13px;border-radius:999px;' +
      'background:rgba(16,27,50,0.62);border:1px solid rgba(213,180,106,0.4);color:#f0d896;' +
      'font-size:12px;letter-spacing:0.08em;backdrop-filter:blur(10px);' +
      '-webkit-backdrop-filter:blur(10px);cursor:pointer;' +
      'transition:opacity 0.5s ease,visibility 0s linear 0s,transform 0.15s ease;';
    customBtn.addEventListener('mouseenter', function () { customBtn.style.transform = 'scale(1.06)'; });
    customBtn.addEventListener('mouseleave', function () { customBtn.style.transform = ''; });
    customBtn.addEventListener('click', function () {
      if (inst.custom.open) closeCustom(); else openCustom();
    });
    container.appendChild(customBtn);
    inst.custom.entryBtn = customBtn;
    inst.onCustomKey = function (e) {
      if (!inst.custom.open || inst.music.open) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (document.querySelector('div[role="dialog"]')) return;
        e.preventDefault();
        closeCustom();
      }
    };
    window.addEventListener('keydown', inst.onCustomKey);

    /* ---------- Light Show mode panel (flows under the stage) ---------- */
    function setMode(idx, opts) {
      opts = opts || {};
      if (inst.music.open && !opts.auto) {
        if (inst.music.mode === 'performance') return;
        if (inst.music.saved) {
          inst.music.saved.mode = idx;
          inst.music.saved.auto = false;
        }
      }
      if (idx === inst.modeTo && !opts.force) {
        if (!opts.auto && inst.auto) { inst.auto = false; syncPanel(); }
        return;
      }
      inst.modeFrom = inst.modeTo;
      inst.modeTo = idx;
      inst.modeBlendAt = performance.now();
      inst.modeSince = performance.now();
      inst.fwNext = 0;
      if (!opts.auto) inst.auto = false;   // manual pick stops Auto Show
      inst.autoElapsed = 0; inst.autoDeadline = performance.now() + MODE_MS;
      syncPanel();
      if (reduced) draw(performance.now(), true);
    }
    inst.setMode = setMode;
    function syncPanel() {
      for (var i = 0; i < inst.panelBtns.length; i++) {
        inst.panelBtns[i].setAttribute('aria-pressed', i === inst.modeTo ? 'true' : 'false');
      }
      if (inst.autoBtn) {
        inst.autoBtn.setAttribute('aria-pressed', inst.auto ? 'true' : 'false');
        inst.autoBtn.textContent = inst.auto ? '✦ Auto On' : 'Auto Show';
      }
      if (inst.descEl) inst.descEl.textContent = MODES[inst.modeTo].desc;
    }
    inst.syncPanel = syncPanel;
    function buildPanel() {
      var panel = document.createElement('div');
      panel.className = 'ca-light-panel';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', '圣诞灯光秀模式');
      var row = document.createElement('div');
      row.className = 'ca-light-row';
      inst.panelBtns = MODES.map(function (m, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ca-light-btn';
        b.setAttribute('aria-label', '灯光模式：' + m.name);
        b.setAttribute('aria-pressed', idx === inst.modeTo ? 'true' : 'false');
        b.innerHTML = '<span class="ca-dot" style="background:' + m.dot + '"></span>' +
          '<span class="ca-name-full">' + m.name + '</span>' +
          '<span class="ca-name-short">' + m.short + '</span>';
        b.addEventListener('click', function () { setMode(idx); });
        row.appendChild(b);
        return b;
      });
      var autoBtn = document.createElement('button');
      autoBtn.type = 'button';
      autoBtn.className = 'ca-light-btn ca-light-auto';
      autoBtn.setAttribute('aria-label', '自动轮播灯光模式 Auto Show');
      autoBtn.setAttribute('aria-pressed', 'false');
      autoBtn.textContent = 'Auto Show';
      autoBtn.addEventListener('click', function () {
        if (inst.music.open) return;   // restored on music exit
        inst.auto = !inst.auto;
        inst.autoElapsed = 0; inst.autoDeadline = performance.now() + MODE_MS;
        syncPanel();
        if (reduced && inst.auto) draw(performance.now(), true);
      });
      row.appendChild(autoBtn);
      inst.autoBtn = autoBtn;
      var desc = document.createElement('p');
      desc.className = 'ca-light-desc';
      desc.textContent = MODES[inst.modeTo].desc;
      inst.descEl = desc;
      panel.appendChild(row);
      panel.appendChild(desc);
      if (container.parentElement) container.parentElement.insertBefore(panel, container.nextSibling);
      inst.panel = panel;
      /* the app's own action row follows the panel: reclaim its big
         bottom padding so it can never slide under the fixed footer */
      var actions = panel.nextElementSibling;
      if (actions) actions.classList.add('ca-tree-actions');
      syncPanel();
      return panel;
    }
    inst.buildPanel = buildPanel;
    buildPanel();

    /* ---------- drag / pinch / wheel gestures ---------- */
    var prevCursor = container.style.cursor;
    var prevTouchAction = container.style.touchAction;
    container.style.cursor = 'grab';
    container.style.touchAction = 'none';   // we own pinch + drag; no browser zoom
    container.style.userSelect = 'none';
    container.style.webkitUserSelect = 'none';

    function containerPoint(clientX, clientY) {
      var r = container.getBoundingClientRect();
      /* free view scales the stage box; pointer maths stays in
         layout pixels so zoom centres and pinch pans feel identical */
      return { x: (clientX - r.left) / inst.freeScale,
               y: (clientY - r.top) / inst.freeScale };
    }
    function beginDragVisual() {
      inst.dragging = true;
      container.style.cursor = 'grabbing';
      document.body.style.cursor = 'grabbing';
      hideHint();
    }
    function endDragVisual() {
      inst.dragging = false;
      container.style.cursor = 'grab';
      document.body.style.cursor = '';
    }
    function zoomAt(pt, factor) {
      var t = inst.viewT;
      var s = Math.max(MIN_S, Math.min(MAX_S, t.s * factor));
      var bx = (pt.x - t.tx) / t.s, by = (pt.y - t.ty) / t.s; // base point under pointer
      t.s = s; t.tx = pt.x - s * bx; t.ty = pt.y - s * by;
      clampView(t);
      inst.resetting = false;
      if (reduced) { inst.view = { s: t.s, tx: t.tx, ty: t.ty }; applyView(); draw(performance.now(), true); }
      else applyView();
    }

    inst.onPointerDown = function (e) {
      if (inst.cine.active) return;   // cinematic owns the camera
      if (inst.music.restore) { inst.music.restore = null; if (!inst.music.open) inst.music.saved = null; }
      if (inst.music.mode === 'performance') {
        inst.music.cameraHoldUntil = performance.now() + 4000;
      }
      /* a fresh press means any pending drag-click suppression is stale:
         the click ending a drag always fires before the next pointerdown */
      inst.suppressClick = false;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('[data-ca-view-reset],[data-ca-free-btn],[data-ca-cine-btn],[data-ca-music-btn],[data-ca-custom-btn]')) return;
      inst.autoResumeAt = Infinity;   // manual control wins over Auto Rotate
      inst.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(inst.pointers);
      if (ids.length === 1) {
        inst.yawVel = 0; inst.pitchVel = 0;   // grabbing stops any inertia
        inst.gesture = { startX: e.clientX, startY: e.clientY,
          lastX: e.clientX, lastY: e.clientY, lastT: performance.now(),
          startTx: inst.viewT.tx, startTy: inst.viewT.ty,
          pan: !!e.shiftKey, dragging: false, pinch: false };
      } else if (ids.length === 2) {
        var p1 = inst.pointers[ids[0]], p2 = inst.pointers[ids[1]];
        inst.gesture = { pinch: true, dragging: true,
          d0: Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
          s0: inst.viewT.s, tx0: inst.viewT.tx, ty0: inst.viewT.ty,
          mid0: containerPoint((p1.x + p2.x) / 2, (p1.y + p2.y) / 2) };
        inst.view = { s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty };
        inst.yawVel = 0; inst.pitchVel = 0;
        beginDragVisual();
      }
      /* no preventDefault: a plain tap must still click ornaments / star */
    };
    inst.onPointerMove = function (e) {
      if (!inst.pointers[e.pointerId]) return;
      inst.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var g = inst.gesture;
      if (!g) return;
      var ids = Object.keys(inst.pointers);
      if (g.pinch && ids.length >= 2) {
        var p1 = inst.pointers[ids[0]], p2 = inst.pointers[ids[1]];
        var d = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
        var mid = containerPoint((p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
        var s = Math.max(MIN_S, Math.min(MAX_S, g.s0 * d / g.d0));
        var bx = (g.mid0.x - g.tx0) / g.s0, by = (g.mid0.y - g.ty0) / g.s0;
        inst.viewT = clampView({ s: s, tx: mid.x - s * bx, ty: mid.y - s * by });
        inst.view = { s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty };
        inst.resetting = false;
        applyView();
        if (reduced) draw(performance.now(), true);
      } else if (!g.pinch && ids.length === 1) {
        var dx = e.clientX - g.startX, dy = e.clientY - g.startY;
        if (!g.dragging && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
          g.dragging = true;
          g.lastX = e.clientX; g.lastY = e.clientY; g.lastT = performance.now();
          beginDragVisual();
        }
        if (g.dragging) {
          inst.resetting = false;
          if (g.pan) {                       // Shift+drag: move the tree
            inst.viewT.tx = g.startTx + dx / inst.freeScale;
            inst.viewT.ty = g.startTy + dy / inst.freeScale;
            clampView(inst.viewT);
            inst.view = { s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty };
          } else {                           // plain drag: orbit the tree
            var now = performance.now();
            var stepX = e.clientX - g.lastX, stepY = e.clientY - g.lastY;
            var stepDt = Math.max(1, now - g.lastT);
            inst.yawT += stepX * YAW_PER_PX;               // continuous 360°
            inst.pitchT = Math.max(-MAX_PITCH, Math.min(MAX_PITCH,
              inst.pitchT + stepY * PITCH_PER_PX));        // down = from above
            /* smoothed release velocity for a whisper of inertia */
            inst.yawVel = inst.yawVel * 0.7 + (stepX * YAW_PER_PX / stepDt) * 0.3;
            inst.pitchVel = inst.pitchVel * 0.7 + (stepY * PITCH_PER_PX / stepDt) * 0.3;
            g.lastX = e.clientX; g.lastY = e.clientY; g.lastT = now;
            if (reduced) { inst.yaw = inst.yawT; inst.pitch = inst.pitchT; }
          }
          applyView();
          if (reduced) draw(performance.now(), true);
        }
      }
    };
    inst.onPointerUp = function (e) {
      if (!inst.pointers[e.pointerId]) return;
      delete inst.pointers[e.pointerId];
      var g = inst.gesture;
      if (!g) return;
      var ids = Object.keys(inst.pointers);
      if (g.pinch && ids.length === 1) {
        /* one finger lifts: keep rotating with the other, no jump, no click */
        var p = inst.pointers[ids[0]];
        inst.gesture = { startX: p.x, startY: p.y, lastX: p.x, lastY: p.y,
          lastT: performance.now(), startTx: inst.viewT.tx, startTy: inst.viewT.ty,
          pan: false, dragging: true, pinch: false };
        return;
      }
      if (ids.length === 0) {
        if (g.dragging) {           // swallow the click this drag ends with
          inst.suppressClick = true;
          inst.suppressClickUntil = Date.now() + 250;
        }
        if (g.pinch || g.pan || reduced || performance.now() - (g.lastT || 0) > 90) {
          inst.yawVel = 0; inst.pitchVel = 0;   // held still before release: no fling
        }
        endDragVisual();
        inst.autoResumeAt = performance.now() + 4000; // quiet spell before Auto Rotate resumes
        inst.gesture = null;
      }
    };
    inst.onWheel = function (e) {
      if (inst.cine.active) { e.preventDefault(); return; }
      if (inst.music.restore) { inst.music.restore = null; if (!inst.music.open) inst.music.saved = null; }
      if (inst.music.mode === 'performance') {
        inst.music.cameraHoldUntil = performance.now() + 4000;
      }
      e.preventDefault();           // zoom the tree, never scroll/zoom the page
      var delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      if (e.ctrlKey) delta *= 2.2;  // trackpad pinch arrives as ctrl+wheel
      var factor = Math.max(0.82, Math.min(1.22, Math.exp(-delta * 0.0016)));
      hideHint();
      inst.autoResumeAt = performance.now() + 4000;
      zoomAt(containerPoint(e.clientX, e.clientY), factor);
    };
    container.addEventListener('pointerdown', inst.onPointerDown);
    container.addEventListener('wheel', inst.onWheel, { passive: false });
    window.addEventListener('pointermove', inst.onPointerMove);
    window.addEventListener('pointerup', inst.onPointerUp);
    window.addEventListener('pointercancel', inst.onPointerUp);

    /* Size the stage from window.innerHeight only (never visualViewport
       or dvh) so title + stage + mode panel + action row + footer fit
       without overlap. Aspect stays 400/560, so ornament % positions
       keep landing on the tree. */
    function fitStage() {
      if (inst.freeView || inst.cine.active || inst.customStage) return;  // never refit while transformed
      var parent = container.parentElement;
      if (!parent) return;
      var pw = parent.clientWidth - 32;            // wrapper px-4
      if (pw < 200) pw = parent.clientWidth;
      var vh = window.innerHeight;
      var top = container.getBoundingClientRect().top;
      var footer = document.querySelector('footer');
      var footerH = footer ? footer.getBoundingClientRect().height : 64;
      var panelH = inst.panel ? inst.panel.offsetHeight + 10 : 0;
      var actions = inst.panel ? inst.panel.nextElementSibling : null;
      var actionH = actions ? actions.offsetHeight : 48;
      var availH = vh - top - panelH - actionH - footerH - 10;
      /* music bottom sheet: shrink the stage so the whole tree
         stays above the panel instead of hiding behind it */
      var musicReserve = (inst.music.open && window.innerWidth <= 1100 &&
                          window.innerHeight > 500)
        ? (inst.music.collapsed ? 46
           : inst.music.source === 'playlist' ? 215 : 150) : 0;
      var customReserve = (inst.custom.open && window.innerWidth <= 1100 &&
                           window.innerHeight > 500)
        ? (inst.custom.collapsed ? 46 : 215) : 0;
      musicReserve = Math.max(musicReserve, customReserve);
      availH -= musicReserve;
      if (availH < (musicReserve ? 238 : 300)) availH = musicReserve ? 238 : 300;
      var W = Math.min(pw, 430, availH * 400 / 560);
      var H = W * 560 / 400;
      if (Math.abs(W - inst.fittedW) < 1 && Math.abs(H - inst.fittedH) < 1) return;
      inst.fittedW = W; inst.fittedH = H;
      container.style.width = W + 'px';
      container.style.height = H + 'px';
      container.style.marginLeft = 'auto';
      container.style.marginRight = 'auto';
      container.style.flex = 'none';
    }
    inst.fitStage = fitStage;

    function resize() {
      if (inst.customStage && !inst.freeView && !inst.cine.active &&
          (window.innerWidth !== inst.customFitVw ||
           window.innerHeight !== inst.customFitVh)) {
        if (customSheetMode()) { if (!inst.dragging) applyCustomStage(450); }
        else clearCustomStage(450);   // rotated to landscape/desktop layout
      }
      if (inst.freeView && inst.onFreeResize) inst.onFreeResize();
      if (inst.cine.active && !inst.cine.wasFree && inst.onFreeResize) {
        inst.onFreeResize();   // real viewport change only (guarded inside)
      }
      fitStage();
      /* layout size, not getBoundingClientRect: immune to the scene
         entrance scale and to ancestor transforms */
      var w = container.clientWidth, h = container.clientHeight;
      if (w < 10 || h < 10) return;
      if (inst.W && inst.H && (Math.abs(w - inst.W) > 0.5 || Math.abs(h - inst.H) > 0.5)) {
        var rx = w / inst.W, ry = h / inst.H; // keep relative framing
        inst.view.tx *= rx; inst.view.ty *= ry;
        inst.viewT.tx *= rx; inst.viewT.ty *= ry;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2);
      /* phones: canvas box identical to the stage box, zero offset —
         drawing coordinates are stage coordinates, full stop.
         desktop: oversized canvas with matching draw offset. */
      var sameBox = Math.min(window.innerWidth, window.innerHeight) < 640;
      var fx = sameBox ? 1 : 2.2, fy = sameBox ? 1 : 1.6;
      var oxF = sameBox ? 0 : 0.6, oyF = sameBox ? 0 : 0.3;
      if (w === inst.W && h === inst.H && dpr === inst.dpr &&
          fx === inst.boxFx && fy === inst.boxFy &&
          canvas.width === Math.round(w * fx * dpr) &&
          canvas.height === Math.round(h * fy * dpr)) { applyView(); return; }
      inst.dpr = dpr;
      inst.W = w; inst.H = h;
      inst.sameBox = sameBox;
      inst.boxFx = fx; inst.boxFy = fy; inst.oxF = oxF; inst.oyF = oyF;
      /* CSS size in explicit pixels; backing store = CSS size x DPR,
         kept strictly separate so the two can never be conflated */
      canvas.style.left = (-oxF * w) + 'px';
      canvas.style.top = (-oyF * h) + 'px';
      canvas.style.width = (fx * w) + 'px';
      canvas.style.height = (fy * h) + 'px';
      canvas.width = Math.round(w * fx * inst.dpr);
      canvas.height = Math.round(h * fy * inst.dpr);
      clampView(inst.view); clampView(inst.viewT);
      applyView();
      if (reduced) draw(performance.now(), true);
    }
    inst.resize = resize;
    resize();
    if (window.ResizeObserver) {
      inst.ro = new ResizeObserver(resize);
      inst.ro.observe(container);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    /* ornament / star click feedback: burst + ripple at the button centre */
    inst.onClick = function (e) {
      if (inst.cine.active) { e.stopPropagation(); e.preventDefault(); return; }
      if (inst.suppressClick && Date.now() < inst.suppressClickUntil) {
        inst.suppressClick = false;   // drag just ended: never fire the ornament/star
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      var btn = e.target.closest && e.target.closest('button');
      if (!btn || !container.contains(btn) || btn.hasAttribute('data-ca-view-reset') ||
          btn.hasAttribute('data-ca-free-btn') || btn.hasAttribute('data-ca-cine-btn') ||
          btn.hasAttribute('data-ca-music-btn') ||
          btn.hasAttribute('data-ca-custom-btn')) return;
      var cr = container.getBoundingClientRect(), br = btn.getBoundingClientRect();
      /* button rect is already view-transformed; bursts live in base space */
      var x = (((br.left + br.width / 2 - cr.left) / inst.freeScale - inst.view.tx) / inst.view.s) / inst.W;
      var y = (((br.top + br.height / 2 - cr.top) / inst.freeScale - inst.view.ty) / inst.view.s) / inst.H;
      var isStar = btn.getAttribute('aria-label') === STAR_LABEL;
      burst(x, y, isStar ? 90 : 34, isStar);
      inst.ripples.push({ x: x, y: y, born: performance.now(), big: isStar });
      if (reduced) draw(performance.now(), true);
    };
    container.addEventListener('click', inst.onClick, true);

    function burst(x, y, n, golden, cols) {
      var palette = cols || (golden ? ['gold', 'warm', 'amber', 'rose'] : ['gold', 'warm', 'mint', 'silver']);
      for (var i = 0; i < n; i++) {
        var a = rand(0, Math.PI * 2), sp = rand(0.02, golden ? 0.16 : 0.1);
        inst.bursts.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.03,
          born: performance.now(), life: rand(700, 1500),
          size: rand(0.7, 1.8),
          col: pick(palette)
        });
      }
    }
    inst.burst = burst;

    var curMP = modeParams(MODES[0], MODES[0], 1); // blended mode params, set in draw
    function pos(p, time, entrance) {
      /* slight per-particle azimuth wobble keeps the tree breathing
         without spinning it away from the angle the user chose;
         mode motion layers on top: Aurora sways azimuth + radius in
         slow waves, Explosion pulses particles outward from the cone */
      var ang = p.ang + Math.sin(time * 0.00035 * (p.drift || 1) + p.ph) * 0.035;
      ang += curMP.aurora * 0.14 * Math.sin(time * 0.00045 + p.t * 5.5);
      var rf = p.rf * (1 + curMP.aurora * 0.07 * Math.sin(time * 0.0006 + p.t * 7));
      var pulse = Math.max(0, Math.sin(time * 0.0018 - p.t * 4));
      rf *= 1 + curMP.explode * 0.13 * pulse * pulse;
      /* Music: bass spreads the cone (stronger low, gated per
         particle so the tree breathes instead of jittering) */
      rf *= 1 + inst.musicFx.spread * (0.35 + 0.65 * p.t) *
            (0.45 + 0.55 * (p.mg === undefined ? 0.5 : p.mg));
      var bob = Math.sin(time * 0.0006 * (p.drift || 1) + p.ph) * 0.004 *
                (0.6 + 0.4 * CUSTOM.cur.flow) *
                (1 + inst.musicFx.sparkle * 0.8);
      var q = conePoint(p.t, ang, rf, bob);
      if (entrance < 1) {
        var e = Math.max(0, Math.min(1, (entrance - (p.delay || 0)) / (1 - (p.delay || 0))));
        e = 1 - Math.pow(1 - e, 3);
        var swirl = (1 - e) * 2.6;
        var dx = q.x - 0.5, dy = q.y - 0.55;
        var cos = Math.cos(swirl), sin = Math.sin(swirl);
        q.x = 0.5 + (dx * cos - dy * sin) * (0.25 + 0.75 * e) + ((p.sx || 0.5) - 0.5) * (1 - e) * 0.55;
        q.y = 0.55 + (dx * sin + dy * cos) * (0.25 + 0.75 * e) + ((p.sy || 0.55) - 0.55) * (1 - e) * 0.55;
        q.e = e;
        return q;
      }
      q.e = 1;
      return q;
    }

    function drawSprite(col, x, y, size, alpha) {
      if (alpha <= 0.003 || size <= 0) return;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(SPR[col], x - size / 2, y - size / 2, size, size);
    }
    /* palette cross-fade: during a mode switch each particle draws in
       both palettes with complementary alpha (only for ~1.2s) */
    var blendK = 1;
    function drawPal(mapFrom, mapTo, role, x, y, size, alpha) {
      var a = mapFrom[role] || role, b = mapTo[role] || role;
      if (a === b || blendK >= 1) { drawSprite(b, x, y, size, alpha); return; }
      drawSprite(a, x, y, size, alpha * (1 - blendK));
      drawSprite(b, x, y, size, alpha * blendK);
    }

    /* Customizer easing: rendered values chase the UI target every
       frame (tau ~110ms — immediate yet smooth); custom sprites
       regenerate at most every 40ms while colours travel. Colour
       blends stay 0 at the defaults, so the original tree and the
       light-show palettes are untouched until a colour changes;
       a changed colour cross-fades 72% custom / 28% mode palette,
       keeping each mode's character without fighting the user. */
    function rgbStr(rgb) {
      return Math.round(rgb[0]) + ',' + Math.round(rgb[1]) + ',' +
             Math.round(rgb[2]);
    }
    function easeCustom(dt, now) {
      var cur = CUSTOM.cur, tgt = CUSTOM.target;
      var k = reduced ? 1 : 1 - Math.exp(-Math.max(0, dt) / 110);
      var key, i;
      for (key in CUSTOM_RANGES) cur[key] += (tgt[key] - cur[key]) * k;
      var moved = 0;
      CUSTOM_COLORS.forEach(function (ck) {
        var target = hexRgb(tgt[ck]);
        for (i = 0; i < 3; i++) {
          var d = (target[i] - cur[ck][i]) * k;
          cur[ck][i] += d;
          moved = Math.max(moved, Math.abs(target[i] - cur[ck][i]));
        }
      });
      cur.blendP += ((tgt.primary !== CUSTOM_DEFAULT.primary ? 0.72 : 0) -
                     cur.blendP) * k;
      cur.blendS += ((tgt.secondary !== CUSTOM_DEFAULT.secondary ? 0.72 : 0) -
                     cur.blendS) * k;
      cur.blendSpiral += ((tgt.spiralColor !== CUSTOM_DEFAULT.spiralColor
        ? 0.85 : 0) - cur.blendSpiral) * k;
      cur.blendStar += ((tgt.starColor !== CUSTOM_DEFAULT.starColor
        ? 0.85 : 0) - cur.blendStar) * k;
      var at = ATMOSPHERES[tgt.atmosphere], ca = cur.atmo;
      ['wash', 'glowA', 'snowK', 'snowSpeed', 'starK'].forEach(function (ak) {
        ca[ak] += (at[ak] - ca[ak]) * k;
      });
      ['top', 'mid', 'glow'].forEach(function (ak) {
        for (i = 0; i < 3; i++) ca[ak][i] += (at[ak][i] - ca[ak][i]) * k;
      });
      if ((!CUSTOM.sprites || moved > 1.5) && now - CUSTOM.spriteAt > 40) {
        CUSTOM.spriteAt = now;
        CUSTOM.sprites = {
          pDeep: makeSprite(rgbStr(shadeRgb(cur.primary, 0.5))),
          p: makeSprite(rgbStr(cur.primary)),
          pLight: makeSprite(rgbStr(shadeRgb(cur.primary, 1.55))),
          s: makeSprite(rgbStr(cur.secondary)),
          sLight: makeSprite(rgbStr(shadeRgb(cur.secondary, 1.35))),
          spiral: makeSprite(rgbStr(cur.spiralColor)),
          spiralLight: makeSprite(rgbStr(shadeRgb(cur.spiralColor, 1.3))),
          star: makeSprite(rgbStr(cur.starColor)),
          starLight: makeSprite(rgbStr(shadeRgb(cur.starColor, 1.3)))
        };
      }
    }
    function drawCustomSprite(sprite, x, y, size, alpha) {
      if (!sprite || alpha <= 0.003 || size <= 0) return;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
    }
    function drawTreePal(mapFrom, mapTo, role, x, y, size, alpha) {
      var cur = CUSTOM.cur;
      var blend = (role === 'deep' || role === 'pine' || role === 'mint')
        ? cur.blendP : cur.blendS;
      if (blend <= 0.01 || !CUSTOM.sprites) {
        drawPal(mapFrom, mapTo, role, x, y, size, alpha);
        return;
      }
      drawPal(mapFrom, mapTo, role, x, y, size, alpha * (1 - blend));
      var sprite = role === 'deep' ? CUSTOM.sprites.pDeep
        : role === 'pine' ? CUSTOM.sprites.p
        : role === 'mint' ? CUSTOM.sprites.pLight
        : role === 'warm' ? CUSTOM.sprites.sLight
        : CUSTOM.sprites.s;
      drawCustomSprite(sprite, x, y, size, alpha * blend);
    }
    function mixRgbStr(a, b, k) {
      return Math.round(a[0] + (b[0] - a[0]) * k) + ',' +
             Math.round(a[1] + (b[1] - a[1]) * k) + ',' +
             Math.round(a[2] + (b[2] - a[2]) * k);
    }

    /* ---------- Golden Particle Star draw (V3.6) ----------
       Faceted solid + surface/inner particles + layered halo +
       stardust + apex light, all through the shared yaw/pitch
       projection so the star turns with the tree. Tint follows the
       blended light-mode params (aurora / starField / explode /
       starBoost) and the Customizer star colour/glow. Throws are
       caught by the caller, which restores the flat icon. */
    function mixArr(a, b, k) {
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k,
              a[2] + (b[2] - a[2]) * k];
    }
    function drawGoldenStar(time, entrance, dim, unit, W, H, twK) {
      var cu = CUSTOM.cur;
      inst.starHover += (inst.starHoverTarget - inst.starHover) * 0.09;
      var hover = inst.starHover;
      var breath = 0.88 + 0.12 * Math.sin(time * 0.0009);   // ~7s, gentle
      var starA = entrance * (0.45 + 0.55 * dim) * breath *
                  (1 + inst.show * 0.8) * curMP.starBoost *
                  (inst.cine.active ? inst.cineFx.star : 1) *
                  inst.musicFx.star * cu.starGlow * (1 + hover * 0.28);
      var bodyA = entrance * (0.62 + 0.38 * dim) * (0.84 + 0.16 * breath) *
                  Math.min(1.2, 0.78 + 0.22 * cu.starGlow) *
                  (1 + hover * 0.12);
      var aspect = W / H;
      var swayYaw = Math.sin(time * 0.00035) * 0.07;        // slow, slight
      var swayRoll = Math.sin(time * 0.00027 + 1.1) * 0.025;
      var bob = Math.sin(time * 0.0005) * 0.0016;
      var Rw = STAR_R * (0.6 + 0.4 * entrance) * (1 + hover * 0.03);
      var Yc = (0.51 - STAR_CENTER_Y) / aspect + bob;
      var cosR = Math.cos(swayRoll), sinR = Math.sin(swayRoll);
      var cosS = Math.cos(swayYaw), sinS = Math.sin(swayYaw);
      var cosY = Math.cos(inst.yaw), sinY = Math.sin(inst.yaw);
      var cosP = Math.cos(inst.pitch), sinP = Math.sin(inst.pitch);
      function local(x, y, z) {
        var x1 = x * cosR - y * sinR, y1 = x * sinR + y * cosR;
        var x2 = x1 * cosS + z * sinS, z2 = -x1 * sinS + z * cosS;
        return project(x2 * Rw, Yc + y1 * Rw, z2 * Rw);
      }
      function rotNormal(nx, ny, nz) {
        var x1 = nx * cosR - ny * sinR, y1 = nx * sinR + ny * cosR;
        var x2 = x1 * cosS + nz * sinS, z2 = -x1 * sinS + nz * cosS;
        var x3 = x2 * cosY + z2 * sinY, z3 = -x2 * sinY + z2 * cosY;
        return [x3, y1 * cosP - z3 * sinP, y1 * sinP + z3 * cosP];
      }
      var centerQ = local(0, 0, 0);
      var starX = centerQ.x * W, starY = centerQ.y * H;
      var starSizeK = (0.85 + 0.15 * inst.musicFx.star) * (1 + hover * 0.06);
      var facing = rotNormal(0, 0, 1)[2];   // 1 front, -1 back, 0 profile

      /* layered halo: champagne outer, gold middle, warm core */
      drawSprite('champagne', starX, starY,
        unit * 34 * breath * curMP.starBoost * centerQ.persp * starSizeK,
        0.17 * starA * (1 - cu.blendStar * 0.6));
      drawSprite('gold', starX, starY,
        unit * 23 * breath * curMP.starBoost * centerQ.persp * starSizeK,
        0.32 * starA * (1 - cu.blendStar));
      drawSprite('warm', starX, starY,
        unit * 11.5 * curMP.starBoost * centerQ.persp * starSizeK,
        0.46 * starA * (1 - cu.blendStar));
      if (cu.blendStar > 0.01 && CUSTOM.sprites) {
        drawCustomSprite(CUSTOM.sprites.star, starX, starY,
          unit * 23 * breath * curMP.starBoost * centerQ.persp * starSizeK,
          0.32 * starA * cu.blendStar);
        drawCustomSprite(CUSTOM.sprites.starLight, starX, starY,
          unit * 11.5 * curMP.starBoost * centerQ.persp * starSizeK,
          0.46 * starA * cu.blendStar);
      }
      /* warm light spilling onto the tree apex below the star */
      var apexQ = conePoint(0.02, 0, 0, 0);
      var poolR = W * 0.17;
      var pool = ctx.createRadialGradient(starX, apexQ.y * H, 0,
                                          starX, apexQ.y * H, poolR);
      pool.addColorStop(0, 'rgba(255,214,140,' + (0.14 * starA) + ')');
      pool.addColorStop(0.55, 'rgba(240,190,100,' + (0.09 * starA) + ')');
      pool.addColorStop(1, 'rgba(240,190,100,0)');
      ctx.save();
      ctx.translate(starX, apexQ.y * H);
      ctx.scale(1, 0.62);
      ctx.translate(-starX, -apexQ.y * H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pool;
      ctx.fillRect(starX - poolR, apexQ.y * H - poolR, poolR * 2, poolR * 2);
      ctx.restore();
      var apexPts = inst.goldenStar.apex;
      for (var ai = 0; ai < apexPts.length; ai++) {
        var ap = apexPts[ai];
        var aq = conePoint(ap.t, ap.ang, ap.rf, 0);
        var aTw = 0.55 + 0.45 * Math.sin(time * 0.0011 + ap.ph);
        drawSprite(ap.col, aq.x * W, aq.y * H,
          ap.size * unit * 2.6 * aq.persp,
          0.26 * starA * aTw * (1 - ap.t / 0.2));
      }

      /* faceted solid, painter-sorted back to front */
      var deepGold = [146, 90, 26], gold = [210, 154, 62],
          champagne = [240, 202, 124], pearl = [246, 240, 222],
          teal = [96, 222, 198], amberHot = [244, 158, 62];
      var facetDraw = [];
      for (var fi = 0; fi < STAR_FACETS.length; fi++) {
        var facet = STAR_FACETS[fi];
        var pts = [], depthSum = 0;
        for (var pj = 0; pj < facet.pts.length; pj++) {
          var fp = facet.pts[pj];
          var fq = local(fp[0], fp[1], fp[2]);
          pts.push([fq.x * W, fq.y * H]);
          depthSum += fq.depth;
        }
        var fn = rotNormal(facet.normal[0], facet.normal[1],
                           facet.normal[2]);
        facetDraw.push({ kind: facet.kind, pts: pts,
                         depth: depthSum / facet.pts.length, normal: fn });
      }
      facetDraw.sort(function (a, b) { return a.depth - b.depth; });
      var lightDir = [-0.42, 0.58, 0.7];
      for (fi = 0; fi < facetDraw.length; fi++) {
        var fd = facetDraw[fi];
        var diffuse = Math.max(0, fd.normal[0] * lightDir[0] +
                                  fd.normal[1] * lightDir[1] +
                                  fd.normal[2] * lightDir[2]);
        var col = fd.kind === 'side'
          ? mixArr(deepGold, gold, 0.25 + 0.45 * diffuse)
          : mixArr(deepGold, champagne, 0.16 + 0.56 * diffuse);
        /* mode reflections: Aurora teal on the turning edges,
           Starlight pale champagne, Explosion hotter amber */
        col = mixArr(col, teal,
          curMP.aurora * (0.10 + 0.26 * (1 - diffuse)));
        col = mixArr(col, pearl, Math.max(0, curMP.starField - 0.35) * 0.3);
        col = mixArr(col, amberHot, curMP.explode * 0.2);
        col = mixArr(col, cu.starColor, cu.blendStar * 0.85);
        var fAlpha = (fd.kind === 'side' ? 0.38
                      : 0.3 + 0.22 * diffuse) * bodyA;
        ctx.globalAlpha = Math.min(0.85, fAlpha);
        ctx.fillStyle = 'rgb(' + rgbStr(col) + ')';
        ctx.beginPath();
        ctx.moveTo(fd.pts[0][0], fd.pts[0][1]);
        for (pj = 1; pj < fd.pts.length; pj++) {
          ctx.lineTo(fd.pts[pj][0], fd.pts[pj][1]);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = Math.min(0.4, 0.16 * bodyA + 0.1 * diffuse * bodyA);
        ctx.strokeStyle = 'rgba(255,233,178,1)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      /* rim outlines + centre spokes: the crisp star silhouette */
      function rimPath(z) {
        ctx.beginPath();
        for (var ri = 0; ri <= 10; ri++) {
          var rv = STAR_VERTS[ri % 10];
          var rq = local(rv.x, rv.y, z);
          if (ri === 0) ctx.moveTo(rq.x * W, rq.y * H);
          else ctx.lineTo(rq.x * W, rq.y * H);
        }
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,238,196,1)';
      ctx.globalAlpha = Math.min(0.75,
        (0.14 + 0.55 * Math.max(0, facing)) * bodyA);
      rimPath(STAR_FRONT_Z); ctx.stroke();
      ctx.globalAlpha = Math.min(0.75,
        (0.14 + 0.55 * Math.max(0, -facing)) * bodyA);
      rimPath(STAR_BACK_Z); ctx.stroke();
      /* side-wall edges keep the thickness readable edge-on */
      ctx.globalAlpha = Math.min(0.55, 0.34 * bodyA);
      ctx.beginPath();
      for (var ei = 0; ei < 10; ei++) {
        var ev = STAR_VERTS[ei];
        var ef = local(ev.x, ev.y, STAR_FRONT_Z);
        var eb = local(ev.x, ev.y, STAR_BACK_Z);
        ctx.moveTo(ef.x * W, ef.y * H);
        ctx.lineTo(eb.x * W, eb.y * H);
      }
      ctx.stroke();

      /* surface / rim / inner particles, depth-sorted */
      var parts = inst.goldenStar.particles;
      var partDraw = [];
      for (var pi = 0; pi < parts.length; pi++) {
        var pp = parts[pi];
        var px = pp.x, py = pp.y, pz = pp.z;
        if (pp.kind === 'inner') {          // slow internal flow
          px += Math.sin(time * 0.00042 + pp.ph) * 0.055;
          py += Math.cos(time * 0.00036 + pp.ph * 1.7) * 0.045;
          pz += Math.sin(time * 0.0005 + pp.ph * 2.3) * 0.05;
        } else {                            // faint surface shimmer
          var shimmer = Math.sin(time * 0.0008 + pp.ph) * 0.012;
          px += pp.nx * shimmer; py += pp.ny * shimmer;
          pz += pp.nz * shimmer;
        }
        var pq = local(px, py, pz);
        var pn = rotNormal(pp.nx, pp.ny, pp.nz);
        var vis = pp.kind === 'inner' ? 0.6
          : 0.16 + 0.84 * Math.max(0, Math.min(1, (pn[2] + 0.35) / 1.1));
        partDraw.push({ p: pp, q: pq, vis: vis });
      }
      partDraw.sort(function (a, b) { return a.q.depth - b.q.depth; });
      for (pi = 0; pi < partDraw.length; pi++) {
        var pd = partDraw[pi], pt = pd.p;
        var twinkle = 0.74 + 0.26 *
          Math.sin(time * 0.0012 * pt.tw * twK + pt.ph);
        var pAlpha = 0.52 * pd.vis * twinkle * bodyA *
                     (pt.kind === 'rim' ? 1.1 : 1);
        var pSize = pt.size * unit * (0.85 + 0.4 * pd.vis) * pd.q.persp *
                    starSizeK;
        /* colour gates cross-fade mode/custom tints particle by
           particle, so switches melt instead of popping */
        if (cu.blendStar > 0.01 && CUSTOM.sprites &&
            pt.gate < cu.blendStar) {
          drawCustomSprite(pt.gate < cu.blendStar * 0.45
                             ? CUSTOM.sprites.starLight
                             : CUSTOM.sprites.star,
                           pd.q.x * W, pd.q.y * H, pSize, pAlpha);
        } else if (curMP.aurora > 0.04 && pt.gate < curMP.aurora * 0.22) {
          drawSprite(pt.gate < curMP.aurora * 0.11 ? 'teal' : 'mint',
                     pd.q.x * W, pd.q.y * H, pSize, pAlpha * 0.9);
        } else if (curMP.starField > 0.65 &&
                   pt.gate < (curMP.starField - 0.65) * 0.9) {
          drawSprite('pearl', pd.q.x * W, pd.q.y * H, pSize, pAlpha);
        } else if (curMP.explode > 0.04 &&
                   pt.gate > 1 - curMP.explode * 0.16) {
          drawSprite('amber', pd.q.x * W, pd.q.y * H, pSize * 1.1,
                     pAlpha);
        } else {
          drawSprite(pt.col, pd.q.x * W, pd.q.y * H, pSize, pAlpha);
        }
      }

      /* bright core on whichever face is turned to the viewer */
      var coreQ = local(0, 0, STAR_CORE_Z * (facing >= 0 ? 1 : -1));
      drawSprite('warm', coreQ.x * W, coreQ.y * H,
        unit * 5 * starSizeK * coreQ.persp, 0.5 * starA);
      drawSprite('pearl', coreQ.x * W, coreQ.y * H,
        unit * 1.9 * starSizeK * coreQ.persp, 0.6 * starA);

      /* soft sparkle rays, restrained */
      ctx.strokeStyle = 'rgba(' +
        mixRgbStr([255, 226, 160], cu.starColor, cu.blendStar) + ',0.9)';
      ctx.lineWidth = 1.1;
      var ray = unit * (5.6 + 1.3 * Math.sin(time * 0.0016)) *
                centerQ.persp * starSizeK;
      ctx.globalAlpha = Math.min(0.42, 0.27 * starA);
      ctx.beginPath();
      ctx.moveTo(starX - ray, starY); ctx.lineTo(starX + ray, starY);
      ctx.moveTo(starX, starY - ray * 0.82);
      ctx.lineTo(starX, starY + ray * 0.82);
      ctx.stroke();
      var rayD = ray * 0.5;
      ctx.globalAlpha = Math.min(0.2, 0.11 * starA);
      ctx.beginPath();
      ctx.moveTo(starX - rayD, starY - rayD);
      ctx.lineTo(starX + rayD, starY + rayD);
      ctx.moveTo(starX - rayD, starY + rayD);
      ctx.lineTo(starX + rayD, starY - rayD);
      ctx.stroke();

      /* stardust: sparse in Golden, a fine veil in Starlight */
      var dust = inst.goldenStar.dust;
      var dustVisible = Math.round(16 + 52 * curMP.starField +
                                   14 * curMP.explode);
      if (dustVisible > dust.length) dustVisible = dust.length;
      for (var di = 0; di < dustVisible; di++) {
        var dp = dust[di];
        var cycle = (time * 0.000028 * dp.speed + dp.ph) % 1;
        var dRad = 1.02 + cycle * 0.85;
        var dAng = dp.ang + cycle * 0.4;
        var dq = local(Math.cos(dAng) * dRad,
                       Math.sin(dAng) * dRad * 0.94, dp.z);
        var dAlpha = Math.sin(Math.PI * cycle) * 0.5 * starA *
                     (0.35 + 0.65 * curMP.starField) *
                     (0.7 + 0.3 * Math.sin(time * 0.001 * dp.tw + dp.ph * 9));
        if (curMP.aurora > 0.04 && dp.gate < curMP.aurora * 0.3) {
          drawSprite('teal', dq.x * W, dq.y * H,
                     dp.size * unit * 1.7 * dq.persp, dAlpha);
        } else {
          drawSprite(dp.col, dq.x * W, dq.y * H,
                     dp.size * unit * 1.7 * dq.persp, dAlpha);
        }
      }

      /* Cinematic Stage 4 halo ring: one soft gold ring expands
         from the star and dissolves — never a white flash */
      if (inst.cine.active && inst.cineFx.ring > 0 &&
          inst.cineFx.ring < 1) {
        var ringK = inst.cineFx.ring;
        var ringR = unit * (6 + 46 * (1 - Math.pow(1 - ringK, 2))) *
                    centerQ.persp;
        ctx.globalAlpha = 0.4 *
          Math.sin(Math.PI * Math.min(1, ringK * 1.15));
        ctx.strokeStyle = 'rgba(245,215,150,1)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(starX, starY, ringR, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha *= 0.45;
        ctx.beginPath();
        ctx.arc(starX, starY, ringR * 0.72, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      inst.starInfo = {
        particles: parts.length, facets: STAR_FACETS.length,
        dustVisible: dustVisible,
        radiusPx: +(Rw * W).toFixed(1),
        centerYFrac: STAR_CENTER_Y,
        centerXPx: Math.round(starX), centerYPx: Math.round(starY),
        facing: +facing.toFixed(3),
        starA: +starA.toFixed(3), bodyA: +bodyA.toFixed(3),
        hover: +hover.toFixed(3)
      };
    }

    function draw(now, still) {
      /* self-verify the shared coordinate box every frame: if the
         stage layout size drifted from what canvas/DOM were sized
         with (webview bars, rotation, font load), re-measure now */
      if (container.clientWidth && (Math.abs(container.clientWidth - inst.W) > 1 ||
          Math.abs(container.clientHeight - inst.H) > 1)) resize();
      var W = inst.W, H = inst.H;
      if (!W || !H) return;
      var rawDt = now - (inst.last || now);
      var dt = Math.min(50, rawDt);
      inst.last = now;
      var age = now - inst.born;
      var entrance = reduced ? 1 : Math.max(0, Math.min(1, age / 2400));
      var time = reduced ? 4000 : now + inst.timeShift + inst.musicTimeShift;
      /* Auto Show: dwell MODE_MS per mode, then advance (manual pick
         clears inst.auto in setMode; leaving the scene destroys us) */
      cineTick(now, Math.min(250, Math.max(0, rawDt)));  // show clock tracks real time
      musicTick(now, Math.min(250, Math.max(0, rawDt)));
      if (!still && inst.auto && !inst.cine.active && !inst.music.open && !document.hidden) {
        /* deadline-based dwell: frame rate cannot stretch it, and a
           hidden tab simply advances once when it becomes visible */
        if (!inst.autoDeadline) inst.autoDeadline = now + MODE_MS;
        if (now >= inst.autoDeadline) {
          inst.autoDeadline = now + MODE_MS;
          setMode((inst.modeTo + 1) % MODES.length, { auto: true });
        }
      }
      blendK = reduced ? 1 : Math.max(0, Math.min(1, (now - inst.modeBlendAt) / BLEND_MS));
      blendK = blendK * blendK * (3 - 2 * blendK);   // smoothstep
      curMP = modeParams(MODES[inst.modeFrom], MODES[inst.modeTo], blendK);
      easeCustom(dt, now);
      var cu = CUSTOM.cur;
      var twK = curMP.twSpeed * cu.sparkle;   // sparkle frequency
      /* Christmas Explosion fireworks: burst for ~2.4s, calm ~2.8s,
         so the climax breathes instead of running at full tilt */
      var explodeCycle = (now - inst.modeSince) % 5200;
      var explodeActive = curMP.explode > 0.5 && explodeCycle < 2400;
      /* flow / spiral phases accumulate (never time*speed), so
         speed changes glide instead of jumping the wave */
      if (!still && !reduced) {
        inst.flowPhase += dt * 0.004 * cu.flow;
        inst.spiralPhase += dt * 0.0035 * curMP.spiralSpeed *
          (curMP.explode > 0.5 && !explodeActive ? 0.4 : 1) *
          inst.musicFx.spiralSpeed * cu.spiralSpeed;
      }
      if (!still && !reduced && explodeActive && now >= inst.fwNext && inst.bursts.length < 240) {
        inst.fwNext = now + rand(1300, 2100);
        burst(rand(0.14, 0.86), rand(0.1, 0.5), small ? 34 : 52, true,
              ['gold', 'amber', 'crimson', 'red', 'mint', 'warm']);
      }
      if (!still && !reduced) {
        inst.show += (inst.showTarget - inst.show) * Math.min(1, dt * 0.004);
        inst.dragGlow += ((inst.dragging ? 1 : 0) - inst.dragGlow) * Math.min(1, dt * 0.012);
        /* the light show slowly turns the tree; otherwise it holds the
           angle the user left it at */
        if (inst.show > 0.02 && !inst.dragging && !inst.cine.active &&
            inst.music.mode !== 'performance') inst.yawT += dt * 0.00009 * inst.show;
        /* Auto Rotate (free view only): a slow elegant turn that
           never fights the hand — dragging pauses it instantly and
           it resumes only after the post-release quiet spell */
        if (inst.freeView && inst.autoRotate && !inst.dragging && !inst.cine.active &&
            inst.music.mode !== 'performance' &&
            now >= inst.autoResumeAt) inst.yawT += dt * 0.00007;
        /* canvas edge feather fades with the sky so the same-box
           canvas rectangle never shows against the deep starfield */
        var blendTarget = (inst.freeView || inst.cine.active) ? 1 : 0;
        inst.freeBlend += (blendTarget - inst.freeBlend) * Math.min(1, dt * 0.004);
        if (Math.abs(inst.freeBlend - blendTarget) < 0.01) {
          inst.freeBlend = blendTarget;
        }
        /* release inertia: brief glide, decays in well under a second */
        if (!inst.dragging && (Math.abs(inst.yawVel) > 0.000004 || Math.abs(inst.pitchVel) > 0.000004)) {
          inst.yawT += inst.yawVel * dt;
          inst.pitchT = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, inst.pitchT + inst.pitchVel * dt));
          var decay = Math.exp(-dt / 170);
          inst.yawVel *= decay; inst.pitchVel *= decay;
        }
        /* ease rendered view/angles toward targets; pan and pinch set the
           view directly, rotation eases fast enough to feel 1:1 */
        var dv = inst.cine.active ? 0 : Math.abs(inst.viewT.s - inst.view.s) +
                 Math.abs(inst.viewT.tx - inst.view.tx) + Math.abs(inst.viewT.ty - inst.view.ty);
        var da = Math.abs(inst.yawT - inst.yaw) + Math.abs(inst.pitchT - inst.pitch);
        if (dv > 0.01 || da > 0.0002) {
          var k = 1 - Math.exp(-dt / (inst.resetting ? 150 : 55));
          inst.view.s += (inst.viewT.s - inst.view.s) * k;
          inst.view.tx += (inst.viewT.tx - inst.view.tx) * k;
          inst.view.ty += (inst.viewT.ty - inst.view.ty) * k;
          inst.yaw += (inst.yawT - inst.yaw) * k;
          inst.pitch += (inst.pitchT - inst.pitch) * k;
          if (dv < 0.6 && da < 0.004) {
            inst.view = { s: inst.viewT.s, tx: inst.viewT.tx, ty: inst.viewT.ty };
            inst.yaw = inst.yawT; inst.pitch = inst.pitchT;
            inst.resetting = false;
          }
        }
        applyView();                 // DOM ornaments track the canvas exactly
      }
      var dim = (inst.lightsOn || inst.cine.active) ? 1 : 0.42;  // 彩灯 toggle; show is lit
      var glowBoost = (0.75 + 0.25 * entrance) * dim * (1 + inst.show * 0.55) *
                      (1 + inst.dragGlow * 0.22) * curMP.glow *
                      (inst.cine.active ? inst.cineFx.glow : 1) * inst.musicFx.glow *
                      cu.brightness;
      var unit = Math.min(W, H) / 100;
      /* canvas-box offset: 0 on phones (canvas == stage box), the
         oversize margin on desktop; spans likewise 1 or 2.2/1.6 */
      var ox = W * inst.oxF, oy = H * inst.oyF;
      var spanX = inst.boxFx, spanY = inst.boxFy;

      ctx.setTransform(inst.dpr, 0, 0, inst.dpr, inst.dpr * ox, inst.dpr * oy);
      ctx.clearRect(-ox, -oy, W * spanX, H * spanY);
      /* atmosphere wash + glow (tree scene only, cross-faded) */
      if (cu.atmo.wash > 0.004 || cu.atmo.glowA > 0.004) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        var wash = ctx.createLinearGradient(0, -oy, 0, H * spanY - oy);
        wash.addColorStop(0, 'rgba(' + rgbStr(cu.atmo.top) + ',' +
                          (cu.atmo.wash * entrance) + ')');
        wash.addColorStop(0.55, 'rgba(' + rgbStr(cu.atmo.mid) + ',' +
                          (cu.atmo.wash * 0.82 * entrance) + ')');
        wash.addColorStop(1, 'rgba(' + rgbStr(cu.atmo.top) + ',' +
                          (cu.atmo.wash * 0.45 * entrance) + ')');
        ctx.fillStyle = wash;
        ctx.fillRect(-ox, -oy, W * spanX, H * spanY);
        if (cu.atmo.glowA > 0.004) {
          var aglow = ctx.createRadialGradient(W / 2, H * 0.46, 0,
                                               W / 2, H * 0.46, W * 0.85);
          aglow.addColorStop(0, 'rgba(' + rgbStr(cu.atmo.glow) + ',' +
                             (cu.atmo.glowA * entrance * glowBoost) + ')');
          aglow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = aglow;
          ctx.fillRect(-ox, -oy, W * spanX, H * spanY);
        }
        /* feather the wash into the page background so the canvas
           box edge never shows as a rectangle (same-box phones
           included); only the wash exists yet, nothing else erases */
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        var wfw = W * 0.24, wfh = H * 0.18, weg;
        weg = ctx.createLinearGradient(-ox, 0, -ox + wfw, 0);
        weg.addColorStop(0, 'rgba(0,0,0,1)'); weg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = weg; ctx.fillRect(-ox, -oy, wfw, H * spanY);
        weg = ctx.createLinearGradient(W + ox - wfw, 0, W + ox, 0);
        weg.addColorStop(0, 'rgba(0,0,0,0)'); weg.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = weg; ctx.fillRect(W + ox - wfw, -oy, wfw, H * spanY);
        weg = ctx.createLinearGradient(0, -oy, 0, -oy + wfh);
        weg.addColorStop(0, 'rgba(0,0,0,1)'); weg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = weg; ctx.fillRect(-ox, -oy, W * spanX, wfh);
        weg = ctx.createLinearGradient(0, H + oy - wfh, 0, H + oy);
        weg.addColorStop(0, 'rgba(0,0,0,0)'); weg.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = weg; ctx.fillRect(-ox, H + oy - wfh, W * spanX, wfh);
      }
      ctx.globalCompositeOperation = 'lighter';

      /* background stars — Starlight brings them forward as drifting
         little stars around the tree; atmosphere scales their
         count and brightness */
      var starCount = Math.round(inst.stars.length *
                                 Math.min(1, cu.atmo.starK));
      for (var i = 0; i < starCount; i++) {
        var s = inst.stars[i];
        var tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.001 * s.tw * twK + s.ph));
        var driftX = Math.sin(time * 0.00022 + s.ph) * 0.02 * curMP.starField;
        var driftY = Math.cos(time * 0.00018 + s.ph * 1.7) * 0.014 * curMP.starField;
        drawSprite(curMP.starField > 0.6 ? 'champagne' : 'silver',
                   (s.x * spanX - inst.oxF + driftX) * W, (s.y * spanY - inst.oyF + driftY) * H,
                   s.r * unit * (1.6 + 1.5 * curMP.starField),
                   (0.14 + 0.34 * curMP.starField) * tw * entrance *
                   (inst.cine.active ? inst.cineFx.sky : 1) *
                   (1 + inst.musicFx.sparkle * 0.4) * cu.atmo.starK);
      }

      /* everything tree-shaped from here draws in base space under the
         unified view transform — same {s,tx,ty} as the DOM buttons */
      ctx.setTransform(inst.dpr * inst.view.s, 0, 0, inst.dpr * inst.view.s,
                       inst.dpr * (ox + inst.view.tx), inst.dpr * (oy + inst.view.ty));

      /* soft halo behind the whole tree + light pool at the base */
      var halo = ctx.createRadialGradient(W / 2, H * 0.52, 0, W / 2, H * 0.52, W * 0.62);
      halo.addColorStop(0, 'rgba(' + curMP.haloA.join(',') + ',' + (0.13 * glowBoost) + ')');
      halo.addColorStop(0.55, 'rgba(' + curMP.haloB.join(',') + ',' + (0.07 * glowBoost) + ')');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = halo;
      ctx.fillRect(-ox, -oy, W * spanX, H * spanY);
      var baseC = conePoint(1, 0, 0, 0);       // projected base centre
      var poolY = baseC.y * H + H * 0.008;
      var pool = ctx.createRadialGradient(W / 2, poolY, 0, W / 2, poolY, W * 0.46);
      pool.addColorStop(0, 'rgba(255,230,180,' + (0.20 * glowBoost) + ')');
      pool.addColorStop(1, 'rgba(255,230,180,0)');
      /* looking down opens the light pool ellipse, looking up flattens it */
      var poolSquash = Math.max(0.05, 0.16 + Math.sin(inst.pitch) * 0.3);
      ctx.save(); ctx.translate(W / 2, poolY); ctx.scale(1, poolSquash); ctx.translate(-W / 2, -poolY);
      ctx.fillStyle = pool; ctx.fillRect(-ox, H * 0.5, W * spanX, H);
      ctx.restore();

      /* Aurora curtains: three soft wavy veils behind the tree,
         slowly rising and falling (alpha follows the mode blend) */
      if (curMP.aurora > 0.02) {
        var veilCols = ['32,205,195', '24,190,140', '90,160,255'];
        for (var vI = 0; vI < 3; vI++) {
          var cx = W * (0.22 + vI * 0.28), vw = W * 0.34;
          var grad = ctx.createLinearGradient(0, -H * 0.05, 0, H * 0.85);
          grad.addColorStop(0, 'rgba(' + veilCols[vI] + ',0)');
          grad.addColorStop(0.22, 'rgba(' + veilCols[vI] + ',' + (0.13 * curMP.aurora * glowBoost) + ')');
          grad.addColorStop(0.6, 'rgba(' + veilCols[vI] + ',' + (0.06 * curMP.aurora * glowBoost) + ')');
          grad.addColorStop(1, 'rgba(' + veilCols[vI] + ',0)');
          ctx.globalAlpha = 1; ctx.fillStyle = grad;
          ctx.beginPath();
          var stepsV = 22;
          for (var sI = 0; sI <= stepsV; sI++) {
            var ty = sI / stepsV;
            var sway = Math.sin(time * 0.00045 + vI * 2.1 + ty * 4.2) * W * 0.045;
            var lx = cx - vw / 2 + sway, ly = -H * 0.05 + ty * H * 0.9;
            if (sI === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
          }
          for (var sJ = stepsV; sJ >= 0; sJ--) {
            var ty2 = sJ / stepsV;
            var sway2 = Math.sin(time * 0.00045 + vI * 2.1 + ty2 * 4.2 + 0.9) * W * 0.045;
            ctx.lineTo(cx + vw / 2 + sway2, -H * 0.05 + ty2 * H * 0.9);
          }
          ctx.closePath(); ctx.fill();
        }
      }

      /* tree particles, back to front by depth bucket */
      var pass, p, q, k;
      var treeFrom = MODES[inst.modeFrom].tree, treeTo = MODES[inst.modeTo].tree;
      var densCount = inst.treeBase * cu.density;
      for (pass = 0; pass < 2; pass++) {
        for (k = 0; k < inst.tree.length; k++) {
          if (k > densCount + 36) break;   // density subset of the pool
          var densF = Math.max(0, Math.min(1, (densCount - k) / 36));
          if (densF <= 0) continue;
          p = inst.tree[k];
          q = pos(p, time, entrance);
          if ((q.depth < 0) !== (pass === 0)) continue;
          var depthF = 0.45 + 0.55 * Math.max(0, Math.min(1, (q.depth / 0.5 + 1) / 2));
          var flick = (1 - curMP.twAmp) + curMP.twAmp *
                      Math.sin(time * 0.001 * p.tw * twK + p.ph);
          /* Golden Dream upward flow: a brightness wave climbs the
             gold/warm particles from base to apex (phase-accumulated,
             custom flow speed composes with the mode's flow amount) */
          if (curMP.flow > 0.05 && (p.col === 'gold' || p.col === 'warm')) {
            var wave = Math.max(0, Math.sin((1 - p.t) * 14 - inst.flowPhase));
            flick *= 0.72 + 0.62 * curMP.flow * wave * wave;
          }
          if (inst.musicFx.sparkle > 0.01 &&
              (p.col === 'gold' || p.col === 'warm' || p.col === 'mint')) {
            flick *= 1 + inst.musicFx.sparkle * (p.mg > 0.72 ? 0.9 : 0.18);
          }
          var size = p.size * unit * (2.6 + depthF * 3.4) * q.persp * (0.5 + 0.5 * q.e) *
                     cu.size *
                     (1 + inst.musicFx.sparkle * (p.mg > 0.8 ? 0.18 : 0));
          drawTreePal(treeFrom, treeTo, p.col, q.x * W, q.y * H, size,
                  0.5 * depthF * flick * glowBoost * q.e * cineLit(p.t) * densF);
        }
        if (pass === 0) drawSpiral(time, entrance, glowBoost * cu.spiralBright, unit, true, explodeActive);
      }
      drawSpiral(time, entrance, glowBoost * cu.spiralBright, unit, false, explodeActive);

      /* coloured fairy lights (palette follows the mode) */
      var lightFrom = MODES[inst.modeFrom].lights, lightTo = MODES[inst.modeTo].lights;
      for (k = 0; k < inst.lights.length; k++) {
        p = inst.lights[k];
        q = pos(p, time, entrance);
        var on = Math.sin(time * 0.001 * p.tw * twK * (1 + inst.show * 2.2) + p.ph);
        var a = (inst.show > 0.05 ? 0.55 + 0.45 * on : Math.max(0, on) * 0.95);
        var dn = Math.max(0, Math.min(1, (q.depth / 0.5 + 1) / 2));
        var sz = p.size * unit * (3.4 + inst.show * 2.4) * (0.6 + 0.4 * dn) * q.persp *
                 (0.7 + 0.3 * cu.size) *
                 (1 + inst.musicFx.beat * 0.22);
        drawPal(lightFrom, lightTo, p.col, q.x * W, q.y * H, sz,
                a * dim * q.e * (0.35 + 0.65 * dn) * cineLit(p.t) *
                (0.55 + 0.45 * cu.brightness) *
                (1 + inst.musicFx.sparkle * 0.3 + inst.musicFx.beat * 0.25));
        if (a > 0.75) drawSprite('warm', q.x * W, q.y * H, sz * 0.38, (a - 0.75) * 2.4 * dim);
      }

      /* Golden Particle Star (V3.6): faceted 3D star in this canvas;
         the real star button sits above it, transparent, keeping the
         click. The flat icon is hidden only after a successful draw;
         on any failure it comes straight back over the old halo. */
      if (!inst.starFailed) {
        try {
          drawGoldenStar(time, entrance, dim, unit, W, H, twK);
          inst.starDrawn = true;
          ensureStarSvgHidden();
        } catch (starErr) {
          inst.starFailed = true;
          inst.starDrawn = false;
          try { setStarSvgHidden(false); } catch (e2) { /* icon stays */ }
        }
      }
      if (inst.starFailed) {
        var fbPulse = 0.82 + 0.18 * Math.sin(time * 0.0016 * twK);
        var fbA = entrance * dim * fbPulse * (1 + inst.show * 0.8) *
                  curMP.starBoost *
                  (inst.cine.active ? inst.cineFx.star : 1) *
                  inst.musicFx.star * cu.starGlow;
        var fbQ = project(0, (0.51 - STAR_CENTER_Y) / (W / H), 0);
        drawSprite('gold', fbQ.x * W, fbQ.y * H,
          unit * 30 * fbPulse * curMP.starBoost * fbQ.persp,
          0.55 * fbA * (1 - cu.blendStar));
        drawSprite('warm', fbQ.x * W, fbQ.y * H,
          unit * 13 * curMP.starBoost * fbQ.persp,
          0.8 * fbA * (1 - cu.blendStar));
        ctx.globalAlpha = 1;
      }

      /* falling snow (ambience: stays put while the tree moves) */
      ctx.setTransform(inst.dpr, 0, 0, inst.dpr, inst.dpr * ox, inst.dpr * oy);
      var snowCount = Math.min(inst.snow.length,
                               Math.round(inst.snowBase * cu.atmo.snowK));
      for (k = 0; k < snowCount; k++) {
        var f = inst.snow[k];
        if (!still && !reduced && !(inst.cine.active && !inst.cine.playing)) {
          f.y += f.v * dt * 0.001 * (1 + inst.show * 0.6) * cu.atmo.snowSpeed;
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        }
        var fx = (f.x * spanX - inst.oxF + Math.sin(time * 0.0007 * f.sway + f.ph) * 0.012) * W;
        drawSprite('silver', fx, (f.y * spanY - inst.oyF) * H, f.r * unit * 1.9,
                   0.5 * entrance * (inst.cine.active ? inst.cineFx.snow : 1));
      }

      /* click bursts + ripples (anchored to the tree, so view-transformed) */
      ctx.setTransform(inst.dpr * inst.view.s, 0, 0, inst.dpr * inst.view.s,
                       inst.dpr * (ox + inst.view.tx), inst.dpr * (oy + inst.view.ty));
      inst.bursts = inst.bursts.filter(function (b) { return now - b.born < b.life; });
      for (k = 0; k < inst.bursts.length; k++) {
        var b = inst.bursts[k], bt = (now - b.born) / b.life;
        var bx = (b.x + b.vx * bt) * W, by = (b.y + b.vy * bt + 0.05 * bt * bt) * H;
        drawSprite(b.col, bx, by, b.size * unit * 4 * (1 - bt * 0.5), (1 - bt) * 0.9);
      }
      inst.ripples = inst.ripples.filter(function (r) { return now - r.born < 750; });
      for (k = 0; k < inst.ripples.length; k++) {
        var rp = inst.ripples[k], rt = (now - rp.born) / 750;
        ctx.globalAlpha = (1 - rt) * 0.55;
        ctx.strokeStyle = 'rgba(245,215,150,1)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x * W, rp.y * H, (0.02 + rt * (rp.big ? 0.17 : 0.09)) * W, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* feather the canvas edges into the starfield while in free
         view (aurora veils / halo would otherwise end at the
         same-box canvas edge as a visible rectangle) */
      if (inst.freeBlend > 0.01) {
        ctx.setTransform(inst.dpr, 0, 0, inst.dpr, inst.dpr * ox, inst.dpr * oy);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        var fb = inst.freeBlend, fw = W * 0.09, fh = H * 0.07, eg;
        eg = ctx.createLinearGradient(-ox, 0, -ox + fw, 0);
        eg.addColorStop(0, 'rgba(0,0,0,' + fb + ')'); eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg; ctx.fillRect(-ox, -oy, fw, H * spanY);
        eg = ctx.createLinearGradient(W + ox - fw, 0, W + ox, 0);
        eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,' + fb + ')');
        ctx.fillStyle = eg; ctx.fillRect(W + ox - fw, -oy, fw, H * spanY);
        eg = ctx.createLinearGradient(0, -oy, 0, -oy + fh);
        eg.addColorStop(0, 'rgba(0,0,0,' + fb + ')'); eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg; ctx.fillRect(-ox, -oy, W * spanX, fh);
        eg = ctx.createLinearGradient(0, H + oy - fh, 0, H + oy);
        eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,' + fb + ')');
        ctx.fillStyle = eg; ctx.fillRect(-ox, H + oy - fh, W * spanX, fh);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (!inst.hiddenSvg) {           // only hide the flat tree once we draw
        inst.hiddenSvg = true;
        if (svg) svg.style.visibility = 'hidden';
      }
    }

    function drawSpiral(time, entrance, glowBoost, unit, backPass, explodeActive) {
      var W = inst.W, H = inst.H;
      var turns = 4.6;
      var reveal = Math.min(1, entrance * 1.25);
      /* ribbon travel phase accumulates in draw (mode speed x music
         x custom speed), so speed changes never jump the light */
      var spiralFrom = MODES[inst.modeFrom].spiral, spiralTo = MODES[inst.modeTo].spiral;
      var cu = CUSTOM.cur;
      /* soft ribbon stroke, front arcs only (depth from the projection) */
      if (!backPass) {
        var steps = 220, started = false;
        for (var layer = 0; layer < 2; layer++) {
          ctx.beginPath(); started = false;
          for (var i = 0; i <= steps; i++) {
            var t = (i / steps) * reveal;
            var ang = t * turns * Math.PI * 2 + 0.9;
            var q = conePoint(t, ang, 1.05, 0);
            if (q.depth < -0.06) { started = false; continue; }
            if (!started) { ctx.moveTo(q.x * W, q.y * H); started = true; }
            else ctx.lineTo(q.x * W, q.y * H);
          }
          ctx.globalAlpha = (layer === 0 ? 0.10 : 0.30) * glowBoost *
            curMP.spiralBoost *
            (inst.cine.active ? inst.cineFx.spiral : 1) * inst.musicFx.spiralGlow;
          ctx.strokeStyle = 'rgba(' +
            mixRgbStr(curMP.haloB, cu.spiralColor, cu.blendSpiral) + ',1)';
          ctx.lineWidth = layer === 0 ? unit * 1.5 : unit * 0.45;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      for (var k = 0; k < inst.spiral.length; k++) {
        var p = inst.spiral[k];
        if (p.t > reveal) continue;
        var ang2 = p.t * turns * Math.PI * 2 + 0.9;
        var q2 = conePoint(p.t, ang2, 1.05 + p.jitter / Math.max(0.02, halfW(p.t)), p.jitter * 0.6);
        if ((q2.depth < 0) !== backPass) continue;
        var depthF = 0.35 + 0.65 * Math.max(0, Math.min(1, (q2.depth / 0.5 + 1) / 2));
        /* light travels along the ribbon from base to apex */
        var travel = Math.max(0, Math.sin((1 - p.t) * 26 - inst.spiralPhase));
        var flick = 0.55 + 0.3 * Math.sin(time * 0.001 * p.tw * curMP.twSpeed *
                                          cu.sparkle + p.ph) +
                    0.45 * travel * travel;
        var spSize = p.size * unit * (2.4 + depthF * 3.2) * q2.persp;
        var spAlpha = 0.85 * depthF * flick * glowBoost *
                curMP.spiralBoost *
                (inst.cine.active ? inst.cineFx.spiral : 1) *
                inst.musicFx.spiralGlow *
                (1 + inst.musicFx.sparkle * (p.mg > 0.75 ? 0.5 : 0.1));
        if (cu.blendSpiral > 0.01 && CUSTOM.sprites) {
          drawPal(spiralFrom, spiralTo, p.col, q2.x * W, q2.y * H,
                  spSize, spAlpha * (1 - cu.blendSpiral));
          drawCustomSprite(p.col === 'warm' ? CUSTOM.sprites.spiralLight
                                            : CUSTOM.sprites.spiral,
                           q2.x * W, q2.y * H, spSize,
                           spAlpha * cu.blendSpiral);
        } else {
          drawPal(spiralFrom, spiralTo, p.col, q2.x * W, q2.y * H,
                  spSize, spAlpha);
        }
      }
    }

    function loop() {
      if (inst.dead) return;
      if (!document.hidden && container.isConnected) draw(performance.now(), false);
      inst.raf = requestAnimationFrame(loop);
    }
    if (reduced) draw(performance.now(), true);
    else inst.raf = requestAnimationFrame(loop);

    inst.destroy = function () {
      /* the Music Experience never outlives the tree scene, but the
         background playlist does: closeMusic only drops the
         analysis tap / local file and restores view + light */
      if (inst.music.open || inst.music.saved) {
        closeMusic({ immediate: true, fromDestroy: true });
      }
      PL.unsubscribe(inst.onPlaylistEvent);
      if (window.__caTreeMusicHook) delete window.__caTreeMusicHook;
      inst.dead = true;
      /* free view never outlives the tree scene */
      inst.freeView = false;
      inst.customStage = false;
      inst.cine.active = false;
      inst.cine.playing = false;
      inst.freeScale = 1;
      inst.freeVw = 0; inst.freeVh = 0;
      document.body.classList.remove('ca-free-view');
      document.body.classList.remove('ca-cinematic');
      document.body.classList.remove('ca-music-open');
      document.body.classList.remove('ca-music-performance');
      document.body.classList.remove('ca-music-reactive');
      document.body.classList.remove('ca-custom-open');
      inst.custom.open = false;
      window.removeEventListener('keydown', inst.onCustomKey);
      if (window.__caTreeCustom) delete window.__caTreeCustom;
      if (inst.custom.panel) inst.custom.panel.remove();
      if (inst.custom.entryBtn) inst.custom.entryBtn.remove();
      clearInterval(inst.music.uiTimer);
      clearInterval(inst.music.stillTimer);
      window.removeEventListener('keydown', inst.onMusicKey);
      if (inst.music.onWindowPointerUp) {
        window.removeEventListener('pointerup', inst.music.onWindowPointerUp);
      }
      if (window.__caTreeMusic) delete window.__caTreeMusic;
      if (inst.music.ownCtx && inst.music.ctx && inst.music.ctx.close &&
          PL.ctx !== inst.music.ctx) {
        try { inst.music.ctx.close(); } catch (e) {}
      }
      if (inst.music.panel) inst.music.panel.remove();
      if (inst.music.entryBtn) inst.music.entryBtn.remove();
      clearTimeout(inst.cineIdleTimer);
      clearInterval(inst.cineTimer);
      clearTimeout(inst.idleTimer);
      clearTimeout(inst.recenterTimer);
      clearInterval(inst.autoTimer);
      if (inst.skyRaf) cancelAnimationFrame(inst.skyRaf);
      window.removeEventListener('keydown', inst.onFreeKey);
      window.removeEventListener('keydown', inst.onCineKey);
      window.removeEventListener('pointermove', inst.onCinePoke);
      window.removeEventListener('pointerdown', inst.onCinePoke);
      window.removeEventListener('touchstart', inst.onCinePoke);
      if (window.__caTreeCine) delete window.__caTreeCine;
      window.removeEventListener('pointermove', inst.onFreePoke);
      window.removeEventListener('pointerdown', inst.onFreePoke);
      window.removeEventListener('touchstart', inst.onFreePoke);
      if (window.__caTreeFree) delete window.__caTreeFree;
      if (inst.freeBtn) inst.freeBtn.remove();
      if (inst.cineBtn) inst.cineBtn.remove();
      if (inst.cineUi) inst.cineUi.remove();
      if (inst.cineBars) inst.cineBars.remove();
      if (inst.freeUi) inst.freeUi.remove();
      if (inst.freeSky) inst.freeSky.remove();
      container.style.transform = '';
      container.style.transition = '';
      cancelAnimationFrame(inst.raf);
      if (inst.ro) inst.ro.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      if (window.__caTreeMeasure === inst.measure) delete window.__caTreeMeasure;
      container.removeEventListener('click', inst.onClick, true);
      container.removeEventListener('pointerdown', inst.onPointerDown);
      container.removeEventListener('wheel', inst.onWheel);
      window.removeEventListener('pointermove', inst.onPointerMove);
      window.removeEventListener('pointerup', inst.onPointerUp);
      window.removeEventListener('pointercancel', inst.onPointerUp);
      document.body.style.cursor = '';
      container.style.cursor = prevCursor;
      container.style.touchAction = prevTouchAction;
      container.style.userSelect = '';
      container.style.webkitUserSelect = '';
      var btns = container.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        btns[i].style.transform = '';
        btns[i].style.transition = '';
        btns[i].style.opacity = '';
        btns[i].style.filter = '';
        btns[i].style.zIndex = '';
      }
      if (inst.hint) inst.hint.remove();
      if (inst.resetBtn) inst.resetBtn.remove();
      if (inst.panel) inst.panel.remove();
      container.style.width = '';
      container.style.height = '';
      container.style.marginLeft = '';
      container.style.marginRight = '';
      container.style.flex = '';
      removeOrnamentDivs(container);
      if (inst.restoreStarSvg) inst.restoreStarSvg();
      canvas.remove();
      if (svg) { svg.style.visibility = ''; svg.style.transform = ''; }
    };
    return inst;
  }

  /* ---------- scene detection / state sync ---------- */
  function syncState() {
    var starBtn = document.querySelector('button[aria-label="' + STAR_LABEL + '"]');
    if (!starBtn) {
      if (active) { active.destroy(); active = null; }
      return;
    }
    var container = starBtn.parentElement;
    if (!container) return;
    if (!active || active.container !== container || !active.canvas.isConnected) {
      if (active) active.destroy();
      var svg = container.querySelector('svg');
      active = mount(container, svg);
      if (!active) return;
    }
    if (active.svg && active.hiddenSvg && active.svg.style.visibility !== 'hidden') {
      active.svg.style.visibility = 'hidden';
    }
    active.lightsOn = !document.querySelector('button[aria-label="打开彩灯"]');
    var showOn = false;
    var ps = document.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].textContent.indexOf('LIGHT SHOW') !== -1) { showOn = true; break; }
    }
    if (showOn && active.showTarget === 0) {
      active.burst(0.5, 0.05, 110, true);
      active.burst(0.5, 0.55, 70, true);
    }
    active.showTarget = showOn ? 1 : 0;
    /* if a React re-render dropped our panel, put it back; keep the
       stage fitted to the visible viewport as bars/fonts settle */
    if (!active.panel || !active.panel.isConnected) active.buildPanel();
    /* V3.5 CSS ornament divs: idempotent, self-heals if a re-render
       dropped one; also covers the dialog's large ornament */
    ensureOrnamentDivs(container);
    if (active.ensureStarButton) active.ensureStarButton();
    active.resize();
    /* reduced-motion has no rAF loop: Auto Show advances from here,
       switching instantly with a still tree */
    if (reduced && active.auto && !active.music.open) {
      var now = Date.now();
      if (!active.autoStamp) active.autoStamp = now;
      if (now - active.autoStamp >= MODE_MS) {
        active.autoStamp = now;
        active.setMode((active.modeTo + 1) % MODES.length, { auto: true });
      }
    } else active.autoStamp = 0;
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      syncState();
      syncHeaderMusic();
    });
  }
  function start() {
    ensureStyles();   // header menu styles exist before the tree scene
    var root = document.getElementById('root') || document.body;
    new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    schedule();
    setInterval(schedule, 1200);
    /* music-box removal + header sync: keep the synthesized melody
       disabled and the app's playing flag honest, the header
       volume/mute always reach the playlist, and the open menu's
       progress/icon stay current in every scene */
    removeMusicBox();
    setInterval(function () {
      removeMusicBox();
      PL.stopBox();
      PL.applyVolume();
      syncHeaderMusic();
    }, 240);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

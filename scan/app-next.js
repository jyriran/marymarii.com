import * as THREE from 'three';
import './lib/mindar-image.prod.js';
import { Follower, inv3, mul3, ap, fit } from './follow.js?v=2';
/* Camera field of view (vertical, degrees). MindAR assumes 45, but phone main cameras see about 64 degrees along
   the long side of the picture and about 50 along the short side. ?fov= overrides it for testing. */
const FOV_OVERRIDE = Number(new URLSearchParams(location.search).get('fov')) || 0;

/* ---------- sheet config: each QR code opens ?s=<sheet> (and &size=letter on US Letter pages) ---------- */
const NAMES = { hedgehog: 'Hedgehog', gift: 'Gift Box', bell: 'Bell', stocking: 'Stocking', snowman: 'Snowman', gingerbread: 'Gingerbread Man',
  penguin: 'Penguin', tree: 'Christmas Tree', owl: 'Owl', santa: 'Santa', house: 'Gingerbread House', bunny: 'Bunny', fox: 'Fox', reindeer: 'Reindeer', bear: 'Polar Bear' };
/* ABC Dot to Dot pages: ?s=abc-a … abc-z */
Object.assign(NAMES, {'abc-a': 'Alligator', 'abc-b': 'Bear', 'abc-c': 'Cat', 'abc-d': 'Dog', 'abc-e': 'Elephant', 'abc-f': 'Fish', 'abc-g': 'Giraffe', 'abc-h': 'Hippo', 'abc-i': 'Iguana', 'abc-j': 'Jellyfish', 'abc-k': 'Koala', 'abc-l': 'Lion', 'abc-m': 'Mouse', 'abc-n': 'Narwhal', 'abc-o': 'Octopus', 'abc-p': 'Pig', 'abc-q': 'Quail', 'abc-r': 'Rabbit', 'abc-s': 'Snake', 'abc-t': 'Turtle', 'abc-u': 'Unicorn', 'abc-v': 'Vulture', 'abc-w': 'Whale', 'abc-x': 'X-ray Fish', 'abc-y': 'Yak', 'abc-z': 'Zebra'});
const params = new URLSearchParams(location.search);
/* 123 Count & Connect: ?s=n1 … n20 */
Object.assign(NAMES, {'n1': 'Dinosaur', 'n2': 'Duck', 'n3': 'Crab', 'n4': 'Ladybug', 'n5': 'Bee', 'n6': 'Snail', 'n7': 'Frog', 'n8': 'Panda', 'n9': 'Monkey', 'n10': 'Cow', 'n11': 'Sheep', 'n12': 'Chick', 'n13': 'Butterfly', 'n14': 'Dolphin', 'n15': 'Seal', 'n16': 'Flamingo', 'n17': 'Squirrel', 'n18': 'Parrot', 'n19': 'Tiger', 'n20': 'Dragon'});
/* My Feelings Friends: ?s=feel-happy … feel-calm */
Object.assign(NAMES, {'w-seal': 'Seal', 'w-beluga': 'Beluga', 'w-penguin': 'Penguin', 'w-orca': 'Orca', 'w-snow-hare': 'Snow Hare', 'w-husky': 'Husky', 'w-arctic-fox': 'Arctic Fox', 'w-puffin': 'Puffin', 'w-snowy-owl': 'Snowy Owl', 'w-walrus': 'Walrus', 'w-polar-bear': 'Polar Bear', 'w-narwhal': 'Narwhal', 'w-reindeer': 'Reindeer', 'w-moose': 'Moose', 'w-yak': 'Yak'});
Object.assign(NAMES, {'feel-happy': 'Happy Dog', 'feel-sad': 'Sad Hippo', 'feel-angry': 'Angry Bear', 'feel-scared': 'Scared Mouse', 'feel-worried': 'Worried Koala', 'feel-excited': 'Excited Bunny', 'feel-proud': 'Proud Lion', 'feel-calm': 'Calm Cat'});
/* Kindness & Friendship: ?s=k-share … k-me (a short kindness story plays in the child's colors) */
Object.assign(NAMES, {'k-share': 'Sharing Bear', 'k-turns': 'Taking Turns Bunny', 'k-help': 'Helpful Dog', 'k-sorry': 'Sorry Cat', 'k-thanks': 'Thank-you Mouse', 'k-play': 'Friendly Fox',
  'k-listen': 'Listening Koala', 'k-gentle': 'Gentle Lamb', 'k-hug': 'Huggy Panda', 'k-cheer': 'Cheering Lion', 'k-home': 'Helpful Pig', 'k-me': 'Kind-to-me Raccoon'});
Object.assign(NAMES, {'m-bunny': 'Hopping Bunny', 'm-frog': 'Jumping Frog', 'm-flamingo': 'Balancing Flamingo', 'm-bear': 'Walking Bear', 'm-crab': 'Sideways Crab', 'm-elephant': 'Stomping Elephant',
  'm-monkey': 'Climbing Monkey', 'm-penguin': 'Waddling Penguin', 'm-giraffe': 'Stretchy Giraffe', 'm-cat': 'Stretchy Cat', 'm-owl': 'Flapping Owl', 'm-turtle': 'Slow Turtle'});
const sheetKey = NAMES[params.get('s')] ? params.get('s') : 'penguin';
const paperSize = params.get('size') === 'letter' ? 'letter' : 'a4';
const IS_ABC = sheetKey.startsWith('abc-');
/* sea animals get rising bubbles instead of sparkles */
const SEA = new Set(['abc-f', 'abc-j', 'abc-n', 'abc-o', 'abc-w', 'abc-x', 'n3', 'n14', 'n15', 'w-beluga', 'w-orca', 'w-narwhal', 'w-seal', 'w-walrus']).has(sheetKey);
/* ABC pages: the animal writes its letter in the air, then "N is for Narwhal!" and confetti */
const LETTER = IS_ABC ? sheetKey.slice(4).toUpperCase() : null;
const IS_123 = /^n\d+$/.test(sheetKey);
const IS_FEEL = sheetKey.startsWith('feel-');
const IS_WINTER = sheetKey.startsWith('w-');
const STORY = sheetKey.startsWith('m-') ? window.MoveStory : sheetKey.startsWith('k-') ? window.KindStory : null;
const IS_KIND = !!STORY;   // story mode: Kindness (k-*) and Move Like the Animals (m-*)
/* winter pages: each animal's own winter move first, then the usual acts; snow falls while it's alive */
const WIN_ACT = { 'w-seal': 'boing', 'w-beluga': 'sway', 'w-penguin': 'slide', 'w-orca': 'bigspin', 'w-snow-hare': 'hop2', 'w-husky': 'wiggle', 'w-arctic-fox': 'hop',
  'w-puffin': 'wobble', 'w-snowy-owl': 'tilt', 'w-walrus': 'yawn', 'w-polar-bear': 'shiver', 'w-narwhal': 'sway', 'w-reindeer': 'hop', 'w-moose': 'stretch', 'w-yak': 'jingle' };
let winterDone = false;
const FEELING = IS_FEEL ? sheetKey.slice(5) : null;
/* Name greeting from the letter boxes: off for now (handwriting on phone cameras isn't reliable enough). ?name=1 turns it on for testing. */
const NAME_READING = new URLSearchParams(location.search).get('name') === '1';
const SHEET = { name: NAMES[sheetKey], mind: `./targets/${sheetKey}-${paperSize}.js`, parts: `targets/${sheetKey}_${paperSize}.json` };

const $ = id => document.getElementById(id);
$('sheet-name').textContent = SHEET.name;
$('start-title').textContent = `Make your ${SHEET.name.toLowerCase()} come alive!`;
$('hint').textContent = `Point the camera at your ${SHEET.name} page`;

/* ---------- renderer & scenes ---------- */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = false;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const video = $('cam');
let videoTex = null;
const bgScene = new THREE.Scene(), orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const arScene = new THREE.Scene(), arCam = new THREE.Camera();
const overlayScene = new THREE.Scene();
const crop = new THREE.Vector2(1, 1);

const softCv = document.createElement('canvas'); softCv.width = 12; softCv.height = 16;   // a tiny copy of the picture = its blur
const softG = softCv.getContext('2d'), softTex = new THREE.CanvasTexture(softCv); softTex.minFilter = THREE.LinearFilter; softTex.generateMipmaps = false;
let softT = 0;
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uSoft: { value: softTex }, uVideo: { value: null }, uScale: { value: crop } },
  vertexShader: `varying vec2 vUv; uniform vec2 uScale;
    void main(){ vUv = (position.xy / uScale) * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
  // the whole camera picture is shown; a soft blur of it fills the rest of a tall screen
  fragmentShader: `varying vec2 vUv; uniform sampler2D uVideo; uniform sampler2D uSoft; uniform vec2 uScale;
    void main(){
      if (vUv.x >= 0.0 && vUv.x <= 1.0 && vUv.y >= 0.0 && vUv.y <= 1.0) { gl_FragColor = texture2D(uVideo, vUv); return; }
      vec2 q = (vUv - 0.5) * min(uScale.x, uScale.y) + 0.5; vec3 c = vec3(0.0);
      for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) c += texture2D(uSoft, clamp(q + (vec2(float(i), float(j)) - 1.5) * vec2(0.05, 0.04), 0.03, 0.97)).rgb;
      gl_FragColor = vec4(c / 16.0 * 0.62, 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
bgQuad.frustumCulled = false;
bgScene.add(bgQuad);

/* ---------- tracking state ---------- */
let controller = null, P = new THREE.Matrix4(), postMatrix = new THREE.Matrix4();
let mw = 1241, mh = 1754, data = null, targetURL = null;
const anchorM = new THREE.Matrix4();
let tracked = false, lastSeen = 0, updates = 0;
const anchor = new THREE.Group();
anchor.matrixAutoUpdate = false;
anchor.visible = false;
arScene.add(anchor);

/* ---------- keeps hold of the page once it was found (follow.js) ---------- */
const FOL = { f: null, M: new THREE.Matrix4(), raw: new THREE.Matrix4(), mind: false, asked: null, askedH: null, speed: 99, seen: 0, t: -1, off: 0 };
const NO_FOLLOW = new URLSearchParams(location.search).get('follow') === '0';
const pageBox = () => { const y = mh / mw / 2; return [-0.47, -y + 0.03, 0.47, y - 0.03]; };
function poseToH(M) {                                             // page -> small picture
  const e = M.elements, p = P.elements, w = FOL.f.w, h = FOL.f.h;
  const col = i => [p[0] * e[i] + p[8] * e[i + 2], p[5] * e[i + 1] + p[9] * e[i + 2], -e[i + 2]], a = col(0), b = col(4), c = col(12);
  const N = [w / 2, 0, w / 2 - 0.5, 0, -h / 2, h / 2 - 0.5, 0, 0, 1], H = mul3(N, [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]);
  return H.map(v => v / H[8]);
}
function hToPose(H, out) {
  const p = P.elements, w = FOL.f.w, h = FOL.f.h, D = mul3([2 / w, 0, 1 / w - 1, 0, -2 / h, 1 - 1 / h, 0, 0, 1], H);
  const G = mul3(inv3([p[0], 0, p[8], 0, p[5], p[9], 0, 0, -1]), D), v = i => new THREE.Vector3(G[i], G[3 + i], G[6 + i]);
  let a = v(0), b = v(1), c = v(2); const k = (c.z > 0 ? -1 : 1) * 2 / (a.length() + b.length());
  a.multiplyScalar(k); b.multiplyScalar(k); c.multiplyScalar(k * mw);
  const m = a.clone().add(b).normalize(), d = a.clone().sub(b); d.addScaledVector(m, -d.dot(m)).normalize();   // square corners again
  a.copy(m).add(d).multiplyScalar(Math.SQRT1_2); b.copy(m).sub(d).multiplyScalar(Math.SQRT1_2);
  const n = a.clone().cross(b);
  out.makeBasis(a.multiplyScalar(mw), b.multiplyScalar(mw), n.multiplyScalar(mw)).setPosition(c);
}
function follow(now) {
  if (NO_FOLLOW || !video.videoWidth || video.currentTime === FOL.t || state === 'start') return;
  FOL.t = video.currentTime;
  if (!FOL.f || FOL.vw !== video.videoWidth) { FOL.f = new Follower(video.videoWidth, video.videoHeight); FOL.vw = video.videoWidth; }
  const F = FOL.f; F.load(video);
  if (F.key) F.step();
  // once the follower holds on well, the heavy page finder rests: the phone stays quick and cool
  if (F.ok) { FOL.good = (FOL.good || 0) + 1; if (!FOL.rest && FOL.good > 75 && state === 'alive') { FOL.rest = true; controller.stopProcessVideo(); } }
  else { FOL.good = 0; if (FOL.rest && F.miss > 4) { FOL.rest = false; FOL.mind = false; controller.processVideo(video); } }
  if (F.ok) { hToPose(F.H, anchorM); tracked = true; lastSeen = now; }
  else if (!FOL.mind) tracked = false;
}

/* the page finder looks at one picture and answers some pictures later. Its answer is matched with the picture it looked at,
   so the follower can start while the phone is moving, also on slower phones */
function hookFinder() {
  const L = controller.inputLoader, load = L.loadInput.bind(L);
  L.loadInput = src => {
    const F = FOL.f; FOL.asked = null;
    if (F && !NO_FOLLOW && src === video) { if (!F.ok) { F.snap(video); FOL.asked = 'snap'; } else { FOL.asked = 'H'; FOL.askedH = F.H.slice(); FOL.speed = F.prev ? F.corners(F.H).reduce((s, q, i) => s + Math.hypot(q[0] - F.corners(F.prev)[i][0], q[1] - F.corners(F.prev)[i][1]), 0) / 4 : 99; } }
    return load(src);
  };
}
function finderSays() {
  const F = FOL.f, st = controller.trackingStates && controller.trackingStates[0];
  if (!F || NO_FOLLOW || !FOL.asked || !st || !st.isTracking || !st.currentModelViewTransform) return;
  let m = controller._glModelViewMatrix(st.currentModelViewTransform, 0);
  if (video.width === controller.inputHeight && video.height === controller.inputWidth) m = controller.getRotatedZ90Matrix(m);
  const H = poseToH(FOL.raw.fromArray(m).multiply(postMatrix)); F.page = pageBox(); if (!F.sane(H)) return;
  const c = F.corners(H);
  if (FOL.asked === 'snap') { if (!F.ok) { F.clear(); F.setKeyAside(H, pageBox()); FOL.off = 0; FOL.seen = 1; } return; }
  if (!F.ok || !F.keys.length) return;
  const now4 = F.corners(FOL.askedH), e = c.reduce((s, q, i) => s + Math.hypot(q[0] - now4[i][0], q[1] - now4[i][1]), 0) / 4;
  FOL.off = e > F.w * 0.05 && FOL.speed < 12 ? FOL.off + 1 : 0;
  if (FOL.off > (FOL.seen < 6 ? 2 : 8)) { F.clear(); FOL.off = 0; return; }                          // they clearly disagree: start again
  if (e < F.w * 0.05 && FOL.speed < 2.5) {                                                          // gently agree on the exact place
    const k = Math.max(0.06, 1 / (++FOL.seen)), S = F.S, nx = q => [q[0] / S, q[1] / S], b = pageBox(), pg = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
    const G = fit(pg, now4.map((q, i) => nx([q[0] + (c[i][0] - q[0]) * k, q[1] + (c[i][1] - q[1]) * k])), null, true); if (!G) return;
    const D = mul3(inv3(FOL.askedH), mul3([S, 0, 0, 0, S, 0, 0, 0, 1], G)), on = M => { const z = mul3(M, D); return z.map(v => v / z[8]); };
    for (const q of F.keys) q.H = on(q.H); F.H = on(F.H); if (F.prev) F.prev = on(F.prev);
  }
}

/* target px -> anchor-local (MindAR: width = 1 unit, origin at page centre, y up) */
const scaleT = () => mw / data.target.width;
function toLocal(x, y) { const k = scaleT(); return new THREE.Vector2((x * k) / mw - 0.5, (mh / 2 - y * k) / mw); }

/* ---------- extraction: unwarp the child's drawing from the camera image ---------- */
const RT_W = 640;
let rt = null, extractScene = null, extractMat = null, regionUV = null;
const mvp = new THREE.Matrix4();
function buildExtraction() {
  const [x0, y0, x1, y1] = data.region;
  const rtH = Math.round(RT_W * (y1 - y0) / (x1 - x0));
  rt = new THREE.WebGLRenderTarget(RT_W, rtH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const a = toLocal(x0, y0), b = toLocal(x1, y1);
  extractMat = new THREE.ShaderMaterial({
    uniforms: {
      uVideo: { value: videoTex }, uMVP: { value: mvp },
      uA: { value: a }, uB: { value: b },
      uPaper: { value: data.paper.map(([x, y]) => toLocal(x, y)) },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D uVideo; uniform mat4 uMVP; uniform vec2 uA; uniform vec2 uB; uniform vec2 uPaper[4];
      vec3 cam(vec2 p){ vec4 c = uMVP * vec4(p, 0.0, 1.0); vec2 uv = c.xy / c.w * 0.5 + 0.5; return texture2D(uVideo, uv).rgb; }
      void main(){
        vec2 p = vec2(mix(uA.x, uB.x, vUv.x), mix(uB.y, uA.y, vUv.y));
        vec3 paper = (cam(uPaper[0]) + cam(uPaper[1]) + cam(uPaper[2]) + cam(uPaper[3])) * 0.25;
        vec3 col = cam(p) / max(paper, vec3(0.25)) * 0.97;
        col = clamp((col - 0.04) * 1.08, 0.0, 1.0);           // a little contrast so crayon pops
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  extractScene = new THREE.Scene();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), extractMat);
  q.frustumCulled = false;
  extractScene.add(q);
  regionUV = (x, y) => new THREE.Vector2((x - x0) / (x1 - x0), 1 - (y - y0) / (y1 - y0));
}
function extract() {
  mvp.copy(P).multiply(anchorM);
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(extractScene, orthoCam);
  renderer.setRenderTarget(null);
}

/* ---------- the character, built from the extracted texture ---------- */
const root = new THREE.Group(), bodyG = new THREE.Group();
const toon = new THREE.Group(); toon.matrixAutoUpdate = false; // squash, stretch, lean and hop live here
const pivots = {};
let shadow = null, patch = null, patchMat = null, lids = [], snow = null, smoke = null, B = null, BP = null;
const rigParts = [];

function partGeometry(polys, origin) {
  const shapes = polys.map(poly => new THREE.Shape(poly.map(([x, y]) => toLocal(x, y))));
  const g = new THREE.ShapeGeometry(shapes);
  const pos = g.attributes.position, uv = g.attributes.uv;
  const k = scaleT();
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i), ly = pos.getY(i);
    const tx = ((lx + 0.5) * mw) / k, ty = (mh / 2 - ly * mw) / k;
    const u = regionUV(tx, ty);
    uv.setXY(i, u.x, u.y);
  }
  g.translate(-origin.x, -origin.y, 0);
  return g;
}
/* a fine grid over the body so it can bend softly (the mask cuts the exact outline) */
function gridGeometry(polys, origin) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const poly of polys) for (const [x, y] of poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const pad = 6; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const nx = 56, ny = Math.max(8, Math.round(nx * (y1 - y0) / (x1 - x0)));
  const inside = (x, y) => polys.some(poly => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; });
  const pos = [], uv = [], idx = [], k = scaleT();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const tx = x0 + (x1 - x0) * i / nx, ty = y0 + (y1 - y0) * j / ny, L = toLocal(tx, ty), u = regionUV(tx, ty);
    pos.push(L.x - origin.x, L.y - origin.y, 0); uv.push(u.x, u.y);
  }
  const cw = (x1 - x0) / nx, ch = (y1 - y0) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const cx = x0 + (i + 0.5) * cw, cy = y0 + (j + 0.5) * ch;
    // keep cells on or near the outline (a little margin: the mask trims the exact edge)
    let keep = false;
    for (const [dx, dy] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.5], [0, 1.5], [-1.5, 0], [1.5, 0]]) if (inside(cx + dx * cw, cy + dy * ch)) { keep = true; break; }
    if (!keep) continue;
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData.rest = Float32Array.from(pos);
  return g;
}
/* cut-out: keep the child's coloring, drop the printed dots, numbers and white paper around the edge.
   Worked out once on the CPU right after the capture, stored as R = alpha, G = soft alpha (bevel), B = drawn outline. */
const BAND = 20;           // target px (150 dpi): soft edge zone where dots, numbers and paper get keyed out
let inkTex = null, CLEAN = false, maskTex = null, sideTex = null, polyFill = null, polySoft = null, MW = 0, MH = 0;
function boxBlur(a, W, H, r, passes) {
  let b = new Float32Array(W * H);
  const pass = (inp, out, horiz) => {
    const n = horiz ? W : H, m = horiz ? H : W, k = 1 / (2 * r + 1);
    for (let j = 0; j < m; j++) {
      const at = i => horiz ? j * W + Math.min(n - 1, Math.max(0, i)) : Math.min(n - 1, Math.max(0, i)) * W + j;
      let acc = 0; for (let i = -r; i <= r; i++) acc += inp[at(i)];
      for (let i = 0; i < n; i++) { out[horiz ? j * W + i : i * W + j] = acc * k; acc += inp[at(i + r + 1)] - inp[at(i - r)]; }
    }
  };
  a = Float32Array.from(a);
  for (let it = 0; it < passes; it++) { pass(a, b, true); pass(b, a, false); }
  return a;
}
function writeMask(R, G, Bc) {
  const px = maskTex.image.data;
  for (let i = 0; i < MW * MH; i++) { const o = i * 4; px[o] = R[i] * 255; px[o + 1] = G[i] * 255; px[o + 2] = Bc[i] * 255; px[o + 3] = 255; }
  maskTex.needsUpdate = true;
}
function buildMask() {
  const [x0, y0, x1, y1] = data.region; MW = RT_W; MH = rt.height; const s = MW / (x1 - x0);
  const c = document.createElement('canvas'); c.width = MW; c.height = MH;
  const g = c.getContext('2d'); g.fillStyle = '#fff';
  const polys = [...data.body, ...data.parts.flatMap(p => p.polys)];
  for (const poly of polys) { g.beginPath(); poly.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * s, (y - y0) * s)); g.closePath(); g.fill(); }
  const src = g.getImageData(0, 0, MW, MH).data;
  polyFill = new Float32Array(MW * MH);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) polyFill[j * MW + i] = src[((MH - 1 - j) * MW + i) * 4] / 255;  // texture row 0 = bottom
  const sigma = BAND * s, r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2));
  polySoft = boxBlur(polyFill, MW, MH, r, 3);
  maskTex = new THREE.DataTexture(new Uint8Array(MW * MH * 4), MW, MH, THREE.RGBAFormat);
  maskTex.minFilter = maskTex.magFilter = THREE.LinearFilter;
  sideTex = new THREE.DataTexture(new Uint8Array(MW * MH * 4).fill(150), MW, MH, THREE.RGBAFormat);
  sideTex.minFilter = sideTex.magFilter = THREE.LinearFilter; sideTex.needsUpdate = true;
  const inner = CLEAN ? polyFill : polySoft.map(v => v > 0.98 ? 1 : 0);   // clean characters: the drawn shape is the edge
  writeMask(inner, boxBlur(inner, MW, MH, CLEAN ? 6 : 4, 2), new Float32Array(MW * MH));
}
function finalizeCutout() {
  const N = MW * MH, px = new Uint8Array(N * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, MW, MH, px);
  const keep = new Float32Array(N), open = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], hi = Math.max(r, g, b), chroma = hi - Math.min(r, g, b);
    keep[i] = Math.min(1, Math.max(0, (chroma - 12) / 24)) * Math.min(1, Math.max(0, (hi - 95) / 50));  // crayon (even pale pink), not ink
    open[i] = hi > 165 && chroma < 22 ? 1 : 0;                                                       // bare paper
  }
  if (CLEAN) { sideColors(px, keep); return; }   // fixed outline: nothing to cut, just the colors
  // crayon strokes leave little white gaps: only paper with no coloring nearby counts as open
  const keepAvg = boxBlur(keep, MW, MH, 4, 2);
  // and only near the outline: deep inside the drawing nothing is ever cut away
  for (let i = 0; i < N; i++) if (keepAvg[i] > 0.12 || polySoft[i] > 0.97) open[i] = 0;
  // flood the bare paper in from outside the outline: white the child left open inside the drawing stays,
  // white that leaks out between the dots goes
  const out = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) if (polyFill[i] < 0.5) { out[i] = 1; q[qt++] = i; }
  while (qh < qt) {
    const i = q[qh++], x = i % MW, y = (i / MW) | 0;
    const nb = [x > 0 ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, y > 0 ? i - MW : -1, y < MH - 1 ? i + MW : -1];
    for (const j of nb) if (j >= 0 && !out[j] && open[j]) { out[j] = 1; q[qt++] = j; }
  }
  // the printed dots and numbers sit right against that paper: drop anything uncolored next to it
  const near = boxBlur(Float32Array.from(out), MW, MH, Math.max(2, Math.round(RT_W / (data.region[2] - data.region[0]) * 11)), 1);
  const alpha0 = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (out[i]) continue;
    alpha0[i] = near[i] > 0.01 && polySoft[i] < 0.97 ? Math.min(1, Math.max(0, (keepAvg[i] - 0.3) / 0.25)) : 1;
  }
  const sm = boxBlur(alpha0, MW, MH, 6, 3);                       // round off the bites the dots leave: smooth, flowing edge
  const alpha = sm.map(v => Math.min(1, Math.max(0, (v - 0.5) / 0.08 + 0.5)));
  const nearEdge = boxBlur(alpha, MW, MH, 3, 2);
  const ink = alpha.map((v, i) => v * Math.min(1, Math.max(0, (0.97 - nearEdge[i]) / 0.2)));
  writeMask(alpha, boxBlur(alpha, MW, MH, 4, 2), ink);
  sideColors(px, keep);
}
/* the child's colors smoothed, without the printed lines: for the thickness, and to paint over the printed ink */
function sideColors(px, keep) {
  const N = MW * MH, sp = sideTex.image.data;
  for (let ch = 0; ch < 3; ch++) {
    const w = new Float32Array(N), v = new Float32Array(N);
    for (let i = 0; i < N; i++) { const hi = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); const k = keep[i] + (hi > 150 ? 0.03 : 0); w[i] = k + 1e-4; v[i] = px[i * 4 + ch] * w[i]; }
    const bw = boxBlur(w, MW, MH, 6, 2), bv = boxBlur(v, MW, MH, 6, 2);
    for (let i = 0; i < N; i++) sp[i * 4 + ch] = bv[i] / bw[i];
  }
  for (let i = 0; i < N; i++) sp[i * 4 + 3] = 255;
  sideTex.needsUpdate = true;
}
const CUT_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const CUT_FS = `varying vec2 vUv; uniform sampler2D uMap; uniform sampler2D uMask; uniform sampler2D uSideMap; uniform sampler2D uInk; uniform float uClean; uniform vec2 uPx; uniform float uSide;
  void main(){
    vec3 k = texture2D(uMask, vUv).rgb;
    if (k.r < 0.02) discard;
    vec3 c = texture2D(uMap, vUv).rgb;
    if (uSide > 0.5) { gl_FragColor = vec4(texture2D(uSideMap, vUv).rgb * 0.62, uClean > 0.5 ? k.r : smoothstep(0.6, 0.75, k.g)); return; }
    if (uClean > 0.5) {   // printed lines in the camera image give way to the child's color; crisp lines go on top
      vec3 sc = texture2D(uSideMap, vUv).rgb;
      c = mix(c, sc, 1.0 - smoothstep(0.38, 0.62, max(c.r, max(c.g, c.b))));
      // a thin white gap between the coloring and the line gets the color next to it
      float edge = 1.0 - smoothstep(0.7, 0.93, k.g), white = smoothstep(0.72, 0.88, min(c.r, min(c.g, c.b)));
      c = mix(c, sc, edge * white);
    }
    // bevel: light from the top left falls on a rounded edge
    vec2 e = uPx * 3.0;
    vec2 n = vec2(texture2D(uMask, vUv + vec2(e.x, 0.0)).g - texture2D(uMask, vUv - vec2(e.x, 0.0)).g,
                  texture2D(uMask, vUv + vec2(0.0, e.y)).g - texture2D(uMask, vUv - vec2(0.0, e.y)).g);
    float lit = dot(n, normalize(vec2(1.0, -1.0))) * 2.0;
    float rim = 1.0 - smoothstep(0.55, 1.0, k.g);
    c = c * (1.0 - 0.2 * rim) + vec3(max(0.0, lit)) * 0.3 - vec3(max(0.0, -lit)) * 0.22;
    c = mix(c, vec3(0.13, 0.1, 0.1), k.b * 0.9);                 // a clean drawn outline where the dots used to be
    if (uClean > 0.5) { vec4 ik = texture2D(uInk, vUv); c = mix(c, ik.rgb, ik.a); }
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), k.r);
  }`;
const LAYERS = 6, DEPTH = 0.014;   // thickness behind the cut-out, in page widths
function cutMat(side) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: rt.texture }, uMask: { value: maskTex }, uSideMap: { value: sideTex }, uInk: { value: inkTex }, uClean: { value: CLEAN ? 1 : 0 }, uPx: { value: new THREE.Vector2(1 / RT_W, 1 / rt.height) }, uSide: { value: side ? 1 : 0 } },
    vertexShader: CUT_VS, fragmentShader: CUT_FS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  });
}
function partMesh(polys, origin, order, geoIn) {
  const geo = geoIn || partGeometry(polys, origin), grp = new THREE.Group();
  geo.computeBoundingSphere(); geo.boundingSphere.radius *= 3;
  const side = cutMat(true);
  for (let i = LAYERS; i >= 1; i--) {             // stacked copies behind = a thick, chunky cut-out
    const l = new THREE.Mesh(geo, side); l.position.z = -DEPTH * i / LAYERS; l.renderOrder = 3; grp.add(l);
  }
  const m = new THREE.Mesh(geo, cutMat(false)); m.renderOrder = order; grp.add(m);
  return grp;
}
function dot(r, color, opacity) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthTest: false, depthWrite: false });
}

function buildCharacter() {
  B = toLocal(...data.base);                                   // feet: where the character stands on the page
  BP = data.bodyPivot ? toLocal(...data.bodyPivot) : B.clone(); // body pivot (the top for swinging bells and stockings)
  root.position.set(B.x, B.y, 0.002);
  anchor.add(root);
  root.add(toon); toon.add(bodyG);
  bodyG.position.set(BP.x - B.x, BP.y - B.y, 0); bodyG.userData.base = bodyG.position.clone();

  // paper patch: covers the drawing on the page once it has jumped off
  const sil = data.silhouette;
  patchMat = new THREE.ShaderMaterial({
    uniforms: { uVideo: { value: videoTex }, uMVP: { value: mvp }, uPaper: { value: data.paper.map(([x, y]) => toLocal(x, y)) }, uOpacity: { value: 0 } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vP; uniform sampler2D uVideo; uniform mat4 uMVP; uniform vec2 uPaper[4]; uniform float uOpacity;
      vec3 cam(vec2 p){ vec4 c = uMVP * vec4(p, 0.0, 1.0); return texture2D(uVideo, c.xy / c.w * 0.5 + 0.5).rgb; }
      void main(){
        // paper colour follows the light across the page: blend the four blank corners by position
        float u = clamp((vP.x - uPaper[0].x) / (uPaper[1].x - uPaper[0].x), 0.0, 1.0);
        float v = clamp((vP.y - uPaper[0].y) / (uPaper[2].y - uPaper[0].y), 0.0, 1.0);
        vec3 top = mix(cam(uPaper[0]), cam(uPaper[1]), u), bot = mix(cam(uPaper[2]), cam(uPaper[3]), u);
        gl_FragColor = vec4(mix(top, bot, v), uOpacity);
      }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  // grow the patch a little around each outline so hand shake never lets the printed drawing peek out
  const grow = (poly, px) => { const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cy = poly.reduce((a, p) => a + p[1], 0) / poly.length;
    return poly.map(([x, y]) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = (d + px) / d; return [cx + dx * k, cy + dy * k]; }); };
  const pg = new THREE.ShapeGeometry(sil.map(poly => new THREE.Shape(grow(poly, 14).map(([x, y]) => toLocal(x, y)))));
  patch = new THREE.Mesh(pg, patchMat);
  if (HERO.want) {                                     // premium pages: the whole drawing, dots and numbers leave the paper
    // the paper color is read per grid point, right outside the four edges of the patch, so it meets the real paper without a visible border
    patchMat.uniforms.uBox = { value: new THREE.Vector4() }; patchMat.uniforms.uHole = { value: new THREE.Vector2(0, 0) };
    patchMat.vertexShader = `varying vec2 vQ; varying vec3 vC; uniform sampler2D uVideo; uniform mat4 uMVP; uniform vec2 uPaper[4]; uniform vec4 uBox; uniform vec2 uHole;
      vec3 cam(vec2 p){ vec4 c = uMVP * vec4(p, 0.0, 1.0); return texture2D(uVideo, clamp(c.xy / c.w * 0.5 + 0.5, 0.002, 0.998)).rgb; }
      vec3 hiOf(vec3 a, vec3 b){ return dot(b, vec3(1.0)) > dot(a, vec3(1.0)) ? b : a; }
      vec3 pap(vec2 p){ vec2 d = sign((uPaper[0] + uPaper[3]) * 0.5 - p) * 0.016; vec3 c = cam(p);
        c = hiOf(c, cam(p + vec2(d.x, 0.0))); c = hiOf(c, cam(p + vec2(0.0, d.y))); c = hiOf(c, cam(p + vec2(2.0 * d.x, 0.0)));
        c = hiOf(c, cam(p + vec2(0.0, 2.0 * d.y))); return hiOf(c, cam(p + 1.4 * d)); }
      vec4 edge(vec2 p, vec2 along, vec2 outw, vec3 base, float dist){     // color just outside one edge; ink and crayon don't count as paper
        vec3 sum = vec3(0.0); float w = 0.0;
        for (int i = -3; i <= 3; i++) for (int j = 0; j < 2; j++) {
          vec3 c = cam(p + along * float(i) * 0.006 + outw * (0.002 + 0.004 * float(j)));
          float r = dot(c, vec3(1.0)) / max(0.01, dot(base, vec3(1.0))), k = smoothstep(0.72, 0.84, r) * (1.0 - smoothstep(1.25, 1.4, r)) + 0.001;
          vec3 n = c / max(0.01, dot(c, vec3(1.0))) - base / max(0.01, dot(base, vec3(1.0))); k *= 1.0 - smoothstep(0.03, 0.07, length(n)) * 0.999;
          sum += mix(base, c, step(0.01, k)) * k; w += k; }
        return vec4(sum / w, min(1.0, w / 5.0) / pow(dist + 0.004, 1.6)); }
      void main(){
        vQ = uv; vec2 p = position.xy;
        vec3 k0 = pap(uPaper[0]), k1 = pap(uPaper[1]), k2 = pap(uPaper[2]), k3 = pap(uPaper[3]), kt = hiOf(hiOf(k0, k1), hiOf(k2, k3));
        k0 = max(k0, kt * 0.7); k1 = max(k1, kt * 0.7); k2 = max(k2, kt * 0.7); k3 = max(k3, kt * 0.7);
        vec3 base = mix(mix(k0, k1, uv.x), mix(k2, k3, uv.x), 1.0 - uv.y);
        vec2 X = vec2(1.0, 0.0), Y = vec2(0.0, 1.0);
        vec4 l = edge(vec2(uBox.x, p.y), Y, -X, base, p.x - uBox.x), r = edge(vec2(uBox.z, p.y), Y, X, base, uBox.z - p.x),
             t = edge(vec2(p.x, uBox.w), X, Y, base, uBox.w - p.y), b = edge(vec2(p.x, uBox.y), X, -Y, base, p.y - uBox.y);
        if (uHole.x > 0.0) { b.a *= smoothstep(uHole.x + 0.03, uHole.x + 0.08, uv.x); l.a *= smoothstep(uHole.y + 0.03, uHole.y + 0.08, uv.y); }
        vC = (l.rgb * l.a + r.rgb * r.a + t.rgb * t.a + b.rgb * b.a + base * 2.0) / (l.a + r.a + t.a + b.a + 2.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
    patchMat.fragmentShader = `varying vec2 vQ; varying vec3 vC; uniform float uOpacity; uniform vec2 uHole;
      void main(){ vec2 e = min(vQ, 1.0 - vQ); float o = max(smoothstep(uHole.x, uHole.x + 0.014, vQ.x), smoothstep(uHole.y, uHole.y + 0.014, vQ.y));   // the little sample animal in the corner stays
        gl_FragColor = vec4(vC, uOpacity * smoothstep(0.0, 0.014, min(e.x, e.y)) * (uHole.x > 0.0 ? o : 1.0)); }`;
    coverBox(data.region);
  }
  patch.position.z = 0.0005; patch.renderOrder = 1;
  patch.visible = false;   // the printed drawing stays on the paper; a thick copy pops out of it
  anchor.add(patch);

  const sw = (data.region[2] - data.region[0]) * scaleT() / mw;
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(sw * 0.8, sw * 0.16), dot(1, 'rgba(0,0,0,1)', 0.32));
  shadow.position.set(B.x, B.y + 0.01, 0.001); shadow.renderOrder = 2;
  anchor.add(shadow);


  buildMask();
  if (data.motion !== 'swing') {
    softGeo = gridGeometry(data.body, BP);
    const r = softGeo.userData.rest; let ymin = 1e9, ymax = -1e9, xmin = 1e9, xmax = -1e9;
    for (let i = 0; i < r.length; i += 3) { xmin = Math.min(xmin, r[i]); xmax = Math.max(xmax, r[i]); ymin = Math.min(ymin, r[i + 1]); ymax = Math.max(ymax, r[i + 1]); }
    SOFT.ymin = ymin; SOFT.H = ymax - ymin; SOFT.xc = (xmin + xmax) / 2; SOFT.W = xmax - xmin;
    SOFT.swim = SEA || SOFT.W > SOFT.H * 1.45;            // long animals swim with a wave instead of bending upright
    bodyG.add(partMesh(data.body, BP, 6, softGeo));
  } else bodyG.add(partMesh(data.body, BP, 6));
  for (const p of data.parts) {
    const o = toLocal(...p.pivot), parentOrigin = p.parent === 'root' ? B : BP;
    const piv = new THREE.Group(); piv.position.set(o.x - parentOrigin.x, o.y - parentOrigin.y, 0); piv.userData = { base: piv.position.clone(), motion: p.motion };
    piv.add(partMesh(p.polys, o, p.order));
    (p.parent === 'root' ? toon : bodyG).add(piv); piv.userData.a = 0; piv.userData.va = 0; rigParts.push(piv);
  }
  // eyelids take their color from the child's coloring next to each eye
  data.eyes.forEach(([x, y, r], i) => {
    const o = toLocal(x, y), rr = (r * scaleT() / mw) * 1.25;
    const s = regionUV(...data.lid[i]);
    const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.ShaderMaterial({
      uniforms: { uMap: { value: rt.texture }, uS: { value: s } },
      vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec2 uS; void main(){ gl_FragColor = vec4(texture2D(uMap, uS).rgb, 1.0); }`,
      depthTest: false, depthWrite: false,
    }));
    m.position.set(o.x - BP.x, o.y - BP.y + rr * 0.15, 0); m.renderOrder = 9; m.visible = false;
    bodyG.add(m); lids.push(m);
  });
  // chimney smoke
  if (data.smoke) {
    const o = toLocal(...data.smoke), N = 7, pos = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    smoke = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.07, color: 0xdcdcdc, map: dot(1, 'rgba(255,255,255,1)', 1).map, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
    smoke.position.set(o.x - BP.x, o.y - BP.y, 0); smoke.renderOrder = 7; smoke.frustumCulled = false;
    bodyG.add(smoke);
  }
  // snow
  const N = 46, pos = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) { seed.push([Math.random() * 0.9 - 0.45, Math.random() * 1.0, (Math.random() - 0.5) * 0.25, 0.08 + Math.random() * 0.1]); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sc = document.createElement('canvas'); sc.width = sc.height = 32;
  const sx = sc.getContext('2d'); const grd = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(.5, 'rgba(255,255,255,.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  sx.fillStyle = grd; sx.fillRect(0, 0, 32, 32);
  snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: SEA ? 0.04 : IS_ABC || IS_123 ? 0.028 : 0.034, color: SEA ? 0xcdeeff : IS_ABC ? 0xffd34d : IS_123 ? 0xff9ec4 : 0x9fd3ff, map: new THREE.CanvasTexture(sc), transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
  snow.userData.seed = seed; snow.renderOrder = 10; snow.frustumCulled = false;
  root.add(snow);
  root.visible = false; shadow.visible = false;
  if (IS_ABC) buildLetterFX();
}


/* ---------- ABC letter show: a glowing letter is written in the air, its name pops up, confetti ---------- */
const LFX = { built: false, t: -1, burst: false, shows: 0 };
function glowTex(r, g, b, star = true) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, `rgba(${r},${g},${b},.95)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  if (star) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(32, 4); x.lineTo(32, 60); x.moveTo(4, 32); x.lineTo(60, 32); x.stroke(); }   // a little star
  return new THREE.CanvasTexture(c);
}
function buildLetterFX() {
  const [x0, y0, x1, y1] = data.region;
  const H = 0.24;                                                   // letter height in page widths
  // float the letter up beside the animal, over the page's own big letter (left of the animal)
  const side = toLocal(x0, (y0 + y1) / 2);
  LFX.center = new THREE.Vector3(Math.max(side.x - B.x - H * 0.62, -0.5 - B.x + H * 0.55), side.y - B.y + 0.02, 0.03);
  LFX.H = H;
  // letter texture: drawn once the font is ready
  const c = document.createElement('canvas'); c.width = c.height = 256; LFX.canvas = c;
  const tex = new THREE.CanvasTexture(c);
  LFX.mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uRev: { value: 0 }, uFade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uRev; uniform float uFade;
      void main(){ vec4 c = texture2D(uMap, vUv); float s = vUv.x * 0.55 + (1.0 - vUv.y) * 0.45;
        float a = c.a * (1.0 - smoothstep(uRev - 0.025, uRev, s)) * uFade; gl_FragColor = vec4(c.rgb, a); }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  LFX.mesh = new THREE.Mesh(new THREE.PlaneGeometry(H, H), LFX.mat);
  LFX.mesh.position.copy(LFX.center); LFX.mesh.renderOrder = 13; LFX.mesh.visible = false; root.add(LFX.mesh);
  // the sparkle that "writes" the letter, and its trail
  LFX.head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(255, 214, 90), transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  LFX.head.renderOrder = 15; LFX.head.visible = false; root.add(LFX.head);
  const TN = 70, tpos = new Float32Array(TN * 3); LFX.trail = [];
  for (let i = 0; i < TN; i++) LFX.trail.push({ x: 0, y: 0, vx: 0, vy: 0, life: 0 });
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tpos, 3));
  LFX.trailPts = new THREE.Points(tg, new THREE.PointsMaterial({ size: 0.022, map: glowTex(255, 200, 80), transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  LFX.trailPts.renderOrder = 14; LFX.trailPts.frustumCulled = false; LFX.trailPts.visible = false; root.add(LFX.trailPts);
  // "N is for Narwhal!" label (always faces the phone)
  const bc = document.createElement('canvas'); bc.width = 640; bc.height = 150; LFX.bannerCanvas = bc;
  LFX.banner = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthTest: false, depthWrite: false }));
  LFX.banner.renderOrder = 16; LFX.banner.visible = false; root.add(LFX.banner);
  // confetti
  const CN = 90, cpos = new Float32Array(CN * 3), ccol = new Float32Array(CN * 3); LFX.conf = [];
  const pal = [[1, 0.35, 0.24], [1, 0.78, 0.23], [0.25, 0.71, 0.64], [0.44, 0.72, 0.91], [1, 0.62, 0.77]];
  for (let i = 0; i < CN; i++) { const p = pal[i % pal.length]; ccol.set(p, i * 3); LFX.conf.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cpos, 3)); cg.setAttribute('color', new THREE.BufferAttribute(ccol, 3));
  const sq = document.createElement('canvas'); sq.width = sq.height = 16; const sx = sq.getContext('2d'); sx.fillStyle = '#fff'; sx.fillRect(3, 1, 10, 14);
  LFX.confPts = new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.02, vertexColors: true, map: new THREE.CanvasTexture(sq), transparent: true, depthTest: false, depthWrite: false }));
  LFX.confPts.renderOrder = 17; LFX.confPts.frustumCulled = false; LFX.confPts.visible = false; root.add(LFX.confPts);
  const draw = () => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 256);
    g.font = '800 236px Gluten, "Chalkboard SE", "Comic Sans MS", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.shadowColor = 'rgba(255,190,60,.95)'; g.shadowBlur = 18;
    g.lineWidth = 18; g.strokeStyle = '#fffaf0'; g.strokeText(LETTER, 128, 142);
    g.shadowBlur = 0; const gr = g.createLinearGradient(0, 30, 0, 230); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#ff8a3d');
    g.fillStyle = gr; g.fillText(LETTER, 128, 142);
    tex.needsUpdate = true;
    // where the writing sparkle is for each moment of the reveal: the middle of the letter at that wipe position
    const px = g.getImageData(0, 0, 256, 256).data, path = []; let last = [0.2, 0.8];
    for (let k = 0; k <= 60; k++) {
      const s0 = k / 60; let sx2 = 0, sy2 = 0, n = 0;
      for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) {
        if (px[(y * 256 + x) * 4 + 3] < 160) continue;
        const u = x / 256, v = 1 - y / 256, s1 = u * 0.55 + (1 - v) * 0.45;
        if (Math.abs(s1 - s0) < 0.02) { sx2 += u; sy2 += v; n++; }
      }
      if (n) last = [sx2 / n, sy2 / n]; path.push(last.slice());
    }
    LFX.path = path;
    // label
    const b = bc.getContext('2d'); b.clearRect(0, 0, 640, 150);
    const word = NAMES[sheetKey], txt = `${LETTER} is for ${word}!`;
    let fs = 70; b.font = `800 ${fs}px Gluten, "Chalkboard SE", "Comic Sans MS", cursive`;
    while (b.measureText(txt).width > 560 && fs > 30) { fs -= 4; b.font = `800 ${fs}px Gluten, "Chalkboard SE", "Comic Sans MS", cursive`; }
    const w = b.measureText(txt).width + 70;
    b.fillStyle = 'rgba(255,252,246,.96)'; b.strokeStyle = '#2a1c15'; b.lineWidth = 7; b.beginPath(); b.roundRect((640 - w) / 2, 12, w, 126, 63); b.fill(); b.stroke();
    b.fillStyle = '#2a1c15'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(txt, 320, 80);
    LFX.banner.material.map.needsUpdate = true;
    LFX.built = true;
  };
  (document.fonts && document.fonts.load ? document.fonts.load('800 120px Gluten').catch(() => {}) : Promise.resolve()).then(draw);
}
const LT = { write0: 0.35, write1: 2.2, burst: 2.35, out0: 4.6, out1: 5.2 };   // seconds (in the calmer show tempo)
function startLetterShow() { LFX.t = 0; LFX.burst = false; LFX.shows++; }
function stepLetterFX(dt) {
  if (!LFX.built) return;
  const on = LFX.t >= 0;
  LFX.mesh.visible = LFX.head.visible = LFX.trailPts.visible = LFX.banner.visible = LFX.confPts.visible = on;
  if (!on) return;
  LFX.t += dt; const t = LFX.t, H = LFX.H, C = LFX.center;
  const rev = THREE.MathUtils.clamp((t - LT.write0) / (LT.write1 - LT.write0), 0, 1);
  const fade = Math.min(1, t / 0.2) * (1 - THREE.MathUtils.clamp((t - LT.out0) / (LT.out1 - LT.out0), 0, 1));
  LFX.mat.uniforms.uRev.value = rev * 1.03; LFX.mat.uniforms.uFade.value = fade;
  const pop = t > LT.write1 ? 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, (t - LT.write1) / 0.35) * Math.PI)) : 1;
  LFX.mesh.scale.setScalar(pop * (0.9 + 0.1 * Math.min(1, t / 0.4)));
  LFX.mesh.position.set(C.x, C.y + 0.008 * Math.sin(t * 2.2), C.z);
  // the writing sparkle
  const writing = t >= LT.write0 && t <= LT.write1;
  const p = LFX.path[Math.round(rev * 60)], hx = C.x + (p[0] - 0.5) * H, hy = C.y + (p[1] - 0.5) * H;
  LFX.head.position.set(hx, hy, C.z + 0.005);
  LFX.head.scale.setScalar(writing ? 0.075 + 0.015 * Math.sin(t * 30) : 0.0001);
  // trail: sparkles fall off the pen
  const tp = LFX.trailPts.geometry.attributes.position;
  LFX.trail.forEach((q, i) => {
    if (writing && q.life <= 0 && Math.random() < 0.5) { q.x = hx; q.y = hy; q.vx = (Math.random() - 0.5) * 0.08; q.vy = -0.02 - Math.random() * 0.05; q.life = 0.5 + Math.random() * 0.5; }
    if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    tp.setXYZ(i, q.x, q.y, q.life > 0 ? C.z + 0.004 : 99);
  });
  tp.needsUpdate = true; LFX.trailPts.material.opacity = 0.9 * fade;
  // label pops in after the letter is written
  const bt = THREE.MathUtils.clamp((t - LT.burst) / 0.3, 0, 1), bw = 0.42 * (bt < 1 ? Math.sin(bt * Math.PI / 2) * 1.12 : 1);
  LFX.banner.scale.set(bw, bw * 150 / 640, 1);
  LFX.banner.position.set(C.x + H * 0.35, C.y - H * 0.66, C.z + 0.01);
  LFX.banner.material.opacity = fade;
  // confetti burst
  if (!LFX.burst && t >= LT.burst) {
    LFX.burst = true;
    LFX.conf.forEach(q => { const a = Math.random() * Math.PI * 2, sp = 0.25 + Math.random() * 0.45;
      q.x = C.x; q.y = C.y; q.z = C.z; q.vx = Math.cos(a) * sp * 0.8; q.vy = Math.abs(Math.sin(a)) * sp + 0.15; q.vz = (Math.random() - 0.5) * 0.2; q.life = 1.6 + Math.random() * 1.2; });
  }
  const cp = LFX.confPts.geometry.attributes.position;
  LFX.conf.forEach((q, i) => {
    if (q.life > 0) { q.life -= dt; q.vy -= 0.9 * dt; q.vx *= 0.985; q.x += q.vx * dt + 0.01 * Math.sin(t * 9 + i) * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
    cp.setXYZ(i, q.x, q.y, q.life > 0 ? q.z : 99);
  });
  cp.needsUpdate = true;
  if (t > LT.out1 && LFX.conf.every(q => q.life <= 0)) LFX.t = -1;
}

/* ---------- watermark burned into the recording ---------- */
let wm = null;
function buildWatermark() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(42,28,21,.62)'; g.beginPath(); g.roundRect(4, 8, 504, 96, 48); g.fill();
  g.fillStyle = '#e0574c'; g.beginPath(); g.arc(58, 56, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fffcf6'; g.font = '800 46px Gluten, "Chalkboard SE", "Comic Sans MS", cursive'; g.textBaseline = 'middle';
  g.fillText('MaryMariiArt', 86, 60);
  const t = new THREE.CanvasTexture(c);
  wm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  overlayScene.add(wm);
}
function layoutWatermark() {
  if (!wm) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const pxW = Math.min(200, w * 0.42), pxH = pxW * 112 / 512;
  wm.scale.set(pxW / w * 2, pxH / h * 2, 1);
  wm.position.set(1 - (pxW / 2 + 14) / w * 2, -1 + (pxH / 2 + 14) / h * 2, 0);
}

/* ---------- layout ---------- */
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  if (video.videoWidth) {
    const va = video.videoWidth / video.videoHeight, sa = w / h;
    if (va > sa) crop.set(1, sa / va); else crop.set(va / sa, 1);   // show the whole camera picture, never a cropped (zoomed-in) one
  }
  const C = new THREE.Matrix4().makeScale(crop.x, crop.y, 1);
  arCam.projectionMatrix.copy(C).multiply(P);
  arCam.projectionMatrixInverse.copy(arCam.projectionMatrix).invert();
  layoutWatermark();
}
window.addEventListener('resize', resize);

/* ---------- name reading (on this phone only) + speech bubble ---------- */
let nameRT = null, nameScene = null, nameInfo = null, childName = null, ocrWorker = null, ocrLoading = null;
const NAME_SCALE = 1.5;
const PADX = 80, PADY = 70;               // extra margin (target px) so we can snap to the printed boxes
function buildNameReader() {
  if (!data.nameBoxes) return;
  const bx = data.nameBoxes;
  const X0 = bx[0][0] - PADX, Y0 = Math.min(...bx.map(b => b[1])) - PADY, X1 = bx[bx.length - 1][2] + PADX, Y1 = Math.max(...bx.map(b => b[3])) + PADY;
  data.nameRegion = [X0, Y0, X1, Y1];
  nameRT = new THREE.WebGLRenderTarget(Math.round((X1 - X0) * NAME_SCALE), Math.round((Y1 - Y0) * NAME_SCALE), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const m = new THREE.ShaderMaterial({ uniforms: { ...extractMat.uniforms, uA: { value: toLocal(X0, Y0) }, uB: { value: toLocal(X1, Y1) } },
    vertexShader: extractMat.vertexShader, fragmentShader: extractMat.fragmentShader });
  nameScene = new THREE.Scene();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; nameScene.add(q);
}
/* find the printed boxes in the grabbed strip: the empty inside of each square is a white blob of known size */
/* Find the row of printed boxes near where tracking says it is: its two long horizontal edges give the tilt
   and the height, then the twenty vertical edges give the exact position. Returns box interiors as rotated rects. */
function findBoxes(g, w, h) {
  const S = NAME_SCALE, nb = data.nameBoxes;
  const bh = (nb[0][3] - nb[0][1]) * S, edges = nb.flatMap(b => [(b[0] - nb[0][0]) * S, (b[2] - nb[0][0]) * S]);
  // dark = darker than the neighbourhood (box lines are faint at camera resolution)
  const R = 12, I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  const xs = [], ys = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const mean = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    if (g[y * w + x] < mean * 0.93) { xs.push(x); ys.push(y); }
  }
  const expR = PADY * S, expC = PADX * S;
  let best = null;
  for (let th = -4; th <= 4.01; th += 0.5) {
    const t = th * Math.PI / 180, sn = Math.sin(t), cs = Math.cos(t);
    const H = new Float32Array(h + w + 2), off = w;
    for (let i = 0; i < xs.length; i++) { const r = Math.round(-xs[i] * sn + ys[i] * cs) + off; if (r >= 0 && r < H.length) H[r]++; }
    const Hs = (r) => (H[r - 1] || 0) + (H[r] || 0) + (H[r + 1] || 0);
    for (let r1 = Math.round(expR - 50); r1 <= expR + 50; r1++) for (let s = Math.round(bh * 0.88); s <= bh * 1.12; s++) {
      const sc = Hs(r1 + off) + Hs(r1 + s + off);
      if (!best || sc > best.sc) best = { sc, th, r1, s };
    }
  }
  if (!best) return null;
  const t = best.th * Math.PI / 180, sn = Math.sin(t), cs = Math.cos(t), k = best.s / bh;
  const Hc = new Float32Array(2 * w + h);
  for (let i = 0; i < xs.length; i++) {
    const r = -xs[i] * sn + ys[i] * cs;
    if (r > best.r1 + 0.15 * best.s && r < best.r1 + 0.85 * best.s) { const c = Math.round(xs[i] * cs + ys[i] * sn) + h; if (c >= 0 && c < Hc.length) Hc[c]++; }
  }
  const Hcs = (c) => (Hc[c - 1] || 0) + (Hc[c] || 0) + (Hc[c + 1] || 0);
  let bc = null;
  for (let c0 = Math.round(expC - 70); c0 <= expC + 70; c0++) {
    let sc = 0; for (const e of edges) sc += Hcs(Math.round(c0 + e * k) + h);
    if (!bc || sc > bc.sc) bc = { sc, c0 };
  }
  // quality check: the vertical edges must really be there
  const lineStrength = bc.sc / edges.length;
  const boxes = nb.map(b => ({ c0: bc.c0 + (b[0] - nb[0][0]) * S * k, c1: bc.c0 + (b[2] - nb[0][0]) * S * k, r0: best.r1, r1: best.r1 + best.s }));
  return { boxes, rot: { sn, cs }, angle: best.th, scale: +k.toFixed(3), lineStrength: +lineStrength.toFixed(1) };
}
/* sample the strip in the row's rotated frame */
function sampleRot(g, w, h, rot, c, r) {
  const x = c * rot.cs - r * rot.sn, y = c * rot.sn + r * rot.cs;
  const xi = Math.round(x), yi = Math.round(y);
  return (xi < 0 || yi < 0 || xi >= w || yi >= h) ? 1 : g[yi * w + xi];
}
let stripDim = false; const DIM_PAPER = Number(new URLSearchParams(location.search).get('dim')) || 0.9;
function grabName() {
  mvp.copy(P).multiply(anchorM);
  renderer.setRenderTarget(nameRT); renderer.clear(); renderer.render(nameScene, orthoCam); renderer.setRenderTarget(null);
  const w = nameRT.width, h = nameRT.height, px = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(nameRT, 0, 0, w, h, px);
  const g = new Float32Array(w * h);           // grey, top row first
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((h - 1 - y) * w + x) * 4; g[y * w + x] = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
  }
  // stretch to the paper's own white and the ink's black, so dim or warm lamp light reads like daylight
  const smp = []; for (let i = 0; i < g.length; i += 7) smp.push(g[i]); smp.sort((a, b) => a - b);
  const lo = smp[Math.floor(smp.length * 0.02)], hi = smp[Math.floor(smp.length * 0.9)], span = Math.max(0.08, hi - lo);
  stripDim = hi < DIM_PAPER; window.__paperHi = hi;                          // only correct pages that are actually dim; daylight pages stay as they are
  if (stripDim) for (let i = 0; i < g.length; i++) g[i] = Math.min(1, Math.max(0, (g[i] - lo) / span * 0.92 + 0.04));
  return { g, w, h };
}
function loadOCR() {
  if (ocrLoading) return ocrLoading;
  const base = new URL('./ocr/', location.href).href;
  ocrLoading = import('./ocr/tesseract.esm.min.js').then(async T => {
    const createWorker = T.createWorker || T.default.createWorker;
    ocrWorker = await createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true });
    await ocrWorker.setParameters({ tessedit_pageseg_mode: '8', tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' });
    return ocrWorker;
  }).catch(e => { console.warn('OCR unavailable', e); return null; });
  return ocrLoading;
}
async function readNameOnce() {
  nameInfo = { status: 'reading' };
  if (!nameRT) { nameInfo = { status: 'no-boxes' }; return; }
  const { g, w, h } = grabName();
  const found = findBoxes(g, w, h);
  if (window.__debugStrip) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = g[i] * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); window.__debugStrip = c.toDataURL(); }
  if (!found || found.lineStrength < 4) { nameInfo = { status: 'boxes-not-found', ...(found ? { lineStrength: found.lineStrength } : {}) }; return; }
  const ink = [], cells = [];
  for (const b of found.boxes) {                       // box interior, inset to stay clear of the printed lines
    const ic = (b.c1 - b.c0) * 0.15, ir = (b.r1 - b.r0) * 0.13;
    const cw = Math.max(4, Math.round(b.c1 - b.c0 - 2 * ic)), ch = Math.max(4, Math.round(b.r1 - b.r0 - 2 * ir));
    const cell = new Float32Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell[y * cw + x] = sampleRot(g, w, h, found.rot, b.c0 + ic + x, b.r0 + ir + y);
    cells.push({ cell, cw, ch });
  }
  // adaptive ink level: halfway between this page's paper and the darkest pen strokes inside the boxes
  const all = []; cells.forEach(c => { for (let i = 0; i < c.cell.length; i += 3) all.push(c.cell[i]); }); all.sort((a, b) => a - b);
  const paperV = all[Math.floor(all.length * 0.7)], inkV = all[Math.floor(all.length * 0.01)], contrast = paperV - inkV;
  const T = contrast > 0.18 ? (paperV + inkV) / 2 : 0.5, TV = contrast > 0.18 ? 0.17 * contrast : 0.1;
  cells.forEach(c => { let dark = 0; for (let i = 0; i < c.cell.length; i++) if (c.cell[i] < T) dark++; ink.push(dark / c.cell.length); });
  const inkThr = Math.max(0.05, 0.22 * Math.max(...ink));    // relative to how bold this child's letters are
  const filled = ink.map(v => v > inkThr);
  let n = 0; while (n < filled.length && filled[n]) n++;
  nameInfo = { status: 'checked', T: +T.toFixed(2), contrast: +contrast.toFixed(2), angle: found.angle, scale: found.scale, lineStrength: found.lineStrength, ink: ink.map(v => +v.toFixed(3)), letters: n };
  if (n < 2 || filled.slice(n).some(Boolean)) { nameInfo.status = 'no-name'; return; }
  if (ink.slice(0, n).some(v => v > 0.6)) { nameInfo.status = 'messy'; return; }   // scribbles fill boxes far more than letters do
  // tidy word image: each letter in black on white, side by side
  const H = 72, gap = 16, pad = 24;
  const cv = document.createElement('canvas'), cx = cv.getContext('2d');
  const widths = cells.slice(0, n).map(c => Math.round(c.cw * H / c.ch));
  cv.width = widths.reduce((s, v) => s + v + gap, pad * 2); cv.height = H + pad * 2;
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
  let ox = pad;
  cells.slice(0, n).forEach(({ cell, cw, ch }, i) => {
    const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch;
    const t = tmp.getContext('2d'), img = t.createImageData(cw, ch);
    for (let k = 0; k < cw * ch; k++) { const v = cell[k] < T + 0.05 * contrast ? 0 : 255; img.data[k * 4] = img.data[k * 4 + 1] = img.data[k * 4 + 2] = v; img.data[k * 4 + 3] = 255; }
    t.putImageData(img, 0, 0);
    cx.drawImage(tmp, ox, pad, widths[i], H); ox += widths[i] + gap;
  });
  nameInfo.image = cv;
  const worker = await loadOCR();
  if (!worker) { nameInfo.status = 'ocr-unavailable'; return; }
  const { data: r } = await worker.recognize(cv, {}, { text: true, blocks: true });
  const syms = [];
  (r.blocks || []).forEach(b => b.paragraphs.forEach(p => p.lines.forEach(l => l.words.forEach(wd => wd.symbols.forEach(s => syms.push(s))))));
  const text = syms.map(s => s.text).join('');
  const minConf = syms.length ? Math.min(...syms.map(s => s.confidence)) : 0;
  Object.assign(nameInfo, { text, minConf: Math.round(minConf), symbols: syms.map(s => [s.text, Math.round(s.confidence)]) });
  const looksLikeName = /^([A-Z]+|[A-Z]?[a-z]+)$/.test(text) && !/(.)\1\1/i.test(text) && (text.length < 3 || /[aeiouy]/i.test(text));
  nameInfo.looksLikeName = looksLikeName;
  // second opinion: read the word again from a darker and a lighter version of the cut-out; all readings must match
  let agree = false;
  if (text.length === n && looksLikeName && minConf >= NAME_MAYBE_CONF) {
    const variants = [];
    for (const thr of [T - TV, T + TV]) {
      const v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; const vx = v.getContext('2d');
      vx.fillStyle = '#fff'; vx.fillRect(0, 0, v.width, v.height);
      let o = pad;
      cells.slice(0, n).forEach(({ cell, cw, ch }, i) => {
        const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch; const tx = tmp.getContext('2d'), im = tx.createImageData(cw, ch);
        for (let q = 0; q < cw * ch; q++) { const val = cell[q] < thr ? 0 : 255; im.data[q * 4] = im.data[q * 4 + 1] = im.data[q * 4 + 2] = val; im.data[q * 4 + 3] = 255; }
        tx.putImageData(im, 0, 0); vx.drawImage(tmp, o, pad, widths[i], H); o += widths[i] + gap;
      });
      const { data: rv } = await worker.recognize(v);
      variants.push((rv.text || '').replace(/[^A-Za-z]/g, ''));
    }
    agree = variants.every(t => t.toLowerCase() === text.toLowerCase());
    nameInfo.variants = variants.join('/');
  }
  nameInfo.agree = agree; nameInfo.status = agree ? 'candidate' : 'unsure';
  // fingerprint of the cut-out letters, so the same camera frame is never counted twice
  const sig = []; cells.slice(0, n).forEach(({ cell, cw, ch }) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) sig.push(cell[Math.floor((y + 0.5) * ch / 8) * cw + Math.floor((x + 0.5) * cw / 6)]); });
  return { text, minConf, agree, sig };
}
const NAME_MAYBE_CONF = 90;
/* keep looking for ~12 s: accept one very sure reading, or the same reading from two separate camera frames */
let readToken = 0;
/* ?debug=1 shows what the name reader saw, for testing on a real phone */
const DEBUG = new URLSearchParams(location.search).get('debug') === '1';
let dbg = null;
function showDebug() {
  if (!DEBUG) return;
  if (!dbg) { dbg = document.createElement('div'); dbg.style.cssText = 'position:fixed;left:8px;right:8px;top:70px;z-index:99;background:rgba(0,0,0,.75);color:#fff;font:12px/1.35 monospace;padding:8px;border-radius:10px;pointer-events:none;white-space:pre-wrap'; document.body.appendChild(dbg); }
  const i = nameInfo || {};
  dbg.textContent = `name: ${childName || '-'}  status: ${i.status}  text: ${i.text || ''}  conf: ${i.minConf ?? ''}\nvariants: ${i.variants || ''}  seen: ${JSON.stringify(i.seen || {})}\nlines: ${i.lineStrength}  contrast: ${i.contrast}  paper: ${(window.__paperHi || 0).toFixed(2)}  ink: ${(i.ink || []).map(v => v.toFixed(2)).join(' ')}\n`;
  if (typeof window.__debugStrip === 'string') { const im = new Image(); im.src = window.__debugStrip; im.style.cssText = 'width:100%;margin-top:6px;background:#fff'; dbg.appendChild(im); }
  if (i.image) { i.image.style.cssText = 'width:100%;margin-top:6px;background:#fff'; dbg.appendChild(i.image); }
}
if (DEBUG) window.__debugStrip = true;
async function readName() {
  const my = ++readToken; childName = null; const seen = {};
  const t0 = performance.now();
  while (performance.now() - t0 < 20000) {
    if (my !== readToken || childName) return;
    if (state === 'alive' && tracked) {
      const r = await readNameOnce();
      if (my !== readToken) return;
      if (r && r.agree) {
        const key = r.text.toLowerCase();
        const prev = (seen[key] = seen[key] || []);
        const fresh = prev.every(p => p.length !== r.sig.length || r.sig.reduce((d, v, i) => d + Math.abs(v - p[i]), 0) / r.sig.length > 0.02);
        if (fresh && r.minConf >= NAME_MAYBE_CONF) prev.push(r.sig);
        if (prev.length >= 2) {   // two different camera frames agree
          childName = r.text[0].toUpperCase() + r.text.slice(1).toLowerCase();
          nameInfo.status = 'read'; showBubble(); showDebug(); return;
        }
      }
      nameInfo.seen = Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.length])); showDebug();
      if (DEBUG) window.__debugStrip = true;
    }
    await new Promise(res => setTimeout(res, 900));
  }
}

let bubble = null, bubbleCanvas = null, bubbleIdx = -1, bubbleT = 0;
function bubbleLines() { return [`Hi ${childName}!`, `Good job, ${childName}!`, `I love my colors!`]; }
function drawBubble(text) {
  const c = bubbleCanvas, g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.font = '800 92px Gluten, "Chalkboard SE", "Comic Sans MS", cursive';
  const tw = Math.min(c.width - 120, g.measureText(text).width), bw = tw + 110, bh = 190, x = (c.width - bw) / 2, y = 20;
  g.fillStyle = '#fffcf6'; g.strokeStyle = '#2a1c15'; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(x, y, bw, bh, 70);
  g.moveTo(x + bw * 0.28, y + bh - 2); g.lineTo(x + bw * 0.18, y + bh + 70); g.lineTo(x + bw * 0.42, y + bh - 2);
  g.fill(); g.stroke();
  g.fillStyle = '#fffcf6'; g.fillRect(x + bw * 0.28 + 8, y + bh - 14, bw * 0.14 - 14, 20);
  g.fillStyle = '#2a1c15'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, y + bh / 2 + 6, c.width - 120);
  bubble.material.map.needsUpdate = true;
}
async function showBubble() {
  if (!bubble) {
    bubbleCanvas = document.createElement('canvas'); bubbleCanvas.width = 1024; bubbleCanvas.height = 300;
    const t = new THREE.CanvasTexture(bubbleCanvas);
    bubble = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5 * 300 / 1024), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
    bubble.renderOrder = 12;
    const top = toLocal(...data.top).y - B.y;
    bubble.position.set(-0.04, top + 0.09, 0.01);
    root.add(bubble);
  }
  try { await document.fonts.load('800 92px Gluten'); } catch (e) {}
  bubbleIdx = -1; bubbleT = 0; bubble.visible = true;
  TOON.joy = true; // celebrate the name with a big spin jump
}
function hideBubble() { readToken++; childName = null; if (bubble) bubble.visible = false; }
function animateBubble(dt) {
  if (!bubble || !bubble.visible || !childName) return;
  bubbleT += dt;
  const lines = bubbleLines(), idx = Math.floor(bubbleT / 2.8) % lines.length;
  if (idx !== bubbleIdx) { bubbleIdx = idx; drawBubble(lines[idx]); }
  const local = (bubbleT % 2.8) / 0.35, s = local < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - local, 3)) * 1.08 : 1;
  bubble.scale.setScalar(Math.min(s, 1.06));
}

/* ---------- Kindness pages: the story is drawn live on a canvas that stands up on the page ---------- */
let kindG = null, kindCanvas = null, kindCtx = null, kindTex = null, kindT = 0, kindColors = null;
const KC_W = 720, KC_H = 900, KC_K = KC_W / 1080;
function hexOf(r, g, b) { return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''); }
function kindSampleColors() {
  // the child's main crayon color: median of the colored sample points inside the animal's body
  if (!data.samples || !rt) return null;
  const w = rt.width, h = rt.height, px = new Uint8Array(w * h * 4), cols = [];
  renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  for (const [x, y] of data.samples) {
    const u = regionUV(x, y), ix = Math.min(w - 1, Math.max(0, Math.round(u.x * w))), iy = Math.min(h - 1, Math.max(0, Math.round(u.y * h)));
    const i = (iy * w + ix) * 4, r = px[i], g = px[i + 1], b = px[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b);
    if (hi - lo > 26 && hi > 60) cols.push([r, g, b]);
  }
  if (cols.length < data.samples.length * 0.2) return null;          // not colored (or pale): keep the friendly default colors
  const med = k => cols.map(c => c[k]).sort((a, b) => a - b)[cols.length >> 1];
  let [r, g, b] = [med(0), med(1), med(2)];
  const m = (r + g + b) / 3; r = m + (r - m) * 1.25; g = m + (g - m) * 1.25; b = m + (b - m) * 1.25;   // crayon looks paler on camera
  const main = hexOf(r, g, b);
  return { main, dark: STORY.darken(main, 0.35) };
}
function kindShow() {
  if (!kindG) {
    kindCanvas = document.createElement('canvas'); kindCanvas.width = KC_W; kindCanvas.height = KC_H;
    kindCtx = kindCanvas.getContext('2d');
    kindTex = new THREE.CanvasTexture(kindCanvas); kindTex.colorSpace = THREE.NoColorSpace;
    const pw = 1.0, ph = pw * KC_H / KC_W;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: kindTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    plane.position.y = ph * (0.5 - (1350 - 1060) / 1350);          // the story's floor line sits on the page
    kindG = new THREE.Group(); kindG.add(plane); kindG.renderOrder = 10; plane.renderOrder = 10;
    anchor.add(kindG); STORY.setBanner(300);
  }
  kindColors = kindSampleColors(); kindT = 0; kindG.visible = true;
}
function kindStep(dt, standAngleNow) {
  kindT += dt;
  const B0 = toLocal(...data.base);
  kindG.position.set(0, B0.y, 0.004);
  kindG.rotation.x = standAngleNow;
  STORY.use(kindCtx);
  kindCtx.setTransform(1, 0, 0, 1, 0, 0); kindCtx.clearRect(0, 0, KC_W, KC_H);
  kindCtx.setTransform(KC_K, 0, 0, KC_K, 0, 0);
  try { STORY.frame(sheetKey.slice(2), kindT, kindColors); } catch (e) { console.warn(e); }
  kindTex.needsUpdate = true;
}

/* ---------- premium character: a hand-drawn film clip that takes over from the child's cut-out, in the child's colors ---------- */
const HERO_SET = new Set(['abcdefghijklmnopqrstuvwxyz'.split('').map(l => 'abc-' + l), 'bunny frog flamingo bear crab elephant monkey penguin giraffe cat owl turtle'.split(' ').map(n => 'm-' + n), Array.from({ length: 20 }, (_, i) => 'n' + (i + 1))].flat());
const HERO = { want: HERO_SET.has(sheetKey), ready: false, on: false, done: false, t: 0, flash: 0 };
async function loadHero() {
  if (!HERO.want || HERO.video) return;
  try {
    const base = `hero/${IS_ABC ? sheetKey.slice(4) : sheetKey}`;
    HERO.meta = await (await fetch(`${base}.json?v=3`)).json();
    const v = HERO.video = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
    const film = HERO.meta.clip ? `hero/${HERO.meta.clip}` : base;      // some numbers share their animal with the move pages
    const kinds = v.canPlayType('video/mp4; codecs="avc1.640028"') ? ['mp4'] : ['mp4', 'webm'];
    v.addEventListener('error', () => { const k = kinds.shift(); if (k) { v.src = `${film}.${k}?v=1`; v.play().catch(() => {}); } else HERO.want = false; });
    v.src = `${film}.${kinds.shift()}?v=1`;
    v.addEventListener('playing', () => { HERO.ready = true; });
    v.play().catch(() => {});            // muted: allowed after the tap that started the camera
  } catch (e) { HERO.want = false; }     // no clip: the child's own cut-out simply carries on
}
/* the paper patch reaches just around the outermost printed numbers */
function coverBox([rx0, ry0, rx1, ry1]) {
  const a = toLocal(rx0, ry0), b = toLocal(rx1, ry1);
  patch.geometry.dispose(); patch.geometry = new THREE.PlaneGeometry(b.x - a.x, a.y - b.y, 22, 16).translate((a.x + b.x) / 2, (a.y + b.y) / 2, 0);
  if (patchMat.uniforms.uBox) patchMat.uniforms.uBox.value.set(a.x, b.y, b.x, a.y);
  patchMat.uniforms.uPaper.value = [[rx0 + 5, ry0 + 5], [rx1 - 5, ry0 + 5], [rx0 + 5, ry1 - 5], [rx1 - 5, ry1 - 5]].map(([x, y]) => toLocal(x, y));   // its corners are empty paper
}
function buildHero() {
  if (HERO.meta.cover) coverBox(HERO.meta.cover[paperSize]);
  if (HERO.meta.hole) patchMat.uniforms.uHole.value.set(...HERO.meta.hole[paperSize]);
  const m = HERO.meta, drawH = (data.base[1] - data.top[1]) * scaleT() / mw, drawW = (data.region[2] - data.region[0] - 24) * scaleT() / mw,
    k = m.move ? Math.min(drawH / m.bodyH * 0.97, 0.62 / m.bodyW) : m.count ? Math.min(drawH / m.bodyH * 0.97, Math.max(drawW * 1.12, 0.36) / m.bodyW) : Math.sqrt((drawH / m.bodyH) * (drawW / m.bodyW)) * 1.1;   // as big as the drawing, whatever its shape
  const tex = new THREE.VideoTexture(HERO.video); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const V = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);
  HERO.mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uRefA: { value: V(m.ref[0]) }, uRefB: { value: V(m.ref[1]) }, uA: { value: V(m.ref[0]) }, uB: { value: V(m.ref[1]) },
      uMix: { value: new THREE.Vector2(0, 0) }, uFlash: { value: 0 }, uH: { value: m.h }, uLight: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    // the clip holds the picture on top and, below it, where the character is (r), its body (g) and its belly (b)
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform vec3 uRefA; uniform vec3 uRefB; uniform vec3 uA; uniform vec3 uB; uniform vec2 uMix; uniform float uFlash; uniform float uH; uniform vec3 uLight;
      float lum(vec3 c){ return dot(c, vec3(0.3, 0.59, 0.11)); }
      vec3 dye(vec3 c, vec3 ref, vec3 to){           // keep the drawn light and shadow, change the paint
        float l = lum(c) / max(lum(ref), 0.05);
        return l < 1.0 ? to * pow(l, 0.9) : mix(to, vec3(1.0), min(0.55, (l - 1.0) * 0.5));
      }
      void main(){
        float y = clamp(vUv.y, 1.5 / uH, 1.0 - 1.5 / uH) * 0.5;
        vec3 k = texture2D(uMap, vec2(vUv.x, y)).rgb;
        float a = smoothstep(0.35, 0.8, k.r);
        if (a < 0.01) discard;
        vec3 c = texture2D(uMap, vec2(vUv.x, y + 0.5)).rgb, o = c;
        c = mix(c, dye(o, uRefA, uA), smoothstep(0.1, 0.8, k.g) * uMix.x);
        c = mix(c, dye(o, uRefB, uB), smoothstep(0.1, 0.8, k.b) * uMix.y);
        c = mix(c * uLight, vec3(1.0, 0.97, 0.85), uFlash);
        gl_FragColor = vec4(c, a);
      }`,
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  });
  const g = new THREE.PlaneGeometry(m.w * k, m.h * k); g.translate((m.w / 2 - m.foot[0]) * k, (m.foot[1] - m.h / 2) * k, 0);
  HERO.mesh = new THREE.Mesh(g, HERO.mat); HERO.mesh.renderOrder = 6; HERO.mesh.visible = false; HERO.mesh.frustumCulled = false; toon.add(HERO.mesh);
  HERO.mid = drawH * 0.5;
  // the magic moment: a soft burst of light and stars that hides the change
  HERO.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(255, 226, 140, false), transparent: true, depthTest: false, depthWrite: false }));
  HERO.glow.renderOrder = 11; HERO.glow.visible = false; root.add(HERO.glow);
  const N = 80, bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  HERO.stars = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0 }));
  HERO.starPts = new THREE.Points(bg, new THREE.PointsMaterial({ size: 0.045, map: glowTex(255, 205, 80), transparent: true, depthTest: false, depthWrite: false }));
  HERO.starPts.renderOrder = 12; HERO.starPts.frustumCulled = false; HERO.starPts.visible = false; root.add(HERO.starPts);
}
/* the child's paint: the middle color of what they put on the body and on the belly */
function heroColors() {
  const w = rt.width, h = rt.height, px = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  const pick = pts => {
    const cols = []; let n = 0;
    for (const [fx, fy, rad] of pts || []) for (let a = -rad; a <= rad; a += 3) for (let b = -rad; b <= rad; b += 3) {
      const ix = Math.round(fx * w + a), iy = Math.round((1 - fy) * h + b);     // places on the drawing, as fractions of its box
      if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue;
      const i = (iy * w + ix) * 4, c = [px[i], px[i + 1], px[i + 2]], hi = Math.max(...c), lo = Math.min(...c); n++;
      if (hi - lo > 24 && hi > 50 || hi < 110 && hi > 45) cols.push(c);
    }
    if (!n || cols.length < n * 0.25) return null;
    const med = k => cols.map(c => c[k]).sort((a, b) => a - b)[cols.length >> 1], c = [med(0), med(1), med(2)], m = (c[0] + c[1] + c[2]) / 3;
    return new THREE.Vector3(...c.map(v => THREE.MathUtils.clamp((m + (v - m) * 1.2) / 255, 0, 1)));
  };
  const S = HERO.meta.samples, A = pick(S.body), Bc = pick(S.belly), U = HERO.mat.uniforms;
  U.uMix.value.set(A ? 1 : 0, Bc || (A && !HERO.meta.keepB) ? 1 : 0);
  if (A) U.uA.value.copy(A);
  if (Bc) U.uB.value.copy(Bc); else if (A) U.uB.value.set(0.98, 0.965, 0.92);     // belly left white stays paper-white
}
/* the character stands in the same light as the page: warm lamp, dim room or bright day */
const LIGHT = { t: 9, cv: null, to: new THREE.Vector3(1, 1, 1) };
function roomLight(dt) {
  LIGHT.t += dt;
  if (LIGHT.t > 0.5 && video.videoWidth) {
    LIGHT.t = 0;
    if (!LIGHT.cv) { LIGHT.cv = document.createElement('canvas'); LIGHT.cv.width = 36; LIGHT.cv.height = 48; LIGHT.g = LIGHT.cv.getContext('2d', { willReadFrequently: true }); }
    LIGHT.g.drawImage(video, 0, 0, 36, 48);
    const d = LIGHT.g.getImageData(6, 8, 24, 32).data, a = [];
    for (let i = 0; i < d.length; i += 4) a.push([d[i], d[i + 1], d[i + 2]]);
    a.sort((x, y) => (x[0] + x[1] + x[2]) - (y[0] + y[1] + y[2]));
    const q = a.slice(Math.floor(a.length * 0.6), Math.floor(a.length * 0.9)), m = k => q.reduce((n, c) => n + c[k], 0) / q.length / 242;   // the paper around the drawing
    LIGHT.to.set(...[0, 1, 2].map(k => THREE.MathUtils.clamp(0.22 + 0.78 * m(k), 0.45, 1)));
  }
  HERO.mat.uniforms.uLight.value.lerp(LIGHT.to, Math.min(1, dt * 3));
}
/* Move Like the Animals: the clip repeats the move without a break. Five moves are counted, then it's the child's turn, and round again */
const MOVE_TEXT = { bunny: ['Hop like a bunny!', 'Your turn: 5 bunny hops!'], frog: ['Jump like a frog!', 'Your turn: 5 big jumps!'], flamingo: ['Balance like a flamingo!', 'Now try the other leg!'],
  bear: ['Walk like a bear!', 'Your turn: 5 bear steps!'], crab: ['Walk like a crab!', 'Your turn: 5 sideways steps!'], elephant: ['Stomp like an elephant!', 'Your turn: 5 big stomps!'],
  monkey: ['Climb like a monkey!', 'Your turn: climb 5 times!'], penguin: ['Waddle like a penguin!', 'Your turn: 5 waddle steps!'], giraffe: ['Stretch tall like a giraffe!', 'Your turn: reach up high 5 times!'],
  cat: ['Stretch like a cat!', 'Your turn: 5 slow stretches!'], owl: ['Flap like an owl!', 'Your turn: 5 big flaps!'], turtle: ['Walk slowly like a turtle!', 'Your turn: 5 slow, slow steps!'] };
const MSHOW = { rounds: 0, last: 0, title: null, num: null, titles: [], nums: [] };
function moveCard(text, w, h, size, pill) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const font = z => `800 ${z}px Gluten, "Chalkboard SE", "Comic Sans MS", cursive`; g.font = font(size);
  while (g.measureText(text).width > w - 110 && size > 30) { size -= 3; g.font = font(size); }
  if (pill) { const bw = g.measureText(text).width + 90; g.fillStyle = '#fffcf6'; g.strokeStyle = '#3E9B6A'; g.lineWidth = 8; g.beginPath(); g.roundRect((w - bw) / 2, 8, bw, h - 16, (h - 16) / 2); g.fill(); g.stroke(); g.fillStyle = '#3E9B6A'; g.fillText(text, w / 2, h / 2 + 6); }
  else { g.strokeStyle = '#fffcf6'; g.lineWidth = 26; g.strokeText(text, w / 2, h / 2 + 8); g.fillStyle = '#ff8a3d'; g.fillText(text, w / 2, h / 2 + 8); }
  return new THREE.CanvasTexture(c);
}
function buildMoveShow() {
  const T = MOVE_TEXT[sheetKey.slice(2)], sprite = () => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false })); p.visible = false; anchor.add(p); return p; };
  MSHOW.title = sprite(); MSHOW.title.renderOrder = 16; MSHOW.num = sprite(); MSHOW.num.renderOrder = 17;
  const low = toLocal(620, data.target.height * 0.865), side = toLocal(data.target.width * 0.865, data.target.height * 0.24);
  MSHOW.title.position.set(0, low.y, 0.03); MSHOW.title.scale.set(0.84, 0.84 * 130 / 900, 1);
  MSHOW.num.position.set(side.x, side.y, 0.05);
  (document.fonts && document.fonts.load ? document.fonts.load('800 80px Gluten').catch(() => {}) : Promise.resolve()).then(() => {
    MSHOW.titles = T.map(x => moveCard(x, 900, 130, 74, true)); MSHOW.nums = [1, 2, 3, 4, 5].map(k => moveCard(String(k), 256, 256, 200, false)); });
}
function stepMoveShow() {
  if (!MSHOW.title) buildMoveShow();
  if (!MSHOW.titles.length) return;
  const m = HERO.meta.move, t = HERO.video.currentTime, each = m.dur / m.counts;
  if (t < MSHOW.last - 0.3) MSHOW.rounds++; MSHOW.last = t;
  const at = MSHOW.rounds * m.counts + Math.min(m.counts - 1e-4, t / each), k = Math.floor(at) % 10, age = (at % 1) * each;
  const tm = MSHOW.title.material, tex = MSHOW.titles[k < 5 ? 0 : 1]; if (tm.map !== tex) { tm.map = tex; tm.needsUpdate = true; } MSHOW.title.visible = true;
  MSHOW.num.visible = k < 5;
  if (k < 5) { const nm = MSHOW.num.material; if (nm.map !== MSHOW.nums[k]) { nm.map = MSHOW.nums[k]; nm.needsUpdate = true; } MSHOW.num.scale.setScalar(0.2 * (1 + 0.28 * Math.max(0, 1 - age / 0.25))); }
}
/* 123 pages: the animal makes exactly as many hops as the number on the page, everyone counts along, then it rests and starts again */
const WORDS = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const CSHOW = { rounds: 0, last: 0, from: 0, k: 0, rest: 0, title: null, titles: [] };
function countRestart() { CSHOW.from = null; CSHOW.k = 0; CSHOW.rest = 0; for (const sp of counters) sp.userData.life = Math.min(sp.userData.life, sp.userData.t); }
function stepCountShow(dt) {
  const n = data.count, m = HERO.meta.count, v = HERO.video, each = m.dur / m.counts, C = CSHOW;
  if (!C.title) {
    C.title = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false })); C.title.renderOrder = 16; C.title.visible = false; anchor.add(C.title);
    C.title.position.set(0, toLocal(620, data.target.height * 0.865).y, 0.03); C.title.scale.set(0.84, 0.84 * 130 / 900, 1);
    (document.fonts && document.fonts.load ? document.fonts.load('800 80px Gluten').catch(() => {}) : Promise.resolve()).then(() => {
      const w = WORDS[n - 1]; C.titles = [moveCard('Count with me!', 900, 130, 74, true), moveCard(`${n} · ${w[0].toUpperCase() + w.slice(1)}!`, 900, 130, 80, true)]; });
  }
  if (!C.titles.length) return;
  if (v.currentTime < C.last - 0.3) C.rounds++; C.last = v.currentTime;
  const at = C.rounds * m.counts + v.currentTime / each - (m.stand || 0);          // counted from the moment it stands
  if (C.from === null) C.from = Math.ceil(at - 0.2);
  const done = at - C.from, want = Math.min(n, Math.floor(done + 0.68));            // the number pops up on the way up
  while (C.k < want) popCounter(++C.k);
  if (done >= n) {
    if (!C.rest && !m.float) v.pause();
    C.rest += dt; if (C.rest > 3) { countRestart(); if (v.paused) v.play().catch(() => {}); }
  }
  const tex = C.titles[C.rest ? 1 : 0], tm = C.title.material; if (tm.map !== tex) { tm.map = tex; tm.needsUpdate = true; } C.title.visible = true;
}
function heroSwap() {
  MSHOW.rounds = 0; MSHOW.last = 0; CSHOW.rounds = 0; CSHOW.last = 0; countRestart(); if (IS_123) CSHOW.from = null;
  HERO.on = HERO.done = true; HERO.t = 0; HERO.flash = 1;
  HERO.video.currentTime = 0; HERO.video.play().catch(() => {});
  for (const q of HERO.stars) { const a = Math.random() * 6.283, sp = 0.25 + Math.random() * 0.75;
    q.x = Math.cos(a) * 0.05; q.y = HERO.mid + TOON.h + Math.sin(a) * 0.05; q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp + 0.1; q.life = 0.7 + Math.random() * 0.8; }
}
function stepHero(dt) {
  if (!HERO.want || !HERO.ready) return;
  if (!HERO.mesh) buildHero();
  if (HERO.pick) { HERO.pick = false; heroColors(); }
  if (!HERO.done) heroSwap();                    // the film character rises straight from the page, no flat cut-out first
  roomLight(dt);
  bodyG.visible = !HERO.on; HERO.mesh.visible = HERO.on;
  for (const p of toon.children) if (p !== HERO.mesh && p !== bodyG) p.visible = !HERO.on;
  // the drawing has left the paper: cover it with the paper's own color
  patch.visible = HERO.on; if (HERO.on) mvp.copy(P).multiply(anchorS);
  if (!HERO.on) { HERO.glow.visible = HERO.starPts.visible = false; return; }
  HERO.t += dt; HERO.flash = Math.max(0, 1 - HERO.t / 0.45);
  HERO.mat.uniforms.uFlash.value = HERO.flash;
  const g = HERO.t / 0.6; HERO.glow.visible = g < 1;
  HERO.glow.position.set(0, HERO.mid + TOON.h, 0.03); HERO.glow.scale.setScalar(HERO.mid * (1.6 + 3.2 * Math.sqrt(g))); HERO.glow.material.opacity = Math.max(0, 1 - g * g);
  const p = HERO.starPts.geometry.attributes.position; let any = false;
  HERO.stars.forEach((q, i) => { if (q.life > 0) { any = true; q.life -= dt; q.vx *= 0.97; q.vy = q.vy * 0.97 - 0.35 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } p.setXYZ(i, q.x, q.y, q.life > 0 ? 0.035 : 99); });
  p.needsUpdate = true; HERO.starPts.visible = any;
}

/* ---------- state machine ---------- */
let state = 'idle', stateT = 0, hasTexture = false, popT = 0, standAngle = 0.9;
function setState(s) {
  state = s; stateT = performance.now();
  $('hint').hidden = s !== 'scanning';
  $('frame').hidden = s !== 'scanning';
  const mg = $('magic');
  mg.hidden = s !== 'capturing';
  mg.classList.remove('run'); if (s === 'capturing') { void mg.offsetWidth; mg.classList.add('run'); }
  $('rec').disabled = !(s === 'alive');
  if (IS_FEEL) $('feel').hidden = s !== 'alive';
  if (IS_WINTER) $('snow').classList.toggle('on', s === 'alive');
  if (IS_KIND && kindG && s !== 'alive') kindG.visible = false;
  if (s === 'alive') { popT = 0; resetToon(); countDone = false; letterNext = 0; LFX.t = -1; HERO.on = HERO.done; HERO.flash = 0; HERO.t = 9; counters.forEach(sp => root.remove(sp)); counters = []; }
}

const easeOutBack = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const camLocal = new THREE.Vector3(), inv = new THREE.Matrix4();
/* smooth the tracked pose: steady when the phone is still, quick to follow when it moves */
const anchorS = new THREE.Matrix4(), sP = new THREE.Vector3(), sQ = new THREE.Quaternion(), sS = new THREE.Vector3();
const rP = new THREE.Vector3(), rQ = new THREE.Quaternion(), rS = new THREE.Vector3();
let sInit = false;
const SLIDE = { d: 0 };
function smoothAnchor(dt) {
  anchorM.decompose(rP, rQ, rS);
  if (!sInit || !tracked && performance.now() - lastSeen > HOLD_MS) { sP.copy(rP); sQ.copy(rQ); sS.copy(rS); sInit = true; }
  const move = rP.distanceTo(sP) / Math.max(1e-6, rS.x);           // in page widths
  // the follower measures the very picture on screen, so any delay here would make the character slide off the page
  const a = 1 - Math.exp(-dt * (FOL.f && FOL.f.ok ? 22 + move * 12000 : move > 0.04 ? 40 : 9 + move * 700));
  SLIDE.d = rP.distanceTo(sP) * (1 - a) / Math.max(1e-6, rS.x);
  sP.lerp(rP, a); sQ.slerp(rQ, a); sS.lerp(rS, a);
  anchorS.compose(sP, sQ, sS);
}


/* ---------- soft body: one continuous shape that bends, bulges, breathes and swims ---------- */
let softGeo = null;
const SOFT = { f: 0, vf: 0, w: 0, vw: 0, ymin: 0, H: 1, xc: 0, W: 1, swim: false };
function stepSoft(dt, t) {
  if (!softGeo) return;
  // follow-through: the top of the body lags behind the lean, and wobbles after landings
  SOFT.vf = spring(SOFT.f, SOFT.vf, TOON.k * 0.9 + TOON.r * 0.6, 6.5, 0.22, dt); SOFT.f += SOFT.vf * dt;
  if (TOON.land > 0.05 && TOON.land !== SOFT.lastLand) { SOFT.vw += TOON.land * 6; SOFT.lastLand = TOON.land; }
  SOFT.vw = spring(SOFT.w, SOFT.vw, 0, 11, 0.12, dt); SOFT.w += SOFT.vw * dt;
  const r = softGeo.userData.rest, p = softGeo.attributes.position, H = SOFT.H, W = SOFT.W, n = r.length / 3;
  const squash = Math.max(0, -TOON.s), breath = Math.sin(t * 2.3), d = Math.min(1, TOON.stand);
  const lean = (SOFT.f - TOON.k * 0.6) * 0.55;               // what the stiff lean doesn't already do: the curve
  for (let i = 0; i < n; i++) {
    const x = r[i * 3], y = r[i * 3 + 1], yn = Math.min(1, Math.max(0, (y - SOFT.ymin) / H)), xn = (x - SOFT.xc) / W;
    let dx = 0, dy = 0;
    if (!SOFT.swim) {
      dx += lean * H * yn * yn;                                     // bend like a soft toy
      dx += SOFT.w * 0.05 * H * Math.pow(yn, 3);                     // head wobble after a landing
      const belly = Math.sin(Math.PI * yn);
      dx += (x - SOFT.xc) * (0.55 * squash + 0.018 * breath * d) * belly; // belly bulges when it squashes, and breathes
      dy += H * 0.012 * breath * d * yn;
    } else {
      const amp = 0.06 * H * d * (0.35 + Math.abs(xn) * 1.3);
      dy += amp * Math.sin(2 * Math.PI * (xn * 0.9 - t * 0.75));     // a wave runs through the body
      dy += SOFT.w * 0.04 * H * Math.abs(xn);
      dx += (x - SOFT.xc) * 0.4 * squash * Math.sin(Math.PI * yn);
    }
    p.setXY(i, x + dx, y + dy);
  }
  p.needsUpdate = true;
}

/* ---------- cartoon performance: springs, squash & stretch, anticipation, follow-through ---------- */
const TOON = {};
const SLOW = 0.72;     // overall tempo: calmer, easier to follow
const HOLD_MS = 2200;  // keep the character on the page this long when the camera briefly loses it
function resetToon() {
  Object.assign(TOON, {
    h: 0, vh: 0, air: false, s: -0.45, vs: 0, k: 0, vk: 0, r: 0, vr: 0, spin: 0, spinV: 0,
    b: 0, stand: 0, vstand: 0, act: null, actT: 0, rest: 0.9, joy: false, land: 0, sT: 0, kT: 0, rT: 0, lastAct: '',
  });
}
resetToon();
const spring = (x, v, target, w, z, dt) => v + (w * w * (target - x) - 2 * z * w * v) * dt;
const GRAV = 2.4;
function launch(height, spinTurns) {
  TOON.vh = Math.sqrt(2 * GRAV * height); TOON.air = true; TOON.vs += 3.2;
  if (spinTurns) TOON.spinV = (spinTurns * 2 * Math.PI) / (2 * TOON.vh / GRAV);
}
/* acts: each returns targets for squash (sT), lean (kT) and tilt (rT) at time tau, and can launch hops */
const ACTS = {
  hop:    { dur: 0.75, f(t, a) { if (t < 0.16) TOON.sT = -0.24; else if (!a.done) { a.done = 1; TOON.sT = 0; launch(0.045); } } },
  hop2:   { dur: 1.35, f(t, a) { if (t < 0.14 || (t > 0.62 && t < 0.74 && !TOON.air)) TOON.sT = -0.22;
                                  else { TOON.sT = 0; if (t < 0.6 && !a.d1) { a.d1 = 1; launch(0.035); } if (t >= 0.74 && !a.d2) { a.d2 = 1; launch(0.055); } } } },
  bigspin:{ dur: 1.3, f(t, a) { if (t < 0.24) { TOON.sT = -0.34; TOON.kT = 0.08 * Math.sin(t * 90); } else if (!a.done) { a.done = 1; TOON.sT = 0; TOON.kT = 0; launch(0.1, 1); } } },
  wiggle: { dur: 1.6, f(t) { const w = Math.sin(t * Math.PI / 1.6); TOON.kT = 0.3 * Math.sin(t * 2 * Math.PI * 2.4) * w;
                             TOON.rT = 0.07 * Math.sin(t * 2 * Math.PI * 1.2) * w; TOON.sT = 0.06 * Math.abs(Math.sin(t * 2 * Math.PI * 2.4)) * w; } },
  tilt:   { dur: 1.4, f(t, a) { a.dir = a.dir || (Math.random() < 0.5 ? -1 : 1); TOON.rT = t < 0.9 ? 0.2 * a.dir : 0; TOON.sT = t < 0.9 ? 0.04 : 0; } },
  // the drawing gathers itself, leaps, and turns into the film character while it is edge-on
  morph:  { dur: 2.2, f(t, a) { if (t < 0.55) { TOON.sT = -0.3 * Math.min(1, t / 0.25); TOON.kT = 0.09 * Math.sin(t * 95) * (t / 0.55); }
                                  else if (!a.done) { a.done = 1; TOON.sT = 0; TOON.kT = 0; launch(0.12, 1); }
                                  if (!HERO.on && a.done && (TOON.spin >= Math.PI * 1.5 || t > 1.6)) heroSwap(); } },
  yawn:   { dur: 1.6, f(t) { TOON.sT = t < 0.7 ? 0.28 * Math.min(1, t / 0.45) : (t < 0.95 ? -0.14 : 0); TOON.kT = t < 0.7 ? -0.06 : 0; } },
  joy:    { dur: 1.9, f(t, a) { if (t < 0.4) { TOON.sT = -0.18; TOON.kT = 0.07 * Math.sin(t * 110); TOON.rT = 0.03 * Math.sin(t * 77); }
                                  else if (!a.done) { a.done = 1; TOON.sT = 0; TOON.kT = 0; TOON.rT = 0; launch(0.13, 1); } } },
  // hanging things (bell, stocking): pivot at the top
  swing:  { dur: 2.2, f(t, a) { if (!a.done) { a.done = 1; TOON.vr += (Math.random() < 0.5 ? -1 : 1) * 2.6; } } },
  boing:  { dur: 1.2, f(t, a) { if (t < 0.12) TOON.sT = -0.15; else if (!a.done) { a.done = 1; TOON.sT = 0; TOON.vs += 5.5; } } },
  jingle: { dur: 1.1, f(t) { TOON.rT = 0.12 * Math.sin(t * 2 * Math.PI * 5) * Math.sin(t * Math.PI / 1.1); } },
  // feelings: each animal acts out its feeling
  droop:  { dur: 2.6, f(t) { const w = Math.min(1, t / 0.6) * Math.min(1, (2.6 - t) / 0.5); TOON.sT = -0.11 * w; TOON.kT = -0.05 * w; TOON.rT = 0.045 * Math.sin(t * 2.4) * w; } },
  stomp:  { dur: 1.7, f(t, a) { const w = Math.max(0, Math.sin(t * Math.PI / 1.7)); TOON.kT = 0.09 * Math.sin(t * 2 * Math.PI * 7) * w;
                                 if (t < 0.14 || (t > 0.72 && t < 0.86)) TOON.sT = -0.3; else { TOON.sT = 0; if (t < 0.72 && !a.d1) { a.d1 = 1; launch(0.022); } if (t >= 0.86 && !a.d2) { a.d2 = 1; launch(0.022); } } } },
  shiver: { dur: 2.0, f(t) { const w = Math.min(1, t / 0.25) * Math.min(1, (2 - t) / 0.3); TOON.sT = -0.16 * w; TOON.kT = 0.055 * Math.sin(t * 2 * Math.PI * 9) * w; } },
  wobble: { dur: 2.4, f(t) { const w = Math.sin(t * Math.PI / 2.4); TOON.rT = 0.09 * Math.sin(t * 2 * Math.PI * 0.9) * w; TOON.kT = 0.05 * Math.sin(t * 2 * Math.PI * 1.8) * w; } },
  stretch:{ dur: 2.0, f(t) { TOON.sT = t < 0.25 ? -0.1 : (t < 1.6 ? 0.22 : 0); TOON.kT = 0; TOON.rT = 0; } },
  slide:  { dur: 1.8, f(t) { const w = Math.sin(t * Math.PI / 1.8); TOON.rT = 0.42 * w; TOON.kT = 0.12 * w; TOON.sT = -0.12 * w; } },
  sway:   { dur: 3.2, f(t) { const w = Math.sin(t * Math.PI / 3.2); TOON.rT = 0.055 * Math.sin(t * 2 * Math.PI * 0.62) * w; TOON.sT = 0.04 * Math.sin(t * 2 * Math.PI * 0.31) * w; } },
};

/* ---------- Feelings pages: act out the feeling, then breathe together (3 slow breaths) ---------- */
const FEEL_ACT = { happy: 'joy', sad: 'droop', angry: 'stomp', scared: 'shiver', worried: 'wobble', excited: 'bigspin', proud: 'stretch', calm: 'sway' };
const FEEL_LINE = { happy: 'Happy feels bright and bouncy!', sad: 'It\'s OK to feel sad.', angry: 'It\'s OK to feel angry.', scared: 'Scared feels shaky. You are safe.',
  worried: 'Worries feel wobbly.', excited: 'Excited feels fizzy and fast!', proud: 'Proud feels tall and strong!', calm: 'Calm feels soft and slow.' };
const BREATHS = 3, HALF = 4;   // seconds in, seconds out
const F = { phase: 'show', t: 0, reps: 0, cycle: 0, half: 0 };
function resetFeel() { Object.assign(F, { phase: 'show', t: 0, reps: 0, cycle: 0, half: 0 }); feelText(`I feel ${FEELING}`, FEEL_LINE[FEELING], false); }
let feelShown = ['', '', false];
function feelText(big, small, again) {
  if (feelShown[0] === big && feelShown[1] === small && feelShown[2] === again) return; feelShown = [big, small, again];
  $('feel-big').textContent = big; $('feel-small').textContent = small; $('feel-again').hidden = !again;
}
let actx = null;
function unlockAudio() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; }
}
function bell(freq, at, vol) {           // soft bell: sine + quiet inharmonic partial, long gentle decay
  const o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), g2 = actx.createGain();
  o.type = 'sine'; o.frequency.value = freq; o2.type = 'sine'; o2.frequency.value = freq * 2.76;
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.4);
  g2.gain.setValueAtTime(0.0001, at); g2.gain.exponentialRampToValueAtTime(vol * 0.18, at + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
  o.connect(g).connect(actx.destination); o2.connect(g2).connect(actx.destination);
  o.start(at); o2.start(at); o.stop(at + 2.5); o2.stop(at + 0.8);
}
function chime(kind) {
  if (!actx) return; const t = actx.currentTime + 0.02;
  if (kind === 'in') bell(659.25, t, 0.12); else if (kind === 'out') bell(523.25, t, 0.1);
  else { bell(523.25, t, 0.09); bell(659.25, t + 0.18, 0.09); bell(783.99, t + 0.36, 0.1); }
}
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
function feelFlow(dt) {
  F.t += dt;
  if (F.phase === 'show') {
    if (!TOON.act && !TOON.air && F.reps < 2 && F.t > 0.5) { TOON.act = { name: FEEL_ACT[FEELING], t: 0 }; F.reps++; }
    if (F.reps >= 2 && !TOON.act && !TOON.air) { F.phase = 'intro'; F.t = 0; feelText('Let\'s breathe together', 'Watch me grow and shrink', false); }
  } else if (F.phase === 'intro') {
    if (F.t > 2.6) { F.phase = 'breathe'; F.t = 0; F.cycle = 0; F.half = 0; chime('in'); }
  } else if (F.phase === 'breathe') {
    const u = F.t - F.cycle * 2 * HALF, inhale = u < HALF;
    TOON.b = inhale ? ease(u / HALF) : 1 - ease((u - HALF) / HALF);
    feelText(inhale ? 'Breathe in…' : 'Breathe out…', `Breath ${F.cycle + 1} of ${BREATHS}`, false);
    if (!inhale && F.half === 0) { F.half = 1; chime('out'); }
    if (u >= 2 * HALF) {
      F.cycle++; F.half = 0;
      if (F.cycle < BREATHS) chime('in');
      else { F.phase = 'done'; F.t = 0; TOON.b = 0; chime('done'); TOON.joy = FEELING !== 'calm'; feelText('Well done!', 'Big feelings get smaller when we breathe.', true); }
    }
  }
}

/* 123 pages: the animal hops once per number and a counter pops up above it: 1, 2, 3 … */
let counters = [], countDone = false;
const countStep = n => n > 10 ? 0.42 : 0.6;
function counterSprite(k) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fffcf6'; g.strokeStyle = '#2a1c15'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#2a1c15'; g.font = `800 ${k >= 10 ? 58 : 72}px Gluten, Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(k), 64, 70);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = 12; return sp;
}
function popCounter(k) {
  if (!data.top) return;
  const T = toLocal(...data.top), sp = counterSprite(k);
  const n = data.count, per = Math.min(n, 10), gap = n > 5 ? 0.056 : 0.07;
  const col = (k - 1) % 10, row = Math.floor((k - 1) / 10);
  sp.position.set(T.x - B.x + (col - (per - 1) / 2) * gap, T.y - B.y + 0.04 + row * 0.06, 0.02);
  if (HERO.on) {                       // drawn animals are tall: the numbers line up big and clear below them, ten in a row
    const inRow = row === Math.floor((n - 1) / 10) ? n - row * 10 : 10, rows = Math.ceil(n / 10);
    sp.position.set((col - (inRow - 1) / 2) * 0.088 - B.x, toLocal(620, data.target.height * 0.8).y + (rows - 1 - row) * 0.094 - B.y, 0.03);
  }
  const step = countStep(n); sp.userData = { t: 0, life: HERO.on ? 1e9 : (n - k + 1) * step / SLOW + 1.6 }; sp.scale.setScalar(0.001); root.add(sp); counters.push(sp);
}
function stepCounters(dt) {
  for (const sp of counters) {
    const u = sp.userData; u.t += dt;
    const grow = Math.min(1, u.t / 0.25), s = (HERO.on ? 0.082 : data.count > 5 ? 0.052 : 0.068) * (grow < 1 ? 1.25 * Math.sin(grow * Math.PI / 2) : 1 + 0.25 * Math.max(0, 1 - (u.t - 0.25) / 0.2));
    sp.scale.setScalar(s);
    sp.material.opacity = u.t > u.life ? Math.max(0, 1 - (u.t - u.life) / 0.6) : 1;   // all numbers stay until the count is done, then fade
  }
  counters = counters.filter(sp => { if (sp.material.opacity <= 0) { root.remove(sp); return false; } return true; });
}
ACTS.count = { dur: 1, f(t, a) {
  const n = data.count, step = countStep(n); a.k = a.k || 0;
  if (a.k < n && t >= 0.35 + a.k * step) { a.k++; TOON.sT = 0; launch(0.03); popCounter(a.k); }
  else if (a.k < n && t >= 0.35 + a.k * step - 0.12) TOON.sT = -0.18;
  ACTS.count.dur = 0.35 + n * step + 0.6;
} };
const HOPPER = ['hop', 'wiggle', 'hop2', 'tilt', 'hop', 'bigspin', 'yawn', 'wiggle'];
/* ABC letter show: look up while the letter is written, then a happy spin as the confetti bursts */
ACTS.letter = { dur: 3.4, f(t, a) {
  if (t < 0.25) { TOON.sT = -0.12; }
  else if (t < LT.write1) { TOON.sT = 0.06; TOON.rT = 0.05 * Math.sin(t * 2.4); TOON.kT = 0.04 * Math.sin(t * 3.1); }
  else if (!a.done) { a.done = 1; TOON.sT = 0; TOON.rT = 0; TOON.kT = 0; launch(0.12, 1); }
} };
let letterNext = 0;
const HANGER = ['swing', 'jingle', 'boing', 'swing'];
function stepToon(dt, t) {
  const hanging = data.motion === 'swing';
  if (IS_FEEL) feelFlow(dt);
  // pick the next act after a short "moving hold"
  if (!TOON.act) {
    TOON.rest -= dt;
    TOON.sT = 0.018 * Math.sin(t * 2 * Math.PI * 0.9); TOON.kT = 0.03 * Math.sin(t * 2 * Math.PI * 0.45); TOON.rT = 0;
    if (IS_FEEL && F.phase !== 'done') {}
    else if (IS_WINTER && !winterDone && !hanging) { winterDone = true; TOON.act = { name: WIN_ACT[sheetKey] || 'hop', t: 0 }; }
    else if (data.count && !countDone && !hanging && !HERO.want) { countDone = true; TOON.act = { name: 'count', t: 0 }; }
    else if (HERO.want && HERO.mesh && !HERO.done) { if (TOON.rest <= 0.2 && TOON.stand > 0.9) TOON.act = { name: 'morph', t: 0 }; }
    else if (HERO.on && IS_123) { TOON.sT = CSHOW.rest ? 0.022 * Math.sin(t * 5) : 0; TOON.kT = TOON.rT = 0; TOON.joy = false; }
    else if (HERO.on && IS_KIND) { TOON.sT = TOON.kT = TOON.rT = 0; TOON.joy = false; }
    else if (HERO.on) {        // the clip does the acting: only the letter show comes round now and then
      if (LFX.built && LFX.t < 0 && TOON.rest <= 0) { TOON.rest = letterNext++ ? 9 : 5; startLetterShow(); }
    }
    else if (IS_ABC && LFX.built && letterNext <= 0 && LFX.t < 0 && TOON.stand > 0.9) { letterNext = 3; TOON.act = { name: 'letter', t: 0 }; startLetterShow(); }
    else if (TOON.joy && !hanging) { TOON.joy = false; TOON.act = { name: 'joy', t: 0 }; }
    else if (TOON.rest <= 0) {
      const list = hanging ? HANGER : HOPPER; let name;
      do { name = list[Math.floor(Math.random() * list.length)]; } while (name === TOON.lastAct && list.length > 1);
      TOON.act = { name, t: 0 }; TOON.lastAct = name; letterNext--;
    }
  }
  if (TOON.act) {
    const A = ACTS[TOON.act.name]; TOON.act.t += dt; A.f(TOON.act.t, TOON.act);
    if (TOON.act.t >= A.dur && !TOON.air) { TOON.act = null; TOON.rest = 0.8 + Math.random() * 1.2; TOON.sT = 0; TOON.kT = 0; TOON.rT = 0; }
  }
  // physics in small fixed steps so it's smooth at any frame rate
  const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
  for (let i = 0; i < n; i++) {
    if (TOON.air) {
      TOON.vh -= GRAV * h; TOON.h += TOON.vh * h;
      const st = 0.26 * Math.min(1, Math.abs(TOON.vh) / 0.8);       // stretch along the motion
      TOON.vs = spring(TOON.s, TOON.vs, st, 22, 0.5, h);
      TOON.spin += TOON.spinV * h;
      if (TOON.h <= 0 && TOON.vh < 0) {                                 // landing: splat, then wobble
        const impact = Math.abs(TOON.vh); TOON.h = 0; TOON.vh = 0; TOON.air = false;
        TOON.vs -= 7.5 * impact; TOON.spin = 0; TOON.spinV = 0; TOON.land = impact;
        for (const piv of rigParts) piv.userData.va += (piv.userData.motion.sign || 1) * 9 * impact;
      }
    } else {
      TOON.vs = spring(TOON.s, TOON.vs, TOON.sT, 17, hanging ? 0.16 : 0.22, h);
    }
    TOON.s += TOON.vs * h;
    TOON.vk = spring(TOON.k, TOON.vk, TOON.kT, 11, 0.28, h); TOON.k += TOON.vk * h;
    TOON.vr = spring(TOON.r, TOON.vr, TOON.rT + (hanging ? 0.05 * Math.sin(t * 2.1) : 0), hanging ? 4.2 : 9, hanging ? 0.06 : 0.32, h); TOON.r += TOON.vr * h;
    TOON.vstand = spring(TOON.stand, TOON.vstand, 1, 9.5, 0.3, h); TOON.stand += TOON.vstand * h;
  }
  // compose: pivot at the feet (or the hook for hanging things)
  const P0 = hanging ? new THREE.Vector3(BP.x - B.x, BP.y - B.y, 0) : new THREE.Vector3(0, 0, 0);
  const sy = Math.max(0.45, 1 + TOON.s), sx = 1 / Math.sqrt(sy), g = 1 + 0.16 * TOON.b;   // g: breathing (grows on the in-breath)
  const M = new THREE.Matrix4().makeTranslation(P0.x, P0.y + TOON.h, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(TOON.r))
    .multiply(new THREE.Matrix4().set(1, TOON.k * 0.6, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1))   // gentler lean
    .multiply(new THREE.Matrix4().makeRotationY(TOON.spin))
    .multiply(new THREE.Matrix4().makeScale(g * sx, g * sy, 1))
    .multiply(new THREE.Matrix4().makeTranslation(-P0.x, -P0.y, 0));
  toon.matrix.copy(M); toon.matrixWorldNeedsUpdate = true;
}

function animate(now) {
  requestAnimationFrame(animate);
  if (!controller) return;
  const t = now / 1000;
  follow(now);
  const visible = tracked || (now - lastSeen < HOLD_MS);
  const dt = Math.min(0.1, (now - (animate.last || now)) / 1000); animate.last = now;
  if (state === 'alive') animateBubble(dt);

  if (state === 'scanning' && tracked) { setState(hasTexture ? 'alive' : 'capturing'); if (IS_KIND && kindG && !HERO.on && state === 'alive') kindG.visible = true; }
  if (state === 'capturing') {
    if (!tracked) { setState('scanning'); }
    else { extract(); if (now - stateT > 1300 && (!HERO.want || HERO.ready || now - stateT > 5000)) { hasTexture = true; finalizeCutout(); if (HERO.mat) heroColors(); else HERO.pick = true; setState('alive'); if (IS_KIND) kindShow(); if (NAME_READING) readName(); } }
  }
  if (state === 'alive' && !visible) setState('scanning');

  smoothAnchor(dt);
  anchor.matrix.copy(anchorS);
  anchor.visible = visible && state === 'alive';

  if (state === 'alive') {
    popT = Math.min(1, popT + dt / 0.9);
    stepToon(dt * SLOW, t * SLOW);
    stepSoft(dt * SLOW, t * SLOW);
    stepHero(dt);
    stepCounters(dt);
    if (IS_ABC) stepLetterFX(dt * SLOW);
    // stand up facing the phone, on a spring so it overshoots and settles like a cartoon
    inv.copy(anchorS).invert(); camLocal.set(0, 0, 0).applyMatrix4(inv);
    const target = THREE.MathUtils.clamp(Math.atan2(-(camLocal.y - B.y), camLocal.z), 0.3, 1.35);
    standAngle += (target - standAngle) * Math.min(1, dt * 4);
    root.rotation.x = standAngle * TOON.stand;
    root.position.z = 0.002 + 0.05 * Math.min(1, TOON.stand);
    root.scale.setScalar(1.07);
    root.rotation.y = (HERO.on ? 0.1 : 0.28) * Math.sin(t * 0.9) * Math.min(1, TOON.stand);   // a slow turn shows off the thickness
    root.visible = true; shadow.visible = true;
    if (IS_123 && HERO.on) stepCountShow(dt);
    if (IS_KIND && HERO.on) { if (kindG) kindG.visible = false; stepMoveShow(); }
    else if (IS_KIND) { root.visible = false; shadow.visible = false; kindStep(dt * 0.9, Math.min(1.35, standAngle * Math.min(1, TOON.stand) + 0.15)); }
    patchMat.uniforms.uOpacity.value = HERO.on ? 1 : Math.min(0.96, popT * 2);
    const d = Math.min(1, Math.max(0, popT - 0.4) / 0.6), beat = t * SLOW * 2 * Math.PI * 1.15;
    const busy = TOON.act ? 0.45 : 1;   // parts calm down while the body performs, then flop on landings
    for (const piv of rigParts) {
      const m = piv.userData.motion, sg = m.sign || 1, ph = m.phase || 0, sp = m.speed || 1, u = piv.userData;
      piv.position.copy(u.base); piv.scale.set(1, 1, 1);
      let tgt = 0;
      if (m.type === 'rot') tgt = m.amp * Math.sin(beat * sp + ph) * d * busy;
      else if (m.type === 'flap') tgt = sg * (m.base + m.amp * (0.5 + 0.5 * Math.sin(beat * 2 + ph))) * d * busy;
      else if (m.type === 'tap') tgt = sg * m.amp * Math.max(0, Math.sin(beat + ph)) * d * busy;
      else if (m.type === 'pop') { const k = Math.pow(Math.max(0, Math.sin(beat)), 2) * d + 0.8 * Math.min(1, TOON.s < -0.1 ? -TOON.s * 3 : 0); piv.position.y += m.amp * k; tgt = -0.22 * k; }
      else if (m.type === 'twinkle') { piv.scale.setScalar(1 + 0.22 * Math.sin(t * 5) * d); u.a = t * 1.6 * d; piv.rotation.z = u.a; continue; }
      tgt += -0.6 * TOON.vk * 0.08 * sg;   // drag behind the body's lean
      u.va = spring(u.a, u.va, tgt, 13, 0.16, dt); u.a += u.va * dt;
      const lim = CLEAN && m.amp ? m.amp + 0.12 : 1.2;   // drawn characters: limbs stay close to their lines
      u.a = THREE.MathUtils.clamp(u.a, -lim, lim);
      piv.rotation.z = u.a;
    }
    const blink = (t % 3.2) < 0.13 || (TOON.land > 0.3 && TOON.s < -0.12);
    lids.forEach(l => { l.visible = blink && d > 0.5; });
    const lift = TOON.h * 6;
    shadow.scale.set((1 - Math.min(0.55, lift)) * (1 + 0.25 * Math.max(0, -TOON.s)), 1, 1);
    shadow.material.opacity = (0.18 + 0.2 * Math.min(1, popT * 2)) * (1 - Math.min(0.6, lift));
    if (smoke) {
      const p = smoke.geometry.attributes.position, n = p.count;
      smoke.material.opacity = 0.85 * d;
      for (let i = 0; i < n; i++) { const k = ((t * 0.35 + i / n) % 1); p.setXYZ(i, 0.03 * Math.sin(k * 6 + i), k * 0.35, 0); }
      p.needsUpdate = true; smoke.material.size = 0.05 + 0.04 * Math.sin(t);
    }
    // snow
    const snowPos = snow.geometry.attributes.position, seed = snow.userData.seed;
    snow.material.opacity = d * 0.95;
    for (let i = 0; i < seed.length; i++) {
      const [x, y0, z, v] = seed[i];
      const y = SEA ? ((y0 + t * v * 0.8) % 1.05) : 1.05 - ((y0 + t * v) % 1.05);
      snowPos.setXYZ(i, x + (SEA ? 0.035 : 0.02) * Math.sin(t * (SEA ? 2.2 : 1.5) + i), y, z);
    }
    snowPos.needsUpdate = true;
  } else {
    root.visible = false; shadow && (shadow.visible = false);
  }

  if (now - softT > 90) { softT = now; softG.globalAlpha = 0.35; softG.drawImage(video, 0, 0, 12, 16); softTex.needsUpdate = true; }
  renderer.setRenderTarget(null);
  renderer.clear();
  renderer.render(bgScene, orthoCam);
  renderer.render(arScene, arCam);
  renderer.render(overlayScene, orthoCam);
}

/* ---------- start: camera or photo ---------- */
async function startWith(stream) {
  $('start').hidden = true;
  video.srcObject = stream; loadHero();
  await new Promise(r => { if (video.readyState >= 1) r(); else video.onloadedmetadata = r; });
  await video.play().catch(() => {});
  video.setAttribute('width', video.videoWidth); video.setAttribute('height', video.videoHeight);
  videoTex = new THREE.VideoTexture(video);
  videoTex.minFilter = THREE.LinearFilter; videoTex.magFilter = THREE.LinearFilter; videoTex.generateMipmaps = false;
  bgMat.uniforms.uVideo.value = videoTex;

  if (!data) data = await (await fetch(SHEET.parts + "?v=4")).json();
  if (data.clean && !inkTex) {   // a drawn character: fixed outline and lines, the camera only brings the colors
    CLEAN = true;
    inkTex = await new THREE.TextureLoader().loadAsync(`targets/${data.clean.ink}?v=4`);
    inkTex.minFilter = THREE.LinearFilter; inkTex.generateMipmaps = false;
  }
  if (controller) controller.stopProcessVideo();
  FOL.rest = FOL.mind = false; FOL.good = 0; FOL.f = null;
  globalThis.__MINDAR_FOVY = FOV_OVERRIDE || (video.videoHeight >= video.videoWidth ? 64 : 50);
  controller = new window.MINDAR.IMAGE.Controller({
    inputWidth: video.videoWidth, inputHeight: video.videoHeight, maxTrack: 1,
    missTolerance: 15, warmupTolerance: 2,   // dim rooms: hold on longer before giving up on the page
    onUpdate: d => {
      if (d.type !== 'updateMatrix') return;
      updates++;
      FOL.mind = !!d.worldMatrix; if (FOL.mind) finderSays();
      if (d.worldMatrix) FOL.M.fromArray(d.worldMatrix).multiply(postMatrix);
      if (FOL.f && FOL.f.ok) return;                       // the follower has the page and is steadier
      tracked = FOL.mind; if (tracked) { anchorM.copy(FOL.M); lastSeen = performance.now(); }
    },
  });
  P.fromArray(controller.getProjectionMatrix());
  if (!targetURL) {
    const b64 = (await import(SHEET.mind)).default;
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    targetURL = URL.createObjectURL(new Blob([bin], { type: 'application/octet-stream' }));
  }
  const { dimensions } = await controller.addImageTargets(targetURL);
  [mw, mh] = dimensions[0];
  postMatrix.compose(new THREE.Vector3(mw / 2, mw / 2 + (mh - mw) / 2, 0), new THREE.Quaternion(), new THREE.Vector3(mw, mw, mw));
  if (!rt) { buildExtraction(); buildCharacter(); buildWatermark(); buildNameReader(); }
  if (data.nameBoxes && NAME_READING) loadOCR();
  else { extractMat.uniforms.uVideo.value = videoTex; patchMat.uniforms.uVideo.value = videoTex; }
  resize();
  await controller.dummyRun(video);
  hookFinder();
  controller.processVideo(video);
  $('controls').hidden = false;
  hasTexture = false;
  setState('scanning');
}

/* the phone's normal 1x camera: some Android browsers hand over the telephoto lens or a zoomed-in picture */
async function openCamera() {
  const size = { width: { ideal: 1280 }, height: { ideal: 960 }, aspectRatio: { ideal: 4 / 3 } }, info = [];
  let stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', ...size } });
  try {
    let track = stream.getVideoTracks()[0];
    const cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
    info.push('got: ' + track.label, 'all: ' + cams.map(c => c.label).join(' | '));
    const back = cams.filter(c => /facing back/i.test(c.label)).map(c => ({ c, n: +((c.label.match(/camera2?\s*(\d+)/i) || [])[1] ?? 99) })).sort((x, y) => x.n - y.n);
    const want = back.length && back[0].c;                       // Android numbers the main back camera lowest
    if (want && want.label !== track.label) {
      stream.getTracks().forEach(t => t.stop());
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { deviceId: { exact: want.deviceId }, ...size } }); }
      catch (e) { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', ...size } }); }
      track = stream.getVideoTracks()[0]; info.push('now: ' + track.label);
    }
    const caps = track.getCapabilities ? track.getCapabilities() : {}, z = track.getSettings ? track.getSettings().zoom : undefined;
    if (caps.zoom) {
      info.push(`zoom ${z} (${caps.zoom.min}-${caps.zoom.max})`);
      const one = Math.max(caps.zoom.min, Math.min(1, caps.zoom.max));
      if (z !== undefined && z !== one) { await track.applyConstraints({ advanced: [{ zoom: one }] }).catch(() => {}); info.push('set ' + track.getSettings().zoom); }
    }
  } catch (e) { info.push(String(e)); }
  if (params.get('camlog')) {                                        // test only: say which camera this is
    const st = stream.getVideoTracks()[0].getSettings(), el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:8px;right:8px;top:64px;z-index:99;font:12px/1.4 monospace;color:#fff;background:rgba(0,0,0,.6);padding:8px;border-radius:8px;white-space:pre-wrap;pointer-events:none';
    el.textContent = info.concat(`picture ${st.width}x${st.height}`).join('\n'); document.body.appendChild(el);
  }
  return stream;
}

$('start-btn').addEventListener('click', async () => {
    try {
    const stream = await openCamera();
    await startWith(stream);
    // phone flashlight, where the browser allows it: dim rooms make the page hard to find
    const track = stream.getVideoTracks()[0], caps = track.getCapabilities ? track.getCapabilities() : {};
    if (caps.torch) {
      let on = false; const btn = $('torch'); btn.hidden = false;
      btn.onclick = async () => { on = !on; try { await track.applyConstraints({ advanced: [{ torch: on }] }); btn.textContent = on ? '💡 Light off' : '💡 Light'; } catch (e) { btn.hidden = true; } };
    }
  } catch (e) {
    const err = $('start-err');
    err.hidden = false;
    err.textContent = 'The camera didn\'t start. Allow camera access in your browser settings, or use a photo of the page instead.';
    $('start').hidden = false;
  }
});

let photoCanvas = null, photoTimer = null;
async function usePhoto(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  photoCanvas = photoCanvas || document.createElement('canvas');
  photoCanvas.width = Math.round(bmp.width * k); photoCanvas.height = Math.round(bmp.height * k);
  const g = photoCanvas.getContext('2d');
  const draw = () => g.drawImage(bmp, 0, 0, photoCanvas.width, photoCanvas.height);
  draw(); clearInterval(photoTimer); photoTimer = setInterval(draw, 100);
  if (video.srcObject && video.srcObject.getTracks) video.srcObject.getTracks().forEach(tr => tr.stop());
  await startWith(photoCanvas.captureStream(10));
}
$('photo-btn').addEventListener('click', () => $('file').click());
$('photo-btn2').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', e => { const f = e.target.files[0]; if (f) usePhoto(f); e.target.value = ''; });
$('again').addEventListener('click', () => { hasTexture = false; if (FOL.f) FOL.f.clear(); tracked = false; if (FOL.rest) { FOL.rest = FOL.mind = false; controller.processVideo(video); } HERO.done = HERO.on = false; hideBubble(); if (IS_FEEL) resetFeel(); winterDone = false; kindT = 0; if (kindG) kindG.visible = false; setState('scanning'); });
if (IS_WINTER) {   // gentle snowfall over the camera view
  const sn = $('snow');
  for (let i = 0; i < 40; i++) {
    const f = document.createElement('i'); const sz = 4 + Math.random() * 8;
    f.style.cssText = `left:${Math.random() * 100}%;width:${sz}px;height:${sz}px;animation-duration:${6 + Math.random() * 7}s;animation-delay:${-Math.random() * 12}s;opacity:${.55 + Math.random() * .4}`;
    sn.appendChild(f);
  }
}
if (IS_FEEL) {
  resetFeel();
  document.addEventListener('pointerdown', unlockAudio, { capture: true });   // sound can only start after a tap
  $('feel-again').addEventListener('click', () => { unlockAudio(); Object.assign(F, { phase: 'intro', t: 0, cycle: 0, half: 0 }); TOON.act = null; feelText('Let\'s breathe together', 'Watch me grow and shrink', false); });
}

/* ---------- recording ---------- */
let rec = null, chunks = [], recStart = 0, recTimer = null, clipBlob = null, clipType = 'video/webm';
const MAX_MS = 15000;
function pickType() {
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
}
function stopRec() { if (rec && rec.state !== 'inactive') rec.stop(); }
$('rec').addEventListener('click', () => {
  if (rec && rec.state === 'recording') { stopRec(); return; }
  const stream = canvas.captureStream(30);
  const type = pickType();
  try { rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 6e6 } : undefined); }
  catch (e) { $('hint').hidden = false; $('hint').textContent = 'Recording isn\'t supported in this browser.'; return; }
  clipType = rec.mimeType || type || 'video/webm';
  chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    clearInterval(recTimer);
    $('rec').classList.remove('on'); $('timer').hidden = true; $('rec-ring').style.strokeDashoffset = 289;
    clipBlob = new Blob(chunks, { type: clipType.split(';')[0] });
    const clip = $('clip'); clip.src = URL.createObjectURL(clipBlob); clip.play().catch(() => {});
    $('save-note').hidden = true;
    $('result').hidden = false;
  };
  rec.start(250); recStart = performance.now();
  $('rec').classList.add('on'); $('timer').hidden = false;
  recTimer = setInterval(() => {
    const ms = performance.now() - recStart;
    const s = Math.floor(ms / 1000);
    $('timer').textContent = `0:${String(s).padStart(2, '0')}`;
    $('rec-ring').style.strokeDashoffset = 289 * (1 - Math.min(1, ms / MAX_MS));
    if (ms >= MAX_MS) stopRec();
  }, 100);
});
$('retake').addEventListener('click', () => { $('result').hidden = true; });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function clipFile() {
  const ext = clipBlob.type.includes('mp4') ? 'mp4' : 'webm';
  return new File([clipBlob], `my-${sheetKey}-came-alive.${ext}`, { type: clipBlob.type });
}
function note(t) { const n = $('save-note'); n.hidden = false; n.textContent = t; }
function download(file) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(clipBlob); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
}
async function shareFile(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `My ${SHEET.name.toLowerCase()} came alive!` }); return 'shared'; }
    catch (e) { return e.name === 'AbortError' ? 'cancelled' : 'failed'; }
  }
  return 'unsupported';
}
$('save').addEventListener('click', async () => {
  if (!clipBlob) return;
  const file = clipFile();
  if (isIOS) {
    // On iPhone the only way into the Photos app is the share sheet's "Save Video" action.
    note('Tap “Save Video” in the menu (scroll down if you don’t see it). It goes to your Photos.');
    const r = await shareFile(file);
    if (r === 'unsupported' || r === 'failed') { download(file); note('Saved to Files › Downloads. Open it there and tap Share › Save Video to add it to Photos.'); }
    return;
  }
  download(file);
  note('Saved to your phone’s Downloads. It also shows up in your Gallery or Photos app.');
});
$('share').addEventListener('click', async () => {
  if (!clipBlob) return;
  const file = clipFile();
  const r = await shareFile(file);
  if (r === 'unsupported' || r === 'failed') { download(file); note('Sharing isn’t available here, so the video was saved to your downloads instead.'); }
});

/* ---------- test hook (used by automated checks; harmless in production) ---------- */
window.__ar = {
  get follower() { return FOL.f; }, get mind() { return FOL.mind; }, get slide() { return SLIDE.d; }, get anchorPos() { return anchorS.elements.slice(); },
  get count() { return IS_123 ? { k: CSHOW.k, rest: +CSHOW.rest.toFixed(1), shown: counters.length } : null; }, get state() { return state; }, get tracked() { return tracked; }, get updates() { return updates; },
  extractPNG() {
    if (!rt) return null;
    const w = rt.width, h = rt.height, px = new Uint8Array(w * h * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(img, 0, 0); return c.toDataURL('image/png');
  },
  start: usePhoto,
  get name() { return childName; },
  get nameInfo() { const i = nameInfo ? { ...nameInfo } : null; if (i && i.image) { i.imagePNG = i.image.toDataURL(); delete i.image; } return i; },
};

requestAnimationFrame(animate);

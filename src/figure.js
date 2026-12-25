// The coach: a jointed figure drawn on a canvas.
// Units: ground is y=0, up is positive, a standing person is about 180 high.
// Each move is a list of key poses. Hands and planted feet are solved with
// two-bone IK, so a palm on the floor stays on the floor.
const FIG = (() => {
  const UL = 42, LL = 40, UA = 29, LA = 27, SP = 25, RAD = Math.PI / 180;
  const C = { skin: '#7a4630', skinFar: '#5d3423', shirt: '#ffffff', shirtFar: '#cfd6e2', fold: '#dfe5ee', pants: '#1b2233', pantsFar: '#0c101b', shoe: '#1f3bff', shoeFar: '#1529b8', sole: '#ffffff', hair: '#15100e', band: '#1f3bff', ink: '#15100e' };
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => k * k * (3 - 2 * k);

  // Where the shoulder must be, given a planted ankle and a planted hand.
  function press(ax, ay, hx, hy, reach, side = 1) {
    const L = UL + LL - 1.5 + SP * 2, dx = hx - ax, dy = hy - ay, d = Math.hypot(dx, dy);
    const a = (L * L - reach * reach + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L * L - a * a));
    const sx = ax + dx * a / d - side * h * dy / d, sy = ay + dy * a / d + side * h * dx / d;
    const ux = (sx - ax) / L, uy = (sy - ay) / L;
    return { hip: [sx - ux * SP * 2, sy - uy * SP * 2], tor: Math.atan2(ux, uy) / RAD };
  }
  const stand = { v: 's', hip: [0, 88], tor: 2, bend: 0, head: 0, n: [2, 7, 0], f: [-2, 7, 0], an: [4, 10], af: [4, 10] };
  const k = (t, o) => ({ t, ...o });

  // side-view helpers
  const mirrorLegs = p => ({ ...p, n: p.f, f: p.n, an: p.af, af: p.an });
  function alternate(a, mid, dur) {
    return { dur, keys: [k(0, a), k(.25, mid), k(.5, mirrorLegs(a)), k(.75, mirrorLegs(mid)), k(1, a)] };
  }
  const S = o => ({ ...stand, ...o });
  // front-view base: l/r are the viewer's left and right
  const front = { v: 'f', hip: [0, 87], tor: 0, bend: 0, head: 0, l: [-12, 7], r: [12, 7], al: [10, 8], ar: [10, 8], sh: 0, tw: 0 };
  const F = o => ({ ...front, ...o });

  const push = (reach, o = {}) => { const h = o.hand || [55, 4], a = o.ank || [-74, 16, 62]; return S({ ...press(a[0], a[1], h[0], h[1], reach), n: a, f: [a[0] - 3, a[1], a[2]], hn: h, hf: [h[0] + 4, h[1]], head: -12, ...o.x }); };
  const deskHand = [46, 80], deskAnk = [-62, 11, 30];
  const wallHand = [56, 124], wallAnk = [-14, 9, 12];
  const sideP = (y, arm) => { const tor = 90 - Math.asin((y - 14 + 6) / 100) / RAD * .9; return F({ hip: [2, y], tor, head: -8, l: [-78, 21], r: [-78, 15], sidelie: 1, hr: [57, 4], al: arm }); };

  const M = {
    march: { ...alternate(S({ n: [13, 33, -12], an: [-32, 45], af: [34, 70] }), S({ hip: [0, 87], n: [5, 12, 0] }), 1.25), peak: .02 },
    high: { ...alternate(S({ hip: [0, 91], tor: 0, n: [21, 52, -18], f: [-2, 12, 14], an: [-42, 80], af: [42, 95] }), S({ hip: [0, 86], n: [6, 16, 0], f: [-2, 9, 0], an: [0, 80], af: [0, 80] }), .8), peak: .02 },
    knee: { dur: 3.2, keys: [k(0, S({ an: [150, 14], af: [142, 14], tor: -2 })), k(.22, S({ n: [22, 50, -14], an: [66, 72], af: [58, 72], tor: 9, bend: 10 })), k(.32, S({ n: [22, 50, -14], an: [66, 72], af: [58, 72], tor: 9, bend: 10 })), k(.5, S({ an: [150, 14], af: [142, 14], tor: -2 })), k(.72, S({ f: [22, 50, -14], an: [66, 72], af: [58, 72], tor: 9, bend: 10 })), k(.82, S({ f: [22, 50, -14], an: [66, 72], af: [58, 72], tor: 9, bend: 10 })), k(1, S({ an: [150, 14], af: [142, 14], tor: -2 }))], peak: .27 },
    squat: { dur: 2.8, keys: [k(0, S({})), k(.42, S({ hip: [-25, 46], tor: 36, head: -22, n: [3, 7, 0], f: [-3, 7, 0], an: [112, 8], af: [118, 8] })), k(.52, S({ hip: [-25, 46], tor: 36, head: -22, n: [3, 7, 0], f: [-3, 7, 0], an: [112, 8], af: [118, 8] })), k(.92, S({})), k(1, S({}))], peak: .47 },
    halfsquat: { dur: 2.8, keys: [k(0, S({})), k(.42, S({ hip: [-14, 68], tor: 23, head: -12, an: [78, 16], af: [84, 16] })), k(.52, S({ hip: [-14, 68], tor: 23, head: -12, an: [78, 16], af: [84, 16] })), k(.92, S({})), k(1, S({}))], peak: .47 },
    wall: { prop: 'wallL', intro: { dur: 1.3, from: S({ hip: [-16, 84], tor: 0, n: [20, 7, 0], f: [15, 7, 0] }) }, dur: 3.4, keys: [k(0, S({ hip: [-16, 47], tor: 0, n: [27, 7, 0], f: [22, 7, 0], an: [28, 44], af: [32, 44] })), k(.5, S({ hip: [-16, 47], tor: 0, sw: 1.4, n: [27, 7, 0], f: [22, 7, 0], an: [27, 46], af: [31, 46] })), k(1, S({ hip: [-16, 47], tor: 0, n: [27, 7, 0], f: [22, 7, 0], an: [28, 44], af: [32, 44] }))], peak: 0 },
    pushup: { dur: 2.6, keys: [k(0, push(53)), k(.42, push(21)), k(.5, push(21)), k(.9, push(53)), k(1, push(53))], peak: .02, wide: 1 },
    deskpush: { prop: 'desk', dur: 2.8, keys: [k(0, push(53, { hand: deskHand, ank: deskAnk })), k(.42, push(21, { hand: deskHand, ank: deskAnk })), k(.5, push(21, { hand: deskHand, ank: deskAnk })), k(.9, push(53, { hand: deskHand, ank: deskAnk })), k(1, push(53, { hand: deskHand, ank: deskAnk }))], peak: .25 },
    wallpush: { prop: 'wallR', dur: 2.8, keys: [k(0, push(53, { hand: wallHand, ank: wallAnk })), k(.42, push(26, { hand: wallHand, ank: wallAnk })), k(.5, push(26, { hand: wallHand, ank: wallAnk })), k(.9, push(53, { hand: wallHand, ank: wallAnk })), k(1, push(53, { hand: wallHand, ank: wallAnk }))], peak: .02 },
    crunch: { dur: 2.8, wide: 1, keys: [k(0, S({ hip: [6, 13], tor: -89, bend: 2, head: 6, n: [48, 7, 0], f: [44, 7, 0], an: [18, 132], af: [14, 128] })), k(.4, S({ hip: [6, 13], tor: -84, bend: 42, head: 12, n: [48, 7, 0], f: [44, 7, 0], an: [18, 132], af: [14, 128] })), k(.52, S({ hip: [6, 13], tor: -84, bend: 42, head: 12, n: [48, 7, 0], f: [44, 7, 0], an: [18, 132], af: [14, 128] })), k(.92, S({ hip: [6, 13], tor: -89, bend: 2, head: 6, n: [48, 7, 0], f: [44, 7, 0], an: [18, 132], af: [14, 128] })), k(1, S({ hip: [6, 13], tor: -89, bend: 2, head: 6, n: [48, 7, 0], f: [44, 7, 0], an: [18, 132], af: [14, 128] }))], peak: .45 },
    skater: { dur: 2, wide: 1, keys: [k(0, F({ hip: [-30, 68], tor: 13, head: -8, l: [-40, 7], r: [-66, 15], back: 'r', al: [28, 30], ar: [-62, -28] })), k(.12, F({ hip: [-30, 68], tor: 13, head: -8, l: [-40, 7], r: [-66, 15], back: 'r', al: [28, 30], ar: [-62, -28] })), k(.3, F({ hip: [0, 85], l: [-20, 14], r: [18, 16], al: [30, 20], ar: [30, 20] })), k(.5, F({ hip: [30, 68], tor: -13, head: 8, r: [40, 7], l: [66, 15], back: 'l', ar: [28, 30], al: [-62, -28] })), k(.62, F({ hip: [30, 68], tor: -13, head: 8, r: [40, 7], l: [66, 15], back: 'l', ar: [28, 30], al: [-62, -28] })), k(.8, F({ hip: [0, 85], l: [-18, 16], r: [20, 14], al: [30, 20], ar: [30, 20] })), k(1, F({ hip: [-30, 68], tor: 13, head: -8, l: [-40, 7], r: [-66, 15], back: 'r', al: [28, 30], ar: [-62, -28] }))], peak: .06 },
    plank: { wide: 1, dur: 3.6, keys: [0, .5, 1].map((t, i) => k(t, S({ ...press(-74, 16, 56, 4, 29.5 + (i % 2) * .9), n: [-74, 16, 62], f: [-77, 16, 62], hn: [82, 4], hf: [86, 4], floorArm: 1, head: -10, sw: (i % 2) * 1.4 }))), peak: 0 },
    deskplank: { prop: 'desk', dur: 3.6, keys: [0, .5, 1].map((t, i) => k(t, push(52 + (i % 2) * .9, { hand: deskHand, ank: deskAnk, x: { sw: (i % 2) * 1.4 } }))), peak: 0 },
    lunge: { ...alternate(S({ hip: [-10, 50], tor: 3, n: [22, 7, 0], f: [-50, 14, 54], an: [-20, 80], af: [30, 85] }), S({ n: [3, 9, 0], f: [-6, 9, 4] }), 3.4), peak: .02 },
    stepback: { prop: 'desk', dur: 3.4, keys: [k(0, S({ hf: [48, 81], hn: [44, 81] })), k(.24, S({ hip: [-8, 74], tor: 6, n: [-40, 13, 44], f: [2, 7, 0], hf: [48, 81], hn: [44, 81] })), k(.32, S({ hip: [-8, 74], tor: 6, n: [-40, 13, 44], f: [2, 7, 0], hf: [48, 81], hn: [44, 81] })), k(.5, S({ hf: [48, 81], hn: [44, 81] })), k(.74, S({ hip: [-8, 74], tor: 6, f: [-40, 13, 44], n: [2, 7, 0], hf: [48, 81], hn: [44, 81] })), k(.82, S({ hip: [-8, 74], tor: 6, f: [-40, 13, 44], n: [2, 7, 0], hf: [48, 81], hn: [44, 81] })), k(1, S({ hf: [48, 81], hn: [44, 81] }))], peak: .28 },
    rotation: { wide: 1, dur: 6.4, keys: (() => { const u = push(53), d = push(21), sx = u.hip[0] + Math.sin(u.tor * RAD) * 50, up = [sx - 2, 112], out = [sx + 44, 62]; return [k(0, u), k(.14, d), k(.18, d), k(.3, u), k(.35, { ...u, hn: out, head: -20 }), k(.41, { ...u, hn: up, head: -34 }), k(.46, { ...u, hn: up, head: -34 }), k(.5, { ...u, hn: out, head: -20 }), k(.55, u), k(.66, d), k(.7, d), k(.78, u), k(.83, { ...u, hf: out, head: -20 }), k(.88, { ...u, hf: up, head: -34 }), k(.92, { ...u, hf: up, head: -34 }), k(.96, { ...u, hf: out, head: -20 }), k(1, u)]; })(), peak: .43 },
    sideplank: { wide: 1, dur: 3.2, keys: [k(0, sideP(25, [98, 0])), k(.4, sideP(34, [98, 0])), k(.7, sideP(34, [98, 0])), k(1, sideP(25, [98, 0]))], peak: .5, sides: 1 },
    jack: { dur: 1.15, keys: [k(0, F({ hip: [0, 85], l: [-7, 7], r: [7, 7] })), k(.22, F({ hip: [0, 95], l: [-24, 17], r: [24, 17], al: [88, 10], ar: [88, 10] })), k(.46, F({ hip: [0, 80], l: [-36, 7], r: [36, 7], al: [158, 16], ar: [158, 16] })), k(.54, F({ hip: [0, 80], l: [-36, 7], r: [36, 7], al: [158, 16], ar: [158, 16] })), k(.76, F({ hip: [0, 95], l: [-24, 17], r: [24, 17], al: [88, 10], ar: [88, 10] })), k(1, F({ hip: [0, 85], l: [-7, 7], r: [7, 7] }))], peak: .5 },
    stepjack: { dur: 2.4, keys: [k(0, F({})), k(.22, F({ hip: [8, 83], r: [38, 7], al: [98, 6], ar: [98, 6] })), k(.3, F({ hip: [8, 83], r: [38, 7], al: [98, 6], ar: [98, 6] })), k(.5, F({})), k(.72, F({ hip: [-8, 83], l: [-38, 7], al: [98, 6], ar: [98, 6] })), k(.8, F({ hip: [-8, 83], l: [-38, 7], al: [98, 6], ar: [98, 6] })), k(1, F({}))], peak: .26 },
    sidestep: { dur: 2.8, keys: [k(0, F({ hip: [-16, 85], l: [-26, 7], r: [-6, 7], al: [44, -96], ar: [44, -96] })), k(.2, F({ hip: [2, 80], l: [-26, 7], r: [28, 7], al: [70, 20], ar: [70, 20] })), k(.42, F({ hip: [16, 85], l: [6, 7], r: [26, 7], al: [44, -96], ar: [44, -96] })), k(.5, F({ hip: [16, 85], l: [6, 7], r: [26, 7], al: [44, -96], ar: [44, -96] })), k(.7, F({ hip: [-2, 80], l: [-28, 7], r: [26, 7], al: [70, 20], ar: [70, 20] })), k(.92, F({ hip: [-16, 85], l: [-26, 7], r: [-6, 7], al: [44, -96], ar: [44, -96] })), k(1, F({ hip: [-16, 85], l: [-26, 7], r: [-6, 7], al: [44, -96], ar: [44, -96] }))], peak: .2 },
    calf: { prop: 'desk', dur: 2.6, keys: [k(0, S({ hn: [46, 81], hf: [50, 81] })), k(.36, S({ hip: [6, 99], n: [6, 19, 40], f: [2, 19, 40], hn: [46, 81], hf: [50, 81] })), k(.52, S({ hip: [6, 99], n: [6, 19, 40], f: [2, 19, 40], hn: [46, 81], hf: [50, 81] })), k(.92, S({ hn: [46, 81], hf: [50, 81] })), k(1, S({ hn: [46, 81], hf: [50, 81] }))], peak: .45 },
    twist: { dur: 2.6, keys: [k(0, F({ l: [-18, 7], r: [18, 7], hip: [-2, 85], tw: -1, hc: [-46, -9] })), k(.12, F({ l: [-18, 7], r: [18, 7], hip: [-2, 85], tw: -1, hc: [-46, -9] })), k(.5, F({ l: [-18, 7], r: [18, 7], hip: [2, 85], tw: 1, hc: [46, -9] })), k(.62, F({ l: [-18, 7], r: [18, 7], hip: [2, 85], tw: 1, hc: [46, -9] })), k(1, F({ l: [-18, 7], r: [18, 7], hip: [-2, 85], tw: -1, hc: [-46, -9] }))], peak: .56 },
    sidecrunch: { sides: 1, dur: 2.4, keys: [k(0, F({ hip: [-2, 86], ar: [142, 122], al: [44, -96], r: [14, 9] })), k(.4, F({ hip: [-4, 86], tor: 4, bend: 20, head: 6, ar: [92, 132], al: [44, -96], r: [30, 48] })), k(.52, F({ hip: [-4, 86], tor: 4, bend: 20, head: 6, ar: [92, 132], al: [44, -96], r: [30, 48] })), k(1, F({ hip: [-2, 86], ar: [142, 122], al: [44, -96], r: [14, 9] }))], peak: .46 },
    shoulder: { dur: 4, keys: [k(0, F({})), k(.3, F({ sh: 9, al: [16, 6], ar: [16, 6] })), k(.45, F({ sh: 9, al: [16, 6], ar: [16, 6] })), k(.75, F({ sh: -2, al: [8, 4], ar: [8, 4] })), k(1, F({}))], peak: .38 },
    reach: { ...alternate(S({ an: [74, 6], af: [-8, 26], tor: 6, bend: 5 }), S({}), 3), peak: .02 },
    shift: { dur: 3.6, keys: [k(0, F({ hip: [-17, 80], l: [-27, 7], r: [27, 7], tor: 0, al: [44, -96], ar: [44, -96] })), k(.5, F({ hip: [17, 80], l: [-27, 7], r: [27, 7], tor: 0, al: [44, -96], ar: [44, -96] })), k(1, F({ hip: [-17, 80], l: [-27, 7], r: [27, 7], tor: 0, al: [44, -96], ar: [44, -96] }))], peak: .02 },
    breathe: { dur: 6, keys: [k(0, F({ al: [12, 6], ar: [12, 6] })), k(.42, F({ al: [150, 16], ar: [150, 16], sh: 3, head: 0 })), k(.52, F({ al: [150, 16], ar: [150, 16], sh: 3 })), k(1, F({ al: [12, 6], ar: [12, 6] }))], peak: .47 },
    stand: { dur: 4, keys: [k(0, F({ al: [44, -96], ar: [44, -96] })), k(.5, F({ al: [44, -96], ar: [44, -96], sh: 1.5 })), k(1, F({ al: [44, -96], ar: [44, -96] }))], peak: 0 },
    cheer: { dur: 1.8, keys: [k(0, F({ hip: [0, 82], al: [140, 40], ar: [140, 40] })), k(.4, F({ hip: [0, 92], l: [-14, 12], r: [14, 12], al: [160, 10], ar: [160, 10] })), k(1, F({ hip: [0, 82], al: [140, 40], ar: [140, 40] }))], peak: .3 },
    sit: { prop: 'chairdesk', dur: 2, keys: [0, .5, 1].map((t, i) => k(t, S({ hip: [-18, 52], tor: 3, n: [26, 7, 0], f: [20, 7, 0], hn: [50 + (i % 2) * 2, 85], hf: [58 - (i % 2) * 2, 85], head: 6 }))), peak: 0 },
  };

  function mix(a, b, q) {
    const o = {};
    for (const key in a) {
      const x = a[key], y = b[key];
      if (y === undefined) { o[key] = x; continue; }
      if (Array.isArray(x)) o[key] = x.map((v, i) => lerp(v, y[i], q));
      else if (typeof x === 'number') o[key] = lerp(x, y, q);
      else o[key] = q < .5 ? x : y;
    }
    for (const key in b) if (!(key in o)) o[key] = b[key];
    return o;
  }
  function poseAt(name, t, still) {
    const m = M[name] || M.stand;
    if (still) t = (Math.floor(t / 1.4) % 2 ? m.peak : (m.peak + .5) % 1) * m.dur;
    else if (m.intro) { if (t < m.intro.dur) return mix(m.intro.from, m.keys[0], ease(t / m.intro.dur)); t -= m.intro.dur; }
    const u = (t / m.dur) % 1, ks = m.keys;
    let i = 0; while (i < ks.length - 2 && u >= ks[i + 1].t) i++;
    return mix(ks[i], ks[i + 1], ease(Math.min(1, (u - ks[i].t) / (ks[i + 1].t - ks[i].t))));
  }

  // --- geometry -----------------------------------------------------------
  function ik(a, b, l1, l2, dir) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
    const m = (l1 + l2) * .999;
    if (d > m) { b = [a[0] + dx * m / d, a[1] + dy * m / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
    const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q));
    return [[a[0] + dx * q / d - dir * h * dy / d, a[1] + dy * q / d + dir * h * dx / d], b];
  }
  function hull(c, a, ra, b, rb, fill) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01, th = Math.atan2(dy, dx), al = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
    c.beginPath(); c.arc(a[0], a[1], ra, th + al, th - al + Math.PI * 2); c.arc(b[0], b[1], rb, th - al, th + al); c.closePath(); c.fillStyle = fill; c.fill();
  }
  const pt = (o, ang, r) => [o[0] + Math.sin(ang) * r, o[1] + Math.cos(ang) * r];

  function shoe(c, p, ang, far, face) {
    c.save(); c.translate(p[0], p[1]);
    if (face) { // seen from the front, turned out a little
      c.scale(face, 1); c.fillStyle = C.sole; c.beginPath(); c.roundRect(-6.5, -7, 17, 4, 2); c.fill();
      c.fillStyle = far ? C.shoeFar : C.shoe; c.beginPath(); c.moveTo(-5.5, -4); c.lineTo(-4.5, 4); c.lineTo(4.5, 4.5); c.quadraticCurveTo(10, 1.5, 10, -4); c.closePath(); c.fill();
    } else {
      c.rotate(-(ang || 0) * RAD); c.fillStyle = C.sole; c.beginPath(); c.moveTo(-9, -7); c.lineTo(15, -7); c.quadraticCurveTo(20.5, -6.5, 20, -3); c.lineTo(-9.5, -3); c.closePath(); c.fill();
      c.fillStyle = far ? C.shoeFar : C.shoe; c.beginPath(); c.moveTo(-9, -3.4); c.lineTo(-8, 5.5); c.lineTo(4.5, 5.5); c.quadraticCurveTo(8, 1.6, 15, .6); c.quadraticCurveTo(19.6, -.4, 20, -3.4); c.closePath(); c.fill();
      c.strokeStyle = C.sole; c.lineWidth = 1.5; c.beginPath(); c.moveTo(5, 1); c.lineTo(7.6, 3.6); c.moveTo(8.4, -.6); c.lineTo(10.6, 2); c.stroke();
    }
    c.restore();
  }
  function leg(c, hip, ank, dir, far, foot, face) {
    let u = UL, l = LL; if (face) { const d = Math.hypot(ank[0] - hip[0], ank[1] - hip[1]), q = Math.min(1, d / (u + l)); if (q > .7) { const z = lerp(1, q * 1.004, .82); u *= z; l *= z; } }
    const [kn, an] = ik(hip, ank, u, l, dir), col = far ? C.pantsFar : C.pants;
    hull(c, an, 4.2, lerpP(an, kn, .3), 4.4, far ? C.skinFar : C.skin);
    shoe(c, an, foot, far, face);
    hull(c, hip, 11.4, kn, 7.6, col); hull(c, kn, 7.6, lerpP(an, kn, .16), 5.4, col);
    return kn;
  }
  const lerpP = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
  function arm(c, sh, el, ha, far) {
    const sk = far ? C.skinFar : C.skin, st = far ? C.shirtFar : C.shirt;
    hull(c, el, 5, ha, 3.7, sk); hull(c, ha, 4.6, lerpP(ha, el, -.17), 3.8, sk);
    hull(c, sh, 8, el, 6.4, st); // rolled sleeve ends just past the elbow
    const cuff = lerpP(el, ha, .16); hull(c, el, 6.4, cuff, 6.2, st);
    if (!far) { const d = [ha[0] - el[0], ha[1] - el[1]], L = Math.hypot(...d) || 1, nx = -d[1] / L * 6.2, ny = d[0] / L * 6.2; c.strokeStyle = C.fold; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cuff[0] + nx, cuff[1] + ny); c.lineTo(cuff[0] - nx, cuff[1] - ny); c.stroke(); }
  }
  function sideHead(c, at, ang) {
    c.save(); c.translate(...at); c.rotate(-ang);
    c.fillStyle = C.hair; c.beginPath(); c.arc(-2.4, 3.6, 13, 0, 7); c.fill();
    c.fillStyle = C.skin; c.beginPath(); c.moveTo(-5, -9); c.lineTo(-4, 5); c.lineTo(9.4, 8.5); c.quadraticCurveTo(11.6, 4, 11, 1.4); c.lineTo(14.4, -2.6); c.quadraticCurveTo(14, -4.4, 11.4, -4.6); c.lineTo(11, -9); c.quadraticCurveTo(9.6, -13.6, 5, -13.4); c.quadraticCurveTo(-2, -13, -5, -9); c.fill();
    c.strokeStyle = C.band; c.lineWidth = 4.6; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-14.8, 1.4); c.quadraticCurveTo(-2, 4.6, 11, 7.6); c.stroke();
    c.fillStyle = C.skinFar; c.beginPath(); c.ellipse(-2.2, -2, 2.7, 3.5, 0, 0, 7); c.fill();
    c.fillStyle = C.ink; c.beginPath(); c.ellipse(7.8, .6, 1.25, 1.7, 0, 0, 7); c.fill();
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10.4, -7.4); c.quadraticCurveTo(8, -8.8, 5.8, -7.6); c.stroke();
    c.restore();
  }
  function frontHead(c, at, ang, look) {
    c.save(); c.translate(...at); c.rotate(-ang); const x = look * 4;
    c.fillStyle = C.hair; c.beginPath(); c.ellipse(0, 3.6, 12.6, 12.6, 0, 0, 7); c.fill();
    c.fillStyle = C.skinFar; c.beginPath(); c.ellipse(-11.4 + x * .3, -2, 2.4, 3.4, 0, 0, 7); c.ellipse(11.4 + x * .3, -2, 2.4, 3.4, 0, 0, 7); c.fill();
    c.fillStyle = C.skin; c.beginPath(); c.moveTo(-10.8, 7); c.lineTo(10.8, 7); c.lineTo(10.4, -4); c.quadraticCurveTo(8.6, -13.8, 0, -14); c.quadraticCurveTo(-8.6, -13.8, -10.4, -4); c.closePath(); c.fill();
    c.fillStyle = C.band; c.beginPath(); c.moveTo(-12.3, 3.2); c.quadraticCurveTo(0, 5.4, 12.3, 3.2); c.lineTo(11.8, 8); c.quadraticCurveTo(0, 10, -11.8, 8); c.closePath(); c.fill();
    c.fillStyle = C.ink; c.beginPath(); c.ellipse(-4.4 + x, -1, 1.3, 1.8, 0, 0, 7); c.ellipse(4.4 + x, -1, 1.3, 1.8, 0, 0, 7); c.fill();
    c.strokeStyle = C.ink; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.4 + x, -7.6); c.quadraticCurveTo(x, -10, 3.4 + x, -7.6); c.stroke();
    c.restore();
  }
  let mirrored = false;
  function badge(c, neck, ang, len, frontV) {
    if (neck[1] - 2 < len + 16) { len = Math.max(4, neck[1] - 18); if (neck[1] - 2 < 20) ang = Math.acos(Math.max(.1, (neck[1] - 2) / 20)); } // rests on the floor
    // ang: direction the badge hangs, measured from straight down
    const p = [neck[0] + Math.sin(ang) * len, neck[1] - Math.cos(ang) * len];
    c.strokeStyle = C.band; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath();
    if (frontV) { c.moveTo(frontV[0][0], frontV[0][1]); c.lineTo(p[0], p[1]); c.lineTo(frontV[1][0], frontV[1][1]); } else { c.moveTo(neck[0], neck[1]); c.lineTo(p[0], p[1]); }
    c.stroke();
    c.save(); c.translate(...p); c.rotate(ang); c.fillStyle = C.band; c.beginPath(); c.roundRect(-6.5, -16, 13, 16.5, 1.8); c.fill();
    c.scale(mirrored ? -1 : 1, -1); c.fillStyle = '#fff'; c.font = 'italic 900 13px "Sofia Sans Extra Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.fillText('7', -.4, 12.6); c.restore();
  }

  function drawSide(c, p, st) {
    const hip = p.hip, t1 = p.tor * RAD, t2 = (p.tor + (p.bend || 0)) * RAD, mid = pt(hip, t1, SP), top = pt(mid, t2, SP), sw = p.sw || 0;
    const sh = pt(mid, t2, SP - 5), dirArm = a => { const d = [-Math.sin(t2), -Math.cos(t2)], f = [Math.cos(t2), -Math.sin(t2)], q = a * RAD; return [d[0] * Math.cos(q) + f[0] * Math.sin(q), d[1] * Math.cos(q) + f[1] * Math.sin(q)]; };
    const solve = (h, a) => { if (h) { const [e, b] = ik(sh, h, UA, LA, p.floorArm ? -1 : -1); return [e, b]; } const u = dirArm(a[0]), w = dirArm(a[0] + a[1]), e = [sh[0] + u[0] * UA, sh[1] + u[1] * UA]; return [e, [e[0] + w[0] * LA, e[1] + w[1] * LA]]; };
    const aF = solve(p.hf, p.af), aN = solve(p.hn, p.an);
    arm(c, sh, aF[0], aF[1], true);
    leg(c, hip, p.f, 1, true, p.f[2]);
    const nk = pt(top, t2, 3), ha = t2 + (p.head || 0) * RAD, hd = pt(nk, ha, 16);
    hull(c, top, 6, pt(nk, ha, 7), 5.4, C.skinFar);
    leg(c, hip, p.n, 1, false, p.n[2]);
    hull(c, pt(hip, t1, 1), 11.6, pt(hip, t1, 7), 11.8, C.pants);
    hull(c, pt(hip, t1, 10), 11.6, mid, 12 + sw * .5, C.shirt); hull(c, mid, 12 + sw * .5, pt(mid, t2, SP - 9), 13.4 + sw, C.shirt);
    hull(c, pt(mid, t2, SP - 9), 13.4 + sw, pt(top, t2, -2), 9, C.shirt);
    sideHead(c, hd, ha);
    // collar
    hull(c, pt(top, t2, 2), 6.4, pt(top, t2, 5), 6, C.shirt);
    const fw = [Math.cos(t2), -Math.sin(t2)], nb = pt(top, t2, -2), neck = [nb[0] + fw[0] * 9.6, nb[1] + fw[1] * 9.6];
    // the badge falls under gravity, but never through the chest
    const along = Math.atan2(-Math.sin(t2), Math.cos(t2)); // straight down the chest
    let want = Math.max(0, along + .12); if (p.tor < -40) want = along + .1;
    const a = swing(st, want); badge(c, neck, Math.max(a, p.tor < -40 ? along + .1 : along + .08), 22);
    arm(c, sh, aN[0], aN[1], false);
  }
  function drawFront(c, p, st) {
    const hip = p.hip, t1 = p.tor * RAD, t2 = (p.tor + (p.bend || 0)) * RAD, mid = pt(hip, t1, SP), top = pt(mid, t2, SP), tw = p.tw || 0;
    const w = 18 - Math.abs(tw) * 4, px = [Math.cos(t2), -Math.sin(t2)], sc = pt(top, t2, -7 + (p.sh || 0)), cx = tw * 3;
    const sL = [sc[0] - px[0] * (w - cx), sc[1] - px[1] * (w - cx)], sR = [sc[0] + px[0] * (w + cx), sc[1] + px[1] * (w + cx)];
    const hx = [Math.cos(t1), -Math.sin(t1)], hL = [hip[0] - hx[0] * 8, hip[1] - hx[1] * 8], hR = [hip[0] + hx[0] * 8, hip[1] + hx[1] * 8];
    const fk = (s, a, side) => { const dn = Math.atan2(-Math.sin(t2), -Math.cos(t2)), q = a[0] * RAD * side, r = (a[0] + a[1]) * RAD * side, e = [s[0] + Math.sin(dn - q) * UA, s[1] + Math.cos(dn - q) * UA]; return [e, [e[0] + Math.sin(dn - r) * LA, e[1] + Math.cos(dn - r) * LA]]; };
    let aL = fk(sL, p.al, -1), aR = p.hr ? [[sR[0] + 1, 6], [sR[0] - 4, 5]] : fk(sR, p.ar, 1);
    if (p.hc) { const h = [sc[0] + p.hc[0], sc[1] + p.hc[1]]; const e = tw < 0 ? 1 : -1; aL = ik(sL, [h[0] - 2, h[1]], UA, LA, e); aR = ik(sR, [h[0] + 2, h[1] - 3], UA, LA, e); }
    const footL = p.sidelie ? 0 : -1, L = () => leg(c, hL, p.l, p.sidelie ? 1 : -1, p.back === 'l', 60, footL), R = () => leg(c, hR, p.r, 1, p.back === 'r', 60, p.sidelie ? 0 : 1);
    if (p.hr) { hull(c, aR[0], 5, [aR[0][0] + 22, 5], 4.2, C.skinFar); hull(c, sR, 8, aR[0], 6.2, C.shirtFar); }
    if (p.sidelie) { R(); L(); } else if (p.back === 'l') { L(); R(); } else { R(); L(); }
        const nk = pt(top, t2, 2 + (p.sh || 0) * .1), ha = t2 + (p.head || 0) * RAD;
    hull(c, top, 6.6, pt(nk, ha, 8), 5.6, C.skinFar);
    // trunk
    const wa = 13.5, wt = [mid[0], mid[1]], P = (o, u, x, y) => [o[0] + u[0] * x + u[1] * -y, o[1] + u[1] * x + u[0] * y];
    c.fillStyle = C.pants; hull(c, P(hip, hx, -6.5, 0), 11, P(hip, hx, 6.5, 0), 11, C.pants);
    c.beginPath(); poly(c, [P(hip, hx, -16, 0), P(hip, hx, -14, 10), P(hip, hx, 14, 10), P(hip, hx, 16, 0)]); c.fill();
    c.fillStyle = C.shirt; c.beginPath(); poly(c, [P(hip, hx, -14.6, 8), P(wt, px, -wa, 0), [sL[0] - px[0] * 5, sL[1] - px[1] * 5], P(sL, px, 0, 8), P(top, px, -6.5, 3 + (p.sh || 0) * .4), P(top, px, 6.5, 3 + (p.sh || 0) * .4), P(sR, px, 0, 8), [sR[0] + px[0] * 5, sR[1] + px[1] * 5], P(wt, px, wa, 0), P(hip, hx, 14.6, 8)]); c.fill();
    c.strokeStyle = C.fold; c.lineWidth = 1.4; c.beginPath(); c.moveTo(...P(hip, hx, 0, 8)); c.quadraticCurveTo(...P(wt, px, cx * 1.4, 0), ...P(top, px, cx, -1)); c.stroke();
    frontHead(c, pt(nk, ha, 16), ha, tw);
    c.fillStyle = C.shirt; for (const s of [-1, 1]) { c.beginPath(); poly(c, [P(top, px, 0 + cx, -4), P(top, px, s * 8, 6), P(top, px, s * 8.6, 0), P(top, px, s * 5 + cx, -7)]); c.fill(); c.strokeStyle = C.fold; c.lineWidth = 1; c.stroke(); }
    const neck = P(top, px, cx, 0), a = swing(st, p.sidelie ? .35 : 0);
    badge(c, neck, a, p.sidelie ? 16 : 24, [P(top, px, -6, 3), P(top, px, 6, 3)]);
    if (!p.hr && tw < 0) arm(c, sR, aR[0], aR[1], false);
    arm(c, sL, aL[0], aL[1], false);
    if (!p.hr && tw >= 0) arm(c, sR, aR[0], aR[1], false);
  }
  const poly = (c, a) => { a.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
  function swing(st, want) {
    if (!st) return want;
    if (st.a === undefined) { st.a = want; st.va = 0; }
    const dt = Math.min(.04, st.dt || 0); st.va += ((want - st.a) * 70 - st.va * 6 + (st.push || 0)) * dt; st.a += st.va * dt;
    return st.a = Math.max(want - .9, Math.min(want + .9, st.a));
  }

  function prop(c, kind, tone) {
    if (!kind) return;
    const { line, top, solid } = tone;
    if (kind === 'wallL' || kind === 'wallR') {
      const x = kind === 'wallL' ? -47 : 61;
      c.fillStyle = solid; c.fillRect(x, 0, 18, 196); c.fillStyle = top; c.fillRect(x, 0, 18, 9);
    } else {
      const x = 42, w = 62;
      c.fillStyle = solid; c.fillRect(x + 6, 0, 5, 73); c.fillRect(x + w - 9, 0, 5, 73); c.fillRect(x + 28, 26, 26, 47);
      c.fillStyle = top; c.beginPath(); c.roundRect(x, 71, w, 6, 2); c.fill();
      c.fillStyle = line; c.fillRect(x + 34, 77, 17, 2); c.save(); c.translate(x + 50, 78); c.rotate(-.22); c.fillRect(0, 0, 2, 22); c.restore();
      if (kind === 'chairdesk') { c.fillStyle = solid; c.beginPath(); c.roundRect(-38, 33, 42, 7, 3); c.fill(); c.beginPath(); c.roundRect(-40, 42, 7, 44, 3); c.fill(); c.fillRect(-19, 6, 5, 28); c.fillRect(-34, 5, 35, 4); c.beginPath(); c.arc(-32, 3.5, 3.5, 0, 7); c.arc(-1, 3.5, 3.5, 0, 7); c.fill(); }
    }
  }
  // Draw one figure with its feet at (x, y) on the canvas, s pixels per unit.
  function draw(c, name, t, x, y, s, o = {}) {
    const m = M[name] || M.stand, p = poseAt(name, t, o.still);
    c.save(); c.translate(x, y); c.scale(s, -s);
    if (m.prop) prop(c, m.prop, o.tone);
    mirrored = !!o.flip; if (mirrored) c.scale(-1, 1);
    c.fillStyle = o.shadow || 'rgba(0,0,0,.18)'; c.beginPath();
    const fx = p.v === 's' ? [p.n[0], p.f[0], p.hip[0], p.hn && p.hn[1] < 10 ? p.hn[0] : p.hip[0]] : [p.l[0], p.r[0], p.hip[0], p.hr ? 70 : p.hip[0]];
    const a = Math.min(...fx) - 14, b = Math.max(...fx) + 18; c.ellipse((a + b) / 2, 0, (b - a) / 2, 4.4, 0, 0, 7); c.fill();
    (p.v === 'f' ? drawFront : drawSide)(c, p, o.state);
    c.restore();
  }
  return { draw, moves: M, colors: C };
})();

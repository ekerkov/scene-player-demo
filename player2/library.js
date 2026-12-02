// Library + asset builder + procedural poses for the scene player (vocabulary v2).
// Everything is procedural primitives. Conventions inside this file:
//  - model space: feet at y=0, library models FACE +z. "New" assets get an auto front-detection (see detectFront).
//  - spec parts: {id, shape, size(full), pos (relative to asset origin), rot (deg), color, parent?, tint?, opacity?, emissive?}
import * as THREE from 'three';

const D2R = Math.PI / 180;
const S = Math.sin, PI = Math.PI;

// ---------- library specs ----------
function humanoid(s, o) {
  const P = (id, shape, size, pos, color, ex = {}) => ({ id, shape, size: size.map(v => v * s), pos: pos.map(v => v * s), color, ...ex });
  const skin = o.skin || '#f1c27d';
  return {
    rig: 'biped',
    parts: [
      P('torso', 'box', [.34, .5, .2], [0, .9, 0], o.shirt, { tint: true }),
      P('head', 'sphere', [.27, .29, .27], [0, 1.22, 0], skin),
      P('hair', 'sphere', [.29, .2, .29], [0, 1.3, -.02], o.hair, { parent: 'head', hair: true }),
      P('eyeL', 'sphere', [.04, .05, .03], [.06, 1.23, .125], '#222', { parent: 'head' }),
      P('eyeR', 'sphere', [.04, .05, .03], [-.06, 1.23, .125], '#222', { parent: 'head' }),
      P('legL_p', 'box', [.13, .6, .13], [.09, .35, 0], o.pants),
      P('shoeL', 'box', [.14, .07, .22], [.09, .035, .04], '#333', { parent: 'legL_p' }),
      P('legR_p', 'box', [.13, .6, .13], [-.09, .35, 0], o.pants),
      P('shoeR', 'box', [.14, .07, .22], [-.09, .035, .04], '#333', { parent: 'legR_p' }),
      P('armL_p', 'box', [.09, .5, .09], [.235, .88, 0], skin),
      P('armR_p', 'box', [.09, .5, .09], [-.235, .88, 0], skin),
    ].map(p => (p.id === 'armL_p' || p.id === 'armR_p') ? { ...p, color: o.shirt, tint: true } : p),
    joints: [
      { id: 'head', part: 'head', pivot: [0, 1.08 * s, 0], axis: 'any' },
      { id: 'legL', part: 'legL_p', pivot: [.09 * s, .65 * s, 0], axis: 'any' },
      { id: 'legR', part: 'legR_p', pivot: [-.09 * s, .65 * s, 0], axis: 'any' },
      { id: 'armL', part: 'armL_p', pivot: [.235 * s, 1.13 * s, 0], axis: 'any' },
      { id: 'armR', part: 'armR_p', pivot: [-.235 * s, 1.13 * s, 0], axis: 'any' },
    ],
  };
}

export const LIBRARY = {
  child: o => ({ ...humanoid(1, { shirt: o.shirt || '#3b82f6', pants: '#334155', hair: '#4a2f1b' }),
    variants: { normal: {}, baby: { scale: .5, head: 1.7 }, tall: { scale: 1.25 } } }),
  teacher: o => ({ ...humanoid(1.28, { shirt: '#9f1239', pants: '#1f2937', hair: '#6b3f1d', skin: '#e8b98a' }),
    variants: { normal: {}, old: { scale: .96, hairColor: '#d8d8d8' } } }),
  dog: () => ({
    rig: 'quadruped',
    parts: [
      { id: 'body', shape: 'box', size: [.26, .26, .55], pos: [0, .42, 0], color: '#b9753a' },
      { id: 'head', shape: 'sphere', size: [.22, .21, .24], pos: [0, .58, .34], color: '#c98445' },
      { id: 'snout', shape: 'box', size: [.1, .08, .12], pos: [0, .54, .47], color: '#2b2118', parent: 'head' },
      { id: 'earL', shape: 'box', size: [.06, .12, .04], pos: [.09, .69, .3], color: '#8a5526', parent: 'head' },
      { id: 'earR', shape: 'box', size: [.06, .12, .04], pos: [-.09, .69, .3], color: '#8a5526', parent: 'head' },
      { id: 'tail_p', shape: 'box', size: [.05, .05, .3], pos: [0, .5, -.4], color: '#8a5526' },
      { id: 'legFL_p', shape: 'box', size: [.07, .3, .07], pos: [.09, .15, .2], color: '#a8662f' },
      { id: 'legFR_p', shape: 'box', size: [.07, .3, .07], pos: [-.09, .15, .2], color: '#a8662f' },
      { id: 'legBL_p', shape: 'box', size: [.07, .3, .07], pos: [.09, .15, -.2], color: '#a8662f' },
      { id: 'legBR_p', shape: 'box', size: [.07, .3, .07], pos: [-.09, .15, -.2], color: '#a8662f' },
    ],
    joints: [
      { id: 'head', part: 'head', pivot: [0, .52, .27], axis: 'any' },
      { id: 'tail', part: 'tail_p', pivot: [0, .5, -.28], axis: 'any' },
      { id: 'legFL', part: 'legFL_p', pivot: [.09, .3, .2], axis: 'any' },
      { id: 'legFR', part: 'legFR_p', pivot: [-.09, .3, .2], axis: 'any' },
      { id: 'legBL', part: 'legBL_p', pivot: [.09, .3, -.2], axis: 'any' },
      { id: 'legBR', part: 'legBR_p', pivot: [-.09, .3, -.2], axis: 'any' },
    ],
    variants: { normal: {}, puppy: { scale: .5, head: 1.35 } },
  }),
  robot: () => ({
    rig: 'biped',
    parts: [
      { id: 'body', shape: 'box', size: [.4, .5, .3], pos: [0, .8, 0], color: '#94a3b8', tint: true },
      { id: 'head', shape: 'box', size: [.32, .26, .26], pos: [0, 1.2, 0], color: '#cbd5e1' },
      { id: 'eyeL', shape: 'sphere', size: [.07, .07, .04], pos: [.08, 1.22, .13], color: '#22d3ee', emissive: '#22d3ee', parent: 'head' },
      { id: 'eyeR', shape: 'sphere', size: [.07, .07, .04], pos: [-.08, 1.22, .13], color: '#22d3ee', emissive: '#22d3ee', parent: 'head' },
      { id: 'ant', shape: 'cylinder', size: [.02, .18, .02], pos: [0, 1.42, 0], color: '#475569', parent: 'head' },
      { id: 'antBall', shape: 'sphere', size: [.06, .06, .06], pos: [0, 1.53, 0], color: '#ef4444', parent: 'head' },
      { id: 'legL_p', shape: 'box', size: [.13, .45, .13], pos: [.12, .23, 0], color: '#64748b' },
      { id: 'legR_p', shape: 'box', size: [.13, .45, .13], pos: [-.12, .23, 0], color: '#64748b' },
      { id: 'armL_p', shape: 'box', size: [.09, .45, .09], pos: [.27, .8, 0], color: '#64748b' },
      { id: 'armR_p', shape: 'box', size: [.09, .45, .09], pos: [-.27, .8, 0], color: '#64748b' },
    ],
    joints: [
      { id: 'head', part: 'head', pivot: [0, 1.07, 0], axis: 'any' },
      { id: 'legL', part: 'legL_p', pivot: [.12, .46, 0], axis: 'any' },
      { id: 'legR', part: 'legR_p', pivot: [-.12, .46, 0], axis: 'any' },
      { id: 'armL', part: 'armL_p', pivot: [.27, 1.02, 0], axis: 'any' },
      { id: 'armR', part: 'armR_p', pivot: [-.27, 1.02, 0], axis: 'any' },
    ],
    variants: { normal: {}, small: { scale: .6 } },
  }),
  desk: () => ({
    rig: 'static',
    parts: [
      { id: 'top', shape: 'box', size: [.9, .04, .55], pos: [0, .74, 0], color: '#d9b382', tint: true },
      ...[[-.4, -.23], [.4, -.23], [-.4, .23], [.4, .23]].map(([x, z], i) => ({ id: 'leg' + i, shape: 'box', size: [.04, .72, .04], pos: [x, .36, z], color: '#6b7280' })),
    ],
  }),
  chair: () => ({
    rig: 'static',
    parts: [
      { id: 'seat', shape: 'box', size: [.4, .04, .4], pos: [0, .45, 0], color: '#2563eb', tint: true },
      { id: 'back', shape: 'box', size: [.4, .36, .04], pos: [0, .67, -.18], color: '#2563eb', tint: true },
      ...[[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]].map(([x, z], i) => ({ id: 'leg' + i, shape: 'box', size: [.03, .44, .03], pos: [x, .22, z], color: '#6b7280' })),
    ],
  }),
  whiteboard: () => ({
    rig: 'static',
    parts: [
      { id: 'board', shape: 'box', size: [2.4, 1.2, .03], pos: [0, 0, 0], color: '#fbfbfb' },
      { id: 'frameT', shape: 'box', size: [2.5, .05, .06], pos: [0, .625, 0], color: '#9aa4ad' },
      { id: 'frameB', shape: 'box', size: [2.5, .05, .06], pos: [0, -.625, 0], color: '#9aa4ad' },
      { id: 'frameL', shape: 'box', size: [.05, 1.3, .06], pos: [-1.225, 0, 0], color: '#9aa4ad' },
      { id: 'frameR', shape: 'box', size: [.05, 1.3, .06], pos: [1.225, 0, 0], color: '#9aa4ad' },
      { id: 'tray', shape: 'box', size: [1.4, .04, .1], pos: [0, -.67, .05], color: '#9aa4ad' },
    ],
  }),
  lamp: () => ({
    rig: 'static',
    parts: [
      { id: 'cord', shape: 'cylinder', size: [.02, .25, .02], pos: [0, .22, 0], color: '#333' },
      { id: 'shade', shape: 'cone', size: [.45, .16, .45], pos: [0, .1, 0], color: '#e5e7eb', tint: true },
      { id: 'bulb', shape: 'sphere', size: [.2, .2, .2], pos: [0, -.02, 0], color: '#fff6c8', emissive: '#fff1a8', bulb: true },
    ],
  }),
  window: () => ({
    rig: 'static',
    parts: [
      { id: 'glass', shape: 'box', size: [1.3, 1.1, .02], pos: [0, 0, 0], color: '#a8dcff', opacity: .35 },
      { id: 'fT', shape: 'box', size: [1.4, .07, .08], pos: [0, .585, 0], color: '#f1f5f9' },
      { id: 'fB', shape: 'box', size: [1.4, .07, .08], pos: [0, -.585, 0], color: '#f1f5f9' },
      { id: 'fL', shape: 'box', size: [.07, 1.25, .08], pos: [-.665, 0, 0], color: '#f1f5f9' },
      { id: 'fR', shape: 'box', size: [.07, 1.25, .08], pos: [.665, 0, 0], color: '#f1f5f9' },
      { id: 'mid', shape: 'box', size: [.04, 1.1, .05], pos: [0, 0, 0], color: '#f1f5f9' },
    ],
  }),
  door: () => ({
    rig: 'static',
    parts: [
      { id: 'leaf', shape: 'box', size: [.9, 2.0, .05], pos: [0, 1.0, 0], color: '#a16207', tint: true },
      { id: 'jambL', shape: 'box', size: [.07, 2.1, .1], pos: [-.49, 1.05, 0], color: '#e5e7eb' },
      { id: 'jambR', shape: 'box', size: [.07, 2.1, .1], pos: [.49, 1.05, 0], color: '#e5e7eb' },
      { id: 'head', shape: 'box', size: [1.05, .07, .1], pos: [0, 2.07, 0], color: '#e5e7eb' },
      { id: 'knob', shape: 'sphere', size: [.07, .07, .07], pos: [.33, 1.0, .05], color: '#d4d4d8' },
      { id: 'pane', shape: 'box', size: [.4, .5, .01], pos: [0, 1.55, .03], color: '#a8dcff', opacity: .5 },
    ],
  }),
  clock: () => ({
    rig: 'static',
    parts: [
      { id: 'rim', shape: 'cylinder', size: [.46, .05, .46], pos: [0, 0, -.005], rot: [90, 0, 0], color: '#1f2937' },
      { id: 'face', shape: 'cylinder', size: [.4, .05, .4], pos: [0, 0, .01], rot: [90, 0, 0], color: '#fafafa' },
      { id: 't12', shape: 'box', size: [.02, .05, .01], pos: [0, .16, .04], color: '#111' },
      { id: 't6', shape: 'box', size: [.02, .05, .01], pos: [0, -.16, .04], color: '#111' },
      { id: 't3', shape: 'box', size: [.05, .02, .01], pos: [.16, 0, .04], color: '#111' },
      { id: 't9', shape: 'box', size: [.05, .02, .01], pos: [-.16, 0, .04], color: '#111' },
      { id: 'hand_hour', shape: 'box', size: [.03, .11, .01], pos: [0, .055, .05], color: '#111' },
      { id: 'hand_minute', shape: 'box', size: [.02, .17, .01], pos: [0, .085, .06], color: '#c2410c' },
      { id: 'pin', shape: 'sphere', size: [.04, .04, .02], pos: [0, 0, .065], color: '#111' },
    ],
    joints: [
      { id: 'hand_hour', part: 'hand_hour', pivot: [0, 0, .05], axis: 'z' },
      { id: 'hand_minute', part: 'hand_minute', pivot: [0, 0, .06], axis: 'z' },
    ],
  }),
  book: () => ({
    rig: 'static',
    parts: [
      { id: 'cover', shape: 'box', size: [.2, .04, .28], pos: [0, .02, 0], color: '#7c3aed', tint: true },
      { id: 'pages', shape: 'box', size: [.18, .028, .26], pos: [.005, .021, 0], color: '#fffbeb' },
    ],
  }),
  ball: () => ({
    rig: 'static',
    parts: [{ id: 'ball', shape: 'sphere', size: [.22, .22, .22], pos: [0, .11, 0], color: '#f59e0b', tint: true }],
  }),
};

export const SHIRTS = ['#3b82f6', '#ef4444', '#22c55e', '#a855f7', '#f97316', '#14b8a6', '#eab308', '#ec4899'];
export function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

// ---------- geometry ----------
function makeGeometry(p) {
  const [sx, sy, sz] = p.size;
  switch (p.shape) {
    case 'box': return new THREE.BoxGeometry(sx, sy, sz);
    case 'sphere': { const g = new THREE.SphereGeometry(.5, 16, 12); g.scale(sx, sy, sz); return g; }
    case 'cone': { const g = new THREE.ConeGeometry(.5, 1, 16); g.scale(sx, sy, sz); return g; }
    case 'cylinder': { const g = new THREE.CylinderGeometry(.5, .5, 1, 16); g.scale(sx, sy, sz); return g; }
    case 'torus': { const g = new THREE.TorusGeometry(.4, .1, 8, 20); g.scale(sx, sy, sz); return g; }
    case 'capsule': {
      const dims = [sx, sy, sz]; let ax = 1; if (sx > sy && sx >= sz) ax = 0; else if (sz > sy && sz > sx) ax = 2;
      const L = dims[ax], r = Math.max(.005, Math.min(...dims.filter((_, i) => i !== ax)) / 2);
      const g = new THREE.CapsuleGeometry(r, Math.max(0, L - 2 * r), 4, 10);
      if (ax === 0) g.rotateZ(PI / 2); else if (ax === 2) g.rotateX(PI / 2);
      return g;
    }
    case 'plane': {
      const dims = [sx, sy, sz]; const n = dims.indexOf(Math.min(...dims));
      const w = n === 0 ? sz : sx, h = n === 1 ? sz : sy;
      const g = new THREE.PlaneGeometry(w, h);
      if (n === 1) g.rotateX(-PI / 2); else if (n === 0) g.rotateY(PI / 2);
      return g;
    }
  }
  return new THREE.BoxGeometry(sx, sy, sz);
}

const rotateRole = id => /wing|fin\b/i.test(id) ? 'wing' : /leg|foot|paw|knee/i.test(id) ? 'leg' : /arm|hand(?!_)|flipper/i.test(id) ? 'arm' : /tail/i.test(id) ? 'tail' : /head|neck/i.test(id) ? 'head' : null;

// Which horizontal axis does a "new" asset face? Guess from head-like part vs centroid. Returns rotation (rad) so that front maps to +z.
function detectFront(parts) {
  const head = parts.find(p => /head|snout|beak|nose|face|mouth/i.test(p.id));
  if (!head) return 0;
  const c = parts.reduce((a, p) => [a[0] + p.pos[0], a[2] + p.pos[2]], [0, 0, 0]); c[0] /= parts.length; c[2] /= parts.length;
  const vx = head.pos[0] - c[0], vz = head.pos[2] - c[2];
  if (Math.hypot(vx, vz) < .12) return 0;
  if (Math.abs(vx) > Math.abs(vz)) return vx > 0 ? -PI / 2 : PI / 2;
  return vz > 0 ? 0 : PI;
}

// ---------- builder ----------
// spec: {rig, parts, joints?}; opts: {extraTargets:[part ids needing a pivot], front:'auto'|0, shirt, waterish}
export function buildAsset(spec, opts = {}) {
  const ok3 = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  const parts = spec.parts.filter(p => p && typeof p.id === 'string').map(p => ({ ...p, size: ok3(p.size) ? p.size : [.3, .3, .3], pos: ok3(p.pos) ? p.pos : [0, 0, 0], rot: ok3(p.rot) ? p.rot : undefined, color: /^#[0-9a-fA-F]{6}$/.test(p.color || '') ? p.color : '#999999' }));
  const frontYaw = opts.library ? 0 : detectFront(parts);
  const cf = Math.cos(frontYaw), sf = Math.sin(frontYaw);
  const toFront = v => [v[0] * cf + v[2] * sf, v[1], -v[0] * sf + v[2] * cf]; // rotY(frontYaw)
  const root = new THREE.Group();
  const byId = new Map(parts.map(p => [p.id, p]));
  const joints = (spec.joints || []).map(j => ({ ...j }));
  const hasJointFor = id => { for (let p = byId.get(id); p; p = byId.get(p.parent)) if (joints.some(j => j.part === p.id)) return true; return false; };
  // implicit joints (role-based limbs for animation, and any part addressed by rotate/spin)
  const wantsPose = spec.rig && spec.rig !== 'static';
  for (const p of parts) {
    const want = (opts.extraTargets || []).includes(p.id);
    const role = wantsPose ? rotateRole(p.id) : null;
    if (hasJointFor(p.id) || (!want && !(role && ['leg', 'arm', 'wing', 'tail'].includes(role)))) continue;
    let pivot = [...p.pos], axis = 'any';
    if (role === 'leg' || role === 'arm') pivot = [p.pos[0], p.pos[1] + p.size[1] / 2, p.pos[2]];
    else if (role === 'wing') {
      if (Math.abs(p.pos[2]) >= Math.abs(p.pos[0])) { pivot = [p.pos[0], p.pos[1], p.pos[2] - Math.sign(p.pos[2] || 1) * p.size[2] / 2]; axis = 'x'; }
      else { pivot = [p.pos[0] - Math.sign(p.pos[0] || 1) * p.size[0] / 2, p.pos[1], p.pos[2]]; axis = 'z'; }
    } else if (role === 'tail') pivot = [p.pos[0] - 0, p.pos[1], p.pos[2]];
    joints.push({ id: 'auto_' + p.id, part: p.id, pivot, axis, implicit: true });
  }
  const jmap = new Map(); // joint id -> record
  const jOfPart = id => { for (let p = byId.get(id); p; p = byId.get(p.parent)) { const j = joints.find(j => j.part === p.id); if (j) return j; } return null; };
  const jParent = j => { const p = byId.get(byId.get(j.part)?.parent); return p ? jOfPart(p.id) : null; };
  const cum = new Map();
  const cumPivot = j => { if (!j) return [0, 0, 0]; if (cum.has(j.id)) return cum.get(j.id); const c = cumPivot(jParent(j)); /* absolute pivot */ const r = [...j.pivot]; cum.set(j.id, r); return r; };
  for (const j of joints) {
    const g = new THREE.Group(); g.userData.jid = j.id;
    jmap.set(j.id, { ...j, g, role: rotateRole(j.id) || rotateRole(j.part) || null });
  }
  for (const j of joints) {
    const rec = jmap.get(j.id), par = jParent(j), pp = par ? par.pivot : [0, 0, 0];
    rec.g.position.set(j.pivot[0] - pp[0], j.pivot[1] - pp[1], j.pivot[2] - pp[2]);
    (par ? jmap.get(par.id).g : root).add(rec.g);
  }
  const mats = [], tintMats = [], partMesh = new Map(), hairMats = [];
  for (const p of parts) {
    const geo = makeGeometry(p);
    const isWater = !!opts.waterish;
    const mat = new THREE.MeshStandardMaterial({ color: p.color, flatShading: true, roughness: .8, metalness: .05, side: p.shape === 'plane' ? THREE.DoubleSide : THREE.FrontSide });
    const op = p.opacity ?? (isWater ? .55 : 1);
    if (op < 1) { mat.transparent = true; mat.opacity = op; mat.depthWrite = false; }
    if (p.emissive) { mat.emissive = new THREE.Color(p.emissive); mat.emissiveIntensity = .9; }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...p.pos);
    if (p.rot) mesh.rotation.set(p.rot[0] * D2R, p.rot[1] * D2R, p.rot[2] * D2R);
    const j = jOfPart(p.id), pp = j ? j.pivot : [0, 0, 0];
    mesh.position.set(p.pos[0] - pp[0], p.pos[1] - pp[1], p.pos[2] - pp[2]);
    (j ? jmap.get(j.id).g : root).add(mesh);
    mesh.userData.pid = p.id; partMesh.set(p.id, { mesh, mat });
    mats.push(mat); if (p.tint) tintMats.push(mat); if (p.hair) hairMats.push(mat);
    if (p.bulb) mats.bulb = mat;
  }
  // front rotation wrapper
  const frontG = new THREE.Group(); frontG.rotation.y = frontYaw; frontG.add(root);
  frontG.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(frontG);
  const size = bb.getSize(new THREE.Vector3()), center = bb.getCenter(new THREE.Vector3());
  // joint roles: side/phase relative to front frame
  const jl = [...jmap.values()];
  const legs = jl.filter(j => j.role === 'leg');
  const quad = legs.length >= 4 || spec.rig === 'quadruped';
  jl.forEach((j, i) => {
    const pv = toFront(j.pivot);
    j.sx = Math.abs(pv[0]) < .01 ? 0 : Math.sign(pv[0]);
    j.sz = Math.abs(pv[2]) < .01 ? 0 : Math.sign(pv[2]);
    const idx = jl.filter(k => k.role === j.role).indexOf(j);
    const sideBit = j.sx !== 0 ? (j.sx > 0 ? 1 : 0) : idx % 2;
    j.phase = (sideBit ^ (quad && j.role === 'leg' && j.sz > 0 ? 1 : 0)) * PI;
    // wings: sign so both tips move in sync (depends on pivot axis & side)
    j.wsign = j.axis === 'z' ? (j.sx || 1) : (j.sz || (idx % 2 ? -1 : 1));
  });
  const hipY = legs.length ? Math.max(...legs.map(l => l.pivot[1])) : size.y * .5;
  return { root: frontG, inner: root, joints: jmap, jlist: jl, parts: partMesh, mats, tintMats, hairMats, size: [size.x, size.y, size.z], center: [center.x, center.y - 0, center.z], minY: bb.min.y, h: bb.max.y, hipY, rig: spec.rig || 'static', frontYaw, variants: spec.variants || {}, bulb: mats.bulb };
}

export function buildLibrary(ref, id, extra = {}) {
  const o = { shirt: ref === 'child' ? SHIRTS[hashStr(id || '') % SHIRTS.length] : undefined };
  const spec = LIBRARY[ref](o);
  const b = buildAsset(spec, { library: true, extraTargets: extra.extraTargets });
  b.ref = ref;
  return b;
}

// ---------- poses ----------
// Applies joint rotations to built asset b for animation `name` at anim time tt. o: {phase, u, sitH, extra}
// Returns body offset {y, rx, rz}.
const ease = u => u * u * (3 - 2 * u);
export function applyPose(b, name, tt, o = {}) {
  const body = { y: 0, rx: 0, rz: 0 };
  const ph = o.phase ?? tt * PI * 2 * 1.6;
  const u = o.u ?? Math.min(1, tt / 1);
  const apply = (j, sw, sp = 0, yw = 0) => {
    const g = j.g;
    if (j.axis === 'any') g.rotation.set(sw, yw, sp);
    else if (j.axis === 'x') g.rotation.x = sw;
    else if (j.axis === 'z') g.rotation.z = sp !== 0 ? sp : sw;
    else g.rotation.y = yw !== 0 ? yw : (sp || sw);
  };
  const quad = b.rig === 'quadruped';
  const sitY = o.sitH ?? .1;
  for (const j of b.jlist) {
    j.g.rotation.set(0, 0, 0);
    if (b.rig === 'static') continue;
    const r = j.role, p = j.phase, sx = j.sx || 1;
    let sw = 0, sp = 0, yw = 0;
    switch (name) {
      case 'walk': case 'run': {
        const A = name === 'run' ? 1.0 : .65;
        if (r === 'leg') sw = S(ph + p) * A;
        else if (r === 'arm') { sw = -S(ph + p) * A * .9; if (name === 'run') sw -= .6; }
        else if (r === 'tail') yw = S(ph * 2) * .4;
        else if (r === 'head' && quad) sw = S(ph * 2) * .06;
        else if (r === 'wing') sw = (j.wsign) * .15;
        break;
      }
      case 'sit': case 'swing_legs': {
        const swing = name === 'swing_legs';
        if (r === 'leg') sw = swing ? -.55 + .55 * S(tt * 5 + p) : (quad ? -.25 : -1.45);
        else if (r === 'arm') sw = -.4;
        else if (r === 'tail') yw = S(tt * 4) * .3;
        break;
      }
      case 'wave':
        if (r === 'arm') { if (sx < 0 || quad) { sp = -2.4 + S(tt * 10) * .4; sw = 0; } }
        else if (r === 'tail') yw = S(tt * 12) * .6;
        break;
      case 'jump':
        if (r === 'arm') sw = -2.5; else if (r === 'leg') sw = .25;
        break;
      case 'fall': {
        const e = ease(Math.min(1, tt / .6));
        if (r === 'arm') { sp = sx * (1.2 * e); sw = -.3; } else if (r === 'leg') sp = sx * .25 * e;
        break;
      }
      case 'laugh':
        if (r === 'head') sw = -.35 + S(tt * 14) * .1; else if (r === 'arm') sw = -.35; else if (r === 'tail') yw = S(tt * 16) * .7;
        break;
      case 'scared':
        if (r === 'arm') { sw = -1.7 + S(tt * 40) * .1; sp = -sx * .15; } else if (r === 'leg') sw = S(tt * 30) * .12; else if (r === 'head') sw = -.2; else if (r === 'tail') sp = .8;
        break;
      case 'clap':
        if (r === 'arm') { sw = -1.3; sp = -sx * (.1 + .3 * (.5 + .5 * S(tt * 16))); }
        break;
      case 'flap':
        if (r === 'wing') { const a = S(tt * PI * 2 * 3.2) * .75; apply(j, a * j.wsign, a * j.wsign); continue; }
        if (r === 'leg') sw = .6; if (r === 'tail') yw = S(tt * 4) * .2;
        break;
      case 'land': {
        if (r === 'wing') { const a = S(tt * PI * 2 * 4) * .8 * (1 - u) + .15 * u; apply(j, a * j.wsign, a * j.wsign); continue; }
        if (r === 'leg') sw = -.3 * (1 - u);
        break;
      }
      case 'swim':
        if (r === 'arm') sw = tt * 7.5 + p; else if (r === 'leg') sw = S(tt * 12 + p) * .35; else if (r === 'head') sw = -.5;
        break;
      case 'stand': default:
        if (r === 'arm') sp = sx * .08; else if (r === 'tail') yw = S(tt * 3) * .25;
        break;
    }
    apply(j, sw, sp, yw);
  }
  switch (name) {
    case 'walk': body.y = Math.abs(S(ph)) * .03; break;
    case 'run': body.y = Math.abs(S(ph)) * .08; body.rx = .2; break;
    case 'stand': body.y = S(tt * 2) * .004; break;
    case 'sit': case 'swing_legs': {
      if (b.rig === 'biped') body.y = sitY - b.hipY; else if (quad) { body.y = sitY - .35; body.rx = -.35; } else body.y = 0;
      break;
    }
    case 'jump': body.y = .5 * Math.abs(S(tt * PI / .8)); break;
    case 'fall': { const e = ease(Math.min(1, tt / .6)); body.rx = 1.5 * e; body.y = .08 * e; break; }
    case 'laugh': body.y = Math.abs(S(tt * 14)) * .04; body.rx = -.05; break;
    case 'scared': body.rz = S(tt * 40) * .05; body.rx = -.15; break;
    case 'clap': body.y = Math.abs(S(tt * 8)) * .01; break;
    case 'flap': body.y = S(tt * PI * 2 * 3.2) * .08; break;
    case 'land': body.y = .5 * (1 - u) * (1 - u); break;
    case 'swim': body.rx = 1.15; body.y = S(tt * 3) * .03; break;
  }
  return body;
}

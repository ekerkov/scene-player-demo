// World adapter: a simple classroom + school block + yard. Stage 2 replaces this module with the real school model.
// Interface used by the player:
//   world.group            THREE.Group to add to the scene
//   world.anchor(name)     -> {pos:[x,y,z], facing:deg}   (null if unknown)
//   world.anchorNames
//   world.fixture(ref, id) -> {obj3d-built, pos, yaw} | null   (static library objects that already exist in the room)
//   world.seatNear(pos)    -> {pos, yaw, seatH} | null     (chair a sitting child snaps to)
//   world.inRoom(pos)      -> bool;  world.clampRoom(pos)
//   world.cameraDefaults(setting) -> {wide:{pos,look,fov}}
//   world.sky / world.ground colours are handled inside.
// Coordinates: x right (as seen from the back of the room looking at the board), y up, z towards the back of the room.
// Facing (deg): 0 = towards the board (-z), 90 = +x, 180 = +z, -90 = -x.
import * as THREE from 'three';
import { buildLibrary } from './library.js';

const box = (w, h, d, x, y, z, color, parent, opts = {}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .9, side: opts.double ? THREE.DoubleSide : THREE.FrontSide }));
  m.position.set(x, y, z); parent.add(m); return m;
};

export const ROOM = { x0: -4, x1: 4, z0: -4.5, z1: 4.5, h: 3 };
const DESK_COLS = [-1.5, 1.5], DESK_ROWS = [-1, 1, 3];

export function createWorld() {
  const group = new THREE.Group();
  const anchors = {
    door: { pos: [2.5, 0, 4.35], facing: 0 },
    window: { pos: [-4, 1.6, -1], facing: 90 },
    board: { pos: [0, 0, -3.8], facing: 0 },
    teacher_desk: { pos: [-2.6, 0, -3.3], facing: 0 },
    floor_center: { pos: [0, 0, 0], facing: 0 },
    carpet: { pos: [0, 0, -2.2], facing: 0 },
    ceiling_light: { pos: [0, 2.8, 0], facing: 0 },
    yard: { pos: [-10, 0, 0], facing: 90 },
    roof_eave: { pos: [-4.9, 3.3, 0], facing: -90 },
    sky_above_school: { pos: [0, 12, 0], facing: 0 },
    corridor_end: { pos: [12, 0, 6], facing: 90 },
  };
  let n = 1;
  for (const z of DESK_ROWS) for (const x of DESK_COLS) anchors['desk_' + n++] = { pos: [x, 0, z], facing: 0 };

  // ----- ground / yard
  box(120, .2, 120, 0, -.1, 0, '#7cb36b', group);                 // grass
  box(14, .04, 22, -12, .02, 0, '#9aa0a6', group);               // asphalt yard
  box(14, .05, .12, -12, .045, -5, '#ffffff', group); box(.12, .05, 14, -9, .045, 0, '#ffffff', group);
  // trees
  for (const [x, z] of [[-18, -8], [-17, 9], [-6, -12], [-2, 14], [20, -9], [22, 10]]) {
    box(.35, 2, .35, x, 1, z, '#7a5230', group);
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.4, 8), new THREE.MeshStandardMaterial({ color: '#3f8f4a', flatShading: true })); c.position.set(x, 3.4, z); group.add(c);
  }
  // ----- building: classroom shell + east block + corridor, roof slab (overhang west)
  const WALL = '#efe7d6', IN = '#f6f1e6';
  box(8.3, .1, 9.3, 0, -.05, 0, '#c7b79a', group);                        // classroom floor
  box(8.3, .2, 3, 0, -.1, 6, '#b8b0a2', group); box(10.3, .2, 3, 9, -.1, 6, '#b8b0a2', group); // corridor floor
  // west wall with window hole (window centre y=1.6, z=-1, 1.4x1.2)
  const wx = -4.05;
  const wall = (x, y, z, w, h, d) => box(w, h, d, x, y, z, WALL, group, { double: true });
  // z spans: -4.5..-1.7 | window -1.7..-0.3 (y 1.0..2.2) | -0.3..4.5
  wall(wx, 1.5, -3.1, .12, 3, 2.8); wall(wx, 1.5, 2.1, .12, 3, 4.8);
  wall(wx, .5, -1, .12, 1.0, 1.4); wall(wx, 2.6, -1, .12, .8, 1.4);
  // back wall (z=4.5) with door gap x 2.05..2.95
  wall(-.95, 1.5, 4.5, 6.1, 3, .12); wall(3.5, 1.5, 4.5, 1.0, 3, .12); wall(2.5, 2.55, 4.5, .9, .9, .12);
  wall(0, 1.5, -4.55, 8.1, 3, .12);                                      // front wall (board)
  wall(4.05, 1.5, 0, .12, 3, 9);                                         // east wall
  // east block (other rooms) + corridor outer walls
  box(10, 3, 9, 9.05, 1.5, 0, '#d9c7a3', group);
  box(18.2, 3, .12, 5, 1.5, 7.55, WALL, group, { double: true });                    // corridor far wall
  box(.12, 3, 3, -4.05, 1.5, 6, WALL, group, { double: true }); box(.12, 3, 3, 14.05, 1.5, 6, WALL, group, { double: true });
  box(19.4, .3, 15.4, 4.7, 3.15, 1.5, '#9b4a3a', group);   // roof slab: x -5.0..14.4, top y=3.3
  // decorative outside windows on east block
  for (let i = 0; i < 4; i++) { box(1.2, 1.1, .05, 6 + i * 2.2, 1.7, -4.55, '#9bd0ee', group); }
  // outside windows seen from the yard on the west facade of the corridor end + a sign
  box(1.6, .5, .05, -4.12, 2.65, -3.8, '#1d4ed8', group).rotation.y = Math.PI / 2;
  // ceiling slab is the roof's underside; add inner paint
  box(8.1, .02, 9.1, 0, 2.99, 0, IN, group);

  // ----- fixtures (built from the same library as actors)
  const fixtures = {};
  const put = (key, b, pos, yaw) => { b.root.position.set(...pos); b.root.rotation.y = Math.PI - yaw * Math.PI / 180; group.add(b.root); fixtures[key] = { b, pos: [...pos], yaw }; };
  // yaw convention: object front(+z local) points to facing `yaw`: rotation.y = PI - yaw
  const board = buildLibrary('whiteboard', 'board'); put('whiteboard', board, [0, 1.5, -4.43], 180);
  const clock = buildLibrary('clock', 'clock'); put('clock', clock, [1.9, 2.5, -4.42], 180);
  const win = buildLibrary('window', 'window'); put('window', win, [-4.0, 1.6, -1], 90);
  const door = buildLibrary('door', 'door'); put('door', door, [2.5, 0, 4.44], 0);   // front faces the room (towards -z)
  const lamp = buildLibrary('lamp', 'lamp'); put('lamp', lamp, [0, 2.8, 0], 0);
  const roomLight = new THREE.PointLight('#fff4d6', 0, 14, 1); roomLight.position.set(0, 2.6, 0); group.add(roomLight);
  fixtures.lamp.light = roomLight; fixtures.lamp.baseIntensity = 14;
  roomLight.intensity = 14;
  const td = buildLibrary('desk', 'teacher_desk'); td.tintMats[0]?.color.set('#8b5a2b'); put('teacher_desk', td, [-2.6, 0, -3.3], 0);
  td.root.scale.set(1.8, 1, 1.4);
  const rug = box(2.6, .02, 1.6, 0, .115, -2.2, '#c2410c', group); rug.material.color.set('#c2410c');
  // desks & chairs
  n = 1;
  for (const z of DESK_ROWS) for (const x of DESK_COLS) {
    const d = buildLibrary('desk', 'desk_' + n); put('desk_' + n, d, [x, 0.1 * 0 + 0, z], 0);
    const c = buildLibrary('chair', 'chair_' + n); put('chair_' + n, c, [x, 0, z + .65], 0);
    n++;
  }

  const bound = new Set();
  const api = {
    group, anchors, anchorNames: Object.keys(anchors), ROOM, fixtures, roomLight,
    anchor(name) { const a = anchors[name]; return a ? { pos: [...a.pos], facing: a.facing } : null; },
    // returns an unused static fixture for a library actor, or null
    fixture(ref, id) {
      let key = null;
      if (ref === 'desk') { const m = /desk_(\d)/.exec(id); key = m ? 'desk_' + m[1] : null; if (id === 'teacher_desk') key = 'teacher_desk'; }
      else if (ref === 'chair') { const m = /chair_(\d)/.exec(id) || /desk_(\d)/.exec(id); key = m ? 'chair_' + m[1] : null; }
      else if (['whiteboard', 'window', 'door', 'clock', 'lamp'].includes(ref)) key = ref;
      if (!key || !fixtures[key] || bound.has(key)) return null;
      bound.add(key); return { ...fixtures[key], key };
    },
    releaseAll() { bound.clear(); },
    inRoom(p) { return p[0] > ROOM.x0 && p[0] < ROOM.x1 && p[2] > ROOM.z0 && p[2] < ROOM.z1 && p[1] < 3; },
    clampRoom(p) { p[0] = Math.max(-3.7, Math.min(3.7, p[0])); p[2] = Math.max(-4.2, Math.min(4.3, p[2])); return p; },
    seatNear(p) {
      let best = null, bd = 1.3;
      for (let i = 1; i <= 6; i++) { const f = fixtures['chair_' + i]; const d = Math.hypot(f.pos[0] - p[0], f.pos[2] - p[2]); if (d < bd) { bd = d; best = f; } }
      return best ? { pos: [best.pos[0], 0, best.pos[2]], yaw: best.yaw, seatH: .47 } : null;
    },
    cameraDefaults(setting) {
      if (setting === 'classroom') return { pos: [3.4, 2.55, 4.1], look: [-.5, 1.0, -1.5], fov: 68 };
      if (setting === 'corridor') return { pos: [-3, 1.8, 6], look: [10, 1.2, 6], fov: 65 };
      return { pos: [-17, 6.5, 11], look: [-5, 3, 0], fov: 55 };    // schoolyard / roof: facade seen from the yard
    },
    ceiling: 3.0,
  };
  return api;
}

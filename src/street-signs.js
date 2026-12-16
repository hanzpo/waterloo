import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Vector3,
} from "three";
import { signById, signMendTime, streetSigns } from "./sign-list.js";
import { clamp, groundY } from "./motion.js";

// Signs stay in the merged meshes of the scene. A sign that a car knocks
// down has its corners there pulled into one point, and a loose copy falls.
// Every client works out the same fall from its direction and speed.
const size = 16;
const cell = (n) => Math.floor(n / size);
const grid = new Map();
for (const sign of streetSigns) {
  const [x0, , z0, x1, , z1] = sign.box;
  for (let i = cell(x0); i <= cell(x1); i++)
    for (let j = cell(z0); j <= cell(z1); j++) {
      const key = i + "," + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(sign);
    }
}
function signsIn(x0, z0, x1, z1) {
  const found = new Set();
  const take = (list) => {
    for (const s of list)
      if (s.box[0] <= x1 && s.box[3] >= x0 && s.box[2] <= z1 && s.box[5] >= z0)
        found.add(s);
  };
  if ((cell(x1) - cell(x0) + 1) * (cell(z1) - cell(z0) + 1) > grid.size)
    take(streetSigns);
  else
    for (let i = cell(x0); i <= cell(x1); i++)
      for (let j = cell(z0); j <= cell(z1); j++) {
        const list = grid.get(i + "," + j);
        if (list) take(list);
      }
  return found;
}

const box = new Box3(),
  inner = new Box3(),
  matrix = new Matrix4(),
  corner = new Vector3(),
  none = new Matrix4().makeScale(0, 0, 0);

// The stored numbers of an attribute, with no change of format.
function lanes(attribute) {
  const { data } = attribute;
  return data
    ? { array: data.array, step: data.stride, start: attribute.offset }
    : { array: attribute.array, step: attribute.itemSize, start: 0 };
}
function touched(attribute, ids) {
  const { step } = lanes(attribute);
  const target = attribute.data ?? attribute;
  let from = ids[0],
    last = from;
  for (const i of ids) {
    if (i - last > 64) {
      target.addUpdateRange(from * step, (last - from + 1) * step);
      from = i;
    }
    last = i;
  }
  target.addUpdateRange(from * step, (last - from + 1) * step);
  attribute.needsUpdate = true;
}

const full = new Map([
  [Int8Array, 127],
  [Uint8Array, 255],
  [Int16Array, 32767],
  [Uint16Array, 65535],
]);

// The triangles of a merged mesh that belong to a sign: whole connected
// pieces inside its box that reach above the kerb.
function cutOut(o, sign, slack) {
  const { geometry: g, matrixWorld } = o,
    { position } = g.attributes;
  const index = o.userData.faces ?? g.index?.array,
    n = index?.length ?? position.count;
  const [x0, y0, z0, x1, y1, z1] = sign.box;
  inner.min.set(x0, y0, z0).addScalar(-slack);
  inner.max.set(x1, y1, z1).addScalar(slack);
  box.copy(inner).applyMatrix4(matrix.copy(matrixWorld).invert());
  // Compare the stored numbers, which can be fractions of an integer range.
  const { array, step, start } = lanes(position);
  const unit = position.normalized ? (full.get(array.constructor) ?? 1) : 1;
  const lo = box.min.addScalar(-1e-4).multiplyScalar(unit),
    hi = box.max.addScalar(1e-4).multiplyScalar(unit);
  const faces = [];
  for (let i = 0; i < n; i += 3) {
    let near = 0;
    for (let k = 0; k < 3 && !near; k++) {
      const v = start + step * (index ? index[i + k] : i + k),
        x = array[v];
      if (x < lo.x || x > hi.x) continue;
      const z = array[v + 2];
      if (z < lo.z || z > hi.z) continue;
      const y = array[v + 1];
      near = y >= lo.y && y <= hi.y;
    }
    if (near)
      for (let k = 0; k < 3; k++) faces.push(index ? index[i + k] : i + k);
  }
  if (!faces.length) return null;
  const weld = new Map(),
    ids = new Map(),
    root = [],
    top = [],
    out = [];
  const find = (i) => {
    while (root[i] !== i) i = root[i] = root[root[i]];
    return i;
  };
  for (const v of new Set(faces)) {
    corner.fromBufferAttribute(position, v).applyMatrix4(matrixWorld);
    const key = [corner.x, corner.y, corner.z]
      .map((c) => Math.round(c * 2000))
      .join();
    let w = weld.get(key);
    if (w === undefined) {
      weld.set(key, (w = root.length));
      root.push(w);
      top.push(corner.y);
      out.push(!inner.containsPoint(corner));
    }
    ids.set(v, w);
  }
  for (let i = 0; i < faces.length; i += 3) {
    const r = find(ids.get(faces[i]));
    root[find(ids.get(faces[i + 1]))] = r;
    root[find(ids.get(faces[i + 2]))] = r;
  }
  for (let i = 0; i < root.length; i++) {
    const r = find(i);
    top[r] = Math.max(top[r], top[i]);
    out[r] ||= out[i];
  }
  const kept = [];
  for (let i = 0; i < faces.length; i += 3) {
    const r = find(ids.get(faces[i]));
    if (!out[r] && top[r] > y0 + 0.45)
      kept.push(faces[i], faces[i + 1], faces[i + 2]);
  }
  return kept.length ? kept : null;
}

function copyFaces(o, faces) {
  const order = new Map();
  const index = faces.map((v) => {
    if (!order.has(v)) order.set(v, order.size);
    return order.get(v);
  });
  const g = new BufferGeometry();
  for (const [name, a] of Object.entries(o.geometry.attributes)) {
    const { array, step, start } = lanes(a);
    const out = new array.constructor(order.size * a.itemSize);
    for (const [v, w] of order)
      for (let k = 0; k < a.itemSize; k++)
        out[w * a.itemSize + k] = array[v * step + start + k];
    g.setAttribute(name, new BufferAttribute(out, a.itemSize, a.normalized));
  }
  g.setIndex(index);
  return new Mesh(g, o.material);
}

function hideFaces(attribute, faces) {
  const ids = [...new Set(faces)].sort((a, b) => a - b);
  const { array, step, start } = lanes(attribute);
  const held = new array.constructor(ids.length * 3);
  let low = ids[0];
  ids.forEach((v, i) => {
    for (let k = 0; k < 3; k++) held[i * 3 + k] = array[v * step + start + k];
    if (array[v * step + start + 1] < array[low * step + start + 1]) low = v;
  });
  const at = [0, 1, 2].map((k) => array[low * step + start + k]);
  for (const v of ids)
    for (let k = 0; k < 3; k++) array[v * step + start + k] = at[k];
  touched(attribute, ids);
  return () => {
    ids.forEach((v, i) => {
      for (let k = 0; k < 3; k++) array[v * step + start + k] = held[i * 3 + k];
    });
    touched(attribute, ids);
  };
}

function cutInstances(o, sign) {
  const { geometry: g } = o;
  if (!g.boundingBox) g.computeBoundingBox();
  const flat = g.type === "PlaneGeometry";
  const [x0, y0, z0, x1, y1, z1] = sign.box;
  inner.min.set(x0, y0, z0).addScalar(-0.03);
  inner.max.set(x1, y1, z1).addScalar(0.03);
  const list = [];
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, matrix);
    matrix.premultiply(o.matrixWorld);
    const e = matrix.elements;
    if (Math.abs(e[12] - sign.x) > 4 || Math.abs(e[14] - sign.z) > 4) continue;
    box.copy(g.boundingBox).applyMatrix4(matrix);
    if (flat) {
      const x = (box.min.x + box.max.x) / 2,
        z = (box.min.z + box.max.z) / 2;
      const under =
        box.max.y - box.min.y < 0.2 &&
        box.max.x - box.min.x < 2 &&
        Math.abs(box.min.y - y0) < 0.6;
      if (
        under &&
        (Math.hypot(x - sign.x, z - sign.z) < 0.2 ||
          Math.hypot(x - sign.u, z - sign.v) < 0.2)
      )
        list.push(i);
    } else if (inner.containsBox(box) && box.max.y > y0 + 0.45) list.push(i);
  }
  return list.length ? { list, flat } : null;
}
function copyInstances(o, list) {
  const mesh = new InstancedMesh(o.geometry, o.material, list.length);
  list.forEach((i, k) => {
    o.getMatrixAt(i, matrix);
    mesh.setMatrixAt(k, matrix);
  });
  if (o.instanceColor) {
    const { array, itemSize } = o.instanceColor;
    mesh.instanceColor = new InstancedBufferAttribute(
      new array.constructor(list.length * itemSize),
      itemSize,
    );
    list.forEach((i, k) =>
      mesh.instanceColor.array.set(
        array.subarray(i * itemSize, (i + 1) * itemSize),
        k * itemSize,
      ),
    );
  }
  return mesh;
}
function hideInstances(o, list) {
  const held = list.map((i) => {
    const m = new Matrix4();
    o.getMatrixAt(i, m);
    o.setMatrixAt(i, none);
    return m;
  });
  o.instanceMatrix.needsUpdate = true;
  return () => {
    list.forEach((i, k) => o.setMatrixAt(i, held[k]));
    o.instanceMatrix.needsUpdate = true;
  };
}

const turn = new Matrix4(),
  spin = new Matrix4(),
  back = new Matrix4(),
  axis = new Vector3();

// Cars and other signs are not the same for every player, so a fall only
// stops at what is fixed.
function wallAt(walls, x, y, z) {
  for (const s of walls.near(x, z)) {
    if (s.vehicle || s.snap || s.contact || y < s.lowY || y > s.highY) continue;
    const t = clamp(
      ((x - s.x) * s.dx + (z - s.z) * s.dz) / (s.dx * s.dx + s.dz * s.dz || 1),
      0,
      1,
    );
    if (Math.hypot(x - s.x - s.dx * t, z - s.z - s.dz * t) < 0.15 + s.r)
      return true;
  }
  return false;
}

// Where a knocked sign lies in the end, and the numbers of its flight.
function plan(sign, way, speed, walls) {
  const foot = (sign.x + sign.u) / 2,
    deep = (sign.z + sign.v) / 2;
  const ground = groundY(foot, deep, sign.box[1] + 0.6);
  const tall = sign.box[4] - ground;
  const dx = Math.sin(way),
    dz = Math.cos(way);
  const open = (d) => {
    const x = foot + dx * d,
      z = deep + dz * d,
      y = groundY(x, z, ground + 1);
    return (
      Math.abs(y - ground) < 1.2 + d * 0.2 && !wallAt(walls, x, y + 0.3, z)
    );
  };
  let far = 0;
  const most = speed * 0.43;
  while (far < most && open(Math.min(most, far + 0.4) + tall * 0.6)) far += 0.4;
  far = Math.min(far, most);
  const x = foot + dx * far,
    z = deep + dz * far;
  const a = groundY(x - (dx * tall) / 2, z - (dz * tall) / 2, ground + 1),
    b = groundY(x + (dx * tall) / 2, z + (dz * tall) / 2, ground + 1);
  const slope = clamp(Math.atan2(b - a, tall), -0.6, 0.6);
  const rise = Math.min(4.6, 0.13 * speed),
    air = (2 * rise) / 9.8;
  let face = way - sign.facing;
  face -= Math.PI * Math.round(face / Math.PI);
  return {
    foot,
    deep,
    ground,
    tall,
    dx,
    dz,
    far,
    speed,
    rise,
    face,
    slope,
    last: (a + b) / 2,
    tilt: Math.PI / 2 - slope + (speed > 15 ? Math.PI * 2 : 0),
    time: Math.max(air, 0.58 - 0.012 * speed),
    lift: 0,
  };
}

function pose(fall, t, out) {
  const { foot, deep, ground, tall, dx, dz, far, speed, time } = fall;
  const u = clamp(t / time, 0, 1),
    slid = far ? 1 - Math.exp((-t * speed) / far) : 1;
  const tilt = fall.tilt * (1 - (1 - u) ** 1.5),
    s = far * slid;
  const arc = Math.max(0, fall.rise * t - 4.9 * t * t),
    stand = (tall / 2) * Math.abs(Math.cos(tilt)) * (1 - u ** 4);
  const y = ground + (fall.last - ground) * slid + Math.max(arc, stand);
  return out
    .makeTranslation(foot + dx * s, y + fall.lift * u ** 4, deep + dz * s)
    .multiply(turn.makeRotationAxis(axis.set(dz, 0, -dx), tilt))
    .multiply(spin.makeRotationY(fall.face * u))
    .multiply(back.makeTranslation(-foot, -ground - tall / 2, -deep));
}

// Rest the lowest corner of the copy on the ground it lies on.
function settle(fall, pieces) {
  fall.lift = 0;
  const m = pose(fall, 60, new Matrix4()),
    middle = new Vector3(
      fall.foot,
      fall.ground + fall.tall / 2,
      fall.deep,
    ).applyMatrix4(m);
  let least = Infinity;
  const point = new Vector3(),
    place = new Matrix4();
  const measure = (position, world) => {
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(world);
      if (point.y < fall.ground) continue;
      point.applyMatrix4(m);
      const along =
        (point.x - middle.x) * fall.dx + (point.z - middle.z) * fall.dz;
      least = Math.min(
        least,
        point.y - middle.y - along * Math.tan(fall.slope),
      );
    }
  };
  for (const piece of pieces)
    for (const o of piece.children) {
      const { position } = o.geometry.attributes;
      if (!o.isInstancedMesh) measure(position, o.matrix);
      else
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, place);
          measure(position, place.premultiply(o.matrix));
        }
    }
  fall.lift = least === Infinity ? 0.05 : 0.012 - least;
}

export function breakableSigns(world, { knocked = () => {} } = {}) {
  const { walls } = world;
  const group = new Group();
  group.name = "Fallen signs";
  world.group.add(group);
  const sources = new Map(),
    edges = new Map(),
    down = new Map(),
    roots = new Map(),
    found = new Map();

  let turns = 0;
  const now = () => performance.now() / 1000;

  // List the meshes that can hold part of a sign, so that a hit needs no
  // search.
  function register(root, { slack = 0.03, loose = true, skip } = {}) {
    if (roots.has(root)) return;
    const mine = [];
    root.updateWorldMatrix(true, true);
    function visit(o) {
      if (o === group || skip?.has(o)) return;
      look(o);
      for (const child of o.children) visit(child);
    }
    function look(o) {
      const { geometry: g } = o;
      if (
        !o.isMesh ||
        o.isSkinnedMesh ||
        Array.isArray(o.material) ||
        !g.attributes.position
      )
        return;
      if (o.isInstancedMesh && o.userData.drawOnly) return;
      const bounded = o.isInstancedMesh ? o : g;
      if (!bounded.boundingBox) bounded.computeBoundingBox();
      box.copy(bounded.boundingBox).applyMatrix4(o.matrixWorld);
      if (box.isEmpty()) return;
      for (const sign of signsIn(box.min.x, box.min.z, box.max.x, box.max.z)) {
        if (box.max.y < sign.box[1] || box.min.y > sign.box[4]) continue;
        if (!sources.has(sign)) sources.set(sign, new Set());
        const source = { root, o, slack, loose };
        sources.get(sign).add(source);
        mine.push([sign, source]);
      }
    }
    visit(root);
    roots.set(root, mine);
    for (const sign of new Set(mine.map(([s]) => s))) {
      const fallen = down.get(sign);
      if (fallen) take(fallen, root);
    }
  }
  function release(root) {
    const mine = roots.get(root);
    if (!mine) return;
    roots.delete(root);
    for (const [sign, source] of mine) {
      sources.get(sign).delete(source);
      found.get(sign)?.delete(root);
      const fallen = down.get(sign);
      if (fallen) drop(fallen, root);
    }
  }
  function drop(fallen, root) {
    const part = fallen.parts.get(root);
    if (!part) return;
    fallen.parts.delete(root);
    if (!part.piece) return;
    part.piece.removeFromParent();
    for (const o of part.piece.children)
      if (o.isInstancedMesh) o.dispose();
      else if (o.userData.own) o.geometry.dispose();
  }

  function search(sign, root) {
    const cuts = [];
    for (const { root: from, o, slack, loose } of sources.get(sign) ?? []) {
      if (from !== root) continue;
      if (o.isInstancedMesh) {
        const some = cutInstances(o, sign);
        if (some) cuts.push({ o, ...some });
      } else if (o.geometry.type === "PlaneGeometry") {
        box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        inner.min.fromArray(sign.box).addScalar(-0.03);
        inner.max.fromArray(sign.box, 3).addScalar(0.03);
        if (inner.containsBox(box)) cuts.push({ o, panel: true });
      } else {
        const faces = cutOut(o, sign, slack);
        if (faces) cuts.push({ o, faces, flat: !loose });
      }
    }
    return cuts;
  }
  const rootsOf = (sign) =>
    new Set([...(sources.get(sign) ?? [])].map((source) => source.root));
  // Search the meshes around one sign ahead of a car, so that the frame of
  // the hit only has to copy.
  function prepare(p) {
    for (const sign of signsIn(p.x - 45, p.z - 45, p.x + 45, p.z + 45)) {
      if (down.has(sign)) continue;
      let ready = found.get(sign);
      if (!ready) found.set(sign, (ready = new Map()));
      for (const root of rootsOf(sign))
        if (!ready.has(root)) {
          ready.set(root, search(sign, root));
          return;
        }
    }
  }
  function take(fallen, root) {
    const { sign, fall } = fallen;
    if (fallen.parts.has(root)) return;
    const cuts = found.get(sign)?.get(root) ?? search(sign, root);
    const part = { restore: [], piece: null };
    fallen.parts.set(root, part);
    if (!cuts.length) return;
    const piece = new Group();
    for (const { o, list, faces, panel, flat } of cuts) {
      if (flat) continue;
      const copy = list
        ? copyInstances(o, list)
        : panel
          ? new o.constructor(o.geometry, o.material)
          : copyFaces(o, faces);
      copy.userData.own = !!faces;
      copy.matrixAutoUpdate = false;
      copy.matrix.copy(o.matrixWorld);
      copy.castShadow = !panel;
      copy.receiveShadow = o.receiveShadow;
      copy.renderOrder = o.renderOrder;
      piece.add(copy);
    }
    const hidden = new Map();
    for (const { o, list, faces, panel } of cuts) {
      if (list) part.restore.push(hideInstances(o, list));
      else if (panel) {
        const { x, y, z } = o.scale;
        o.scale.setScalar(0);
        o.updateMatrix();
        part.restore.push(() => {
          o.scale.set(x, y, z);
          o.updateMatrix();
        });
      } else {
        const { position } = o.geometry.attributes;
        if (!hidden.has(position)) hidden.set(position, []);
        hidden.get(position).push(...faces);
      }
    }
    for (const [position, faces] of hidden)
      part.restore.push(hideFaces(position, faces));
    if (!piece.children.length) return;
    piece.matrixAutoUpdate = false;
    part.piece = piece;
    group.add(piece);
    settle(
      fall,
      [...fallen.parts.values()].map((p) => p.piece).filter(Boolean),
    );
    lay(fallen);
  }

  function lay(fallen) {
    const t = now() - fallen.at;
    for (const { piece } of fallen.parts.values())
      if (piece) pose(fallen.fall, t, piece.matrix);
    fallen.still = t > 4;
  }

  const held = (edge, sign) => {
    const [x0, y0, z0, x1, y1, z1] = sign.box;
    return (
      !edge.owner &&
      !edge.contact &&
      edge.r < 0.3 &&
      edge.lowY < y1 &&
      edge.highY > y0 &&
      [
        [edge.x, edge.z],
        [edge.x + edge.dx, edge.z + edge.dz],
      ].every(
        ([x, z]) =>
          x > x0 - 0.06 && x < x1 + 0.06 && z > z0 - 0.06 && z < z1 + 0.06,
      )
    );
  };
  // Mark the collision edges that are part of a sign. A sign with none gets
  // one, so that every sign stops a person and gives way to a car.
  function bind(sign, edge) {
    if (edge.snap) return;
    edge.snap = (speed, way) => hit(sign, speed, way);
    edge.lowY = Math.min(edge.lowY, sign.box[1] - 0.3);
    edges.get(sign).add(edge);
    if (down.has(sign)) walls.remove(edge);
  }
  for (const sign of streetSigns) {
    edges.set(sign, new Set());
    for (const [x, z] of [
      [sign.x, sign.z],
      [sign.u, sign.v],
    ])
      for (const edge of walls.near(x, z))
        if (held(edge, sign)) bind(sign, edge);
    if (!edges.get(sign).size)
      bind(
        sign,
        walls
          .between(sign.box[1] - 0.1, sign.box[4])
          .add([sign.x, sign.z], [sign.u, sign.v], 0.045, false),
      );
  }
  function claim(list) {
    for (const edge of list)
      for (const sign of signsIn(
        Math.min(edge.x, edge.x + edge.dx),
        Math.min(edge.z, edge.z + edge.dz),
        Math.max(edge.x, edge.x + edge.dx),
        Math.max(edge.z, edge.z + edge.dz),
      ))
        if (held(edge, sign)) bind(sign, edge);
  }
  function disown(list) {
    for (const edge of list)
      if (edge.snap) for (const own of edges.values()) own.delete(edge);
  }

  function hit(sign, speed, way) {
    if (down.has(sign)) return false;
    const turned = ((way % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const packet = [
      sign.id,
      Math.min(62, Math.round(turned * 10)),
      clamp(Math.round(speed), 2, 40),
    ];
    fell(...packet);
    knocked(sign, ...packet);
    return true;
  }
  function fell(id, way, speed, age = 0) {
    const sign = signById.get(id);
    if (!sign || down.has(sign) || age >= signMendTime) return;
    for (const edge of edges.get(sign)) walls.remove(edge);
    const fallen = {
      sign,
      at: now() - age,
      mendAt: now() - age + signMendTime,
      parts: new Map(),
      fall: plan(sign, way / 10, speed, walls),
      still: false,
    };
    down.set(sign, fallen);
    for (const root of rootsOf(sign)) take(fallen, root);
    return sign;
  }
  function mend(fallen) {
    down.delete(fallen.sign);
    for (const { restore } of [...fallen.parts.values()].reverse())
      for (const put of restore.reverse()) put();
    for (const root of [...fallen.parts.keys()]) drop(fallen, root);
    for (const edge of edges.get(fallen.sign)) walls.put(edge);
  }
  function mendAll() {
    for (const fallen of [...down.values()]) mend(fallen);
  }
  function tick(p, near = () => []) {
    const time = now();
    if (p?.car && ++turns % 4 === 0) prepare(p);
    for (const fallen of down.values()) {
      if (!fallen.still) lay(fallen);
      const { foot, deep, far, dx, dz } = fallen.fall;
      if (p)
        for (const { piece } of fallen.parts.values())
          if (piece)
            piece.visible =
              Math.hypot(p.x - foot - dx * far, p.z - deep - dz * far) < 120;
      if (time < fallen.mendAt) continue;
      const { x, z } = fallen.sign;
      const taken = (o) => Math.hypot(o.x - x, o.z - z) < 4;
      if ((p && Math.hypot(p.x - x, p.z - z) < 25) || near(x, z).some(taken))
        fallen.mendAt = time + 5;
      else mend(fallen);
    }
  }
  return { register, release, claim, disown, fell, mendAll, tick, down, group };
}

import type { Player } from "./motion.ts";
import type { Peer } from "./multiplayer.ts";
import type { World } from "./world.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Vector3,
} from "three";
import { hAngle, hPoint, hGrade } from "./h-grade.ts";

// Both lanes at the east end are exits. The pay stations, hinges and
// concrete islands stay in the static mesh. Only the four arms move.
const pivots = [
  [-2.919, 14.968, 3.2, 1],
  [1.146, 15.031, 3.321, 1],
  [-152.151, 20.217, 3.236, -1],
  [-155.969, 18.79, 3.126, -1],
];
const cos = Math.cos(hAngle),
  sin = Math.sin(hAngle);

function arm() {
  const xyz: number[] = [],
    rgb: number[] = [],
    indices: number[] = [],
    color = new Color();
  function quad(
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    tint: number,
  ) {
    const i = xyz.length / 3;
    xyz.push(...a, ...b, ...c, ...d);
    color.setHex(tint);
    for (let k = 0; k < 4; k++) rgb.push(...color.toArray());
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  function end(
    x: number,
  ): [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] {
    const r = 0.033 - x * 0.009,
      w = 0.047 - x * 0.015;
    return [
      [x, -w, -r],
      [x, w, -r],
      [x, w, r],
      [x, -w, r],
    ];
  }
  const white = 0xf2eede,
    red = 0xad2931;
  let a = end(-0.049);
  quad(
    ...(a.slice().reverse() as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ]),
    white,
  );
  for (let j = -1; j < 11; j++) {
    const b = end((j + 1) / 11);
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad(a[i], a[k], b[k], b[i], j < 0 ? 0x495051 : j % 2 ? red : white);
    }
    a = b;
  }
  quad(...a, white);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function approaching(
  gate: {
    x: number;
    z: number;
    base: Matrix4;
    scale: Vector3;
    open: number;
    hold: number;
  },
  p: Pick<Player, "x" | "z" | "speed"> & { car?: unknown; state?: string },
) {
  const x = p.x - gate.x,
    z = p.z - gate.z;
  const across = cos * x - sin * z,
    along = sin * x + cos * z;
  const vehicle = p.car || p.state === "drive";
  if (Math.abs(across) > (vehicle ? 2.26 : 1.91)) return false;
  const lead = Math.abs(p.speed || 0);
  return Math.abs(along) < (vehicle ? 4.36 : 1.48) + 0.71 * lead;
}

export function installHGates(world: World) {
  const mesh = new InstancedMesh(
    arm(),
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.487,
      metalness: 0.109,
    }),
    pivots.length,
  );
  mesh.name = "Lot H • gate arms";
  mesh.castShadow = mesh.receiveShadow = true;
  const gates = pivots.map(([u, v, length, dir]) => {
    const hinge = v - dir * 0.331;
    const [a, b] = hPoint(u, hinge);
    const [x, z] = hPoint(u + dir * length * 0.5, hinge);
    const base = new Matrix4()
      .makeRotationY(hAngle + (dir < 0 ? Math.PI : 0))
      .setPosition(a, hGrade(...hPoint(u, v))! + 0.898, b);
    return { x, z, base, scale: new Vector3(length, 1, 1), open: 0, hold: 0 };
  });
  const matrix = new Matrix4();
  function pose(i: number) {
    const { base, scale, open } = gates[i];
    const theta = 1.479 * open * open * (3 - 2 * open);
    matrix.makeRotationZ(theta).scale(scale).premultiply(base);
    mesh.setMatrixAt(i, matrix);
  }
  gates.forEach((_, i) => pose(i));
  mesh.computeBoundingSphere();
  mesh.boundingSphere!.radius += 4;
  world.group.add(mesh);
  return (p: Player, dt: number, peers?: Map<number, Peer>) => {
    let dirty = false;
    mesh.visible = p.z > 247 && p.z < 714 && p.x > -177 && p.x < 330;
    if (!mesh.visible) return;
    for (let i = 0; i < gates.length; i++) {
      const gate = gates[i];
      if (approaching(gate, p)) gate.hold = 1.52;
      else {
        gate.hold = Math.max(0, gate.hold - dt);
        if (peers?.size && Math.hypot(p.x - gate.x, p.z - gate.z) < 105) {
          for (const peer of peers.values()) {
            if (peer.zone === "world" && approaching(gate, peer)) {
              gate.hold = 1.52;
              break;
            }
          }
        }
      }
      const before = gate.open;
      gate.open = gate.hold
        ? Math.min(1, before + dt / 0.624)
        : Math.max(0, before - dt / 1.392);
      if (before === gate.open) continue;
      pose(i);
      dirty = true;
    }
    if (dirty) mesh.instanceMatrix.needsUpdate = true;
  };
}

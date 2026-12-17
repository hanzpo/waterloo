import type { Material } from "three";
import type { Build } from "./build.ts";
import { BufferGeometry, Float32BufferAttribute, FrontSide } from "three";

// One texture and draw for all room numbers in a wing. Each openable door
// uses the same coordinates for its hinges and its two transom plates.
interface PlateDoor {
  x: number;
  y: number;
  z: number;
  angle: number;
  room?: string | number | undefined;
  plateOffset?: number;
  plateHeight?: number | undefined;
}

export function roomPlates(
  b: Build,
  x: number,
  y: number,
  z: number,
  doors: PlateDoor[],
  width = 0.562,
  height = 0.208,
) {
  const rooms = [...new Set(doors.map((d) => d.room))];
  const cols = Math.ceil(Math.sqrt(rooms.length / 2)),
    rows = Math.ceil(rooms.length / cols);
  const positions: number[] = [],
    uv: number[] = [],
    faces: number[] = [];
  for (const door of doors) {
    const i = rooms.indexOf(door.room);
    const c = i % cols,
      r = Math.floor(i / cols);
    for (const side of [-1, 1]) {
      const start = positions.length / 3;
      const a = door.angle,
        dx = Math.cos(a) * side,
        dz = -Math.sin(a) * side,
        offset = door.plateOffset ?? 0.152;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const d = (u - 0.5) * width;
        positions.push(
          door.x - x + dx * d - dz * offset,
          door.y - y + (door.plateHeight ?? 2.728) + (v - 0.5) * height,
          door.z - z + dz * d + dx * offset,
        );
        uv.push((c + u) / cols, 1 - (r + 1 - v) / rows);
      }
      faces.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }
  const atlas = b.panel(
    x,
    y,
    z,
    cols * width,
    rows * height,
    0,
    (g, W, H) => {
      const w = W / cols,
        h = H / rows;
      g.fillStyle = "#252427";
      g.fillRect(0, 0, W, H);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "bold " + h * 0.703 + "px Arial";
      rooms.forEach((room, i) => {
        const x = w * (i % cols),
          y = h * Math.floor(i / cols);
        g.fillStyle = "#ffcf22";
        g.fillRect(x + w * 0.042, y + h * 0.103, w * 0.072, h * 0.794);
        g.fillStyle = "#fffefa";
        g.fillText(String(room), x + w * 0.546, y + h * 0.541, w * 0.795);
      });
    },
    cols * 128,
  );
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(faces);
  atlas.geometry.dispose();
  atlas.geometry = g;
  (atlas.material as Material).side = FrontSide;
  atlas.userData.range = 74;
}

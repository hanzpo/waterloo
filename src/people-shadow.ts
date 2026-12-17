import { Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import type { BufferGeometry } from "three";
import { PI, canvas } from "./build.ts";

let shadowTemplate: Mesh<BufferGeometry, MeshBasicMaterial>;
export function shadow() {
  if (shadowTemplate) return shadowTemplate.clone();
  const map = canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 9, 64, 64, 64);
    r.addColorStop(0, "#19140790");
    r.addColorStop(1, "#19140700");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const mesh = new Mesh(
    new PlaneGeometry(1.1, 0.85),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.043;
  shadowTemplate = mesh;
  return mesh;
}

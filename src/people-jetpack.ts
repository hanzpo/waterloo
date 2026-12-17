import * as T from "three";

// Two tanks on a frame, hung from the chest bone. The bone's rest axes
// match the body's, so the pack sits behind the shoulder blades.
export function jetpack() {
  const pack = new T.Group() as T.Group & { flames: T.Mesh[] };
  pack.name = "Jetpack";
  pack.position.set(0, -0.05, -0.2);
  const metal = new T.MeshStandardMaterial({
    color: 0xb9bcc0,
    metalness: 0.6,
    roughness: 0.4,
  });
  const dark = new T.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6 });
  const paint = new T.MeshStandardMaterial({ color: 0xc8322c, roughness: 0.5 });
  const frame = new T.Mesh(new T.BoxGeometry(0.3, 0.38, 0.05), dark);
  frame.position.z = 0.03;
  pack.add(frame);
  const strap = new T.Mesh(new T.BoxGeometry(0.34, 0.05, 0.07), dark);
  strap.position.set(0, 0.12, 0.03);
  pack.add(strap);
  pack.flames = [];
  for (const side of [-1, 1]) {
    const tank = new T.Mesh(
      new T.CylinderGeometry(0.068, 0.068, 0.4, 10),
      paint,
    );
    tank.position.set(side * 0.085, 0.01, -0.05);
    const cap = new T.Mesh(
      new T.SphereGeometry(0.068, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      metal,
    );
    cap.position.y = 0.2;
    tank.add(cap);
    const nozzle = new T.Mesh(
      new T.CylinderGeometry(0.035, 0.055, 0.08, 10),
      metal,
    );
    nozzle.position.y = -0.24;
    tank.add(nozzle);
    const flame = new T.Mesh(
      new T.ConeGeometry(0.045, 0.26, 8)
        .rotateX(Math.PI)
        .translate(0, -0.13, 0),
      new T.MeshBasicMaterial({ color: 0xffa630 }),
    );
    flame.position.y = -0.28;
    flame.visible = false;
    tank.add(flame);
    pack.add(tank);
    pack.flames.push(flame);
  }
  pack.traverse((o) => {
    if (o.isMesh) o.castShadow = !pack.flames.includes(o);
  });
  return pack;
}

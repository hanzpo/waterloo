import * as T from "three";

const height = 0.29,
  wide = 0.1,
  deep = 0.065;

// A kraft paper bag with twisted handles. Its origin is the wrist of the hand
// that carries it. The long side points forward.
export function foodBag() {
  const bag = new T.Group(),
    paper = new T.MeshStandardMaterial({ color: 0xa9805a, roughness: 0.93 }),
    cord = new T.MeshStandardMaterial({ color: 0x8d6845, roughness: 0.95 });
  const shape = new T.BoxGeometry(deep * 2, height, wide * 2, 4, 6, 6),
    at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i),
      y = at.getY(i) / height + 0.5,
      z = at.getZ(i);
    // The sides fold in toward the open top, and the faces are creased.
    const fold = Math.abs(z) > wide - 0.001 ? 1 - 0.75 * Math.abs(x / deep) : 0;
    at.setZ(i, z - Math.sign(z) * fold * 0.03 * y);
    at.setX(
      i,
      x * (1 - 0.16 * y) + 0.003 * Math.sin(z * 70 + y * 9) * Math.sin(y * 3.1),
    );
  }
  shape.computeVertexNormals();
  const body = new T.Mesh(shape, paper);
  body.position.y = -0.17 - height / 2;
  bag.add(body);
  for (const side of [-1, 1]) {
    const curve = new T.CatmullRomCurve3(
      [
        [0.83, -0.18, -0.045],
        [0.5, -0.11, -0.036],
        [0.1, -0.088, 0],
        [0.5, -0.11, 0.036],
        [0.83, -0.18, 0.045],
      ].map(([x, y, z]) => new T.Vector3(side * deep * x, y, z)),
    );
    bag.add(new T.Mesh(new T.TubeGeometry(curve, 12, 0.0028, 5), cord));
  }
  bag.traverse((o) => {
    o.castShadow = o.receiveShadow = true;
  });
  bag.name = "Food bag";
  return bag;
}

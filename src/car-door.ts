import * as T from "three";

// The skin, window and mirror are authored on the hinge. The door card
// shares that origin in the cabin scene. Reparent the cloned panels once
// so swinging a door needs no triangle cuts or per-driver buffer uploads.
export function mountDoor(hull: T.Object3D, cabin: T.Object3D) {
  const pivot = hull.getObjectByName("driver_door");
  const liner = cabin.getObjectByName("door_liner");
  if (!pivot || !liner) return null;
  pivot.add(...liner.children.slice());
  liner.removeFromParent();
  const hinge = pivot.position.clone();
  const {
    rear,
    belt,
    pull,
    swing = 0.95,
    drop = 0,
  } = pivot.userData as {
    swing?: number;
    drop?: number;
    rear: number;
    belt: number;
    pull: [number, number, number];
  };
  const pane = drop
    ? pivot.children.find(
        (child) => child instanceof T.Mesh && child.material.name === "glass",
      )
    : undefined;
  const closedHeight = pane?.position.y ?? 0;
  return {
    pivot,
    swing,
    hinge,
    rear,
    belt,
    pull,
    length: hinge.z - rear,
    angle: 0,
    set(angle: number) {
      this.angle = angle;
      pivot.rotation.y = -angle;
      if (pane)
        pane.position.y =
          closedHeight - drop * T.MathUtils.smoothstep(angle, 0, 0.09);
    },
    // A point on the door, `s` metres back from the hinge and `out` metres
    // outside its skin, in the hull frame at the current angle.
    point(s: number, y: number, out = 0, target = new T.Vector3()) {
      const a = this.angle;
      return target.set(
        hinge.x + s * Math.sin(a) + out * Math.cos(a),
        y,
        hinge.z - s * Math.cos(a) + out * Math.sin(a),
      );
    },
  };
}

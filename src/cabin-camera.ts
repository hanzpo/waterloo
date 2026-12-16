import type { PerspectiveCamera } from "three";
import type { Player } from "./motion.ts";
import { clamp, ease } from "./scalar.ts";

// The room inside a vehicle, in its own frame.
export interface Room {
  // From the middle to a side wall, and where the doorway begins.
  wall: number;
  doorway: number;
  // The walls at the front and the rear.
  front: number;
  rear: number;
  cushion: number;
  // How high the eye can go above the feet.
  top: number;
}

// The camera is clipped to the cabin along the requested orbit ray. Through
// the sill, and when backed against a pane, use the passenger's own eyeline.
// `rel` is the yaw of the view in the frame of the vehicle. Returns whether
// the passenger is in the picture.
export function cabinCamera(
  p: Player,
  { x, z }: { x: number; z: number },
  camera: PerspectiveCamera,
  yaw: number,
  pitch: number,
  rel: number,
  { wall, doorway, front, rear, cushion, top }: Room,
) {
  const sin = Math.sin(rel),
    cos = Math.cos(rel);
  const seat = p.seatBlend || 0;
  let distance = Math.min(
    2.16,
    (wall - Math.sign(sin) * x) / Math.max(0.001, Math.abs(sin)),
    (cos > 0 ? front - z : z - rear) / Math.max(0.001, Math.abs(cos)),
  );
  if (Math.abs(x) > doorway) distance = 0;
  distance *= ease((distance - 0.64) / 0.41);
  const visible = distance > 0.73;
  const floor = p.y - seat * cushion;
  const height = (visible ? 1.358 : 1.608) - seat * 0.485;
  const h = clamp(height + Math.sin(pitch) * distance, 0.658, top);
  const d = distance * Math.cos(pitch);
  camera.position.set(
    p.x + Math.sin(yaw) * d,
    floor + h,
    p.z + Math.cos(yaw) * d,
  );
  camera.rotation.set(
    d < 0.01 ? -pitch : -Math.atan2(h - height, d),
    yaw,
    0,
    "YXZ",
  );
  return visible;
}

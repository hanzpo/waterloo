import { asset } from "./asset.ts";

// Small room fittings use a player-centred loading radius like campus shells.
// Compiling a new batch must never depend on which way the camera faces.
// The low-poly millwork, signs, action targets and collisions stay available
// from the first frame, including after travelling directly to a counter.
export function furnishRoom(
  world,
  loader,
  { file, x, z, radius, minY = -Infinity, install },
) {
  let room,
    loading,
    next = 0;
  (world.details ??= []).push((eye, mobile) => {
    const d = eye.y < minY ? Infinity : (eye.x - x) ** 2 + (eye.z - z) ** 2;
    const range = mobile ? radius * 0.788 : radius;
    if (room) {
      room.visible = d < (range + (room.visible ? 5 : 0)) ** 2;
      return;
    }
    if (loading || d > (range + 33) ** 2 || performance.now() < next) return;
    loading = true;
    loader
      .loadAsync(asset("/art/" + file + ".glb"))
      .then(({ scene }) => {
        room = install(scene);
        room.visible = d < range ** 2;
        world.group.add(room);
      })
      .catch(() => {
        next = performance.now() + 11000;
      })
      .finally(() => {
        loading = false;
      });
  });
}

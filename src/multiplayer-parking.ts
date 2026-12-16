import type { boardFleet } from "./board-fleet.ts";
import type { garage } from "./garage.ts";
import type { Player } from "./motion.ts";
import type { Parked } from "./protocol.ts";
import { limeCode } from "./ride-code.ts";

// Where the other players' cars, scooters and bikes stand. A park can arrive
// before the driver's last interpolated sample. Hold it until that driver has
// let go, or the car would end where they faded out.
export function remoteParking({
  player,
  fleet,
  boards,
  riding,
}: {
  player: Player;
  fleet: ReturnType<typeof garage>;
  boards: ReturnType<typeof boardFleet>;
  riding: (board: number) => boolean;
}) {
  const pending = new Map<number, Parked>();
  return {
    park(packet: Parked) {
      const [id] = packet;
      if (id >= limeCode) {
        if (player.board?.code === id) return;
        if (riding(id)) pending.set(id, packet);
        else boards.parkAt(packet);
        return;
      }
      const car = fleet.cars[id];
      if (!car || car.driver === player) return;
      if (car.driver) pending.set(id, packet);
      else fleet.parkAt(packet);
    },
    hold(id: number) {
      pending.delete(id);
      if (id >= limeCode) {
        if (player.board?.code !== id) boards.hold(id);
      } else if (player.car?.id !== id) fleet.hold(id);
    },
    goHome(id: number) {
      pending.delete(id);
      if (id >= limeCode) boards.goHome(id);
      else fleet.goHome(id);
    },
    dismount(other: Player) {
      const code = other.board!.code!;
      other.board = null;
      const packet = pending.get(code);
      if (!packet || riding(code)) return;
      pending.delete(code);
      boards.parkAt(packet);
    },
    release(other: Player) {
      const { id } = other.car!;
      fleet.release(other);
      const packet = pending.get(id);
      pending.delete(id);
      if (packet) fleet.parkAt(packet);
    },
    // Gives back the last place of a car that this player asked for.
    take(id: number) {
      const packet = pending.get(id);
      pending.delete(id);
      return packet;
    },
    clear: () => pending.clear(),
  };
}

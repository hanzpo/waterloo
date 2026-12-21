import * as commons from "./v1-plan.js";
import { flight } from "./levels.js";
import { planWalls, stairHeight } from "./plan-walk.js";
import { roomSeats } from "./room-seats.js";

function centre(building, name, plan, bounds) {
  const [west, north, east, south] = bounds;
  const { entries, climbs, landings, rooms, chairs } = plan;
  const stairs = climbs.map(([a,b,w,n]) => flight(a, b, w, n));
  const seat = roomSeats(building, rooms, chairs);
  const covers = (x,z) => x >= west && x <= east && z >= north && z <= south;
  const doors = entries.map(([key,x,z,y,angle,width]) => ({
    x, z, y, angle, width,
    hardware: 0xb3b1a4,
    clear: width - .132,
    building, name: building + " · " + key,
  }));
  function level(x, z, height) {
    if (!covers(x,z)) return;
    return stairHeight(stairs, landings, x, z, height, .69);
  }
  function location(x, z, y) {
    if (!covers(x,z)) return;
    for (const [label,a,b,h,c,d] of rooms)
      if (x>a && z>b && x<c && z<d && Math.abs(y-h)<1.02)
        return building + " · " + label;
    // Only the enclosed portion should lower the follow camera.
    const floor = entries[0][3];
    if (Math.abs(y-floor)<1.02 && level(x,z,floor) === floor)
      return name + " · Community centre";
  }
  function furnish(b) {
    planWalls(b.walls, plan.layers);
    for (const sign of plan.labels) b.sign(...sign);
  }
  return { doors, level, location, furnish,
    seatNear(x, z, h) {
      if (covers(x,z)) return seat(x,z,h);
    },
  };
}

const villageOne = centre("V1", "Village 1", commons, [-452,-307,-359,-217]);
export const villageDoors = villageOne.doors;
export const villageLevel = villageOne.level;
export const villageSeatNear = villageOne.seatNear;
export const villageLocation = villageOne.location;
export const communitySpaces = villageOne.furnish;

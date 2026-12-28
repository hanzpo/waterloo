import { residential } from "./weber-residential.ts";
import { civic } from "./weber-civic.ts";
import type { Object3D } from "three";
import type { Edge, Detail } from "./types.ts";
import type { CityFacade } from "./city-buildings.ts";
import { weberBlocks, type WeberForm } from "./weber-blocks.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { weberHomeMesh } from "./weber-houses.ts";

const eaves: Partial<Record<WeberForm, number>> = {
  church: 10.1,
  chapel: 6.87,
  court: 12.25,
  galleria: 38.6,
  courts: 33.25,
  store: 4.37,
};
const houseRises: Partial<Record<WeberForm, number>> = {
  ranch: 1.61,
  gable: 2.32,
  porch: 2.83,
  convent: 2.83,
  row: 1.6,
};

function wallHeight(form: WeberForm, levels: number) {
  if (houseRises[form]) return levels === 1 ? 3.22 : levels * 2.84 + 0.25;
  if (form === "mill") return levels * 4.02;
  return eaves[form] ?? levels * (form === "tower" ? 3.07 : 3.36) + 0.31;
}

export function weberCorridor(
  key: string,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
) {
  const rows = weberBlocks[key];
  if (!rows) return;
  const houses = weberHomeMesh(group, edges),
    glass = frontageMesh(group, edges),
    detail = weberHomeMesh(group, edges);
  const inventory = new Map(rows.map((r) => [r[0], r]));
  const facade: CityFacade = (id, plan) => {
    const entry = inventory.get(id);
    if (!entry || plan.visible || plan.splits) return;
    const [, roadSide, form, levels, skin] = entry;
    const { ring, lengths, front, seed } = plan;
    const isHouse = houseRises[form] !== undefined;
    const pitched = isHouse || form === "chapel" || form === "church";
    const historic = form === "porch" || form === "convent";
    const h = wallHeight(form, levels);
    const rise = houseRises[form] ?? 3.82;
    plan.floors = levels;
    plan.eave = h;
    plan.top = h + (pitched ? rise : 0);
    if (pitched) {
      const axis = ring[roadSide],
        end = ring[(roadSide + 1) % ring.length];
      const along = lengths.map((_, i) => {
        const next = ring[(i + 1) % ring.length];
        return (
          Math.abs(
            (end[0] - axis[0]) * (next[0] - ring[i][0]) +
              (end[1] - axis[1]) * (next[1] - ring[i][1]),
          ) /
          (lengths[roadSide] * lengths[i])
        );
      });
      const faceGable = form === "gable" || historic || form === "church";
      const eligible = along.map((n, i) =>
        (faceGable ? n < 0.35 : n > 0.75) ? lengths[i] : 0,
      );
      if (Math.max(...eligible) > 3.4)
        plan.ridge = eligible.indexOf(Math.max(...eligible));
      plan.hip = form === "ranch" && seed % 3 === 0;
    }
    return (roof) => {
      const height = roof.eave;
      const tint =
        skin === "buff" || skin === "buffMortar"
          ? 0xeaddc2
          : skin === "whiteBoard"
            ? 0xe1e0d9
            : skin === "brick"
              ? 0xe1b4a0
              : 0xe4d1c2;
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length,
          a = ring[j],
          b = ring[i];
        const f = houses.face(a, b),
          d = detail.face(a, b);
        const w = f.length;
        const street = i === roadSide;
        const door =
          i === front && w >= 1.72
            ? w * (1 - (plan.door + 0.5) / plan.bays[front])
            : -1;
        const foundation = isHouse ? 0.527 : 0.36;
        f.bays(
          0,
          w,
          -0.16,
          foundation,
          Math.ceil(w / 3.35),
          1,
          "base",
          0,
          0xaba59d,
        );
        f.bays(
          0,
          w,
          foundation,
          height,
          Math.ceil(w / 4.62),
          levels,
          skin,
          0,
          tint,
        );
        const cut = roof.cuts.get(i);
        const ha = roof.level(a) ?? height,
          hb = roof.level(b) ?? height;
        const gableSkin = historic && seed % 3 === 0 ? "whiteBoard" : skin;
        if (cut) {
          const mid = w * (1 - cut.t);
          const peak = roof.level(cut.r) ?? plan.top;
          f.panel(0, mid, height, [peak, ha], gableSkin, 0, tint);
          f.panel(mid, w, height, [hb, peak], gableSkin, 0, tint);
          if (street || door > 0) {
            d.panel(
              0,
              mid,
              [ha - 0.064, peak - 0.064],
              [peak + 0.105, ha + 0.105],
              0xe8e2d8,
              0.104,
            );
            d.panel(
              mid,
              w,
              [peak - 0.064, hb - 0.064],
              [hb + 0.105, peak + 0.105],
              0xe8e2d8,
              0.104,
            );
            if (
              w > 4.2 &&
              peak > height + 1.73 &&
              mid > w * 0.27 &&
              mid < w * 0.73
            )
              f.panel(
                mid - 0.31,
                mid + 0.31,
                height + 0.41,
                height + 1.13,
                "louvre",
                0.035,
                0x938978,
              );
          }
        } else if (Math.max(ha, hb) > height + 0.001) {
          f.panel(0, w, height, [hb, ha], gableSkin, 0, tint);
        }
        if (w < 1.29 || (id === 3595790223 && street)) continue;
        if (isHouse)
          residential(f, d, form, street, door, levels, height, seed);
        else civic(glass.face(a, b), d, form, street, door, levels, height);
      }
    };
  };

  function finish() {
    houses.finish("Weber masonry");
    glass.finish("Weber glazing");
    const trim = detail.finish("Weber porches");
    if (!trim) return;
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere!;
    details.push((pos, phone) => {
      trim.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 55 : 110)) ** 2;
    });
  }
  return { facade, finish };
}

import type { SceneMesh } from "./types.ts";
import * as T from "three";
import { apartmentFinish } from "./apartment-finish.ts";
import { bridgeportFinish } from "./bridgeport-finish.ts";
import { finishBrh } from "./brh-finish.ts";
import { kingStreetAtlas, texture, textures } from "./build.ts";
import { grain } from "./masonry-grain.ts";
import { prepareSurface } from "./surface-uv.ts";
import { finishCaroline } from "./caroline-finish.ts";
import { finishCif } from "./cif-finish.ts";
import { finishCigi } from "./cigi-finish.ts";
import { finishGallery } from "./clay-glass-finish.ts";
import { finishLakeVillage } from "./clv-finish.ts";
import { collegePanel } from "./college-panel.ts";
import { columbiaFinish } from "./columbia-finishes.ts";
import { finishConestoga } from "./conestoga-finish.ts";
import { leafKind, leafKinds } from "./distant-mesh.ts";
import { finishE2 } from "./e2-finish.ts";
import { finishEngineering } from "./engineering-finish.ts";
import { printedGlass } from "./engineering-glass.ts";
import { facilitiesFinish } from "./facilities-finish.ts";
import { gatheringFinish } from "./gathering-finish.ts";
import { grebelFinish } from "./grebel-finish.ts";
import { finishHagey } from "./hagey-finish.ts";
import { finishHouses } from "./house-finish.ts";
import { clinicFinish } from "./hs-finish.ts";
import { iconMaterial } from "./icon-material.ts";
import { finishIon } from "./ion-uptown-finish.ts";
import { finishKing } from "./king-finish.ts";
import { isLaurier } from "./laurier.ts";
import { maskLeaves } from "./leaf-cards.ts";
import { lesterPanel } from "./lester-panels.ts";
import { finishMath } from "./mc-envelope.ts";
import { kingFinish } from "./mkv-finish.ts";
import { finishSurface } from "./model-surfaces.ts";
import { northfieldFinish } from "./northfield-finish.ts";
import { finishOpt } from "./opt-finish.ts";
import { finishPark } from "./park-finish.ts";
import { phillipFinish } from "./phillip-finishes.ts";
import { phillipFilm, phillipJoinery } from "./phillip-glass.ts";
import { finishPlaza } from "./plaza-finishes.ts";
import { finishRenison } from "./ren-finish.ts";
import { finishResurrection } from "./resurrection-finish.ts";
import { finishSouthHall } from "./sch-finish.ts";
import { finishSouthRing } from "./south-finish.ts";
import { stjFinish } from "./stj-finish.ts";
import { finishTatham } from "./tatham.ts";
import { unitedFinish } from "./united-finish.ts";
import { finishUptown } from "./uptown-finish.ts";
import { finishUWPlace } from "./uwp-finish.ts";
import { villageFinish } from "./village-finish.ts";
import { visionGlass, visionNames } from "./vision-glass.ts";
import { wcriLetters } from "./wcri-letters.ts";
import { wcriMaterial } from "./wcri-material.ts";

type Finish = (o: SceneMesh, name: string, code: string) => void;
type Styled = (o: SceneMesh, name: string, set: typeof textures) => void;
// A finish for some buildings, or for the materials with some prefix.
interface Rule {
  codes?: string[];
  area?: string;
  prefix?: string;
  finish: Finish;
}

const styled =
  (finish: Styled): Finish =>
  (o, name) =>
    finish(o, name, textures);
const building = (codes: string, finish: Finish): Rule => ({
  codes: codes.split(" "),
  finish,
});
const area = (area: string, finish: Finish): Rule => ({ area, finish });
const prefix = (prefix: string, finish: Finish): Rule => ({ prefix, finish });
const matches = ({ codes, area, prefix }: Rule, name: string, code: string) =>
  codes
    ? codes.includes(code)
    : area
      ? code.startsWith(area)
      : name.startsWith(prefix!);

const icon: Finish = (o, name) =>
  (o.material = iconMaterial(name, o.material, textures));
const roads =
  "SouthRing LotH PhillipJunction LesterJunction KingUniversity KingStreet " +
  "Caroline CarolineWest WaterlooSpur AllenApproach";
const stations = "ION-Willis ION-Square ION-Conestoga";

// These run before the shared surfaces, which can replace what they do.
const first: Rule[] = [
  area("Columbia", columbiaFinish),
  building("OldPost LionsGate LionsCourt", styled(finishHouses)),
  building("Resurrection", styled(finishResurrection)),
  prefix("Bough • ", styled(finishResurrection)),
  building("CGR", styled(grebelFinish)),
  building("STJ", styled(stjFinish)),
  building("HS", styled(clinicFinish)),
  building("GSC CSB COM", facilitiesFinish),
  building("Society145", icon),
  area("ICON-", icon),
  building("Elora Blair Fergus Hespeler", phillipFinish),
  area(
    "WCRI-",
    (o, name) => (o.material = wcriMaterial(name, o.material, textures)),
  ),
  building("HDP Northland", styled(northfieldFinish)),
  prefix("Lester ", lesterPanel),
  prefix("PHIL • light ", (o) => {
    o.material.emissive.copy(o.material.color);
    o.material.emissiveIntensity = 1.68;
  }),
];
const then: Rule[] = [
  building("UTD", unitedFinish),
  building("UWPTowers UWPCourts UniversityPlace", styled(finishUWPlace)),
  prefix("Ceramic • ", (o) => printedGlass(o.material)),
  building("CLV CLVS CLVN", styled(finishLakeVillage)),
  building("REN", styled(finishRenison)),
  building("Gathering", styled(gatheringFinish)),
  building("HH", styled(finishHagey)),
  building("MC", styled(finishMath)),
  building("PSE", finishEngineering),
  building("E2", styled(finishE2)),
  building("TC", styled(finishTatham)),
  building("SCH", styled(finishSouthHall)),
  building(roads, styled(finishSouthRing)),
  prefix("King • ", (o, name, code) => finishKing(o, code, name, textures)),
  prefix("Caroline • ", styled(finishCaroline)),
  prefix("Park • ", styled(finishPark)),
  building("CIGI", styled(finishCigi)),
  prefix("Mall • ", styled(finishUptown)),
  building("CCGG", styled(finishGallery)),
  building("Bridgeport", styled(bridgeportFinish)),
  prefix("CIF • ", styled(finishCif)),
  prefix("OPT • ", styled(finishOpt)),
  prefix("BRH • ", styled(finishBrh)),
  building(
    "Plaza MarketRow SouthShops MollyBlooms PH West Court",
    (o, name, code) => finishPlaza(o, name, textures, code),
  ),
];
// These decide for themselves if the surface casts a shadow.
const last: Rule[] = [
  building(stations, styled(finishIon)),
  prefix("ION • ", styled(finishIon)),
  building(roads, (o, name) => {
    if (name.startsWith("Gateway • ") || name === "Shelter vision")
      o.castShadow = false;
  }),
  building("ION ION-Park", (o, name) => {
    if (name === "Heated glazing") o.castShadow = false;
  }),
  building("CM", (o, name) => finishConestoga(o, name, textures, texture)),
];

const named: Record<string, Finish> = {
  "Apartment sash": apartmentFinish,
  "College • fixed lights": (o) => collegePanel(o.material),
  "Court siding": apartmentFinish,
  "Engineering • waxed tile": (o, name, code) => {
    if (code === "CPH") finishE2(o, name, textures);
  },
  "King • joinery": (o) => kingFinish(o.material),
  "Millar dining tiles": apartmentFinish,
  "Millar high sash": apartmentFinish,
  "PHIL • envelope": (o) => {
    o.material.emissiveMap = o.material.map;
    o.material.emissive.setScalar(0.16);
  },
  "Phillip film": (o) => (o.material = phillipFilm().clone()),
  "Phillip joinery": (o) => (o.material = phillipJoinery().clone()),
  "Residence enamel": apartmentFinish,
  "Village bays": (o) => villageFinish(o.material),
  "WCRI legends": (o) => (o.material = wcriLetters().clone()),
};

const shadowless = new Set([
  ...visionNames,
  "Amber film",
  "Atrium laminate",
  "Blue stair laminate",
  "Bridgeport • film",
  "Clear interior glazing",
  "Davis bridge laminate",
  "E3 bridge glass",
  "E6 bridge glass",
  "Engineering skylight",
  "Gallery mullions",
  "Hagey • Arts curtain",
  "Hagey • CPA glass",
  "Hagey • clear partition",
  "King • seed glass",
  "King • shelter canopy",
  "King • shelter glass",
  "Mall • entry lettering",
  "Mall • falling water",
  "Mall • library film",
  "Mall • library vision",
  "OPT • frit",
  "Phillip film",
  "Plaza storefront",
  "Skylight frit",
  "Viridian insulating units",
  "Woodbridge insulating glass",
  "Wright vision",
]);

// The buildings whose whole front is one picture.
function envelopes(code: string) {
  const own =
    isLaurier(code) || code === "KingUniversity" ? code + " • envelope" : "";
  let map: T.Texture | undefined;
  return (o: SceneMesh, name: string) => {
    if (name !== own && name !== "K262 • cutouts") return;
    map ??=
      code === "KingUniversity" ? kingStreetAtlas() : texture("art/" + code);
    map.flipY = false;
    o.material.map = map;
    if (code === "CCH") o.material.color.setScalar(1);
    if (code !== "LAZ" && name !== "K262 • envelope")
      o.material.alphaTest = 0.38;
  };
}

// The materials that every Laurier building names after itself.
const laurier: Record<string, (o: SceneMesh) => void> = {
  broadloom: (o) => (o.material = textures.broadloom),
  drive: (o) => (o.material = textures.road),
  sidewalk: (o) => (o.material = textures.path),
  limestone(o) {
    o.material = textures.terrazzo.clone();
    o.material.color.setRGB(2.53, 2.29, 2.02);
  },
};

// Gives the meshes of one building their materials for the game.
export function finisher(code: string) {
  const envelope = envelopes(code),
    campus = isLaurier(code) ? code + " • " : null;
  const run = (rules: Rule[], o: SceneMesh, name: string) => {
    for (const rule of rules)
      if (matches(rule, name, code)) rule.finish(o, name, code);
  };
  return (o: SceneMesh) => {
    prepareSurface(o);
    const original = o.material,
      { name } = original;
    run(first, o, name);
    envelope(o, name);
    if (campus && name.startsWith(campus))
      laurier[name.slice(campus.length)]?.(o);
    if (leafKind(code, name) === leafKinds.canopy)
      maskLeaves(o.material, leafKinds.canopy);
    finishSurface(o, name, code);
    named[name]?.(o, name, code);
    if (visionNames.includes(name))
      o.material = visionGlass(textures.atrium, name);
    run(then, o, name);
    o.castShadow = !shadowless.has(name);
    run(last, o, name);
    grain(o, original, textures);
    o.receiveShadow = true;
  };
}

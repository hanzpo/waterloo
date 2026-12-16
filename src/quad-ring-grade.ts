import { surveySurface } from "./survey-surface.ts";

// East lip follows the Modern Languages lawn. The west side ties into
// the existing creek grade and the south face meets Environment at 241.
// prettier-ignore
export const mlBank=surveySurface(
 [-105,-99,-93,-87,-81,-75,-70,-67.5],
 [
 [189,0,0,0,0,0,0,0,0],
 [195,0,.018,.01,.046,.084,.031,0,0],
 [202,0,-.05,.04,.031,.03,-.076,-.112,0],
 [210,0,-.01,.03,.015,.024,-.571,-1.725,-2.4],
 [216.01,0,.03,.02,.018,-.027,-1.05,-1.935,-2.35],
 [217,0,.03,.02,.018,-.027,-1.05,-1.935,-2.3],
 [226,0,.04,.01,.048,-.47,-1.48,-1.932,-2.3],
 [233,0,.02,.024,-.301,-.82,-1.59,-1.961,-2.1],
 [239,0,.002,.007,-.309,-.816,-1.51,-1.945,-2.1],
 [241,0,0,0,0,0,0,0,0]
 ]);
export function quadGrade(x: number, z: number) {
  return mlBank.height(x, z) ?? 0;
}

// Join the edge to Environment before triangulating the surrounding
// ground. The bank ends at -105 to leave the creek bed exposed.
export function joinLanguages(environment: number[][], modern: number[][]) {
  return [
    environment[0],
    mlBank.cut[3],
    mlBank.cut[0],
    mlBank.cut[1],
    ...modern,
    ...environment.slice(2),
  ];
}

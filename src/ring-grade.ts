import { southGrade } from "./south-grade.ts";
import { dweGrade } from "./dwe-grade.ts";
import { e2Grade } from "./e2-grade.ts";
import { eastGrade } from "./east-grade.ts";

// The bend at Pollock crosses all four ground meshes. Keep its poured
// edges and street furniture on the same survey as the pavement below.
export function ringGrade(x: number, z: number) {
  return southGrade(x, z) ?? dweGrade(x, z) ?? e2Grade(x, z) ?? eastGrade(x, z);
}

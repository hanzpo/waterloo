import { axes } from "./plan.ts";
import { cuts } from "./ec1-plan.ts";

// Both wing grids share the same atrium. The entrance faces Columbia.
export const ec1Scale = 0.0809;
export const ec1Frame = axes(527.12, -383.37, -0.795);
export const ec1Point = (u: number, v: number) =>
  ec1Frame.point((u - 775) * ec1Scale, (v - 388) * ec1Scale);
export function ec1Local(x: number, z: number): [number, number] {
  const [u, v] = ec1Frame.local(x, z);
  return [775 + u / ec1Scale, 388 + v / ec1Scale];
}
export const ec1Cuts = cuts.map((cell) => cell.map(([u, v]) => ec1Point(u, v)));

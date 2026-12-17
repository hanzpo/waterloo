import type { ParkedPose } from "./types.ts";
import type { Matrix4 } from "three";
import { axlePlane } from "./parking-grade.ts";
import { collegeGrade } from "./college-grade.ts";

// Two courts on The Lions Gate. Each space is centred between the painted
// lines, clear of the front loop and the service ramp by the east doorway.
// prettier-ignore
const bays = [
  [1, -513.518, 97.907, -0.231, 0x822934],
  [1, -507.296, 98.387, 0.016, 0xb1b6bc],
  [0, -495.316, 97.396, 0.205, 0x375377],
  [0, -492.698, 96.850, 0.205, 0x9eabae],
  [1, -487.461, 95.759, 3.347, 0xb1b6bc],
  [1, -512.825, 109.677, 3.098, 0x375377],
  [0, -498.338, 109.211, 3.387, 0x403d3c],
  [0, -492.811, 107.829, 0.245, 0x1c1f22],
  [1, -479.240, 101.576, -1.375, 0x9eabae],
  [1, -478.669, 104.459, 1.766, 0xb1b6bc],
  [1, -477.526, 110.225, 1.766, 0x822934],
  [1, -476.383, 115.991, -1.375, 0xe8e9e2],
  [0, -517.348, 124.172, 3.494, 0x9eabae],
  [1, -514.604, 123.164, 0.352, 0x1c1f22],
  [1, -511.860, 122.155, 0.352, 0x253043],
  [0, -509.116, 121.147, 0.352, 0xe8e9e2],
  [0, -503.629, 119.131, 0.352, 0x1c1f22],
  [1, -489.910, 114.089, 0.352, 0x1c1f22],
  [1, -542.445, 136.074, 3.474, 0x403d3c],
  [1, -536.587, 134.054, 3.474, 0xe8e9e2],
  [1, -527.799, 131.023, 0.332, 0xe8e9e2],
  [0, -524.869, 130.013, 3.474, 0x9eabae],
  [0, -624.619, 77.934, 3.268, 0x822934],
  [0, -622.038, 77.607, 3.268, 0x1c1f22],
  [0, -618.933, 77.130, 3.346, 0xb1b6bc],
  [1, -616.449, 76.615, 3.346, 0xb1b6bc],
  [0, -598.343, 93.834, 4.434, 0xe8e9e2],
  [0, -597.524, 90.970, 4.434, 0x253043],
  [1, -595.888, 85.243, 1.292, 0x403d3c],
  [0, -595.070, 82.379, 4.434, 0x9eabae],
];

export function resurrectionBays() {
  const lots: [number, number, number, number, number, number, Matrix4][][] = [
    [],
    [],
  ];
  for (const [model, x, z, angle, paint] of bays) {
    const { slope, height } = axlePlane(x, z, angle, collegeGrade);
    lots[model].push([x, z, angle, 0.968, paint, height + 0.032, slope]);
  }
  return lots;
}

// Two groups of visitor spaces along Old Post and a third on Westmount.
// Keep this batch separate to preserve the Resurrection vehicle IDs.
export function oldPostBays(): ParkedPose[][] {
  const sedan = [
    [-667.92, -29.153, -0.633, 0x263049],
    [-647.476, -58.532, 0.88, 0x842938],
    [-587.984, -43.376, 2.7, 0x282933],
  ];
  const suv = [
    [-665.596, -27.449, 2.509, 0xe3e2de],
    [-595.339, -46.853, -0.442, 0xd0d0ce],
    [-564.061, -27.807, -0.61, 0x39434d],
  ];
  return [sedan, suv].map((list) =>
    list.map(([x, z, angle, paint]) => [x, z, angle, 0.952, paint, 0.034]),
  );
}

// Leave one side of each paired drive open. Fit the four wheel contacts
// to the hill. The Old Post approaches run beyond the north edge at Y=0.
// prettier-ignore
const drives = [
  [1, -689.686, 52.601, 3.1388, 0xeeeae4],
  [1, -721.545, 52.932, -0.0012, 0xb3b3ad],
  [0, -743.109, -24.090, 3.1458, 0x252b36],
  [1, -776.473, -26.926, 6.2870, 0x22232a],
  [0, -740.547, -51.239, 3.0283, 0x90313a],
  [0, -723.774, 75.771, 3.1464, 0x283747],
  [1, -773.138, 74.359, 3.1374, 0xa4abad],
  [0, -801.579, 75.891, 6.2814, 0xa4a19d],
  [0, -790.186, 74.936, 6.2816, 0xf2eee9],
  [1, -689.607, 115.535, 1.5608, 0x9fa3a4],
  [1, -689.534, 132.126, 1.5611, 0x812934],
  [0, -711.666, 131.986, 1.5557, 0xe7e5df],
  [0, -719.118, 170.566, 4.6986, 0x273b75],
  [0, -674.940, 176.999, 1.1071, 0x737687],
  [0, -809.484, 112.035, 1.5665, 0xbababa],
  [1, -792.439, 165.696, 1.4118, 0x2b3035],
  [1, -808.281, 181.719, -2.6756, 0x40444b],
  [1, -836.656, 150.046, 4.7091, 0x1d2127],
];

export function lionsBays() {
  const lots: [number, number, number, number, number, number, Matrix4][][] = [
    [],
    [],
  ];
  const lawn = (x: number, z: number) => collegeGrade(x, z) ?? 0;
  for (const [model, x, z, angle, paint] of drives) {
    const { slope, height } = axlePlane(x, z, angle, lawn);
    lots[model].push([x, z, angle, 0.955, paint, height + 0.02, slope]);
  }
  return lots;
}

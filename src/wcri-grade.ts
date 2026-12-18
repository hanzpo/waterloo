import { phillipGrade, phillipX } from "./phillip-grade.ts";

// North drive, hill behind the dorms, terraced CCK walk and the steeper
// bank below Clayfield. Each row starts at the back of the public walk.
// NRCan ground returns, in centimetres above the Davis datum. Interpolate
// under the existing buildings and between the retaining walls. The
// first Fenwick survey predates the north wing and the paved courtyard.
const offsets = [
  3.95, 7.4, 11, 18, 26, 34, 41, 49, 55, 62, 69, 77, 84, 91, 98, 105, 111, 116,
  119, 127, 134, 141,
];
// prettier-ignore
const survey = [
  [-251.670, 413, 419, 436, 449, 475, 483, 501, 530, 547, 566, 592, 632, 647, 652, 668, 655, 677, 670, 674, 683, 703, 750],
  [-243.200, 409, 415, 420, 432, 466, 484, 502, 526, 545, 568, 592, 615, 620, 624, 630, 633, 638, 643, 648, 662, 697, 730],
  [-237.130, 416, 421, 420, 430, 463, 491, 511, 536, 558, 585, 605, 616, 625, 632, 640, 645, 648, 649, 651, 655, 691, 782],
  [-233.300, 423, 427, 420, 430, 462, 489, 504, 542, 561, 594, 610, 625, 636, 644, 654, 660, 662, 657, 656, 660, 689, 799],
  [-226.101, 421, 431, 423, 431, 448, 481, 488, 522, 571, 668, 680, 700, 709, 706, 703, 699, 692, 685, 679, 682, 697, 808],
  [-211.840, 420, 431, 437, 439, 459, 513, 552, 579, 660, 714, 727, 728, 735, 739, 747, 758, 750, 742, 731, 726, 748, 818],
  [-209.720, 421, 431, 435, 441, 568, 612, 608, 600, 619, 718, 731, 732, 745, 754, 762, 762, 761, 747, 738, 732, 749, 819],
  [-205.300, 421, 431, 435, 445, 599, 610, 609, 608, 691, 728, 736, 738, 755, 766, 772, 775, 775, 769, 751, 737, 764, 822],
  [-201.370, 421, 430, 433, 445, 607, 607, 606, 611, 724, 729, 739, 743, 760, 777, 780, 788, 790, 776, 763, 756, 776, 830],
  [-196.620, 421, 433, 434, 458, 597, 596, 602, 613, 731, 738, 748, 752, 766, 785, 796, 798, 794, 786, 771, 769, 775, 846],
  [-191.810, 431, 436, 446, 468, 567, 583, 600, 619, 740, 750, 755, 763, 770, 801, 807, 804, 803, 794, 789, 769, 791, 853],
  [-184.760, 439, 441, 451, 462, 519, 563, 599, 614, 741, 746, 751, 766, 772, 800, 808, 804, 803, 793, 781, 764, 787, 866],
  [-178.140, 451, 443, 461, 476, 496, 556, 634, 635, 741, 743, 752, 761, 771, 794, 808, 804, 802, 795, 776, 755, 793, 879],
  [-173.410, 448, 448, 463, 477, 499, 581, 671, 656, 741, 743, 754, 763, 772, 796, 806, 803, 801, 794, 773, 757, 791, 884],
  [-170.040, 446, 451, 463, 477, 516, 568, 672, 667, 651, 667, 745, 766, 773, 796, 804, 802, 798, 792, 771, 762, 792, 894],
  [-164.330, 442, 451, 461, 469, 509, 571, 675, 674, 652, 634, 701, 723, 758, 794, 801, 797, 794, 786, 766, 766, 793, 913],
  [-161.080, 437, 451, 460, 470, 499, 505, 536, 551, 581, 601, 661, 682, 711, 742, 776, 794, 792, 791, 775, 772, 808, 932],
  [-153.760, 437, 449, 456, 477, 481, 485, 494, 513, 532, 558, 634, 625, 701, 733, 762, 789, 798, 797, 806, 787, 831, 983],
  [-145.293, 402, 412, 423, 443, 463, 479, 495, 519, 529, 547, 602, 653, 682, 710, 738, 761, 776, 789, 796, 805, 821, 1016],
  [-140.320, 428, 446, 443, 451, 475, 516, 520, 539, 553, 563, 638, 681, 717, 743, 760, 789, 819, 880, 888, 987, 1018, 1020],
  [-135.516, 497, 517, 526, 565, 611, 647, 649, 644, 650, 669, 699, 735, 771, 797, 812, 823, 857, 927, 976, 1009, 1031, 1045],
  [-129.944, 461, 491, 516, 560, 605, 640, 651, 642, 655, 673, 699, 734, 762, 785, 803, 832, 870, 986, 1008, 1066, 1089, 1045],
  [-122.610, 499, 521, 527, 573, 619, 647, 662, 652, 660, 669, 694, 731, 766, 796, 831, 837, 856, 1014, 1048, 1113, 1139, 1049],
  [-115.095, 541, 597, 607, 627, 646, 661, 671, 679, 688, 699, 731, 784, 804, 816, 845, 829, 840, 951, 1047, 1125, 1152, 1057],
  [-109.470, 556, 610, 607, 628, 640, 662, 671, 680, 692, 706, 747, 806, 831, 843, 839, 810, 842, 972, 1112, 1151, 1183, 1058],
  [-104.590, 524, 567, 562, 614, 653, 659, 671, 682, 696, 712, 734, 818, 849, 865, 833, 814, 852, 953, 1097, 1162, 1192, 1053],
  [-99.270, 458, 491, 517, 610, 637, 652, 662, 682, 694, 716, 735, 845, 853, 865, 837, 834, 863, 957, 1092, 1156, 1191, 1058],
  // The three timber decks step up between these inner banks.
  [-98.418, 472, 505, 521, 609, 636, 614, 612, 617, 633, 642, 682, 692, 833, 841, 837, 836, 863, 957, 1092, 1156, 1191, 1058],
  [-94.318, 507, 519, 556, 596, 619, 608, 613, 621, 635, 644, 681, 694, 837, 843, 841, 844, 868, 955, 1086, 1158, 1186, 1065],
  [-91.020, 505, 518, 543, 593, 619, 607, 612, 621, 638, 645, 681, 695, 839, 844, 837, 840, 862, 961, 1083, 1157, 1184, 1069],
  [-88.676, 487, 519, 541, 601, 632, 611, 606, 620, 634, 642, 683, 694, 853, 861, 834, 832, 861, 959, 1082, 1156, 1182, 1071],
  [-85.244, 473, 523, 530, 609, 655, 673, 677, 681, 693, 722, 736, 809, 864, 873, 827, 819, 845, 954, 1072, 1151, 1186, 1073],
  [-80.030, 567, 608, 612, 635, 648, 676, 683, 691, 694, 709, 732, 785, 822, 863, 827, 811, 843, 953, 1068, 1154, 1186, 1070],
  [-73.440, 580, 637, 627, 637, 655, 676, 683, 686, 692, 704, 729, 768, 833, 851, 836, 828, 858, 959, 1064, 1135, 1146, 1062],
  [-68.113, 512, 549, 587, 630, 659, 686, 684, 680, 688, 679, 684, 709, 741, 783, 832, 839, 862, 972, 1061, 1122, 1131, 1066],
  [-62.078, 505, 524, 543, 597, 641, 657, 650, 653, 656, 660, 671, 697, 732, 773, 818, 849, 869, 971, 1061, 1107, 1108, 1074],
  [-57.750, 462, 495, 535, 595, 644, 655, 635, 648, 656, 665, 674, 694, 728, 771, 820, 856, 891, 976, 1055, 1086, 1090, 1099],
  [-48.246, 485, 490, 504, 532, 592, 653, 677, 696, 732, 752, 820, 822, 859, 877, 894, 920, 919, 993, 1014, 1037, 1080, 1132],
  [-42.180, 444, 457, 479, 522, 619, 704, 763, 780, 812, 834, 849, 850, 853, 867, 889, 909, 926, 941, 948, 953, 951, 1108],
];
// The two flights at the podium start side by side. Drop the bare earth
// only under the descending stair, including the landing at the bottom.
// Retain the survey edge heights and the same station order in every row.
// The concrete nosing carries the upper walk over the first riser.
export const landing = {
  west: 655.257,
  east: 655.407,
  north: -193.928,
  south: -192.606,
  y: 6.014,
};
const cross = [44.028, 44.158, 46.763, 48.655, 48.806];
const rail: [number, boolean][] = [
  [-194.136, false],
  [landing.north, true],
  [landing.south, true],
  [-192.393, false],
];
const rows = survey.slice();
for (const [z] of rail) {
  const i = rows.findIndex(([v]) => v > z),
    north = rows[i - 1],
    south = rows[i];
  const t = (z - north[0]) / (south[0] - north[0]);
  rows.splice(i, 0, [
    z,
    ...north.slice(1).map((v, k) => v + t * (south[k + 1] - v)),
  ]);
}
export const wcriStations = rows.map(([z, ...row]) => {
  const x = phillipX(z);
  const knots = offsets.map((u, i) => {
    const y = row[i] * 0.01;
    return [
      x + u,
      z >= -226.101 && z <= -170.04 && u >= 49 && u <= 105
        ? Math.min(7.309, y)
        : y,
    ];
  });
  // Keep the surveyed lawn outside the level stair aprons. These are
  // the two bracketing stations at the Fenwick garden's south flight,
  // the first Clayfield door, and the low end of the boardwalk.
  if (z === -170.04) {
    knots[9][1] = 6.77;
    knots[10][1] = 7.09;
  }
  if (z === -122.61) knots[18][1] = 10.33;
  // The south gable steps out past the uphill bank. Carry its porch
  // level under the first flight as on the other end of Clayfield.
  if (z === -68.113 || z === -62.078) knots[18][1] = 10.266;
  if (z === -98.418) knots[4][1] = 6.31;
  const down = rail.some(([v, k]) => v === z && k);
  const extras = cross.map((off, i) => {
    let y = knots[6][1] + ((knots[7][1] - knots[6][1]) * (off - 41)) / 8;
    if (z >= -194.136 && z <= -190.9) y = 6.003;
    if (down) {
      // The garage flight runs true east, independent of Phillip's skew.
      if (i === 0) return [landing.west, 6.003];
      if (i === 1) return [landing.east, 5.812];
      if (i === 2) return [658.122, 4.076];
      if (i === 3) y = 4.076;
    }
    return [x + off, y];
  });
  // The terraced timber walk ends against a vertical retaining
  // face. The adjoining brick court must sit above it at both corners.
  const bed = z >= -98.418 && z <= -88.676;
  const body = bed
    ? knots[11][1]
    : knots[10][1] + (knots[11][1] - knots[10][1]) * 0.802;
  if (z >= -104.59 && z <= -85.244) {
    for (const j of [11, 12, 13]) knots[j][1] = Math.min(8.463, knots[j][1]);
    if (bed) {
      knots[11][1] = 8.457;
      knots[12][1] = 8.461;
      knots[13][1] = 8.454;
      // Carry the lower apron beneath the roofed entrance. The upper
      // deck at 11.561 m spans above it on the retaining wall.
      knots[17][1] = 8.686;
    }
  }
  knots.splice(11, 0, [x + 75.416, body]);
  knots.splice(7, 0, ...extras);
  return { z, points: [[x, phillipGrade(z)], ...knots, [832, 0]] };
});
export function wcriGrade(x: number, z: number) {
  if (z < -251.67 || z > -42.18 || x < phillipX(z) || x > 832) return;
  let j = 1;
  while (z > wcriStations[j].z) j++;
  const n = wcriStations[j - 1],
    s = wcriStations[j],
    t = (z - n.z) / (s.z - n.z);
  const at = (i: number) => n.points[i][0] * (1 - t) + s.points[i][0] * t;
  let i = 1;
  while (i < n.points.length - 1 && x > at(i)) i++;
  // Match the mesh's NW to SE diagonal, including the longer taper at
  // the east edge where consecutive rows have different widths.
  const [west, a] = n.points[i - 1],
    [east, b] = n.points[i];
  const [sw, c] = s.points[i - 1],
    [se, d] = s.points[i];
  const diagonal = west * (1 - t) + se * t;
  return x < diagonal
    ? a * (1 - t) + c * t + ((d - c) * (x - at(i - 1))) / (se - sw)
    : a * (1 - t) + d * t + ((b - a) * (x - diagonal)) / (east - west);
}

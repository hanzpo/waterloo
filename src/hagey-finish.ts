import type { WebGLProgramParametersWithUniforms } from "three";
import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { DoubleSide } from "three";
import { canvas } from "./build.ts";

// The room names, cafés and wayfinding share the UVs on their own
// fascia, case or monitor. Each rectangle here is a 384 × 128 cell.
// Streaming a building out releases the canvas behind each map.
let graphics: CanvasTexture, entrance: CanvasTexture, lounge: CanvasTexture;
function signage() {
  const image = canvas(1536, 896, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.save();
    function tile(i: number, colour: string) {
      g.restore();
      g.save();
      g.translate((i % 4) * 384, Math.floor(i / 4) * 128);
      g.fillStyle = colour;
      g.fillRect(0, 0, 384, 128);
    }
    function text(
      label: string,
      x: number,
      y: number,
      size: number,
      width: number,
      colour = "#fffbef",
      style = "bold",
    ) {
      g.fillStyle = colour;
      g.font = style + " " + size + "px Arial";
      g.fillText(label, x, y, width);
    }
    const gold = "#ffcb34",
      ink = "#202328";
    tile(0, "#f4ebd9");
    text("LIQUID", 85, 44, 54, 140, "#59273c", "italic bold");
    text("A S S E T S", 85, 90, 24, 126, "#59273c");
    text("SMART FOOD. FAIR TRADE.", 265, 68, 32, 202, "#598445");
    [
      ["Espresso", "Americano", "Caffè latte", "Macchiato", "Cappuccino"],
      ["Brewed fresh", "Dark roast", "Medium roast", "Decaf", "Iced coffee"],
      ["Tea & more", "Earl Grey", "English breakfast", "Chai", "Hot chocolate"],
      ["H³ Café", "Coffee", "Mocha", "Tea", "Iced latte"],
    ].forEach(([label, ...lines], i) => {
      tile(i === 3 ? 11 : i + 1, "#35241e");
      text(label, 192, 23, 30, 354, "#ffebcd", "italic bold");
      lines.forEach((name, j) => {
        text(name, 192, 51 + 18 * j, 16, 340, "#fff8ed", "normal");
      });
    });
    for (const i of [4, 5]) {
      tile(i, ink);
      g.fillStyle = "#59385a";
      g.fillRect(8, 8, 368, 112);
      for (let j = 0; j < 3; j++) {
        g.fillStyle = ["#eed78a", gold, "#e69042"][j];
        g.fillRect(250 + j * 12, 8 + j * 6, 126 - j * 12, 6);
      }
      text("WATERLOO", 77, 25, 18, 113);
      text(
        i === 4 ? "SCHOOL OF ACCOUNTING AND FINANCE" : "CPA STUDENT LOUNGE",
        192,
        63,
        21,
        344,
      );
      text(
        i === 4 ? "Don Craig Atrium" : "Study spaces     •     HH 2102",
        192,
        91,
        20,
        320,
        gold,
      );
    }
    tile(10, "#e0bd7c");
    text("Hagey Hall Hub", 153, 69, 45, 241, "#9b4a0d");
    text("H", 312, 72, 111, 74, "#c83b14");
    text("3", 353, 37, 57, 35, "#a04709");
    text("CAFÉ", 345, 80, 25, 60, "#652c06");
    (
      [
        [6, "CPA Student Lounge", "HH 2102"],
        [7, "HH 1101", "CPA Lecture Theatre"],
        [
          8,
          "CPA Lecture Theatre    •    1101  →",
          "Atrium     •     Student Lounge     ↓",
        ],
        [9, "SCHOOL OF ACCOUNTING AND FINANCE", "HAGEY HALL"],
        [12, "Studio 180", "THEATRES AT WATERLOO"],
        [13, "Project Cube", "HH 2034"],
        [14, "Study Deck", "HH 3042     •     Quiet study"],
        [15, "HAGEY  HALL"],
        [16, "Finance and Data Analytics Lab", "HH 280"],
        [17, "HH 178"],
        [18, "HUMANITIES   THEATRE"],
        [19, "BOX  OFFICE"],
        [20, "SCHOOL OF ACCOUNTING AND FINANCE"],
        [21, "Founders Hall", "HH 1042"],
        [23, "HUMANITIES THEATRE", "Orchestra    •    Balcony"],
      ] as [number, string, string?][]
    ).forEach(([i, title, detail]) => {
      tile(i, ink);
      text(title, 192, detail ? 45 : 68, detail ? 47 : 80, 350);
      if (detail) text(detail, 192, 94, 28, 342, gold);
    });
    // HH 280 has paired silver displays and the instructor mirrors a
    // presentation to the wall screens. The chart is illustrative.
    // Back of each silver-edged display. The mount sits just below
    // the stamped roundel and the vent slots run along the lower case.
    tile(22, "#a4a6a7");
    const shell = g.createLinearGradient(0, 0, 0, 128);
    shell.addColorStop(0, "#4b4c50");
    shell.addColorStop(0.54, "#1d1c21");
    shell.addColorStop(1, "#2a2b30");
    g.fillStyle = shell;
    g.fillRect(4, 3, 376, 122);
    g.strokeStyle = "#ababac";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(192, 27, 16, 9, 0, 0, Math.PI * 2);
    g.stroke();
    text("D E L L", 192, 27, 6, 26, "#d4d5d6");
    g.fillStyle = "#111115";
    for (let i = 17; i < 377; i += 5) g.fillRect(i, 110, 3, 7);
    tile(24, ink);
    g.fillStyle = "#d39323";
    g.fillRect(9, 6, 366, 116);
    text("WATERLOO", 300, 27, 19, 135, ink);
    g.beginPath();
    g.moveTo(19, 78);
    g.bezierCurveTo(185, 109, 233, 37, 366, 96);
    g.lineWidth = 2;
    g.strokeStyle = "#f4d699";
    g.stroke();
    tile(25, ink);
    g.fillStyle = "#eceff1";
    g.fillRect(48, 7, 286, 113);
    text("Portfolio allocation", 160, 21, 14, 206, ink);
    const series = ["#659384", "#7c4378", "#a33c26", "#ccae3a", "#4a6688"];
    for (let j = 0; j < series.length; j++) {
      g.fillStyle = series[j];
      g.beginPath();
      g.moveTo(268, 65);
      g.arc(268, 65, 44, j * 1.257, (j + 1) * 1.257);
      g.fill();
      g.fillRect(82, 41 + j * 14, 114 - 14 * j, 7);
    }
    tile(26, "#131318");
    // Full-size keyboard with a separate arrow cluster and number pad.
    for (let row = 0; row < 6; row++) {
      let x = 9;
      for (let i = 0; i < 22; i++) {
        const y = 6 + row * 20;
        const width = row === 5 && i === 3 ? 99 : 14;
        if (
          row < 3 ||
          i < 15 ||
          i > 17 ||
          row === 5 ||
          (row === 4 && i === 16)
        ) {
          g.fillStyle = "#525156";
          g.fillRect(x, y, width, 16);
          g.fillStyle = "#2c2e31";
          g.fillRect(x + 1, y + 2, width - 2, 14);
          if (width === 14) {
            g.fillStyle = "#b7b6b3";
            g.fillRect(x + 3, y + 3, 4, 4);
          }
        }
        if (width === 99) i += 5;
        x += width + 3;
      }
    }
    tile(27, "#101013");
    g.fillStyle = "#16161a";
    g.fillRect(8, 5, 368, 118);

    g.restore();
  });
  image.flipY = false;
  return image;
}

// Four white vinyl letters span several panes of the tall north wall.
// Let the unprinted areas of the glass retain their own reflections.
function arts() {
  const image = canvas(256, 512, (g) => {
    g.fillStyle = "black";
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = "white";
    g.font = "normal 206px Arial";
    for (const [letter, x, y] of [
      ["A", 20, 172],
      ["R", 109, 245],
      ["T", 17, 319],
      ["S", 113, 393],
    ] as [string, number, number][])
      g.fillText(letter, x, y, 119);
  });
  image.flipY = false;
  return image;
}

// The CPA mark occupies one pane next to the west lounge entrance.
// Keep the space between the letters as clear as the rest of the glass.
function cpa() {
  const image = canvas(384, 160, (g) => {
    g.fillStyle = "#315caa";
    g.font = "bold 83px Arial";
    g.fillText("CPA", 57, 112, 139);
    g.font = "bold 15px Arial";
    ["CHARTERED", "PROFESSIONAL", "ACCOUNTANTS", "ONTARIO"].forEach((word, i) =>
      g.fillText(word, 215, 63 + i * 19, 156),
    );
    for (let i = -3; i <= 3; i++) {
      for (let j = Math.abs(i) - 3; j <= 3 - Math.abs(i); j++) {
        g.fillStyle = j < 0 ? "#4aa799" : "#3668bd";
        g.fillRect(37 + i * 9, 58 + j * 9, 7, 7);
      }
    }
  });
  image.flipY = false;
  return image;
}
function cpaMark(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `vec4 ink = texture2D(map, vMapUv);
     diffuseColor = mix(diffuseColor, vec4(ink.rgb,.974),ink.a);`,
  );
}

function print(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `float ink = texture2D(map, vMapUv).r;
     diffuseColor = mix(diffuseColor, vec4(.985,.988,1.,.965),ink);`,
  );
}

// Alternate the grain direction in the square carpet tiles on the
// Study Deck. The Project Cube uses a warmer palette of the same tiles.
function weave(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `vec2 tile = vMapUv * 1.62;
     vec2 cell = floor(tile);
     float k = mod(dot(cell,vec2(23.,31.)) + mod(cell.y * cell.x, 11.), 19.);
     vec2 grain = mod(k,2.) < 1. ? tile.xy : tile.yx;
     float stripe = sin(51. * grain.x + sin(8.*grain.x));
     stripe *= 1.-smoothstep(.02,.14,fwidth(tile.x) + fwidth(tile.y));
     vec3 fibre = vec3(1. + .13*stripe);
     #ifdef FINANCE_LAB
       float gold = step(.36,fract(3. * tile.x + .17*k));
       fibre *= mix(vec3(.76,.71,.56), vec3(1.25,1.01,.047), max(.9 * gold, step(12., k)));
     #elif defined(PROJECT_CUBE)
       fibre *= k < 5. ? vec3(.96,.22,.162) : k < 11. ? vec3(1.19,.52,.27) : vec3(1.26,.84,.387);
     #else
       fibre *= k < 4. ? vec3(.52,.52,.53) : k < 9. ? vec3(1.09,.898,.505) :
                k < 14. ? vec3(.557,.809,.986) : vec3(1.023,1.004,.965);
     #endif
     diffuseColor.rgb *= texture2D(map,grain).rgb * fibre;`,
  );
}

// Profiles run horizontally around the Don Craig Atrium and the CPA
// lecture theatre. Fade a groove out once it is smaller than one pixel.
function battens(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `diffuseColor *= texture2D(map,vMapUv.yx * vec2(.441,.931));
    float pitch = vMapUv.y * 29.46;
    float f = max(.001, fwidth(pitch));
    float d = fract(pitch + .5) - .5;
    float shadow = 1. - smoothstep(.049 - f*.53, .117 + f*.53, abs(d));
    float lip = 1. - smoothstep(0.,.091 + f*.47,abs(d-.157));
    float profile = mix(.901, 1. - .746*shadow + .263*lip, 1.-smoothstep(.24,.95,f));
    diffuseColor.rgb = profile * (diffuseColor.rgb + vec3(.158,.103,.038));`,
  );
}

// A few millimetres of light mortar pick out the ribbed grey block at
// the lecture entrances. Keep the surrounding red brick independent.
function blockwork(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `#include <map_fragment>
    vec2 joint = vMapUv * vec2(3.865,15.46);
    vec2 fw = max(vec2(.00001), fwidth(joint));
    joint.x += .5 * mod(floor(joint.y),2.);
    vec2 distanceToEdge = abs(fract(joint+.5)-.5);
    vec2 line = 1. - smoothstep(vec2(.003,.011)-fw*.49,vec2(.011,.042)+fw*.49,distanceToEdge);
    line *= min(vec2(1.),vec2(.014,.052)/fw);
    diffuseColor.rgb *= .872 + .038 * mod(floor(joint.y),6.);
    diffuseColor.rgb += vec3(.067,.061,.056) * max(.43*line.x,line.y);`,
  );
}

// Large pale tiles continue from the Hub floor up the Studio wall.
function limestone(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `#include <map_fragment>
     vec2 grid = vMapUv * 2.222;
     vec2 fw = max(vec2(.0001), fwidth(grid));
     vec2 seam = 1. - smoothstep(vec2(.001) - fw * .55, vec2(.006) + fw * .55, abs(fract(grid + .5) - .5));
     float tint = mod(2.*floor(grid.x) + 3.*floor(grid.y), 7.) * .011;
     diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.562,.533,.482),.46) * (1.035 - tint - .21*max(seam.x,seam.y));`,
  );
}

// On the task chairs a single bent surface rolls over the top rail.
// The small holes fade before their edges would alias in the gallery.
function webbing(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `vec2 thread = vMapUv * vec2(87., 111.);
     vec2 d = abs(fract(thread)-.5);
     float nearSeat = 1. - smoothstep(.29, .98, max(fwidth(thread.x), fwidth(thread.y)));
     float weave = 1. - .44 * nearSeat * step(.28, min(d.x,d.y));
     diffuseColor.rgb *= weave;`,
  );
}

function perforations(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `vec2 grid = vMapUv * vec2(15., 7.);
     vec2 p = abs(fract(grid)-.5);
     float hole = max(p.x, p.y);
     float edge = max(fwidth(grid.x),fwidth(grid.y));
     float fade = 1. - smoothstep(.33, .9, edge);
     float rim = 1. - smoothstep(.073, .135 + edge*.48, hole);
     diffuseColor.rgb *= 1. - .86 * rim * fade;`,
  );
}

export function finishHagey(
  o: SceneMesh,
  name: string,
  t: Record<string, MeshStandardMaterial>,
) {
  // Interior colours share five batches. A distant mesh uses the
  // average swatch, while the close model carries each vertex colour.
  if (o.geometry.attributes.color) o.material.color.setHex(0xffffff);
  if (name === "Hagey • sling" || name === "Hagey • moulded shells") {
    o.material.side = DoubleSide;
    o.material.map = t.pebbled.map;
    o.material.onBeforeCompile = name.endsWith("sling")
      ? webbing
      : perforations;
  } else if (name === "Hagey • campus graphics") {
    if (!graphics?.image) graphics = signage();
    o.material.map = graphics;
    o.material.color.setHex(0xffffff);
  } else if (name === "Hagey • ventilation") {
    o.material = t.zinc.clone();
    o.material.color.setRGB(1.42, 1.55, 1.78);
    o.material.map = t.pebbled.map;
    o.material.onBeforeCompile = battens;
  } else if (name === "Hagey • Arts curtain") {
    o.material = t.atrium.clone();
    if (!entrance?.image) entrance = arts();
    o.material.map = entrance;
    o.material.metalness = 0.24;
    o.material.envMapIntensity = 0.81;
    o.material.onBeforeCompile = print;
  } else if (name === "Hagey • pale stone") {
    o.material = t.pebbled.clone();
    o.material.color.setRGB(5.1, 5.08, 5.07);
    o.material.normalScale.setScalar(0.074);
    o.material.roughness = 0.422;
    o.material.onBeforeCompile = limestone;
  } else if (name === "Hagey • taupe carpet") {
    o.material = t.broadloom.clone();
    o.material.color.setRGB(0.71, 0.598, 0.499);
  } else if (
    name === "Hagey • rose shade" ||
    name === "Hagey • green shade" ||
    name === "Hagey • blue shade"
  ) {
    o.material.emissive.copy(o.material.color);
    o.material.emissiveIntensity = 0.79;
    o.material.roughness = 0.33;
  } else if (
    name === "Hagey • Finance tiles" ||
    name === "Hagey • Deck tiles" ||
    name === "Hagey • Cube tiles"
  ) {
    o.material = t.broadloom.clone();
    if (name === "Hagey • Finance tiles")
      o.material.defines = { FINANCE_LAB: 1 };
    if (name === "Hagey • Cube tiles") o.material.defines = { PROJECT_CUBE: 1 };
    o.material.color.setRGB(1.1, 1.1, 1.1);
    o.material.onBeforeCompile = weave;
  } else if (name === "Engineering • ash") {
    o.material.color.setRGB(2.641, 2.584, 2.06);
  } else if (
    name === "Hagey • clear partition" ||
    name === "Hagey • CPA glass"
  ) {
    o.material = t.insideGlass.clone();
    if (name === "Hagey • CPA glass") {
      if (!lounge?.image) lounge = cpa();
      o.material.map = lounge;
      o.material.onBeforeCompile = cpaMark;
    }
    o.material.color.set(0xb0c1bd);
    o.material.opacity = 0.163;
    o.material.envMapIntensity = 0.43;
  } else if (name === "Hagey • oak slats") {
    o.material = t.wood.clone();
    o.material.color.setRGB(2.567, 2.011, 1.612);
    o.material.normalScale.setScalar(0.12);
    o.material.onBeforeCompile = battens;
  } else if (
    name === "Hagey • charcoal brick" ||
    name === "Hagey • ivory block"
  ) {
    o.material = t.pebbled.clone();
    o.material.normalScale.setScalar(0.123);
    if (name === "Hagey • ivory block")
      o.material.color.setRGB(3.928, 3.966, 3.946);
    else o.material.color.setRGB(1.013, 0.953, 0.96);
    o.material.onBeforeCompile = blockwork;
  } else if (name === "Hagey • lobby terrazzo") {
    o.material = t.terrazzo.clone();
    o.material.color.setRGB(0.648, 0.613, 0.587);
    o.material.normalScale.setScalar(0.062);
    o.material.roughness = 0.268;
  } else if (name === "Hagey • charcoal" || name === "Davis broadloom") {
    o.material = t.broadloom.clone();
    if (name === "Hagey • charcoal")
      o.material.color.setRGB(0.139, 0.15, 0.156);
    else o.material.color.setRGB(0.209, 0.162, 0.157);
  }
}

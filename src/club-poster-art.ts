const ivory = "#f4efdb";

function poster(ctx: CanvasRenderingContext2D, colours: string[]) {
  const [ink, accent, bright] = colours;
  function slab(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  function disc(x: number, y: number, r: number, c: string) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function type(word: string, x: number, y: number, size: number, c: string) {
    ctx.fillStyle = c;
    ctx.font = "bold " + size + "px Arial";
    ctx.fillText(word, x, y, 320);
  }
  return { ctx, ink, accent, bright, slab, disc, type };
}
type Art = ReturnType<typeof poster>;

function darkMatter({ ctx, accent, bright, disc }: Art) {
  // Spiralling knots and fine rings on the physics journal cover.
  for (let i = 0; i < 183; i++) {
    const u = i * 2.399,
      r = 11 * Math.sqrt(i);
    disc(r * Math.cos(u), r * Math.sin(u), i % 13 === 1 ? 1.79 : 0.84, ivory);
  }
  ctx.rotate(-0.42);
  ctx.scale(1, 0.651);
  for (let arm = 0; arm < 3; arm++) {
    ctx.rotate((2 * Math.PI) / 3);
    for (let i = 0; i < 297; i++) {
      const a = i / 75,
        r = 17 + 0.481 * i;
      disc(
        r * Math.cos(a),
        r * Math.sin(a),
        4.964 - 0.014 * i,
        arm === 0 ? bright : accent,
      );
    }
  }
  disc(0, 0, 17, ivory);
}

function butterfly({ ctx, ink, accent, bright, disc }: Art) {
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(35, 104, 134, 129, 128, 82);
      ctx.bezierCurveTo(120, 33, 48, 2, 0, 0);
      ctx.fillStyle = side < 0 ? bright : accent;
      ctx.fill();
      for (let i = 0; i < 8; i++)
        disc(35 + i * 10, 24 + i * 8, 5 + i * 0.77, ink);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(1, -24);
    ctx.quadraticCurveTo(2, -57, 31, -76);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 10; i++) disc(0, i * 8 - 28, 9 - i * 0.422, ivory);
}

function lattice({ ctx, bright, disc }: Art) {
  ctx.rotate(-0.16);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++) {
      const x = i * 34 - 142 + (j % 2) * 17,
        y = j * 31 - 92;
      for (const [a, b] of [
        [34, 0],
        [17, 31],
        [-17, 31],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + a, y + b);
        ctx.stroke();
      }
    }
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++)
      disc(
        i * 34 - 142 + (j % 2) * 17,
        j * 31 - 92,
        8,
        (i + j) % 3 ? ivory : bright,
      );
}

function skyline({ ctx, accent, bright, disc, slab }: Art) {
  ctx.rotate(-0.18);
  for (let i = 0; i < 9; i++) {
    const h = 33 + ((i * i * 3 + 18 * i) % 171);
    slab(i * 31 - 133, 94 - h, 21, h, i % 3 === 2 ? bright : accent);
    disc(i * 31 - 122, 80 - h, 6, ivory);
  }
}

function cells({ ink, accent, bright, disc }: Art) {
  for (let i = 0; i < 28; i++) {
    const angle = i * 2.398,
      r = 24 * Math.sqrt(i),
      x = r * Math.cos(angle),
      y = r * Math.sin(angle);
    disc(x, y, 23, i % 3 ? bright : accent);
    disc(x, y, 20, ink);
    disc(x + 4, y - 3, 11, i % 3 ? accent : ivory);
  }
}

function heartbeat({ ctx, accent, bright, disc }: Art) {
  for (let i = 0; i < 54; i++) {
    const a = (i * Math.PI) / 27;
    const x = 96 * Math.sin(a) ** 3,
      y =
        -6 *
        (13 * Math.cos(a) -
          5 * Math.cos(2 * a) -
          2 * Math.cos(3 * a) -
          Math.cos(4 * a));
    disc(x, y, 6, i % 2 ? accent : bright);
  }
  ctx.strokeStyle = ivory;
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (const [x, y] of [
    [-146, 0],
    [-46, 0],
    [-32, -22],
    [-16, 26],
    [4, -45],
    [22, 15],
    [36, 0],
    [146, 0],
  ])
    ctx.lineTo(x, y);
  ctx.stroke();
}

function pinwheel({ ctx, accent, bright, disc }: Art) {
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 === 0 ? bright : accent;
    ctx.fillRect(-13, -112, 26, 68);
  }
  disc(0, 0, 31, ivory);
}

interface Club {
  colours: [ink: string, accent: string, bright: string];
  name: [string, string];
  art: (art: Art) => void;
}
// Original artwork sized for the slim black frames in the club rooms.
const papers: Record<string, Club> = {
  1023: {
    colours: ["#073951", "#5bd5ce", "#ffdb6d"],
    name: ["SCIENCE", "SOCIETY"],
    art: pinwheel,
  },
  1028: {
    colours: ["#201f43", "#78d5e0", "#ff9075"],
    name: ["MATERIALS &", "NANOSCIENCES"],
    art: lattice,
  },
  1029: {
    colours: ["#0d4336", "#b5dd82", "#f9c159"],
    name: ["BIOLOGY", "UNDERGRADS"],
    art: butterfly,
  },
  1032: {
    colours: ["#173059", "#8bd8e6", "#f2a688"],
    name: ["SCIENCE &", "BUSINESS"],
    art: skyline,
  },
  1036: {
    colours: ["#141538", "#a39ae8", "#f4d194"],
    name: ["DARK", "MATTER"],
    art: darkMatter,
  },
  1037: {
    colours: ["#55234f", "#86d4c0", "#f8aca4"],
    name: ["BIOCHEM", "STUDENTS"],
    art: cells,
  },
  1042: {
    colours: ["#5a1d35", "#ff9e89", "#ffcf90"],
    name: ["BIOMEDICAL", "SCIENCE"],
    art: heartbeat,
  },
};

export function clubPoster(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  number: string,
) {
  const { colours, name, art } = papers[number];
  const pen = poster(ctx, colours),
    { ink, accent, bright, slab, type } = pen;
  ctx.save();
  ctx.scale(width / 360, height / 510);
  slab(0, 0, 360, 510, ink);
  slab(19, 17, 322, 2, ivory);
  type("WATERLOO", 20, 42, 17, ivory);
  type("STC    " + number, 237, 42, 17, ivory);
  ctx.save();
  ctx.beginPath();
  ctx.rect(19, 59, 322, 264);
  ctx.clip();
  ctx.translate(180, 191);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  art(pen);
  ctx.restore();
  slab(19, 341, 322, 2, accent);
  type(name[0], 19, 409, 54, ivory);
  type(name[1], 19, 468, 54, bright);
  slab(19, 488, 322, 3, ivory);
  ctx.restore();
}

export const posterColours = (number: string) => papers[number].colours;

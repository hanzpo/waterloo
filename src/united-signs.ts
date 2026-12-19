// White letters mounted directly on the masonry beneath a blue U.
function unitedLetters(g: CanvasRenderingContext2D, w: number, h: number) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = "#201812";
  g.shadowOffsetX = w * 0.007;
  g.shadowOffsetY = h * 0.012;
  g.shadowBlur = w * 0.012;
  g.fillStyle = "#f5f2ea";
  g.font = "900 " + w * 0.268 + "px Arial";
  g.fillText("UNITED", w / 2, 0.69 * h, w * 0.98);
  g.font = "900 " + w * 0.225 + "px Arial";
  g.fillText("COLLEGE", w / 2, 0.9 * h, w * 0.98);
  g.beginPath();
  g.moveTo(w * 0.343, 0.036 * h);
  g.lineTo(w * 0.343, 0.268 * h);
  g.bezierCurveTo(
    w * 0.343,
    h * 0.471,
    w * 0.657,
    h * 0.471,
    w * 0.657,
    h * 0.268,
  );
  g.lineTo(w * 0.657, 0.036 * h);
  g.strokeStyle = "#f9f7ed";
  g.lineWidth = w * 0.175;
  g.stroke();
  g.shadowColor = "transparent";
  g.strokeStyle = "#0282bb";
  g.lineWidth = w * 0.131;
  g.stroke();
  g.strokeStyle = "#1c507a";
  g.lineWidth = w * 0.065;
  g.stroke();
}

// Chalk and block lettering at the through passage outside the servery.
// Draw into the sign texture once, including the little harvest illustration.
function harvest(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  bg: string,
) {
  g.save();
  g.scale(w / 512, h / 300);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 300);
  g.font = "900 49px Arial";
  g.fillStyle = "#74bd6b";
  g.fillText("THE STORY OF", 24, 70, 319);
  g.font = "900 73px Arial";
  g.fillStyle = "#c4db57";
  g.fillText("OUR FOOD", 21, 134, 320);
  g.font = "italic 17px Georgia";
  g.fillStyle = "#fffbdf";
  g.fillText("From the fields of Ontario to your plate", 27, 165, 306);
  g.lineCap = "round";
  g.lineWidth = 1.7;
  g.strokeStyle = "#f8e4bead";
  g.beginPath();
  g.moveTo(25, 175);
  g.quadraticCurveTo(137, 179, 332, 174);
  g.moveTo(13, 247);
  g.bezierCurveTo(161, 196, 256, 300, 500, 227);
  g.moveTo(22, 203);
  g.bezierCurveTo(187, 271, 316, 199, 500, 277);
  g.stroke();
  for (const [x, y, name] of [
    [97, 231, "St. Jacobs"],
    [241, 242, "Waterloo"],
    [381, 232, "Guelph"],
  ] satisfies [number, number, string][]) {
    g.fillStyle = "#a8ce5c";
    g.beginPath();
    g.arc(x, y, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f3e5cd";
    g.fillText(name, x - 30, y - 13);
  }
  for (const [x, y, angle] of [
    [388, 72, -0.19],
    [447, 89, 0.13],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    for (let i = -2; i <= 2; i++) {
      g.save();
      g.rotate(i * 0.31);
      g.fillStyle = i % 2 ? "#72a544" : "#509448";
      g.beginPath();
      g.moveTo(0, 5);
      g.bezierCurveTo(-14, -21, -9, -45, 3, -56);
      g.quadraticCurveTo(14, -36, 0, 5);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#df802b";
    g.beginPath();
    g.moveTo(0, 113);
    g.bezierCurveTo(-11, 83, -22, 33, -21, 10);
    g.bezierCurveTo(-21, -6, 23, -6, 20, 12);
    g.quadraticCurveTo(18, 55, 0, 113);
    g.fill();
    for (let i = 0; i < 5; i++) {
      const dx = (i % 2 ? 1 : -1) * (18 - 2 * i);
      g.beginPath();
      g.moveTo(dx, 12 + i * 15);
      g.lineTo(dx * 0.27, 14 + i * 15);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

export function unitedSign(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  bg: string,
) {
  if (text === "UNITED|COLLEGE" && bg === "transparent") unitedLetters(g, w, h);
  else if (text === "THE STORY OF|OUR FOOD") harvest(g, w, h, bg);
  else return false;
  return true;
}

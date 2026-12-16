// The stick appears under the thumb. Its centre is where the touch began.
export function bindStick(
  zone: HTMLElement,
  value: { x: number; y: number; run: boolean },
) {
  const base = zone.firstElementChild!,
    knob = base.firstElementChild;
  let owner: number | null = null,
    x = 0,
    y = 0;
  function update(e: PointerEvent) {
    if (owner !== e.pointerId) return;
    const dx = e.clientX - x,
      dy = e.clientY - y,
      travel = (base as HTMLElement).offsetWidth * 0.36,
      length = Math.hypot(dx, dy),
      fraction = Math.min(1, length / travel);
    const nx = dx / (length || 1),
      ny = dy / (length || 1);
    const amount = Math.max(0, (fraction - 0.14) / 0.86);
    value.x = nx * amount;
    value.y = -ny * amount;
    value.run = length > travel * 1.6;
    base.classList.toggle("run", value.run);
    (knob as HTMLElement).style.transform =
      "translate3d(" +
      nx * travel * fraction +
      "px," +
      ny * travel * fraction +
      "px,0)";
  }
  function reset(e?: PointerEvent) {
    if (e && e.pointerId !== owner) return;
    const previous = owner;
    owner = null;
    if (previous !== null && zone.hasPointerCapture(previous))
      zone.releasePointerCapture(previous);
    zone.classList.remove("active");
    base.classList.remove("run");
    value.x = value.y = 0;
    value.run = false;
    (knob as HTMLElement).style.transform = "";
  }
  zone.onpointerdown = (e: PointerEvent) => {
    if (owner !== null) return;
    e.preventDefault();
    owner = e.pointerId;
    zone.setPointerCapture(owner);
    const r = zone.getBoundingClientRect();
    x = e.clientX;
    y = e.clientY;
    (base as HTMLElement).style.left = x - r.left + "px";
    (base as HTMLElement).style.top = y - r.top + "px";
    zone.classList.add("active");
    update(e);
  };
  zone.onpointermove = update;
  zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = reset;
  return reset;
}

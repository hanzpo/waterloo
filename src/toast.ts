import { $, plain } from "./page.ts";

let timer: ReturnType<typeof setTimeout>;

export const hideToast = () => ($("toast").style.opacity = "0");

export function notify(msg: string, time = 2450) {
  clearTimeout(timer);
  $("toast").textContent = plain(msg);
  $("toast").style.opacity = "1";
  timer = setTimeout(hideToast, time);
}

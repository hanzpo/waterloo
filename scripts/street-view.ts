// Paste an expanded Google Maps share link. Only read the camera and public
// preview link supplied by Maps. Never put downloaded imagery in public/.
import { pathToFileURL } from "node:url";
export function streetView(link: string) {
  const u = new URL(link);
  if (
    u.protocol !== "https:" ||
    !["www.google.com", "maps.google.com", "www.google.ca"].includes(u.hostname)
  )
    throw Error("Use an expanded Google Maps URL");
  const camera = u.pathname.match(
    /@(-?[\d.]+),(-?[\d.]+),3a,([\d.]+)y,([\d.]+)h,([\d.]+)t/,
  );
  if (!camera)
    throw Error("Open a panorama first, then copy the address bar link.");
  const [, lat, lon, fov, heading, tilt] = camera.map(Number);
  const id = u.pathname.match(/!1s([^!]+)/)?.[1];
  const preview = u.pathname.match(/!6s([^!]+)/)?.[1];
  const thumb = preview && new URL(decodeURIComponent(preview));
  const east = (lon + 80.544) * 80930,
    south = (43.471 - lat) * 111120;
  const q = new URLSearchParams({
    api: 1,
    map_action: "pano",
    viewpoint: [lat, lon],
    heading,
    pitch: tilt - 90,
    fov,
  } as unknown as Record<string, string>);
  if (id) q.set("pano", decodeURIComponent(id));
  return {
    x: (2 * east - south) / Math.sqrt(5),
    z: (east + 2 * south) / Math.sqrt(5),
    yaw: -Math.atan2(1, 2) - (heading * Math.PI) / 180,
    pitch: ((90 - tilt) * Math.PI) / 180,
    fov,
    panorama: "https://www.google.com/maps/@?" + q,
    preview:
      (thumb! as URL)?.origin ===
        "https://streetviewpixels-pa.clients6.google.com" &&
      (thumb as URL).pathname === "/v1/thumbnail" &&
      (thumb as URL).searchParams.get("panoid") === id
        ? (thumb as URL).href
        : null,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(streetView(process.argv[2]));

// Only changed assets get a new cache entry. Keep the local server's URLs
// stable while editing a .blend and exporting new revisions to public/.
const built =
  typeof __GAME_REVISIONS__ === "undefined" ? {} : __GAME_REVISIONS__;
export function asset(path: string, versions = built) {
  return versions[path] ? path + "?v=" + versions[path] : path;
}

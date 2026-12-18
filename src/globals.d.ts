declare const __GAME_REVISIONS__: Record<string, string>;

declare var debugGame: import("./debug-game.ts").DebugGame;

interface Window {
  debugGame: import("./debug-game.ts").DebugGame;
  stats?: import("./debug-game.ts").FrameStats;
  contextLosses: number;
}

interface Navigator {
  standalone?: boolean;
}

interface Performance {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

declare module "three/addons/libs/meshopt_simplifier.module.js" {
  export { MeshoptSimplifier } from "meshoptimizer";
}

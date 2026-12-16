declare const __GAME_REVISIONS__: Record<string, string>;

declare var debugGame: any;

interface Window {
  debugGame?: any;
  stats?: any;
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
  export const MeshoptSimplifier: any;
}

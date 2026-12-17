declare module "cloudflare:workers" {
  type State = import("./env.ts").State;

  export abstract class DurableObject<Env = import("./env.ts").Env> {
    ctx: State;
    env: Env;
    constructor(ctx: State, env: Env);
  }
}

declare class WebSocketPair {
  0: WebSocket;
  1: import("./env.ts").Socket;
}

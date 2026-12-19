import type {
  DurableObjectState,
  ExecutionContext,
  WebSocket,
} from "@cloudflare/workers-types";
import type { Admin, CampusRoom, Profile } from "./index.ts";

export interface Env {
  DEV_EMAIL?: string;
  CHEAT?: string;
}

type Remote<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<Awaited<R>>
    : never;
};

interface Namespace<T> {
  getByName(name: string): Remote<T>;
}

interface Exports {
  Admin: Namespace<Admin>;
  CampusRoom: Namespace<CampusRoom>;
  Profile: Namespace<Profile>;
}

export type Context = Omit<ExecutionContext, "exports"> & { exports: Exports };
export type State = Omit<DurableObjectState, "exports"> & { exports: Exports };
export type Socket = WebSocket;
export type ServerRequest = Request & { cf?: { colo?: string } };

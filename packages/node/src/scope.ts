// The seam between OpenVoid and Void's runtime.
//
// Void resolves bindings (env.DB, env.KV, ...) and request-scoped resources from AsyncLocalStorage
// stores that it keeps on globalThis, so every copy of Void's runtime (the bundled one, the dev
// server's module runner) sees the same request. Void's own withRuntimeEnv() opens both stores for
// a request. Calling it, rather than writing the stores under their registered symbols, keeps the
// seam intact when Void changes a store's key or shape: Void 1.18 moved the request scope from
// Symbol.for('void.runtimeRequestScope.v1') to a v3 scope that also tracks background work.
// test/void-contract.test.ts fails if a Void release changes this seam.
import { withRuntimeEnv } from 'void/_env';

/** Run fn with `env` as Void's runtime env, inside a Void request scope. */
export function runWithEnv<T>(env: object, fn: () => T): T {
  return withRuntimeEnv(env, fn);
}

/**
 * Make `env` the fallback for code that runs outside a request (startup hooks, timers).
 * Void reads globalThis.__env__ when no request env is active.
 */
export function setGlobalEnv(env: object): void {
  (globalThis as { __env__?: object }).__env__ = env;
}

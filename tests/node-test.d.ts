declare module 'node:test' {
  export function test(name: string, fn: () => void | Promise<void>): void;
}
declare module 'node:assert/strict' {
  export function equal(actual: unknown, expected: unknown): void;
  export function deepEqual(actual: unknown, expected: unknown): void;
  export function throws(fn: () => unknown): void;
  export function doesNotThrow(fn: () => unknown): void;
  export function rejects(promise: Promise<unknown>, predicate?: ((error: unknown) => boolean) | (new (...args: never[]) => Error)): Promise<void>;
  export function match(actual: string, expected: RegExp): void;
  export function ok(value: unknown, message?: string): void;
}
declare const Buffer: {
  from(value: readonly number[] | string): { readonly length: number; toString(encoding: string): string };
};

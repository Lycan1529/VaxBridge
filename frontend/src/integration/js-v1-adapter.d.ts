/*
 * Types for the shared v1 adapter (integration/js-v1-adapter.mjs, owned by the contract side, copied unchanged
 * from PR #4). Shapes are typed in v1-types.ts and applied in v1.ts; the frontend adds no decisions.
 */
declare module '*js-v1-adapter.mjs' {
  export function assessV1(nav: unknown, context: unknown, category: string, options?: { language?: string; evidenceById?: Record<string, unknown> }): unknown;
  export function adaptExtraction(raw: unknown): unknown;
  export function validateContext(c: unknown): void;
  export function strictDate(value: unknown): boolean;
}

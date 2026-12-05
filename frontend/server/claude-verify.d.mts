import type { Plugin } from 'vite';
export declare const MODEL: string;
export declare function sanitize(raw: unknown): { birthDate: string | null; entries: { date: string | null; product: string | null; text: string; legible: boolean; confirmation: 'stamp' | 'signature' | 'none' | null }[] };
export declare const MODELS: Set<string>;
export declare function verifyMiddleware(opts: { enabled: boolean; makeClient: () => unknown; model?: string; log?: (message: string) => void }): (req: unknown, res: unknown, next: () => void) => Promise<void>;
export declare function claudeVerify(): Plugin;

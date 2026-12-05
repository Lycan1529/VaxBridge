import type { Plugin } from 'vite';
export declare const MODEL: string;
export declare function sanitize(raw: unknown): { birthDate: string | null; entries: { date: string | null; product: string | null; text: string; legible: boolean; confirmation: 'stamp' | 'signature' | 'none' | null }[] };
export declare function verifyMiddleware(opts: { enabled: boolean; makeClient: () => unknown }): (req: unknown, res: unknown, next: () => void) => Promise<void>;
export declare function claudeVerify(): Plugin;

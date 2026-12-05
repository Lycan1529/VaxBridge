export declare const EXPLAIN_SCHEMA: Record<string, unknown>;
export declare function explain(client: unknown, req: { lang: string; question: string; context: string; history: { q: string; a: string }[] }, model: string): Promise<{ answerable: boolean; answer: string }>;
export declare function explainMiddleware(opts: { enabled: boolean; makeClient: () => unknown; model: string; log?: (message: string) => void }): (req: unknown, res: unknown, next: () => void) => Promise<void>;

export interface DemoConfig {
  engineSource: string; rulesSource: string; cantonsSource: string;
  productsSource: string; evidenceSource: string;
  manifest: Record<string, unknown>;
}
export interface DemoQuery {
  date: string; birthDate?: string; age?: number; canton: string;
  vaccines: string[]; facts?: Record<string, unknown>;
  history?: Array<Record<string, unknown>>;
}
export interface DemoOptions {
  language?: 'de' | 'fr' | 'en' | 'it';
  insuranceServiceDate?: string | null;
  mode?: 'demo' | 'production';
}
export interface DemoDecision {
  status: string; reason: string; citations: string[];
  provenance: Array<Record<string, unknown>>; rule_binding_id?: string | null;
}
export interface DemoResult {
  vaccine: string; verdict: string; clinical_approval: 'not_approved';
  clinical: DemoDecision; cantonal_permission: DemoDecision;
  insurance: DemoDecision; medical_order: DemoDecision; doctor_required: DemoDecision;
  [key: string]: unknown;
}
export type DemoAssessment = {
  ok: false; envelope: 'demo-v0'; clinical_approval: 'not_approved'; reason: string;
} | {
  ok: true; envelope: 'demo-v0'; clinical_approval: 'not_approved';
  results: DemoResult[]; assessment_date: string; insurance_service_date: string | null;
  prospective: boolean; [key: string]: unknown;
};
export function sha256(text: string): Promise<string>;
export function createDemoRuntime(config: DemoConfig): Promise<Readonly<{
  assess(query: DemoQuery, options?: DemoOptions): DemoAssessment;
  citation(id: string): Record<string, unknown> | null;
  identity: Readonly<Record<string, string>>;
}>>;

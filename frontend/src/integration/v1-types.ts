/* Shared v1 contract shapes (schemas/v1) as the frontend uses them. Field names are the schema's. */
export type Uncertain<T> = { state: 'known'; value: T } | { state: 'unknown' | 'missing' | 'contradictory'; reason: string };

export type V1Category = 'influenza' | 'covid_19' | 'tbe' | 'herpes_zoster' | 'dtp_polio_booster' | 'pneumococcal' | 'meningococcal' | 'rsv';

export interface V1Event {
  schema_version: '1.0.0';
  event_id: string;
  vaccine_category: Uncertain<V1Category>;
  administered_on: Uncertain<string>;
  product_name: Uncertain<string>;
  confirmation_status: 'unconfirmed' | 'pharmacist_confirmed';
  origin: 'structured_input' | 'booklet_extraction' | 'pharmacist_correction';
}

export interface V1Context {
  schema_version: '1.0.0';
  context_id: string;
  assessment_date: string;
  age_years: Uncertain<number>;
  canton: Uncertain<string>;
  pregnancy: Uncertain<boolean>;
  risk_factors: Uncertain<string[]>;
  vaccination_history_status: 'known' | 'unknown' | 'missing' | 'contradictory';
  vaccinations: V1Event[];
}

export interface V1Outcome { status: string; reason: string; missing_information: string[]; provenance: unknown[] }
export interface V1Citation { citation_id: string; source_id: string; supporting_passage: string; document_version: string; document_date: string; locator: { page?: number; worksheet?: string; cell_range?: string } }
export interface V1Assessment {
  schema_version: '1.0.0';
  assessment_id: string; context_id: string; assessment_date: string; vaccine_category: V1Category;
  clinical: V1Outcome; cantonal_permission: V1Outcome; medical_order: V1Outcome; doctor_required: V1Outcome; insurance: V1Outcome;
  safety: { schema_version: '1.0.0'; decision: V1Outcome; escalation_reasons: string[] };
  follow_up_questions: string[];
  trace: { trace_id: string; rule_set_version: string; steps: { step_id: string; reason: string; citation_ids: string[] }[]; citations: V1Citation[] };
}

export interface V1ExtractionInput { extraction_id: string; entries: { vaccine_category?: string | null; date?: string | null; product?: string | null; legible?: boolean | 'uncertain' }[] }
export interface V1Extraction { schema_version: '1.0.0'; extraction_id: string; status: string; entries: unknown[]; warnings: string[]; correction_required: boolean }

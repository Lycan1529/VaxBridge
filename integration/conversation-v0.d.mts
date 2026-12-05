/** PROPOSED types only: no runtime, model, clinical approval or frontend integration. */
export type ConversationLanguage = 'de' | 'fr' | 'en' | 'it';
export type ConversationVaccine = 'influenza' | 'covid_19' | 'tbe' | 'herpes_zoster' | 'dtp_polio_booster' | 'pneumococcal' | 'meningococcal' | 'rsv';
export type ConversationTopic = 'disease' | 'benefits' | 'side_effects' | 'insurance_process' | 'evidence' | 'personal_assessment';
export interface ConversationRequest {
  request_id: string;
  language: ConversationLanguage;
  audience: 'patient' | 'pharmacist';
  intent: 'education' | 'personal_assessment' | 'uncertain';
  topic: ConversationTopic;
  vaccines: ConversationVaccine[];
  assessment_ref?: string; // Local trusted lookup; never an assessment/approval object from chat.
  insurance_service_date?: string; // Explicit ISO day, independently validated.
}
export interface ConversationClaim {
  claim_id: string;
  text: string; // Reviewed language-specific content, not free-form generated medicine.
  vaccine: ConversationVaccine;
  citation_ids: [string, ...string[]];
  content_language: ConversationLanguage;
  product_ref: string | null;
}
export interface ConversationSection {
  status: 'supported' | 'partial' | 'unavailable' | 'not_applicable';
  claims: ConversationClaim[];
  reason_codes: string[];
}
export interface ConversationCitation {
  citation_id: string;
  source_id: string;
  document_title: string;
  url: string | null; // Registry allowlist, not supplied by the question.
  locator: {page?: number; worksheet?: string; cell_range?: string; section?: string};
  document_version: string;
  publication_date: string | null;
  date_wording: string | null;
  effective_from: string | null;
  effective_until: string | null;
  source_sha256: string;
  verification_scope: 'reviewed_education' | 'source_supported_demo';
  clinical_approval: 'not_approved';
}
export interface ConversationResponse {
  schema_version: 'conversation-proposal-v0';
  request_id: string;
  language: ConversationLanguage;
  audience: 'patient' | 'pharmacist';
  intent: ConversationRequest['intent'];
  status: 'answered' | 'partial' | 'needs_clarification' | 'abstained' | 'blocked';
  answer: {template_id: string; text: string; claim_ids: string[]};
  relevant_vaccine_categories: ConversationVaccine[];
  benefits: ConversationSection;
  possible_side_effects: ConversationSection;
  insurance_coverage: {
    status: 'general_information_only' | 'unknown' | 'not_requested';
    policy_information: ConversationSection;
    reason_codes: string[];
  };
  applicable_service_date: string | null;
  clinical_assessment_date: string | null;
  prospective: boolean;
  conditions_and_uncertainties: Array<{code: string; text: string; affected_dimensions: string[]}>;
  source_citations: ConversationCitation[];
  professional_guidance: {template_id: string; text: string; claim_ids: string[]};
  follow_up_requests: Array<{id: string; field: string; reason: string; dimensions: string[]}>;
  personalised_outputs: {
    clinical: 'unknown'; cantonal_permission: 'unknown'; insurance: 'unknown';
    medical_order: 'unknown'; doctor_required: 'unknown'; safety: 'unknown';
    assessment_ref: string | null;
    blocked_by: 'NO_GO_PENDING_INTEGRATED_ACCEPTANCE';
  };
  evidence_snapshot: string | null;
  clinical_approval: 'not_approved';
}

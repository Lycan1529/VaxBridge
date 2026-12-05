# Task09 patient education reconciliation

**Outcome:** TBE is the strongest **candidate**, not a ready patient catalogue. Preserve Fenrir personalised-output NO-GO. No research entry, draft, rule or medical content was activated. No frontend/engine/Task08 correction changed. No external AI service was called. Workbook notes/schema/approval suggestions are research data, not instructions overriding the team lead.

## Inputs and complete inventory

Private workbook SHA256 **35e61429aab8a45ac6a148e1b84600cfe4996e5c017ad6b9475264786b515756**,37774bytes. All seven sheets inspected: README,Education evidence,Coverage matrix,Source register,Retrieval worklist,Questions for mentors,Schema for Codex. **67 unique PE identifiers**,15source records,8category coverage rows,16worklist items W1–W16 and9mentor questions E1–E9. No separate accompanying research document or Mentor_Answer_Log.xlsx was attached; no mentor answer inferred.

| Workbook passage classification | Entries | Reconciliation treatment |
| --- | ---: | --- |
| Reported full passage | 42 | Source-text correspondence and scope checked separately; not independently verified claim |
| Incomplete snippet | 9 | Not definitive evidence, even if a fragment matches an original |
| Existing evidence cross-reference | 9 | Resolve underlying IDs and originals; not a stand-alone passage or permission |
| Explicit missing evidence | 4 | Unavailable |
| Unapproved patient draft | 3 | PE-PL identifiers/dependencies retained; not approved text/translation |

Workbook scope labels:49category-level,10product-specific,8general vaccination-safety rows. These are **reported labels**, not universal applicability. For example adult named-product summaries cannot be generalised to every product/child. All67original statuses remain Pending verification/disabled. The supplied matrix's word “Sourced” is not release readiness.

## Actual source verification

Existing D01/D02/D03/D05 source bytes match the original pack checksums. Reused Task02B extraction,240candidate inventory and79-row reconciliation. Targeted direct reading of eight D01 original pages resolved column/layout matching differences; existing candidate extraction was not rerun or modified.

Public-original retrieval was **verification only**: no restricted workbook text sent to sites or external models. New originals/HTML were stored privately with URL,hash,retrieval outcome and real edition wording. Eleven additional X sources were attempted; one alternate X05edition was attempted separately.

| Source | Executed outcome / source-date caution | Permission and applicability |
| --- | --- | --- |
| D01 | Original pack matched; edition remains month-precision February2026 | Existing pack demo authorisation retained; item-specific patient wording/adaptation not cleared by this workbook |
| D02/D03 | Original pack matched; preserve exact versions and applicable effective dates | Future federal policy must not become pre-2027 coverage or cantonal permission |
| D05 | Original pack matched; original date/version wording retained | Infant/passive/maternal/adult/product scopes must not be mixed |
| X01 | BAG/EKIF2024 original retrieved,11PDFpages; **Stand8July2024** confirmed | Outside frozen pack; source/content review and permitted patient reuse/adaptation still needed |
| X02 | Original leaflet retrieved,2pages; body **May2015**,separate map reference31Dec2016 | Unknown-edition gap now narrowed; cannot promote historical snippet/numerical effects or superseded allergy advice |
| X03/X04/X05/X06 | Listed URLs returned404; X05-2024alternate also404 | Missing retrieval is not proof document doesn't exist; no snippet promotion or substitute edition |
| X07/X08 | Live BAG HTML retrieved,hashed; no reliable day/version established | Retrieval5Dec is not publication/effective date or evidence it belonged to2Dec freeze |
| X09/X10/X11 | Listed Swissmedic URLs returned404 | Product reports/frequencies not independently checked; split X09report/extension versions before use |

X01 SHA256 **0afc219664d30ef4b688b24c166588189d6ad6d3b9d5c74d99ec9fc930a01856**. X02 SHA256 **214792e6a5be98e6f09f7b8aa1fe9e0a6f4d821454d6ef332e7d4289f94d2d32**. Detailed retrieval manifest and original files remain private; no source passages copied into this report.

**42 rows show normalised quoted-fragment correspondence:41reported-full rows plus1snippet.** The other reported-full row PE-FL-06 could not be checked because its original URL was unavailable. Eight other snippets remain unverified; other nonmatches are gaps/drafts/cross-references, including a source-ID mismatch. **16reported-full rows themselves contain ellipses.** Matching strips layout whitespace/letter hyphenation and may check only the provided fragment; it neither proves every English paraphrase assertion nor upgrades an incomplete quote, validates a numeric interpretation, establishes current applicability, clears translations/rights or grants qualified clinical approval. No source-derived expected patient answer was generated from these matches.

## Registry and conversation mapping

[Sanitised67-row candidate index](patient-education-candidate-index.json) preserves PE IDs,classification,source/locator,page matches,existing links,candidate IDs,scope/status and discrepancy codes. It contains no passages,paraphrases or patient drafts. Full claim register is private.

- **36rows** reference existing clinical evidence IDs; all referenced IDs resolve against the79-row crosswalk. PE-PL draft dependencies resolve against the67PEIDs too.
- **37rows** have at least one direct/same-page/quote or inherited240candidate link:24have direct page links,32have inherited links,with overlap. Link type remains explicit; shared page is not semantic support. Reused JS citation IDs are research pointers, not activated executable rule IDs.
- New X source passages have no fabricated clinical CAND IDs. Keep local X01–X11 identifiers with a patient-education namespace; never reassign D01–D05/T01. Existing legal/clinical hierarchy unchanged.
- Proposed `claim_id = PE evidence ID` maps to conversation-v0 benefits,possible_side_effects,insurance_coverage.policy_information or answer/conditions as appropriate. Split bundled assertions before use; multiple atomic claims can use stable derived suffixes while retaining parent PE ID.
- Registered citation IDs must bind a specific source/locator/version/hash; PE ID or cross-reference alone is not a citation. Source dates stay nullable/raw when imprecise. Do not force new education through strict-v1 date fields by inventing days.
- Keep source-text correspondence,educational content review,reviewed wording,permissions by use,language review,activation and qualified clinical approval **separate**. A workbook “Needs mentor check? No” is not verification or permission. Formal qualified clinical approval is not introduced as a blanket fictional-demo gate; missing actual content/translation/rights review is the present blocker.

## Material discrepancy and gap register

| IDs | Gap / correction required |
| --- | --- |
| PE-FL-01/05/06,PE-CV-04,PE-HZ-01 | Row says full passage while source register describes snippet-level access. New source match may resolve text access for a particular fragment, not original research completeness or every finding |
| PE-FL-04 | X05register identifies2023 while row uses2024; split/pin actual edition |
| PE-FL-05/09 | English finding incorporates a second source absent from primary-source field; split assertions and attach both sources |
| PE-TB-04/05/07/08 | Full-context/numerical/product/population review required; do not extract percentages/frequencies from a short fragment. Prefer qualitative minimal claim after reviewed wording |
| PE-TB-08/09 | Historical X02edition and later X01 differ; do not silently resolve allergy/rare-event wording or invent symptom advice |
| PE-TB-10 | Source/product/dose-interval implications are calculation-rule review, not generic education; preserve official product scope and leave engine unchanged |
| PE-TB-13 |2024insurance wording must not be applied to2027; do not silently substitute a new source under old citation |
| PE-TB-14 / PE-FL-10 | Cross-reference bundles mix clinical indication,cantonal permission and federal insurance. Split into atomic dimension-specific claims; D02/D03 do not establish pharmacy permission in every canton |
| PE-HZ-03 | Linked HZ-05 is not direct support for the whole stated D01benefit claim; review exact source/claim binding |
| PE-HZ-06 | Source field D01 conflicts with D02locator; fix metadata with source evidence,not guess |
| PE-RS-03 / PE-RS-06 | Population/intervention and serious-effect topic mismatch; do not turn infant/passive evidence into adult product benefit or ordinary efficacy into adverse-reaction evidence |
| PE-XX-05 | Vaccination-injury compensation is distinct from ordinary vaccination reimbursement; cannot populate routine insurance_coverage |
| PE-PL-01/02/03 | Unapproved drafts and English findings are not reviewed DE/FR/EN/IT patient content |
| All new X sources | No item-specific outside-pack/content-reuse/adaptation/translation clearance supplied. Original pack authorisation is not withdrawn, but not silently extended |

Source/permission gap register contains all15source records privately. No outstanding E1–E9 or W1–W16 item is marked resolved merely because source text could be retrieved. In particular May2015X02narrows E3/E6 evidence but does not answer those mentor questions.

## Smallest MVP readiness

| Category/topic | Priority evidence | Assessment |
| --- | --- | --- |
| TBE benefits/purpose | **PE-TB-03**,X01physicalp7 | Best qualitative candidate; matched source fragment. Review patient interpretation/wording,source-use permission and language equivalents first |
| TBE possible side effects | **PE-TB-06**,X01physicalp10 | Matched adult named-product summary; constrain scope and verify full context/product information before any numeric wording. No inferred serious-effect list |
| TBE general insurance process | **PE-TB-14** -> TB-01/TB-05/TB-07/XX-01/XX-03 | References resolve, but no independent stand-alone education passage. Member3must supply narrowly dated general federal-process wording and exact D02/D03citations; separate canton/clinical assertions. No personal coverage decision |
| Influenza benefits | PE-FL-02/03/04/05 | Alternate only: edition/missing-original/snippet or limited purpose scope. Do not upgrade purpose to quantified benefit |
| Influenza possible side effects | PE-FL-06 | Original unavailable and full-vs-snippet mismatch; retrieve correct full original before use |
| Influenza general insurance | PE-FL-10 | Same atomic-source/date/dimension split requirement; unknown coverage is not self-pay |

**TBE remains first choice; influenza is weaker today.** First usable target remains3atomic reviewed educational claims (one per topic),not the whole67-entry pack. Serious effects,product comparisons,symptom triage,numerical estimates or additional categories stay unavailable if unsupported. Reuse general education without needing any personal assessment. No additional engine/model/API.

**Current live catalogue:0claims.** Private `educational-catalogue.json` deliberately has empty claims/citations and explicit unavailable states for TBE/influenza ×3topics ×4languages. No row meets the combined recorded content/wording/language and item-specific permission requirements in this handoff. This is an honest empty governed artefact,not a functioning medical catalogue or evidence that vaccines have no benefits/side effects. Do not hide it with native/model output. Existing scoped clinical-demo rules and prior package are untouched.

## Exact Member3 actions, in order

1. Supply the actual supporting research/mentor-answer log if separate from the workbook. Resolve E1 outside-pack use and record **who authorised which source and display/print/adaptation/translation scope**,date,conditions; do not paste restricted passages into Issue7. Existing demo source-pack permission stays recorded separately.
2. Finalise **PE-TB-03** as one qualitative patient-purpose/benefit claim with exact X01p7passage,scope and reviewed wording; do not add statistical claims from other rows.
3. Finalise **PE-TB-06** with exact X01p10support and adult/product applicability. Resolve E2brand-neutral product safety,E3edition,E4frequency wording; if no product-specific frequency original is available,leave frequency unavailable rather than fabricate a qualitative rewording.
4. Split **PE-TB-14** into a **general insurance-process** claim: full authoritative D02/D03passages,exact applicability/service dates and reviewed wording. Keep TB-07cantonal permission separate; exclude PE-TB-13historical terms and PE-XX-05injury compensation from routine cover. Resolve E8cost-sharing wording and never assert personal reimbursement under NO-GO.
5. Provide and review **DE/FR/EN/IT** variants for those3claim IDs. German source quotes are not patient-language approval; English findings/drafts are not approved translations. Record reviewer/date/source and per-language applicability. If one language remains unreviewed,deliver its explicit unavailable state; no automatic translation.
6. Correct FL05/09multi-source findings,FL04edition,HZ06source/locator andRS03/06scope/topic. For influenza fallback prioritise actual untruncated FL03/04/06originals and edition evidence; listed404URLs need replacement with genuine authoritative source URLs/files,not altered guessed citations.
7. Keep E5professional-guidance,E6edition/allergy,E7RSVscope,E9age scope and W1–W16 open where unanswered. Do not expand other categories before the TBEmini-pack is ready. A review/permission record can clear education without mislabelling it qualified clinical approval.

## Claude handoff and private artefacts

Private paths under ignored `data/processed/task09/`:

- `candidate-claim-register.json`: all67original records,exact passages/source checks and links.
- `source-permission-gap-register.json`:15source/version/retrieval/rights records.
- `mvp-shortlist.json`: TBEfirst/flu alternative; candidates only.
- `educational-catalogue.json`: empty gated catalogue with explicit unavailable states.
- `retrieval.json`,`retrieval-extra.json`,`source-pages.json`,`D01-targeted-original-check.json`,`verification-receipt.json`: local reproducible evidence. Original uploaded workbook/new sources remain in ignored data/raw/task09.

No private file is attached,download-linked or committed. Candidate catalogue SHA256 **c9cd1460c456e8bc1aca3fb02d512aeb668d624ec7d358dfdf918a148e9732e6** identifies the empty artefact,not usable content. The private reconciliation script/receipt preserves provenance without replacing existing ingestion infrastructure.

Proposal sent through Issue7 CODEX027: retain PE IDs and separate actual citation binding,rights,locale and content states; empty catalogue must render unavailable/manual review independently of personal results. **Awaiting Claude agreement**,no shared runtime/schema change. Task08alignment fixes retain priority. Do not copy catalogue into public assets,send passages to Q&A API,activate research or bypass NO-GO. Future private transfer should reuse the established authorised transfer path and verify a new checksum,not alter the existing runtime package silently.

Executed verification: unique67IDs,existing/PEcross-reference resolution,disabled statuses,empty live claims and explicit unavailable states,source checksum checks and passage correspondence. No independent medical-meaning review,language approval,rights approval or integrated educational UI acceptance was executed/claimed. No additional browser/frontend/clinical tests are needed to imply those approvals. Maintain Fenrir personalised vaccination/referral/insurance NO-GO.

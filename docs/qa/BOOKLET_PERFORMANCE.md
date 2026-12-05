# Missing Chapter performance instrumentation

Target:30seconds from image submission to an interactive vaccination timeline ready for pharmacist review. Maximum:60seconds to terminate unfinished processing or provide usable manual review. This is a requirement, not a measured result. Team lead identifies iPad, probably Safari; exact hardware/iPadOS/browser remain unrecorded. Cloud and browser-device emulation do not satisfy actual-device acceptance.

## Codex instrumentation / Claude hooks

`integration/booklet-performance.mjs` and declarations provide local monotonic instrumentation only. They do not OCR/compress images, invoke a provider, schedule page jobs, persist logs or modify review/assessment decisions. No source text/image/patient fields are accepted. Caller supplies opaque run/device references and actual immutable source commit, executable SHA256 and dataset-manifest SHA256. `actual_demo_device` defaults false; setting true is an operator assertion requiring Fenrir/device evidence, not proof.

Create the run in the original submit handler **before** compression, hashing, queuing or uploads. Capturing/selecting images before submission is outside this interval. Never reset the start time on retry. Each resubmission creates a fresh run and invalidates the previous one. Use one monotonic browser clock, not wall-clock/server timestamps.

| Hook | Required location |
|---|---|
| start/end('compression',page_index) | Actual image processing; optional if no processing, leaving metric null |
| start/end('extraction',page_index) | From page processing dispatch through decoded extraction response; includes queue/network/provider time inside that span |
| requestStarted(page_index)/requestFinished(id) | Exactly once per actual OCR/external request, including retries; finish in finally |
| start/end('validation',page_index) then pageValidated(index) | Only after existing structural/source validation succeeds; never substitute this marker for validation |
| start/end('rendering') | Actual timeline state update through committed/painted usable review controls |
| progressiveReady() | Optional validated partial timeline, with unfinished-page status retained |
| timelineReady() | All submitted pages validated, no active spans/requests, current rendered validation revision; usable controls independently checked |
| cancel() | User cancel/reset/replacement; pass signal to fetch/provider and reject stale UI replies |
| manualReviewReady() | Only after usable manual correction/source-review UI is actually available, with unfinished-page warnings |

For batched extraction, bracket the same batch envelope for affected pages but count each actual request once, not once per image. Work time is summed page intervals, not CPU time or provider billing. Stage wall time is the union of measured intervals so concurrent pages are not double-counted. End-to-end total remains submission-to-ready and includes unassigned gaps; do not sum stages to invent total. Null stages are unmeasured, not zero.

Rendering can be measured from React state dispatch to an after-commit/paint callback (typically two requestAnimationFrame callbacks). Claude must additionally check controls are mounted/enabled and source review is usable; animation-frame callbacks alone do not prove interactivity. An older render cannot certify newly validated pages. Mark progressive and final readiness separately: a quick first page is not complete-case performance success. Failed/unprocessed pages cannot disappear to make the case finish faster.

The tracker exposes active_stages for existing localised progress labels. Show actual stages/pages and uncertainty, not fabricated percentages. Provider/request counters expose repeated-page requests and peak concurrency; repeats are diagnostic, not automatically errors (retries or different OCR stages need explanation). This helper does not deduplicate or cap requests itself; Claude owns those implementation corrections.

## Deadline and cancellation boundary

At60seconds the tracker aborts its signal and invokes onDeadline once. Claude must synchronously stop client work, cancel upstream where supported, discard late responses and present the existing usable manual-review flow. Connect signal through every request; an AbortSignal does not prove the remote provider stopped computing. Do not start fresh retries or extra parallel jobs after timeout/cancel. Manual fallback remains unconfirmed until manualReviewReady acknowledges actual usable UI. A late fallback records deadline_met=false; fallback_pending remains unverified. The tracker also checks elapsed time at hooks so delayed Safari timers cannot authorise late completion.

Safari may throttle timers/background pages or block the UI thread; this code cannot guarantee a callback or UI paint at exactly60seconds. Record foreground/background and timer delay; if usable fallback arrives late, report failure. A cancellation cannot later be relabelled a successful timeline. No synthetic placeholders or unreviewed events may become confirmed history to satisfy timing. Pharmacist review and personalised NO-GO remain unchanged.

## Actual iPad/Safari benchmark

Private run ledger: `data/processed/booklet-performance/ipad-safari-runs.json`, all12records NOT RUN with null timings/accuracy. It contains three repeats each for single portrait image, two-page spread case, two-page portrait case and three-image case from authorised development cases. Proposed Fenrir holdouts B10/B11/R1/R2 are excluded pending allocation/exposure acknowledgements.

Before running, Claude supplies the exact integrated source commit/executable/evidence-bundle identities and wires hooks in owned files. Record iPad model, iPadOS/Safari version, actual device verification, network, foreground state, page counts, cold/warm/cache condition, compression dimensions/quality/bytes and bounded parallel limit. Use the existing authorised fictional processing route only; no unrelated provider or holdout tuning. Do not upload images/transcripts with metric logs.

Baseline current behaviour first. Evaluate compression on the same source images against originals with independent handwriting/date/region legibility review; a smaller file is not automatically acceptable. Compression changes and parallel limits are Claude-owned. Compare serial vs bounded2-page processing where the existing service permits it; keep request count/quality fixed. Do not launch an unbounded page request burst. Do not repeat successful OCR unnecessarily merely to warm a benchmark; mark legitimate cache runs separately and do not substitute cached timing for cold submission.

Measure extraction wall time, validation wall time, rendering wall time, first interactive preview, complete total, fallback readiness, requests and peak concurrency. Capture all repeats, including timeouts/cancelled/error runs; report per-run and worst-case results. A fast but inaccurate extraction does not pass. Accuracy comes from private source-derived expectations checked by an independent second reader, not Claude's output or the same extraction model. Record correct/missed/spurious/duplicate events, wrong dates/products/components, source-region errors, uncertainty preservation and unsafe handoffs. Do not score unresolved expected readings as verified correct. Source dimensions and sticker expiry are distinct from administration dates. No clinical expected outcome is inferred.

Fenrir independently exercises single/multi cases on the actual iPad, observes live review controls, cancellation, reset/stale replies and manual fallback, then records timing and accuracy together. Release/Task04 acceptance remains separate from engineering tests. If device access is unavailable, leave actual-device performance BLOCKED/NOT RUN.

## Executed engineering checks and limits

New tests first reproduced missing instrumentation; a separate regression reproduced stale-render completion before correction. Nine synthetic clock/control-flow tests pass, covering overlapping spans, partial completion, revision-bound rendering, cancellation, repeated requests, deadline/late fallback, missing timing and30/60second boundaries. Existing release/conversation/timeline plus performance suite:43passed. Full collected Python suite passed;12schemas/privacy/whitespace checks passed. Existing CI includes the performance test file.

These are injected-clock engineering tests, not elapsed extraction benchmarks. No actual iPad/Safari benchmark, compression-quality comparison, bounded-parallel provider trial, accuracy score or integrated frontend timing has been executed by Codex. No30second success or60second application guarantee is claimed. Frontend optimisation/hook adoption remains Claude-owned; Fenrir independently verifies.

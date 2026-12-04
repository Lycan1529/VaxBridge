/*
 * Trusted Vaccine Navigator – decision engine
 *
 * Pure functions, no network, no storage. Works in the browser (window.VaxEngine)
 * and in Node (module.exports). Every decision returns language-independent
 * codes + citation ids; src/i18n.js turns codes into German / French / English.
 * Same input  ->  same codes in every language (GSK guardrail 5).
 *
 *   const nav = VaxEngine.create({ rules, cantons, products });
 *   nav.counter({ date, age, canton, vaccines, facts, history })  -> per-vaccine verdicts
 *   nav.booklet({ date, birthDate, canton, entries, facts })      -> per-vaccine status + calculation
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VaxEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CASE_VACCINES = ['influenza', 'covid19', 'tbe', 'zoster', 'dtp', 'pneumo', 'meningo', 'rsv'];
  var SEASONAL = { influenza: true, covid19: true };

  // ---------- date helpers (all dates are 'YYYY-MM-DD' strings, UTC, no time zones) ----------
  function parseDate(s) {
    if (!s) return null;
    if (/^\d{4}$/.test(s)) return new Date(Date.UTC(+s, 0, 1)); // year only -> earliest possible day (safer for boosters)
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) throw new Error('Bad date: ' + s);
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  }
  function fmt(d) { return d ? d.toISOString().slice(0, 10) : null; }
  function addMonths(d, n) {
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(day, last)));
  }
  function addYears(d, n) { return addMonths(d, 12 * n); }
  function ageOn(birth, d) {
    var a = d.getUTCFullYear() - birth.getUTCFullYear();
    if (d.getUTCMonth() < birth.getUTCMonth() || (d.getUTCMonth() === birth.getUTCMonth() && d.getUTCDate() < birth.getUTCDate())) a--;
    return a;
  }
  function maxDate(a, b) { return a > b ? a : b; }
  function minDate(a, b) { return a < b ? a : b; }
  function seasonStart(today, startMonth) {
    var y = today.getUTCFullYear();
    if (today.getUTCMonth() + 1 < startMonth) y--;
    return new Date(Date.UTC(y, startMonth - 1, 1));
  }

  // ---------- small result builders ----------
  function msg(code, params, cite) { return { code: code, params: params || {}, cite: cite || [] }; }
  function uniq(arr) { var s = {}; return arr.filter(function (x) { var k = JSON.stringify(x); if (s[k]) return false; s[k] = 1; return true; }); }

  function create(data) {
    var R = data.rules, C = data.cantons, P = data.products, PAR = R.parameters;
    var reformDate = parseDate(R.meta.reformDate);

    // ---------- product lookup (booklet reading) ----------
    function norm(s) { return String(s || '').toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9äöüéèàç+/]+/g, ' ').trim(); }
    var productIndex = [];
    P.products.forEach(function (p) { p.names.forEach(function (n) { productIndex.push({ key: norm(n), product: p, name: n }); }); });
    productIndex.sort(function (a, b) { return b.key.length - a.key.length; }); // longest match first

    function resolveProduct(name) {
      var k = norm(name);
      if (!k) return null;
      for (var i = 0; i < productIndex.length; i++) if (productIndex[i].key === k) return productIndex[i];
      for (i = 0; i < productIndex.length; i++) if (k.indexOf(productIndex[i].key) === 0) return productIndex[i];
      return null;
    }

    // Normalise booklet entries -> dose objects with antigens + case vaccine(s)
    function normaliseHistory(entries) {
      var doses = [], problems = [];
      (entries || []).forEach(function (e, idx) {
        if (e.legible === false) { problems.push(msg('ENTRY_ILLEGIBLE', { index: idx, raw: e.raw || '', page: e.page || '' })); return; }
        var hit = resolveProduct(e.product);
        if (!hit) { problems.push(msg('ENTRY_UNRECOGNISED', { index: idx, raw: e.raw || e.product || '' })); return; }
        var antigens = hit.product.antigens;
        var vaccines = uniq(antigens.map(function (a) { return P.antigenToCaseVaccine[a]; }).filter(Boolean));
        var d = {
          index: idx, date: parseDate(e.date), dateText: e.date, approx: !!e.approx || /^\d{4}$/.test(e.date),
          product: hit.name, family: hit.product.family || null, antigens: antigens, vaccines: vaccines,
          live: !!hit.product.live, travel: !!hit.product.travel || !!e.travel,
          verified: e.verified || 'stamp', legible: e.legible === undefined ? true : e.legible,
          page: e.page || null, note: e.note || null
        };
        if (d.verified === 'none' || d.verified === 'patient_report' || d.verified === 'copied') problems.push(msg('ENTRY_UNVERIFIED', { index: idx, raw: e.raw || e.product, how: d.verified }));
        if (d.legible === 'uncertain') problems.push(msg('ENTRY_UNCERTAIN', { index: idx, raw: e.raw || e.product }));
        if (d.page && vaccines.length && vaccines.indexOf(d.page) === -1 && !(d.page === 'other')) problems.push(msg('ENTRY_WRONG_PAGE', { index: idx, raw: e.raw || e.product, page: d.page, vaccine: vaccines[0] }));
        if (d.travel) problems.push(msg('ENTRY_TRAVEL', { index: idx, raw: e.raw || e.product }, ['no_travel_job']));
        doses.push(d);
      });
      doses.sort(function (a, b) { return a.date - b.date; });
      return { doses: doses, problems: problems };
    }
    function withAntigen(doses, list) { return doses.filter(function (d) { return d.antigens.some(function (a) { return list.indexOf(a) >= 0; }); }); }

    // ---------- per-vaccine status from history (booklet reader core) ----------
    // returns { status, due, calc[], notes[], cite[] }
    // status: UP_TO_DATE | BOOSTER_DUE | CATCH_UP | SERIES_IN_PROGRESS | DUE | NOT_ROUTINE | INFO_MISSING | DONE
    function statusFor(v, ctx) {
      var today = ctx.today, birth = ctx.birth, age = ctx.age, facts = ctx.facts, doses = ctx.doses;
      var calc = [], notes = [], cite = [];
      function out(status, due, extraCite) { return { vaccine: v, status: status, due: fmt(due), calc: calc, notes: notes, cite: uniq(cite.concat(extraCite || [])) }; }

      if (v === 'dtp') {
        var tet = withAntigen(doses, ['T']);
        if (!tet.length) { notes.push(msg('DTP_NONE_DOCUMENTED', {}, ['mo_catchup_dtp'])); return out('INFO_MISSING', null, ['mo_catchup_dtp']); }
        var verifiedTet = tet.filter(function (d) { return d.verified === 'stamp' || d.verified === 'signature'; });
        if (tet.length < 3) notes.push(msg('DTP_BASIC_INCOMPLETE', { count: tet.length }, ['mo_catchup_dtp']));
        else if (verifiedTet.length < 3) notes.push(msg('DTP_BASIC_UNVERIFIED', { total: tet.length, verified: verifiedTet.length }, ['mo_catchup_dtp']));
        var ipv = withAntigen(doses, ['IPV']);
        if (ipv.length < 3) notes.push(msg('POLIO_NOT_DOCUMENTED', { count: ipv.length }, ['mo_catchup_dtp']));

        var last = tet[tet.length - 1], ageAtLast = ageOn(birth, last.date), due, rule;
        calc.push(msg('CALC_LAST_DOSE', { date: last.dateText, product: last.product, age: ageAtLast, approx: last.approx }));
        var b25 = addYears(birth, PAR.dt.pertussisAge), b65 = addYears(birth, 65);
        if (ageAtLast < 25) {
          due = minDate(addYears(last.date, PAR.dt.under25Years), b25);
          rule = 'DT_UNDER25'; cite.push('dt_cov_16_24', 'pert_25');
        } else if (ageAtLast < 65) {
          var years = facts.immunodeficient ? 10 : PAR.dt.age25to64Years;
          var c = addYears(last.date, years);
          if (c > b65) { due = maxDate(b65, addYears(last.date, PAR.dt.from65Years)); rule = 'DT_SWITCH65'; cite.push('dt_adult', 'dt_cov_65'); }
          else { due = c; rule = facts.immunodeficient ? 'DT_25_64_IMMUNO' : 'DT_25_64'; cite.push(facts.immunodeficient ? 'dt_cov_immuno' : 'dt_cov_25_64'); }
        } else { due = addYears(last.date, PAR.dt.from65Years); rule = 'DT_65'; cite.push('dt_cov_65'); }
        calc.push(msg('CALC_RULE_' + rule, {}, cite.slice()));
        calc.push(msg('CALC_DUE', { date: fmt(due) }));
        var pert = withAntigen(doses, ['aP', 'ap']).filter(function (d) { return ageOn(birth, d.date) >= 20; });
        if (age >= 25 && age < 26 && !pert.length) notes.push(msg('PERT_DUE_AT_25', {}, ['pert_25', 'pert_cov']));
        if (age >= 26) notes.push(msg('PERT_INFANT_CONTACT', {}, ['pert_infant_contact', 'pert_no_indirect']));
        if (due <= today) { notes.push(msg('DT_ONE_DOSE_ENOUGH', {}, ['dt_no_catchup_boosters'])); return out(tet.length < 3 ? 'CATCH_UP' : 'BOOSTER_DUE', due); }
        return out('UP_TO_DATE', due);
      }

      if (v === 'tbe') {
        var t = withAntigen(doses, ['TBE']);
        var inRiskArea = PAR.tbe.nonRiskCantons.indexOf(ctx.canton) === -1 || facts.staysInTbeArea === true;
        if (!inRiskArea) { notes.push(msg('TBE_TICINO', {}, ['tbe_area'])); }
        if (!t.length) return out(inRiskArea ? 'DUE' : 'NOT_ROUTINE', null, ['tbe_cov', 'tbe_area', 'tbe_schedule']);
        t.forEach(function (d, i) { calc.push(msg('CALC_DOSE_N', { n: i + 1, date: d.dateText, product: d.product })); });
        var lastT = t[t.length - 1];
        if (t.length === 1) {
          var d2 = addMonths(lastT.date, PAR.tbe.dose2AfterMonths);
          calc.push(msg('CALC_TBE_DOSE2', { months: PAR.tbe.dose2AfterMonths, date: fmt(d2) }, ['tbe_intervals']));
          return out(d2 <= today ? 'CATCH_UP' : 'SERIES_IN_PROGRESS', d2, ['tbe_intervals', 'tbe_schedule']);
        }
        if (t.length === 2) {
          var fam = lastT.family || t[0].family || 'default';
          var m3 = PAR.tbe.dose3AfterDose2Months[fam] || PAR.tbe.dose3AfterDose2Months['default'];
          var d3 = addMonths(lastT.date, m3);
          calc.push(msg('CALC_TBE_DOSE3', { months: m3, date: fmt(d3), family: fam }, ['tbe_intervals']));
          notes.push(msg('CHECK_PRODUCT_INFO', {}));
          return out(d3 <= today ? 'CATCH_UP' : 'SERIES_IN_PROGRESS', d3, ['tbe_intervals', 'tbe_schedule']);
        }
        var bt = addYears(lastT.date, PAR.tbe.boosterYears);
        calc.push(msg('CALC_TBE_BOOSTER', { years: PAR.tbe.boosterYears, date: fmt(bt) }, ['tbe_schedule']));
        return out(bt <= today ? 'BOOSTER_DUE' : 'UP_TO_DATE', bt, ['tbe_schedule']);
      }

      if (SEASONAL[v]) {
        var flu = v === 'influenza';
        var list = withAntigen(doses, flu ? ['FLU', 'FLU_HD'] : ['COVID']);
        var start = seasonStart(today, flu ? PAR.flu.seasonStartMonth : PAR.covid.seasonStartMonth);
        var thisSeason = list.filter(function (d) { return d.date >= start; });
        var lastS = list[list.length - 1];
        if (lastS) calc.push(msg('CALC_LAST_DOSE', { date: lastS.dateText, product: lastS.product, age: ageOn(birth, lastS.date) }));
        calc.push(msg('CALC_SEASON', { start: fmt(start) }));
        var rec = recommendation(v, age, facts);
        if (thisSeason.length) return out('UP_TO_DATE', null);
        if (!flu && lastS) {
          var earliest = addMonths(lastS.date, PAR.covid.minMonthsSinceLast);
          calc.push(msg('CALC_COVID_INTERVAL', { months: PAR.covid.minMonthsSinceLast, date: fmt(earliest) }, ['covid_interval']));
          if (earliest > today && rec.value === 'yes') return out('SERIES_IN_PROGRESS', earliest, ['covid_interval']);
        }
        return out(rec.value === 'yes' ? 'DUE' : 'NOT_ROUTINE', rec.value === 'yes' ? today : null, rec.cite);
      }

      if (v === 'zoster') {
        var z = withAntigen(doses, ['HZ_SUB']);
        if (withAntigen(doses, ['HZ_LIVE']).length) notes.push(msg('ZOSTER_LIVE_BEFORE', {}, ['zoster_rec']));
        z.forEach(function (d, i) { calc.push(msg('CALC_DOSE_N', { n: i + 1, date: d.dateText, product: d.product })); });
        var zr = recommendation('zoster', age, facts);
        if (z.length >= PAR.zoster.doses) return out('DONE', null);
        if (z.length === 1) {
          var zd = addMonths(z[0].date, PAR.zoster.dose2AfterMonths);
          calc.push(msg('CALC_ZOSTER_DOSE2', { months: PAR.zoster.dose2AfterMonths, date: fmt(zd) }, ['zoster_interval', 'zoster_cov_65']));
          if (zd < reformDate && zd > today) notes.push(msg('DUE_BEFORE_REFORM', { date: fmt(zd), reform: R.meta.reformDate }, ['reform_date']));
          return out(zd <= today ? 'DUE' : 'SERIES_IN_PROGRESS', zd, ['zoster_interval']);
        }
        return out(zr.value === 'yes' ? 'DUE' : 'NOT_ROUTINE', zr.value === 'yes' ? today : null, zr.cite);
      }

      if (v === 'pneumo') {
        var pcv = withAntigen(doses, ['PCV13', 'PCV15', 'PCV20', 'PCV21']);
        var ppv = withAntigen(doses, ['PPV23']);
        if (ppv.length) notes.push(msg('PNEUMO_PPV23_NOT_PCV', { date: ppv[ppv.length - 1].dateText }, ['pneumo_cov_pcv_only', 'pneumo_rec_65']));
        var pr = recommendation('pneumo', age, facts);
        var high = pcv.filter(function (d) { return d.antigens.indexOf('PCV20') >= 0 || d.antigens.indexOf('PCV21') >= 0; });
        if (high.length) { calc.push(msg('CALC_LAST_DOSE', { date: high[high.length - 1].dateText, product: high[high.length - 1].product })); return out('DONE', null, ['pneumo_cov_65']); }
        var w0 = parseDate(PAR.pneumo.extraDoseWindow[0]), w1 = parseDate(PAR.pneumo.extraDoseWindow[1]);
        var low = pcv.filter(function (d) { return d.date >= w0 && d.date <= w1 && ageOn(birth, d.date) >= 65; });
        if (low.length) { notes.push(msg('PNEUMO_EXTRA_DOSE', {}, ['pneumo_cov_extra'])); return out('DUE', today, ['pneumo_cov_extra']); }
        return out(pr.value === 'yes' ? 'DUE' : 'NOT_ROUTINE', pr.value === 'yes' ? today : null, pr.cite);
      }

      if (v === 'meningo') {
        var acwy = withAntigen(doses, ['MenACWY']).filter(function (d) { return !d.travel; });
        var mb = withAntigen(doses, ['MenB']);
        withAntigen(doses, ['MenACWY', 'MenB']).forEach(function (d) { calc.push(msg('CALC_DOSE_N', { n: '', date: d.dateText, product: d.product })); });
        if (age >= 11 && age <= PAR.meningo.teenMaxAge) {
          if (mb.length === 1) {
            var md = addMonths(mb[0].date, PAR.meningo.menbDose2AfterMonths);
            calc.push(msg('CALC_MENB_DOSE2', { months: PAR.meningo.menbDose2AfterMonths, date: fmt(md) }, ['menb_cov_teen']));
            notes.push(msg('CHECK_PRODUCT_INFO', {}));
            return out(md <= today ? 'DUE' : 'SERIES_IN_PROGRESS', md, ['menb_cov_teen']);
          }
          if (!acwy.length) return out('DUE', today, ['menacwy_cov_teen']);
          return out('UP_TO_DATE', null, ['menacwy_cov_teen', 'menb_cov_teen']);
        }
        notes.push(msg('MENINGO_RISK_ONLY', {}, ['meningo_cov_risk']));
        return out('NOT_ROUTINE', null, ['meningo_cov_risk']);
      }

      if (v === 'rsv') {
        var r = withAntigen(doses, ['RSV']);
        if (r.length) { calc.push(msg('CALC_LAST_DOSE', { date: r[r.length - 1].dateText, product: r[r.length - 1].product })); return out('DONE', null, ['rsv_single']); }
        var rr = recommendation('rsv', age, facts);
        notes.push(msg('RSV_NOT_COVERED', {}, ['rsv_no_cov']));
        return out(rr.value === 'yes' ? 'DUE' : 'NOT_ROUTINE', rr.value === 'yes' ? today : null, rr.cite);
      }
      throw new Error('Unknown vaccine ' + v);
    }

    // ---------- layer 1: recommendation (who should get it) ----------
    // value: yes | no | optional | ask ; ask -> question id
    function recommendation(v, age, f) {
      var risk = f.risk || {};
      function askOr(key, citeYes, citeAsk) {
        if (risk[key] === true) return { value: 'yes', cite: citeYes };
        if (risk[key] === false) return null;
        return { value: 'ask', question: 'RISK_' + key.toUpperCase(), cite: citeAsk || citeYes };
      }
      var r;
      switch (v) {
        case 'influenza':
          if (age >= 65) return { value: 'yes', cite: ['flu_rec_65', 'flu_cov_65'] };
          if (f.pregnant) return { value: 'yes', cite: ['flu_cov_preg'] };
          r = askOr('flu', ['flu_rec_risk', 'flu_cov_risk']); if (r) return r;
          return { value: 'optional', cite: ['flu_optional'] };
        case 'covid19':
          if (age >= 65) return { value: 'yes', cite: ['covid_rec_65', 'covid_cov_65'] };
          r = askOr('covid', ['covid_cov_risk']); if (r) return r;
          return { value: 'no', cite: ['covid_rec_65'] };
        case 'tbe':
          if (PAR.tbe.nonRiskCantons.indexOf(f._canton) >= 0) {
            if (f.staysInTbeArea === false) return { value: 'no', cite: ['tbe_area', 'tbe_cov'] };
            if (f.staysInTbeArea === undefined) return { value: 'ask', question: 'TBE_AREA', cite: ['tbe_area', 'tbe_cov'] };
          }
          return { value: 'yes', cite: ['tbe_cov', 'tbe_area'] };
        case 'zoster':
          if (age >= PAR.zoster.recMinAge) return { value: 'yes', cite: ['zoster_rec', 'zoster_cov_65'] };
          if (age >= PAR.zoster.riskMinAge) {
            if (f.immunodeficient === true) return { value: 'yes', cite: ['zoster_cov_risk'] };
            if (f.immunodeficient === undefined) return { value: 'ask', question: 'IMMUNODEFICIENT', cite: ['zoster_cov_risk'] };
          }
          return { value: 'no', cite: ['zoster_rec'] };
        case 'dtp':
          return { value: 'yes', cite: ['dt_adult'] }; // whether a dose is DUE comes from the booklet
        case 'pneumo':
          if (age >= PAR.pneumo.recMinAge) return { value: 'yes', cite: ['pneumo_rec_65', 'pneumo_cov_65'] };
          if (age >= PAR.pneumo.riskMinAge) { r = askOr('pneumo', ['pneumo_cov_risk']); if (r) return r; }
          return { value: 'no', cite: ['pneumo_rec_65'] };
        case 'meningo':
          if (age >= 11 && age <= PAR.meningo.teenMaxAge) return { value: 'yes', cite: ['menacwy_cov_teen', 'menb_cov_teen'] };
          r = askOr('meningo', ['meningo_cov_risk']); if (r) return r;
          return { value: 'no', cite: ['meningo_cov_risk'] };
        case 'rsv':
          if (age >= PAR.rsv.recMinAge) return { value: 'yes', cite: ['rsv_rec'] };
          if (age >= PAR.rsv.highRiskMinAge) { r = askOr('rsv_high', ['rsv_rec_65']); if (r) return r; return { value: 'no', cite: ['rsv_rec'] }; }
          if (age >= PAR.rsv.veryHighRiskMinAge) { r = askOr('rsv_very_high', ['rsv_rec_18']); if (r) return r; }
          return { value: 'no', cite: ['rsv_rec'] };
      }
    }

    // ---------- layer 2: OKP coverage (does basic insurance pay?) ----------
    function coverage(v, age, f, today) {
      var risk = f.risk || {}, covered = false, cite = [];
      switch (v) {
        case 'influenza': covered = age >= 65 || risk.flu === true || !!f.pregnant; cite = age >= 65 ? ['flu_cov_65'] : f.pregnant ? ['flu_cov_preg'] : ['flu_cov_risk']; break;
        case 'covid19': covered = age >= 65 || risk.covid === true; cite = age >= 65 ? ['covid_cov_65'] : ['covid_cov_risk']; break;
        case 'tbe': covered = PAR.tbe.nonRiskCantons.indexOf(f._canton) === -1 || f.staysInTbeArea === true; cite = ['tbe_cov', 'tbe_area']; break;
        case 'zoster': covered = age >= 65 || (age >= 50 && f.immunodeficient === true); cite = age >= 65 ? ['zoster_cov_65', 'zoster_cov_product'] : ['zoster_cov_risk', 'zoster_cov_product']; break;
        case 'dtp': covered = true; cite = age < 25 ? ['dt_cov_16_24'] : age < 65 ? ['dt_cov_25_64'] : ['dt_cov_65']; break;
        case 'pneumo': covered = age >= 65 || (age >= 18 && risk.pneumo === true); cite = age >= 65 ? ['pneumo_cov_65', 'pneumo_cov_pcv_only'] : ['pneumo_cov_risk']; break;
        case 'meningo': covered = (age >= 11 && age <= PAR.meningo.teenMaxAge) || risk.meningo === true; cite = ['menacwy_cov_teen', 'menb_cov_teen', 'meningo_cov_risk']; break;
        case 'rsv': covered = !!f.pregnant; cite = ['rsv_no_cov', 'rsv_cov_preg']; break;
      }
      if (f.travel) { covered = false; cite = cite.concat(['no_travel_job']); }
      var beforeReform = today < reformDate;
      return { value: covered ? (beforeReform ? 'not_in_pharmacy_yet' : 'yes') : 'no', cite: beforeReform && covered ? cite.concat(['reform_date']) : cite };
    }

    // ---------- layer 3: canton permission ----------
    function cantonLayer(v, canton, age, isFollowUp) {
      var c = C.cantons[canton];
      if (!c) return { value: 'unknown', cite: [] };
      var rule = c.vaccines[v];
      var res = { value: rule.status, minAge: rule.minAge, note: rule.note, confidence: rule.confidence, source: rule.source, generalConditions: c.generalConditions, differsFromPharmaSuisse: rule.pharmaSuisse !== rule.status, cite: ['T01:' + rule.source.row] };
      if (rule.status === 'allowed' && rule.minAge && age < rule.minAge) res.value = 'below_min_age';
      if (rule.status === 'followup_only') res.value = isFollowUp === true ? 'allowed' : isFollowUp === false ? 'not_allowed_first_dose' : 'ask_followup';
      return res;
    }

    // ---------- layer 4: does OKP need a medical order? ----------
    function doctorLayer(v, f, histStatus) {
      var reasons = [];
      if (f.immunodeficient === true) reasons.push(msg('MO_IMMUNO', {}, ['mo_immuno']));
      if (f.pregnant === true) reasons.push(msg('MO_PREGNANCY', {}, ['mo_pregnancy']));
      if (f.postExposure === true && !(v === 'dtp' && f.woundWithCompleteBasic === true)) reasons.push(msg('MO_POSTEXP', {}, ['mo_postexp']));
      if (f.hasBooklet === false && !SEASONAL[v]) reasons.push(msg('MO_NO_BOOKLET', {}, ['mo_unknown']));
      if (v === 'dtp' && histStatus && histStatus.status === 'CATCH_UP') reasons.push(msg('MO_CATCHUP_DTP', {}, ['mo_catchup_dtp']));
      if (v === 'dtp' && histStatus && histStatus.status === 'INFO_MISSING') reasons.push(msg('MO_CATCHUP_DTP', {}, ['mo_catchup_dtp']));
      return { value: reasons.length ? 'yes' : 'no', reasons: reasons, cite: uniq([].concat.apply([], reasons.map(function (r) { return r.cite; }))) };
    }

    // ---------- counter assistant ----------
    function counter(input) {
      var today = parseDate(input.date);
      var birth = input.birthDate ? parseDate(input.birthDate) : null;
      var age = birth ? ageOn(birth, today) : input.age;
      var facts = Object.assign({ risk: {} }, input.facts || {});
      facts._canton = input.canton;
      var assumptions = [];
      if (facts.pregnant === undefined) { facts.pregnant = false; assumptions.push('ASSUME_NOT_PREGNANT'); }
      if (facts.immunodeficient === undefined && !needsImmunoQuestion(input.vaccines, age)) { facts.immunodeficient = false; assumptions.push('ASSUME_NO_IMMUNODEFICIENCY'); }

      var hist = null;
      if (input.history) { hist = normaliseHistory(input.history); facts.hasBooklet = true; }

      var results = input.vaccines.map(function (v) {
        var questions = [], notes = [];
        var ctx = { today: today, birth: birth, age: age, facts: facts, doses: hist ? hist.doses : [], canton: input.canton };
        var hs = hist && birth ? statusFor(v, ctx) : null;
        if (hs) notes = notes.concat(hs.notes);

        var rec = recommendation(v, age, facts);
        if (rec.value === 'ask') questions.push(rec.question);

        var isFollowUp = facts.followUp && facts.followUp[v] !== undefined ? facts.followUp[v] : (hs ? isSeriesContinuation(v, ctx) : undefined);
        var can = cantonLayer(v, input.canton, age, isFollowUp);

        // Guardrail 2: ask only for facts that change the answer.
        // If the vaccine is not recommended for this person, no further question changes that.
        if (rec.value !== 'no' && age >= 16) {
          if (can.value === 'ask_followup') questions.push('FOLLOWUP_' + v.toUpperCase());
          if (facts.hasBooklet === undefined && !SEASONAL[v] && v !== 'rsv' && can.value !== 'not_allowed') questions.push('HAS_BOOKLET');
          if (v === 'tbe' && PAR.tbe.nonRiskCantons.indexOf(input.canton) >= 0 && facts.staysInTbeArea === undefined) questions.push('TBE_AREA');
          if (facts.immunodeficient === undefined) questions.push('IMMUNODEFICIENT');
        }

        var doc = doctorLayer(v, facts, hs);
        var cov = coverage(v, age, facts, today);

        // extra notes
        if (!hs && (v === 'dtp' || v === 'tbe' || v === 'zoster' || v === 'pneumo' || v === 'meningo')) notes.push(msg('CHECK_BOOKLET_DUE', {}));
        if (v === 'influenza' && (age >= 75 || (age >= 65 && facts.risk.flu === true))) notes.push(msg('FLU_HIGHDOSE', {}, ['flu_highdose']));
        if (v === 'zoster') notes.push(msg('ZOSTER_PRODUCT_TYPE', {}, ['zoster_cov_product']));
        if (v === 'pneumo') notes.push(msg('PNEUMO_PCV_ONLY', {}, ['pneumo_cov_pcv_only']));
        if (v === 'rsv' && !notes.some(function (n) { return n.code === 'RSV_NOT_COVERED'; })) notes.push(msg('RSV_NOT_COVERED', {}, ['rsv_no_cov']));
        if (cov.value === 'not_in_pharmacy_yet') notes.push(msg('REFORM_NOT_YET', { reform: R.meta.reformDate }, ['reform_date']));
        if (cov.value === 'yes') notes.push(msg('FRANCHISE_EXEMPT', {}, ['franchise']));
        if (can.differsFromPharmaSuisse) notes.push(msg('CANTON_DIFFERS', { canton: input.canton }, can.cite));
        if (/pharmaSuisse only/.test(can.confidence || '')) notes.push(msg('CANTON_PS_ONLY', { canton: input.canton }, can.cite));
        // Cantonal table: older or general cantonal texts are less certain -> tell the pharmacist where to check.
        if (/older cantonal text/.test(can.confidence || '')) notes.push(msg('CANTON_OLDER_TEXT', { canton: input.canton, date: can.source && can.source.date }, can.cite));
        if (/cantonal text is general/.test(can.confidence || '')) notes.push(msg('CANTON_GENERAL_TEXT', { canton: input.canton }, can.cite));

        // verdict
        var verdict;
        var reasonCode = null;
        if (age < 16) { verdict = 'REFER_DOCTOR'; reasonCode = 'UNDER_16'; }
        else if (questions.length) verdict = 'NEED_INFO';
        else if (hs && (hs.status === 'UP_TO_DATE' || hs.status === 'DONE')) { verdict = 'NOT_DUE'; reasonCode = hs.status; }
        else if (hs && hs.status === 'SERIES_IN_PROGRESS') { verdict = 'NOT_DUE'; reasonCode = 'SERIES_IN_PROGRESS'; }
        else if (rec.value === 'no') { verdict = 'NOT_RECOMMENDED'; }
        else if (doc.value === 'yes') { verdict = 'REFER_DOCTOR'; reasonCode = doc.reasons[0].code; }
        else if (can.value !== 'allowed') { verdict = 'REFER_DOCTOR'; reasonCode = 'CANTON_' + can.value.toUpperCase(); }
        else if (cov.value === 'yes') verdict = 'GIVE_COVERED';
        else verdict = 'GIVE_SELFPAY';
        if (rec.value === 'optional' && verdict === 'GIVE_SELFPAY') reasonCode = 'OPTIONAL';
        // keep only notes that matter for this verdict
        notes = notes.filter(function (n) {
          if (n.code === 'FRANCHISE_EXEMPT') return verdict === 'GIVE_COVERED';
          if (n.code === 'CHECK_BOOKLET_DUE') return verdict === 'GIVE_COVERED' || verdict === 'GIVE_SELFPAY' || verdict === 'NEED_INFO';
          return true;
        });

        return {
          vaccine: v, verdict: verdict, reason: reasonCode,
          layers: { recommended: rec, covered: cov, canton: can, doctor: doc },
          history: hs, questions: uniq(questions), notes: uniq(notes)
        };
      });

      return {
        input: { date: input.date, age: age, canton: input.canton, vaccines: input.vaccines },
        results: results,
        together: together(input.vaccines),
        questions: uniq([].concat.apply([], results.map(function (r) { return r.questions; }))),
        assumptions: assumptions,
        bookletProblems: hist ? hist.problems : []
      };
    }

    function needsImmunoQuestion(vaccines, age) { return vaccines.indexOf('zoster') >= 0 && age >= 50 && age < 65; }

    function isSeriesContinuation(v, ctx) {
      var map = { dtp: ['T'], tbe: ['TBE'], zoster: ['HZ_SUB'], pneumo: ['PCV13', 'PCV15', 'PCV20', 'PCV21'], meningo: ['MenACWY', 'MenB'] };
      if (!map[v]) return undefined;
      return withAntigen(ctx.doses, map[v]).length > 0;
    }

    function together(vaccines) {
      if (vaccines.length < 2) return null;
      var cite = ['coadmin'];
      if (vaccines.indexOf('rsv') >= 0 && (vaccines.indexOf('influenza') >= 0 || vaccines.indexOf('covid19') >= 0)) cite.push('coadmin_rsv');
      // all 8 case vaccines are non-live in Switzerland -> same day or any interval
      return { value: 'yes', code: 'TOGETHER_OK', cite: cite };
    }

    // ---------- booklet reader: full status overview ----------
    function booklet(input) {
      var today = parseDate(input.date), birth = parseDate(input.birthDate);
      var age = ageOn(birth, today);
      var facts = Object.assign({ risk: {} }, input.facts || {});
      facts._canton = input.canton;
      var hist = normaliseHistory(input.entries);
      var ctx = { today: today, birth: birth, age: age, facts: facts, doses: hist.doses, canton: input.canton };
      var statuses = CASE_VACCINES.map(function (v) { return statusFor(v, ctx); });
      var other = hist.doses.filter(function (d) { return !d.vaccines.length; }).map(function (d) { return { date: d.dateText, product: d.product, antigens: d.antigens, travel: d.travel }; });
      return { age: age, canton: input.canton, statuses: statuses, otherVaccines: other, problems: hist.problems, doses: hist.doses.map(function (d) { return { date: d.dateText, product: d.product, antigens: d.antigens, vaccines: d.vaccines, verified: d.verified, approx: d.approx }; }) };
    }

    return {
      counter: counter, booklet: booklet, resolveProduct: resolveProduct,
      citation: function (id) {
        if (id.indexOf('T01:') === 0) { var key = id.slice(4).split('|'); var r = C.cantons[key[0]] && Object.values(C.cantons[key[0]].vaccines).filter(function (x) { return x.source.row === id.slice(4); })[0]; return r ? { doc: 'T01', title: r.source.title, url: r.source.url, date: r.source.date, row: r.source.row } : null; }
        var c = R.citations[id]; if (!c) return null;
        var s = R.sources[c.doc];
        return { id: id, doc: c.doc, title: s.title, version: s.version, url: s.url, section: c.section, page: c.page, quote: c.quote };
      },
      CASE_VACCINES: CASE_VACCINES
    };
  }

  return { create: create, _util: { parseDate: parseDate, addMonths: addMonths, ageOn: ageOn } };
});

/*
 * Patient explainer texts: disease and known side effects, WORD FOR WORD from Infovac (Universität Genf).
 * The texts are fetched at build time by scripts/fetch_patient_info.py into patient-info.generated.json, which is
 * not committed (Infovac: reproduction needs the rights holder's consent). Without that file the explainer shows
 * the links below only. Nothing here is written or translated by us; Infovac has no English pages.
 */
export type InfoLang = 'de' | 'fr' | 'it';
export interface InfoParagraph { text: string; list: boolean }
export interface InfoPage {
  url: string; title: string; modified: string | null;
  disease: InfoParagraph[]; sideHeading: string | null; sideEffects: InfoParagraph[];
}
export interface PatientInfo {
  source: string; retrieved: string; notice: string;
  vaccines: Record<string, Partial<Record<InfoLang, InfoPage>>[]>;
}

const generated = import.meta.glob<PatientInfo>('./patient-info.generated.json', { eager: true, import: 'default' });
export const PATIENT_INFO: PatientInfo | null = Object.values(generated)[0] ?? null;

/** Infovac page per vaccine and language (dT/dTpa: tetanus, diphtheria, pertussis). Links only. */
export const INFOVAC_PAGES: Record<string, Record<InfoLang, string>[]> = {
  "influenza": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/grippe",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/grippe",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/influenza"
    }
  ],
  "covid19": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/coronavirus-covid-19",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/coronavirus-covid-19",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/coronavirus-covid-19"
    }
  ],
  "tbe": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/zeckenencephalitis-fsme",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/meningo-encephalite-a-tiques",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/meningoencefalite-da-zecche"
    }
  ],
  "zoster": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/guertelrose-herpes-zoster",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/zona-herpes-zoster",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/herpes-zoster"
    }
  ],
  "dtp": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/tetanus",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/tetanos",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/tetano"
    },
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/diphtherie",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/diphterie",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/difterite"
    },
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/keuchhusten-pertussis",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/coqueluche",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/pertosse"
    }
  ],
  "pneumo": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/pneumokokken",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/pneumocoques",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/pneumococchi"
    }
  ],
  "meningo": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/meningokokken",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/meningocoques",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/meningococchi"
    }
  ],
  "rsv": [
    {
      "de": "https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/respiratorisches-synzytial-virus-rsv",
      "fr": "https://www.infovac.ch/fr/les-vaccins/par-maladie/virus-respiratoire-syncytial-vrs",
      "it": "https://www.infovac.ch/it/vaccinationi/per-le-malattie/virus-respiratorio-sinciziale-rsv"
    }
  ]
};

export const SWISSMEDICINFO_URL = 'https://www.swissmedicinfo.ch/';
export const isInfoLang = (lang: string): lang is InfoLang => lang === 'de' || lang === 'fr' || lang === 'it';

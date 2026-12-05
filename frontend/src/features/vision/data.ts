/*
 * FICTIONAL data for the "Future vision" concept only. Nothing here is real: no real people, pharmacies, demand
 * figures or prices. It is never used by the counter assistant, the booklet reader or the patient explainer.
 */

export const PATIENT = {
  name: 'Lea Muster', age: 67, canton: 'ZH',
  status: [
    { vaccine: 'Influenza', state: 'due', text: 'Next season dose due from October', when: 'Oct 2027' },
    { vaccine: 'TBE (FSME)', state: 'ok', text: 'Up to date', when: 'Booster 2031' },
    { vaccine: 'Herpes zoster', state: 'open', text: 'Ask at the pharmacy', when: '—' },
    { vaccine: 'Covid-19', state: 'due', text: 'Autumn dose due', when: 'Oct 2027' },
    { vaccine: 'Diphtheria / Tetanus', state: 'ok', text: 'Up to date', when: 'Booster 2036' },
  ] as { vaccine: string; state: 'ok' | 'due' | 'open'; text: string; when: string }[],
  history: [
    { date: '2026-10-21', vaccine: 'Influenza', by: 'Apotheke am See (fictional)' },
    { date: '2025-04-03', vaccine: 'TBE (FSME)', by: 'Dorfapotheke Nord (fictional)' },
    { date: '2016-05-22', vaccine: 'Diphtheria / Tetanus', by: 'Hausarztpraxis (fictional)' },
  ],
};

export const SERVICES = ['Influenza', 'Covid-19', 'TBE (FSME)', 'Herpes zoster', 'Pneumococcal'] as const;
export type Service = typeof SERVICES[number];

/** Fictional pharmacies on a fictional lakeside map (coordinates in map units, 100 units ≈ 1 km). */
export const PHARMACIES: { id: string; name: string; x: number; y: number; services: Service[]; open: string; slots: number }[] = [
  { id: 'p1', name: 'Apotheke am See', x: 210, y: 120, services: ['Influenza', 'Covid-19', 'TBE (FSME)'], open: 'until 18:30', slots: 4 },
  { id: 'p2', name: 'Bahnhof-Apotheke', x: 330, y: 92, services: ['Influenza', 'Covid-19', 'TBE (FSME)', 'Herpes zoster', 'Pneumococcal'], open: 'until 20:00', slots: 7 },
  { id: 'p3', name: 'Dorfapotheke Nord', x: 120, y: 60, services: ['Influenza', 'TBE (FSME)'], open: 'until 18:00', slots: 2 },
  { id: 'p4', name: 'Pharmacie du Lac', x: 470, y: 150, services: ['Influenza', 'Covid-19', 'Herpes zoster'], open: 'until 19:00', slots: 5 },
  { id: 'p5', name: 'Altstadt-Apotheke', x: 395, y: 58, services: ['Influenza'], open: 'until 18:30', slots: 1 },
  { id: 'p6', name: 'Apotheke Seefeld', x: 545, y: 85, services: ['Influenza', 'TBE (FSME)', 'Pneumococcal'], open: 'until 18:00', slots: 3 },
  { id: 'p7', name: 'Quartier-Apotheke Süd', x: 260, y: 300, services: ['Influenza', 'Covid-19', 'Herpes zoster', 'Pneumococcal'], open: 'until 19:00', slots: 6 },
  { id: 'p8', name: 'Pharmacie des Vignes', x: 430, y: 318, services: ['TBE (FSME)', 'Influenza'], open: 'until 18:00', slots: 2 },
];
export const HOME = { x: 240, y: 150 };

/** Canton tile map (approximate positions on a grid). */
export const CANTON_TILES: [string, number, number][] = [
  ['BS', 2, 0], ['SH', 5, 0], ['TG', 6, 0],
  ['JU', 1, 1], ['BL', 2, 1], ['SO', 3, 1], ['AG', 4, 1], ['ZH', 5, 1], ['SG', 6, 1], ['AR', 7, 1], ['AI', 8, 1],
  ['NE', 1, 2], ['BE', 3, 2], ['LU', 4, 2], ['ZG', 5, 2], ['SZ', 6, 2], ['GL', 7, 2],
  ['VD', 1, 3], ['FR', 2, 3], ['OW', 4, 3], ['NW', 5, 3], ['UR', 6, 3], ['GR', 7, 3],
  ['GE', 0, 4], ['VS', 3, 4], ['TI', 6, 4],
];

/** A stable pseudo-random number per key (so the fictional figures do not jump between renders). */
export function seeded(key: string): number {
  let h = 2166136261;
  for (const c of key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

/** Fictional, anonymised demand index (0–100) per canton and vaccine. */
export const demandIndex = (canton: string, service: Service) => Math.round(25 + seeded(canton + service) * 75);
/** Fictional vaccinating-pharmacy count per canton. */
export const pharmacyCount = (canton: string) => Math.round(8 + seeded('n' + canton) * 140);

/** Fictional expected doses per week (the season planner), from opted-in, anonymised due dates. */
export function weeklyDemand(canton: string, service: Service): { week: string; doses: number }[] {
  const weeks = ['W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46', 'W47', 'W48', 'W49', 'W50', 'W51', 'W52'];
  const peak = service === 'TBE (FSME)' ? 1 : service === 'Herpes zoster' || service === 'Pneumococcal' ? 6 : 4;
  const scale = demandIndex(canton, service) * (service === 'Influenza' ? 9 : service === 'Covid-19' ? 6 : 2.5);
  return weeks.map((week, i) => {
    const shape = Math.exp(-((i - peak) ** 2) / 14);
    const noise = 0.85 + seeded(canton + service + week) * 0.3;
    return { week, doses: Math.max(20, Math.round(scale * shape * noise)) };
  });
}

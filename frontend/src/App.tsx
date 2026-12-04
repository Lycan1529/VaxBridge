import { useEffect, useState } from 'react';

type Language = 'de' | 'fr';
const copy = {
  de: {
    eyebrow: 'GSK × START Hack League Zurich 2026',
    title: 'Impfentscheidungen. Nachvollziehbar.',
    intro: 'Eine gemeinsame Grundlage für die Impfberatung in Schweizer Apotheken.',
    warning: 'Entwicklungsstand: Grundlage. Keine medizinischen Empfehlungen oder geprüften Regeln verfügbar. Nicht für die Patientenversorgung verwenden.',
    planned: 'Geplant',
    modules: [
      ['Beratungsassistent', 'Strukturierter Kontext, gezielte Rückfragen und getrennte Ergebnisse mit Quellen.'],
      ['Patientenerklärung', 'Kurze, verständliche Erklärungen auf Deutsch und Französisch.'],
      ['Impfausweis lesen', 'Einträge erkennen, Unsicherheiten prüfen und durch die Apothekerin oder den Apotheker bestätigen.'],
    ],
    footer: 'Referenzdatum: 05.12.2026 · Keine Patientendaten eingeben.',
  },
  fr: {
    eyebrow: 'GSK × START Hack League Zurich 2026',
    title: 'Des décisions vaccinales traçables.',
    intro: 'Une base commune pour le conseil vaccinal dans les pharmacies suisses.',
    warning: 'État : fondation technique. Aucune recommandation médicale ni règle vérifiée disponible. Ne pas utiliser pour les soins aux patients.',
    planned: 'Prévu',
    modules: [
      ['Assistant au comptoir', 'Contexte structuré, questions ciblées et résultats distincts avec leurs sources.'],
      ['Explication au patient', 'Des explications courtes et compréhensibles en allemand et en français.'],
      ['Lecture du carnet vaccinal', 'Extraire les entrées, vérifier les incertitudes et obtenir la confirmation du pharmacien.'],
    ],
    footer: 'Date de référence : 05.12.2026 · Ne saisir aucune donnée patient.',
  },
};

export function App() {
  const [language, setLanguage] = useState<Language>('de');
  const c = copy[language];
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return <main>
    <header>
      <a className="brand" href="#content">GSK <span>Vaccine Navigator</span></a>
      <nav aria-label="Sprache / Langue">
        {(['de', 'fr'] as const).map(lang => <button key={lang} type="button"
          lang={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}>
          {lang === 'de' ? 'Deutsch' : 'Français'}
        </button>)}
      </nav>
    </header>
    <section id="content" className="intro" aria-labelledby="title">
      <p className="eyebrow">{c.eyebrow}</p>
      <h1 id="title">{c.title}</h1>
      <p className="lead">{c.intro}</p>
      <p className="notice" role="status">{c.warning}</p>
    </section>
    <section className="modules" aria-label={language === 'de' ? 'Geplante Module' : 'Modules prévus'}>
      {c.modules.map(([title, description], i) => <article key={i}>
        <div className="module-top"><span className="number">0{i + 1}</span><span className="badge">{c.planned}</span></div>
        <h2>{title}</h2><p>{description}</p>
      </article>)}
    </section>
    <footer>{c.footer}</footer>
  </main>;
}

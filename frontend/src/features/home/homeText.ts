/* Welcome screen texts (DE / FR / EN / IT). Product and process wording only: no clinical content. */
import type { Lang } from '../../integration/types';

export interface HomeText {
  workspace: string; demo: string; title1: string; title2: string; subtitle: string; start: string; resume: string; startHint: string;
  nodes: { booklet: string; evidence: string; verification: string; understanding: string };
  chapterTitle: string; chapterText: string; chapterCta: string;
  copilotTitle: string; copilotText: string; copilotCta: string;
  explainerTitle: string; explainerText: string; explainerCta: string;
  scanStat: string; scanLabel: string; scanMax: string; vaccinesStat: string; vaccinesLabel: string; langStat: string; langLabel: string;
  visionTitle: string; visionText: string; visionCta: string;
  previewRows: [string, string, string]; previewChecks: [string, string, string]; previewQ: string; previewA: string;
  footer: string; homeLabel: string;
}

const de: HomeText = {
  homeLabel: 'Startseite',
  workspace: 'Arbeitsplatz für Apothekerinnen und Apotheker', demo: 'Demonstration mit fiktiven Daten · keine Anmeldung, kein Zugriffsschutz',
  title1: 'Geschichte verbinden.', title2: 'Vertrauen schaffen.',
  subtitle: 'Intelligente Impfberatung: Impfgeschichte, klinische Evidenz und fachliche Erfahrung an einem Ort.',
  start: 'Beratung starten', resume: 'Zur laufenden Beratung', startHint: 'Neue Beratung: frühere Angaben, Fotos und Fragen werden gelöscht.',
  nodes: { booklet: 'Impfausweis', evidence: 'Klinische Evidenz', verification: 'Fachliche Prüfung', understanding: 'Patientenverständnis' },
  chapterTitle: 'Impfausweis-Scan', chapterText: 'Impfausweis fotografieren und den Impfverlauf Eintrag für Eintrag rekonstruieren, jeder mit seiner Stelle im Original.', chapterCta: 'Scan starten',
  copilotTitle: 'Apotheken-Assistent', copilotText: 'Alter, Impfungen und Sicherheitsfragen erfassen. Jede Antwort mit Quelle und den Regeln des Kantons.', copilotCta: 'Beratung starten',
  explainerTitle: 'Patienten-Erklärung', explainerText: 'Nutzen, mögliche Nebenwirkungen und Kosten in einfacher Sprache, während der Beratung erklärt.', explainerCta: 'Erklärung öffnen',
  scanStat: '30 s', scanLabel: 'Ziel vom Foto zum Impfverlauf', scanMax: 'höchstens 60 s',
  vaccinesStat: '8', vaccinesLabel: 'Impfgruppen geprüft', langStat: '4', langLabel: 'Sprachen: DE · FR · EN · IT',
  visionTitle: 'Zukunftsvision', visionText: 'Wie es weitergehen könnte, wenn Impfdaten sicher gespeichert werden können. Separate Simulation.', visionCta: 'Simulation öffnen',
  previewRows: ['16.06.1992 · DiTePer + Polio', '05.11.1993 · MMR', '19.01.2016 · FSME-Immun'],
  previewChecks: ['Alter', 'Impfungen', 'Sicherheitscheck'], previewQ: 'Welche Nebenwirkungen sind häufig?', previewA: 'Antwort nur aus dem Informationsblatt',
  footer: 'Prototyp für Tests mit fiktiven Daten. Nichts wird gespeichert. Den Entscheid trifft die Apothekerin oder der Apotheker.',
};
const fr: HomeText = {
  homeLabel: 'Accueil',
  workspace: 'Espace de travail pour pharmaciennes et pharmaciens', demo: 'Démonstration avec données fictives · sans connexion ni contrôle d’accès',
  title1: 'Relier l’historique.', title2: 'Bâtir la confiance.',
  subtitle: 'Conseil vaccinal intelligent : historique vaccinal, preuves cliniques et expertise professionnelle réunis.',
  start: 'Démarrer la consultation', resume: 'Reprendre la consultation', startHint: 'Nouvelle consultation : données, photos et questions précédentes sont effacées.',
  nodes: { booklet: 'Carnet de vaccination', evidence: 'Preuves cliniques', verification: 'Vérification professionnelle', understanding: 'Compréhension du patient' },
  chapterTitle: 'Scan du carnet de vaccination', chapterText: 'Photographier le carnet et reconstruire l’historique entrée par entrée, chacune avec son emplacement dans l’original.', chapterCta: 'Lancer le scan',
  copilotTitle: 'Assistant du pharmacien', copilotText: 'Saisir l’âge, les vaccins et les questions de sécurité. Chaque réponse avec sa source et les règles du canton.', copilotCta: 'Démarrer la consultation',
  explainerTitle: 'Explications pour le patient', explainerText: 'Bénéfices, effets secondaires possibles et coûts en langage simple, expliqués pendant la consultation.', explainerCta: 'Ouvrir l’explication',
  scanStat: '30 s', scanLabel: 'Objectif de la photo à l’historique', scanMax: '60 s au maximum',
  vaccinesStat: '8', vaccinesLabel: 'groupes de vaccins évalués', langStat: '4', langLabel: 'langues : DE · FR · EN · IT',
  visionTitle: 'Vision d’avenir', visionText: 'La suite possible si les données vaccinales pouvaient être stockées en sécurité. Simulation séparée.', visionCta: 'Ouvrir la simulation',
  previewRows: ['16.06.1992 · DiTePer + Polio', '05.11.1993 · ROR', '19.01.2016 · FSME-Immun'],
  previewChecks: ['Âge', 'Vaccins', 'Contrôle de sécurité'], previewQ: 'Quels effets secondaires sont fréquents ?', previewA: 'Réponse uniquement tirée de la fiche',
  footer: 'Prototype de test avec données fictives. Rien n’est enregistré. La décision appartient au pharmacien ou à la pharmacienne.',
};
const en: HomeText = {
  homeLabel: 'Home',
  workspace: 'Workspace for pharmacists', demo: 'Demonstration with fictional data · no sign-in, no access control',
  title1: 'Connecting history.', title2: 'Building trust.',
  subtitle: 'Intelligent vaccination support, connecting patient history, clinical evidence and professional expertise.',
  start: 'Start consultation', resume: 'Back to the current consultation', startHint: 'A new consultation clears earlier answers, photos and questions.',
  nodes: { booklet: 'Vaccination booklet', evidence: 'Clinical evidence', verification: 'Professional verification', understanding: 'Patient understanding' },
  chapterTitle: 'Vaccination booklet scan', chapterText: 'Photograph the booklet and reconstruct the vaccination history entry by entry, each traced to its place in the original.', chapterCta: 'Start the scan',
  copilotTitle: 'Pharmacist Copilot', copilotText: 'Record age, vaccines and safety questions. Every answer with its source and the canton’s rules.', copilotCta: 'Start consultation',
  explainerTitle: 'Patient Explainer', explainerText: 'Benefits, possible side effects and costs in plain words, explained during the consultation.', explainerCta: 'Open the explainer',
  scanStat: '30 s', scanLabel: 'target from photo to timeline', scanMax: '60 s maximum',
  vaccinesStat: '8', vaccinesLabel: 'vaccine categories assessed', langStat: '4', langLabel: 'languages: DE · FR · EN · IT',
  visionTitle: 'Future Vision', visionText: 'What could come next if vaccination data could be stored safely. A separate simulation.', visionCta: 'Open the simulation',
  previewRows: ['16.06.1992 · DiTePer + Polio', '05.11.1993 · MMR', '19.01.2016 · FSME-Immun'],
  previewChecks: ['Age', 'Vaccines', 'Safety check'], previewQ: 'Which side effects are common?', previewA: 'Answered only from the information sheet',
  footer: 'Test prototype with fictional data. Nothing is stored. The pharmacist makes the decision.',
};
const it: HomeText = {
  homeLabel: 'Pagina iniziale',
  workspace: 'Postazione per farmaciste e farmacisti', demo: 'Dimostrazione con dati fittizi · nessun accesso, nessun controllo degli accessi',
  title1: 'Collegare la storia.', title2: 'Costruire la fiducia.',
  subtitle: 'Consulenza vaccinale intelligente: storia vaccinale, evidenze cliniche ed esperienza professionale in un unico luogo.',
  start: 'Avvia la consulenza', resume: 'Torna alla consulenza in corso', startHint: 'Una nuova consulenza cancella risposte, foto e domande precedenti.',
  nodes: { booklet: 'Libretto vaccinale', evidence: 'Evidenze cliniche', verification: 'Verifica professionale', understanding: 'Comprensione del paziente' },
  chapterTitle: 'Scansione del libretto vaccinale', chapterText: 'Fotografare il libretto e ricostruire la storia vaccinale voce per voce, ognuna con il suo punto nell’originale.', chapterCta: 'Avvia la scansione',
  copilotTitle: 'Assistente del farmacista', copilotText: 'Registrare età, vaccini e domande di sicurezza. Ogni risposta con la fonte e le regole del cantone.', copilotCta: 'Avvia la consulenza',
  explainerTitle: 'Spiegazioni per il paziente', explainerText: 'Benefici, possibili effetti collaterali e costi in parole semplici, spiegati durante la consulenza.', explainerCta: 'Apri la spiegazione',
  scanStat: '30 s', scanLabel: 'obiettivo dalla foto alla cronologia', scanMax: 'al massimo 60 s',
  vaccinesStat: '8', vaccinesLabel: 'gruppi di vaccini valutati', langStat: '4', langLabel: 'lingue: DE · FR · EN · IT',
  visionTitle: 'Visione futura', visionText: 'Il possibile futuro se i dati vaccinali potessero essere salvati in sicurezza. Simulazione separata.', visionCta: 'Apri la simulazione',
  previewRows: ['16.06.1992 · DiTePer + Polio', '05.11.1993 · MPR', '19.01.2016 · FSME-Immun'],
  previewChecks: ['Età', 'Vaccini', 'Controllo di sicurezza'], previewQ: 'Quali effetti collaterali sono frequenti?', previewA: 'Risposta solo dal foglio informativo',
  footer: 'Prototipo di prova con dati fittizi. Nulla viene salvato. La decisione spetta al farmacista o alla farmacista.',
};
export const HOME_TEXT: Record<Lang, HomeText> = { de, fr, en, it };

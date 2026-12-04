/*
 * Interface labels only. Every decision text (verdicts, reasons, questions, notes, calculation steps)
 * comes from the engine's own i18n via integration/engine.ts `t()`, so the language never changes a decision.
 */
import type { Lang, Verdict } from '../integration/types';

const de = {
  quickLabel: 'Schnelleingabe', quickPlaceholder: 'z. B. 55, Grippe + Zoster, NE', quickApply: 'Übernehmen', quickRecognised: 'Erkannt', quickUnknown: 'nicht erkannt: {words}', changed: 'Geändert',
  appName: 'Impf-Kompass', tagline: 'Gesicherte Impfauskunft für die Apotheke',
  canton: 'Kanton', date: 'Datum', language: 'Sprache', newPatient: 'Neue Person',
  tabCounter: 'Schalter-Assistent', tabBooklet: 'Impfausweis', tabExplainer: 'Patienten-Info',
  timer: 'Zeit seit neuer Person',
  age: 'Alter', vaccines: 'Impfungen', emptyHint: 'Alter eingeben und Impfungen antippen.',
  safety: 'Sicherheitscheck', pregnant: 'Schwanger', immuno: 'Immunschwäche', booklet: 'Impfausweis vorhanden',
  yes: 'Ja', no: 'Nein', unknown: 'Unbekannt', openQuestions: 'Offene Fragen – ändern das Ergebnis',
  together: 'Zusammen heute?', historyLoaded: 'Impfausweis geladen', remove: 'entfernen',
  sources: 'Quellen', source: 'Quelle', openDocument: 'Dokument öffnen', version: 'Version', section: 'Abschnitt', page: 'Seite', row: 'Zeile',
  showCalc: 'Berechnung zeigen', due: 'fällig ab', notes: 'Hinweise', cantonConditions: 'Kantonale Bedingungen',
  engineError: 'Keine sichere Auskunft möglich. Bitte Angaben prüfen oder Fachperson beiziehen.',
  originalQuote: 'Originalzitat (Quelldokument)',
  // booklet
  bookletStart: 'Impfausweis', demoBooklet: 'Beispiel-Impfausweis (fiktiv)', emptyBooklet: 'Leer – manuell erfassen',
  birthDate: 'Geburtsdatum', photo: 'Foto des Impfausweises', photoHint: 'Das Foto wird nur auf diesem Gerät gelesen und nicht gespeichert. Jede erkannte Zeile gilt als unsicher und ohne Stempel, bis sie bestätigt oder korrigiert ist.',
  readPhoto: 'Foto lesen (auf dem Gerät)', readingPhoto: 'Foto wird gelesen …', photoRead: '{n} Zeile(n) erkannt – bitte jede prüfen.', photoFailed: 'Texterkennung hier nicht verfügbar (z. B. Datei direkt geöffnet). App über «npm run preview» starten oder Einträge von Hand erfassen.', flagPhoto: 'Aus Foto gelesen', flagNoDate: 'Kein Datum',
  photoRemove: 'Foto entfernen', entries: 'Erkannte Einträge', entryDate: 'Datum', entryProduct: 'Impfstoff (wie im Ausweis)', entryRaw: 'Originaltext', entryPage: 'Seite im Ausweis', entryVerified: 'Bestätigung', entryState: 'Status', entryActions: 'Prüfung',
  confirm: 'Bestätigen', correct: 'Korrigieren', cantRead: 'Nicht lesbar', save: 'Übernehmen', cancel: 'Abbrechen', delete: 'Löschen',
  addEntry: 'Eintrag hinzufügen', add: 'Hinzufügen',
  flagConfirmed: 'Bestätigt', flagUncertain: 'Unsicher', flagUnreadable: 'Nicht lesbar', flagYearOnly: 'Nur Jahr', flagDuplicate: 'Mögliches Duplikat', flagUnverified: 'Ohne Stempel', flagUnrecognised: 'Nicht erkannt', flagPharmacist: 'Von Apotheke erfasst', flagTravel: 'Reiseimpfung',
  reviewGate: '{n} Eintrag/Einträge müssen geprüft werden, bevor der Impfstatus berechnet wird.',
  reviewDone: 'Alle unsicheren Einträge sind geprüft.',
  needBirthDate: 'Geburtsdatum eingeben, um den Impfstatus zu berechnen.',
  statusTitle: 'Impfstatus (8 Impfungen)', problems: 'Zu prüfen', other: 'Weitere Impfungen (nicht im Fall-Umfang)',
  useInCounter: 'Im Schalter-Assistenten verwenden', recognisedAs: 'erkannt als',
  verifiedOpt: { stamp: 'Stempel', signature: 'Unterschrift', none: 'ohne Stempel', patient_report: 'laut Patient/in', copied: 'abgeschrieben' },
  pageOpt: { dtp: 'Di/Te/Per/Polio', influenza: 'Grippe', tbe: 'FSME', mmr: 'MMR', other: 'Andere' },
  // explainer
  explainerTitle: 'Information für die Patientin / den Patienten', explainerLang: 'Sprache der Information',
  explainerEmpty: 'Zuerst im Schalter-Assistenten Alter und Impfungen erfassen.',
  explainerIncomplete: 'Die Beurteilung ist noch nicht vollständig. Bitte zuerst die offenen Fragen im Schalter-Assistenten beantworten.',
  print: 'Drucken', nextDose: 'Nächste Dosis ab', checkedSources: 'Geprüfte Quellen',
  explainerDisclaimer: 'Allgemeine Information, keine Diagnose. Die Apothekerin / der Apotheker entscheidet. Bei Fragen zu Ihrer Gesundheit wenden Sie sich an Ihre Ärztin oder Ihren Arzt.',
  explainerFor: 'Stand {date} · Kanton {canton}',
  explainerPending: 'Erklärtexte zu Krankheit und Nebenwirkungen folgen, sobald geprüfte Quelltexte vorliegen.',
  footer: 'Prototyp · fiktive Daten · nichts wird gespeichert, nichts verlässt das Gerät · Entscheid liegt bei der Apothekerin / dem Apotheker',
};

type UI = typeof de;

const fr: UI = {
  quickLabel: 'Saisie rapide', quickPlaceholder: 'p. ex. 55 ans, grippe et zona, VD', quickApply: 'Appliquer', quickRecognised: 'Reconnu', quickUnknown: 'non reconnu : {words}', changed: 'Modifié',
  appName: 'Impf-Kompass', tagline: 'Information vaccinale fiable pour la pharmacie',
  canton: 'Canton', date: 'Date', language: 'Langue', newPatient: 'Nouvelle personne',
  tabCounter: 'Assistant comptoir', tabBooklet: 'Carnet de vaccination', tabExplainer: 'Info patient',
  timer: 'Temps depuis nouvelle personne',
  age: 'Âge', vaccines: 'Vaccins', emptyHint: 'Saisir l’âge et toucher les vaccins.',
  safety: 'Contrôle de sécurité', pregnant: 'Enceinte', immuno: 'Immunodéficience', booklet: 'Carnet disponible',
  yes: 'Oui', no: 'Non', unknown: 'Inconnu', openQuestions: 'Questions ouvertes – elles changent le résultat',
  together: 'Ensemble aujourd’hui ?', historyLoaded: 'Carnet chargé', remove: 'retirer',
  sources: 'Sources', source: 'Source', openDocument: 'Ouvrir le document', version: 'Version', section: 'Section', page: 'Page', row: 'Ligne',
  showCalc: 'Afficher le calcul', due: 'dû dès le', notes: 'Remarques', cantonConditions: 'Conditions cantonales',
  engineError: 'Aucune réponse sûre possible. Vérifier les données ou consulter un·e spécialiste.',
  originalQuote: 'Citation originale (document source)',
  bookletStart: 'Carnet de vaccination', demoBooklet: 'Carnet d’exemple (fictif)', emptyBooklet: 'Vide – saisie manuelle',
  birthDate: 'Date de naissance', photo: 'Photo du carnet', photoHint: 'La photo est lue uniquement sur cet appareil et n’est pas enregistrée. Chaque ligne reconnue est considérée comme incertaine et sans timbre jusqu’à confirmation ou correction.',
  readPhoto: 'Lire la photo (sur l’appareil)', readingPhoto: 'Lecture de la photo …', photoRead: '{n} ligne(s) reconnue(s) – vérifier chacune.', photoFailed: 'Reconnaissance de texte indisponible ici (p. ex. fichier ouvert directement). Lancer l’app avec « npm run preview » ou saisir les entrées à la main.', flagPhoto: 'Lu sur la photo', flagNoDate: 'Pas de date',
  photoRemove: 'Retirer la photo', entries: 'Entrées reconnues', entryDate: 'Date', entryProduct: 'Vaccin (comme dans le carnet)', entryRaw: 'Texte original', entryPage: 'Page du carnet', entryVerified: 'Confirmation', entryState: 'Statut', entryActions: 'Vérification',
  confirm: 'Confirmer', correct: 'Corriger', cantRead: 'Illisible', save: 'Appliquer', cancel: 'Annuler', delete: 'Supprimer',
  addEntry: 'Ajouter une entrée', add: 'Ajouter',
  flagConfirmed: 'Confirmé', flagUncertain: 'Incertain', flagUnreadable: 'Illisible', flagYearOnly: 'Année seulement', flagDuplicate: 'Doublon possible', flagUnverified: 'Sans timbre', flagUnrecognised: 'Non reconnu', flagPharmacist: 'Saisi par la pharmacie', flagTravel: 'Vaccin de voyage',
  reviewGate: '{n} entrée(s) doivent être vérifiées avant le calcul du statut vaccinal.',
  reviewDone: 'Toutes les entrées incertaines sont vérifiées.',
  needBirthDate: 'Saisir la date de naissance pour calculer le statut vaccinal.',
  statusTitle: 'Statut vaccinal (8 vaccins)', problems: 'À vérifier', other: 'Autres vaccins (hors périmètre du cas)',
  useInCounter: 'Utiliser dans l’assistant comptoir', recognisedAs: 'reconnu comme',
  verifiedOpt: { stamp: 'Timbre', signature: 'Signature', none: 'sans timbre', patient_report: 'selon le/la patient·e', copied: 'recopié' },
  pageOpt: { dtp: 'Di/Té/Coq/Polio', influenza: 'Grippe', tbe: 'FSME', mmr: 'ROR', other: 'Autres' },
  explainerTitle: 'Information pour la patiente / le patient', explainerLang: 'Langue de l’information',
  explainerEmpty: 'Saisir d’abord l’âge et les vaccins dans l’assistant comptoir.',
  explainerIncomplete: 'L’évaluation n’est pas encore complète. Répondre d’abord aux questions ouvertes dans l’assistant comptoir.',
  print: 'Imprimer', nextDose: 'Prochaine dose dès le', checkedSources: 'Sources vérifiées',
  explainerDisclaimer: 'Information générale, pas de diagnostic. La pharmacienne / le pharmacien décide. Pour toute question sur votre santé, adressez-vous à votre médecin.',
  explainerFor: 'État au {date} · canton {canton}',
  explainerPending: 'Les textes sur la maladie et les effets secondaires suivront dès que des sources vérifiées seront disponibles.',
  footer: 'Prototype · données fictives · rien n’est enregistré, rien ne quitte l’appareil · la décision revient au/à la pharmacien·ne',
};

const en: UI = {
  quickLabel: 'Quick entry', quickPlaceholder: 'e.g. 70, flu + shingles, ZH', quickApply: 'Apply', quickRecognised: 'Recognised', quickUnknown: 'not recognised: {words}', changed: 'Changed',
  appName: 'Impf-Kompass', tagline: 'Trusted vaccine answers for the pharmacy counter',
  canton: 'Canton', date: 'Date', language: 'Language', newPatient: 'New patient',
  tabCounter: 'Counter assistant', tabBooklet: 'Vaccination booklet', tabExplainer: 'Patient info',
  timer: 'Time since new patient',
  age: 'Age', vaccines: 'Vaccines', emptyHint: 'Enter the age and tap the vaccines.',
  safety: 'Safety check', pregnant: 'Pregnant', immuno: 'Immunodeficiency', booklet: 'Booklet available',
  yes: 'Yes', no: 'No', unknown: 'Unknown', openQuestions: 'Open questions – they change the answer',
  together: 'Together today?', historyLoaded: 'Booklet loaded', remove: 'remove',
  sources: 'Sources', source: 'Source', openDocument: 'Open document', version: 'Version', section: 'Section', page: 'Page', row: 'Row',
  showCalc: 'Show calculation', due: 'due from', notes: 'Notes', cantonConditions: 'Cantonal conditions',
  engineError: 'No safe answer possible. Check the inputs or ask a specialist.',
  originalQuote: 'Original quote (source document)',
  bookletStart: 'Vaccination booklet', demoBooklet: 'Demo booklet (fictional)', emptyBooklet: 'Empty – enter manually',
  birthDate: 'Date of birth', photo: 'Booklet photo', photoHint: 'The photo is read only on this device and is not stored. Every recognised line counts as uncertain and unstamped until it is confirmed or corrected.',
  readPhoto: 'Read photo (on device)', readingPhoto: 'Reading photo …', photoRead: '{n} line(s) recognised – check each one.', photoFailed: 'Text recognition not available here (e.g. file opened directly). Start the app with “npm run preview” or enter the entries by hand.', flagPhoto: 'Read from photo', flagNoDate: 'No date',
  photoRemove: 'Remove photo', entries: 'Entries recognised', entryDate: 'Date', entryProduct: 'Vaccine (as written)', entryRaw: 'Original text', entryPage: 'Booklet page', entryVerified: 'Confirmation', entryState: 'Status', entryActions: 'Review',
  confirm: 'Confirm', correct: 'Correct', cantRead: 'Can’t read', save: 'Apply', cancel: 'Cancel', delete: 'Delete',
  addEntry: 'Add entry', add: 'Add',
  flagConfirmed: 'Confirmed', flagUncertain: 'Uncertain', flagUnreadable: 'Unreadable', flagYearOnly: 'Year only', flagDuplicate: 'Possible duplicate', flagUnverified: 'No stamp', flagUnrecognised: 'Not recognised', flagPharmacist: 'Entered by pharmacy', flagTravel: 'Travel vaccine',
  reviewGate: '{n} entry/entries must be reviewed before the vaccination status is calculated.',
  reviewDone: 'All uncertain entries have been reviewed.',
  needBirthDate: 'Enter the date of birth to calculate the vaccination status.',
  statusTitle: 'Vaccination status (8 vaccines)', problems: 'To check', other: 'Other vaccines (outside case scope)',
  useInCounter: 'Use in counter assistant', recognisedAs: 'recognised as',
  verifiedOpt: { stamp: 'Stamp', signature: 'Signature', none: 'no stamp', patient_report: 'patient report', copied: 'copied in later' },
  pageOpt: { dtp: 'Di/Te/Per/Polio', influenza: 'Influenza', tbe: 'TBE', mmr: 'MMR', other: 'Other' },
  explainerTitle: 'Information for the patient', explainerLang: 'Language of the handout',
  explainerEmpty: 'First enter the age and vaccines in the counter assistant.',
  explainerIncomplete: 'The assessment is not complete yet. Answer the open questions in the counter assistant first.',
  print: 'Print', nextDose: 'Next dose from', checkedSources: 'Sources checked',
  explainerDisclaimer: 'General information, not a diagnosis. The pharmacist decides. For questions about your health, ask your doctor.',
  explainerFor: 'As of {date} · canton {canton}',
  explainerPending: 'Texts on the disease and side effects will follow once reviewed sources are available.',
  footer: 'Prototype · fictional data · nothing is stored, nothing leaves the device · the pharmacist decides',
};

export const UI_TEXT: Record<Lang, UI> = { de, fr, en };
export const LANGS: { code: Lang; label: string }[] = [{ code: 'de', label: 'DE' }, { code: 'fr', label: 'FR' }, { code: 'en', label: 'EN' }];

/** Patient-facing wording of each engine verdict (plain-language restatement, no new claims). */
export const PATIENT_VERDICT: Record<Lang, Record<Exclude<Verdict, 'NEED_INFO'>, string>> = {
  de: {
    GIVE_COVERED: 'Kann heute in der Apotheke geimpft werden – die Grundversicherung bezahlt.',
    GIVE_SELFPAY: 'Kann heute in der Apotheke geimpft werden – die Kosten tragen Sie selbst.',
    REFER_DOCTOR: 'Bitte besprechen Sie diese Impfung mit Ihrer Ärztin oder Ihrem Arzt.',
    NOT_RECOMMENDED: 'Für Sie derzeit nicht routinemässig empfohlen.',
    NOT_DUE: 'Aktuell nicht fällig.',
  },
  fr: {
    GIVE_COVERED: 'Peut être faite aujourd’hui en pharmacie – l’assurance de base paie.',
    GIVE_SELFPAY: 'Peut être faite aujourd’hui en pharmacie – à vos frais.',
    REFER_DOCTOR: 'Veuillez parler de cette vaccination avec votre médecin.',
    NOT_RECOMMENDED: 'Pas recommandée de routine pour vous actuellement.',
    NOT_DUE: 'Pas due actuellement.',
  },
  en: {
    GIVE_COVERED: 'Can be given today at the pharmacy – basic insurance pays.',
    GIVE_SELFPAY: 'Can be given today at the pharmacy – you pay yourself.',
    REFER_DOCTOR: 'Please discuss this vaccination with your doctor.',
    NOT_RECOMMENDED: 'Not routinely recommended for you at the moment.',
    NOT_DUE: 'Not due at the moment.',
  },
};

export function fill(s: string, params: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}

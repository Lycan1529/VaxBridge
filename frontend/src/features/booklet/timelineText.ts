/* Texts of the vaccination timeline review (DE / FR / EN / IT). Process wording only, no clinical content. */
import type { Lang } from '../../integration/types';
import type { TimelineState } from '../../state';
import type { Blocker } from './review';

export interface TlText {
  title: string; intro: string; states: Record<TimelineState, string>;
  actConfirm: string; actCorrect: string; actUnclear: string; actMissing: string; actReject: string; details: string; hide: string;
  page: string; noPage: string; confidence: string; unknownConfidence: string; extracted: string; why: string; region: string;
  regionBy: Record<'ocr' | 'claude' | 'pharmacist', string>; noRegion: string; selectRegion: string; selectHint: string; cancelSelect: string; fullPage: string;
  reasons: Record<'device' | 'claude' | 'transcript' | 'pharmacist', string>;
  blocked: string; blockers: Record<Blocker, string>; notes: string; notesPlaceholder: string; initialsOptional: string;
  history: string; original: string; documentation: string; readable: string; saveCorrection: string; undated: string;
  used: string; notUsed: string; noImages: string; noneFound: string; absence: string; handoffBlocked: string; handoffDone: string;
  refused: string; exclusion: Record<string, string>; outOfScopeHint: string; none: string; by: string;
  zoom: string; zoomIn: string; zoomOut: string; closeZoom: string; progress: string;
}

const de: TlText = {
  zoom: 'Vergrössern', zoomIn: 'Hineinzoomen', zoomOut: 'Herauszoomen', closeZoom: 'Schliessen', progress: '{done} von {n} geprüft',
  title: 'Impfverlauf prüfen',
  intro: 'Alle gelesenen Einträge in zeitlicher Reihenfolge. Jeder Eintrag zeigt, wo im Impfausweis er gelesen wurde. In die Beurteilung gehen nur bestätigte und korrigierte Einträge.',
  states: { confirmed: 'Bestätigt', corrected: 'Korrigiert', needs_review: 'Zu prüfen', unclear: 'Unklar', rejected: 'Verworfen', information_missing: 'Angaben fehlen' },
  actConfirm: 'Bestätigen', actCorrect: 'Korrigieren', actUnclear: 'Unklar', actMissing: 'Angaben fehlen', actReject: 'Zählt nicht', details: 'Quelle', hide: 'Quelle ausblenden',
  page: 'Seite', noPage: 'keine Seite', confidence: 'Lesesicherheit', unknownConfidence: 'unbekannt', extracted: 'Gelesener Text', why: 'Warum dieser Eintrag', region: 'Stelle im Impfausweis',
  regionBy: { ocr: 'Zeile, wie vom Gerät gelesen', claude: 'von Claude geschätzt – bitte prüfen', pharmacist: 'von der Apotheke markiert' },
  noRegion: 'Stelle nicht bekannt. Auf der Seite markieren, bevor der Eintrag bestätigt werden kann.',
  selectRegion: 'Stelle markieren', selectHint: 'Auf der Seite ein Rechteck um Datum und Impfstoff ziehen.', cancelSelect: 'Markieren abbrechen', fullPage: 'Ganze Seite',
  reasons: { device: 'Auf dem Gerät aus dem Foto gelesen (Texterkennung).', claude: 'Von Claude aus dem Foto gelesen (Gegenlesung).', transcript: 'Abschrift eines Demo-Impfausweises (kein Foto).', pharmacist: 'Von der Apotheke aus dem Impfausweis eingetippt.' },
  blocked: 'Noch nicht bestätigbar', blockers: { date: 'Datum unvollständig', vaccine: 'Impfstoff fehlt', outOfScope: 'Keine der 8 geprüften Impfungen', documentation: 'Stempel/Unterschrift nicht erfasst', legibility: 'Lesbarkeit offen', page: 'Seite fehlt', region: 'Stelle fehlt', text: 'Gelesener Text fehlt' },
  notes: 'Notiz', notesPlaceholder: 'optional, wird mit der nächsten Aktion festgehalten', initialsOptional: 'Kürzel (optional)',
  history: 'Verlauf', original: 'Ursprünglich gelesen', documentation: 'Stempel / Unterschrift', readable: 'Lesbar', saveCorrection: 'Korrektur bestätigen', undated: 'ohne Datum',
  used: 'In Beurteilung verwendet', notUsed: 'Nicht verwendet', noImages: 'Kein Foto: die Einträge können nicht auf eine Stelle im Impfausweis zurückgeführt werden. Die Prüfung beruht auf der Abschrift.',
  noneFound: 'Keine dokumentierte Impfung gefunden', absence: 'Fehlende Einträge beweisen nicht, dass nicht geimpft wurde.',
  handoffBlocked: 'Übergabe nicht möglich: zuerst alle Einträge bestätigen, korrigieren oder als «Zählt nicht» markieren.',
  handoffDone: '{n} Einträge an die Beurteilung übergeben, {x} ausgeschlossen.', refused: 'Vom Prüfmodul abgelehnt',
  exclusion: { REJECTED: 'verworfen', REVIEW_REQUIRED: 'noch zu prüfen', DUPLICATE_EVENT: 'doppelter Eintrag', DATE_AFTER_ASSESSMENT: 'Datum nach dem Beurteilungsdatum', REVIEW_INVALIDATED: 'nach Prüfung geändert' },
  outOfScopeHint: 'Diese Impfung gehört zu keiner der 8 geprüften Impfungen: «Zählt nicht» wählen (bleibt im Verlauf sichtbar).', none: '—', by: 'von',
};
const fr: TlText = {
  zoom: 'Agrandir', zoomIn: 'Zoom avant', zoomOut: 'Zoom arrière', closeZoom: 'Fermer', progress: '{done} sur {n} vérifiées',
  title: 'Vérifier l’historique vaccinal',
  intro: 'Toutes les entrées lues, dans l’ordre chronologique. Chaque entrée montre où elle a été lue dans le carnet. Seules les entrées confirmées et corrigées entrent dans l’évaluation.',
  states: { confirmed: 'Confirmé', corrected: 'Corrigé', needs_review: 'À vérifier', unclear: 'Incertain', rejected: 'Écarté', information_missing: 'Informations manquantes' },
  actConfirm: 'Confirmer', actCorrect: 'Corriger', actUnclear: 'Incertain', actMissing: 'Infos manquantes', actReject: 'Ne compte pas', details: 'Source', hide: 'Masquer la source',
  page: 'Page', noPage: 'aucune page', confidence: 'Fiabilité de lecture', unknownConfidence: 'inconnue', extracted: 'Texte lu', why: 'Pourquoi cette entrée', region: 'Emplacement dans le carnet',
  regionBy: { ocr: 'ligne lue par l’appareil', claude: 'estimée par Claude – à vérifier', pharmacist: 'marquée par la pharmacie' },
  noRegion: 'Emplacement inconnu. Le marquer sur la page avant de pouvoir confirmer.',
  selectRegion: 'Marquer l’emplacement', selectHint: 'Tracer un rectangle autour de la date et du vaccin.', cancelSelect: 'Annuler le marquage', fullPage: 'Page entière',
  reasons: { device: 'Lu sur l’appareil à partir de la photo (reconnaissance de texte).', claude: 'Lu par Claude à partir de la photo (relecture).', transcript: 'Transcription d’un carnet de démonstration (pas de photo).', pharmacist: 'Saisi par la pharmacie à partir du carnet.' },
  blocked: 'Pas encore confirmable', blockers: { date: 'Date incomplète', vaccine: 'Vaccin manquant', outOfScope: 'Aucune des 8 vaccinations évaluées', documentation: 'Timbre/signature non saisi', legibility: 'Lisibilité non tranchée', page: 'Page manquante', region: 'Emplacement manquant', text: 'Texte lu manquant' },
  notes: 'Note', notesPlaceholder: 'facultatif, enregistré avec la prochaine action', initialsOptional: 'Initiales (facultatif)',
  history: 'Historique', original: 'Lecture d’origine', documentation: 'Timbre / signature', readable: 'Lisible', saveCorrection: 'Confirmer la correction', undated: 'sans date',
  used: 'Utilisé dans l’évaluation', notUsed: 'Non utilisé', noImages: 'Pas de photo : les entrées ne peuvent pas être rattachées à un emplacement du carnet. La vérification repose sur la transcription.',
  noneFound: 'Aucune vaccination documentée trouvée', absence: 'L’absence d’entrée ne prouve pas l’absence de vaccination.',
  handoffBlocked: 'Transmission impossible : confirmer, corriger ou marquer « Ne compte pas » chaque entrée.',
  handoffDone: '{n} entrées transmises à l’évaluation, {x} exclues.', refused: 'Refusé par le module de contrôle',
  exclusion: { REJECTED: 'écartée', REVIEW_REQUIRED: 'à vérifier', DUPLICATE_EVENT: 'doublon', DATE_AFTER_ASSESSMENT: 'date après la date d’évaluation', REVIEW_INVALIDATED: 'modifiée après vérification' },
  outOfScopeHint: 'Ce vaccin ne fait partie d’aucune des 8 vaccinations évaluées : choisir « Ne compte pas » (reste visible).', none: '—', by: 'par',
};
const en: TlText = {
  zoom: 'Zoom in', zoomIn: 'Zoom in', zoomOut: 'Zoom out', closeZoom: 'Close', progress: '{done} of {n} reviewed',
  title: 'Vaccination timeline review',
  intro: 'Every entry read, in date order. Each entry shows where in the booklet it was read. Only confirmed and corrected entries are used in the assessment.',
  states: { confirmed: 'Confirmed', corrected: 'Corrected', needs_review: 'Needs review', unclear: 'Unclear', rejected: 'Rejected', information_missing: 'Information missing' },
  actConfirm: 'Confirm', actCorrect: 'Correct', actUnclear: 'Unclear', actMissing: 'Info missing', actReject: 'Does not count', details: 'Source', hide: 'Hide source',
  page: 'Page', noPage: 'no page', confidence: 'Reading confidence', unknownConfidence: 'unknown', extracted: 'Extracted text', why: 'Why this entry', region: 'Place in the booklet',
  regionBy: { ocr: 'line as read on the device', claude: 'estimated by Claude – please check', pharmacist: 'marked by the pharmacy' },
  noRegion: 'Place not known. Mark it on the page before the entry can be confirmed.',
  selectRegion: 'Mark the place', selectHint: 'Drag a rectangle around the date and vaccine on the page.', cancelSelect: 'Cancel marking', fullPage: 'Whole page',
  reasons: { device: 'Read on the device from the photo (text recognition).', claude: 'Read by Claude from the photo (cross-check).', transcript: 'Transcript of a demo booklet (no photo).', pharmacist: 'Typed by the pharmacy from the booklet.' },
  blocked: 'Cannot be confirmed yet', blockers: { date: 'Date incomplete', vaccine: 'Vaccine missing', outOfScope: 'Not one of the 8 assessed vaccines', documentation: 'Stamp/signature not recorded', legibility: 'Legibility open', page: 'Page missing', region: 'Place missing', text: 'Extracted text missing' },
  notes: 'Note', notesPlaceholder: 'optional, recorded with the next action', initialsOptional: 'Initials (optional)',
  history: 'History', original: 'Originally read', documentation: 'Stamp / signature', readable: 'Readable', saveCorrection: 'Confirm correction', undated: 'no date',
  used: 'Used in assessment', notUsed: 'Not used', noImages: 'No photo: the entries cannot be traced to a place in the booklet. Review relies on the transcript.',
  noneFound: 'No documented vaccination found', absence: 'Absence of evidence does not prove absence of vaccination.',
  handoffBlocked: 'Cannot hand over: confirm, correct or mark “Does not count” on every entry first.',
  handoffDone: '{n} entries handed to the assessment, {x} excluded.', refused: 'Refused by the checking module',
  exclusion: { REJECTED: 'rejected', REVIEW_REQUIRED: 'still to review', DUPLICATE_EVENT: 'duplicate entry', DATE_AFTER_ASSESSMENT: 'date after the assessment date', REVIEW_INVALIDATED: 'changed after review' },
  outOfScopeHint: 'This vaccine is not one of the 8 assessed vaccines: choose “Does not count” (stays visible in the timeline).', none: '—', by: 'by',
};
const it: TlText = {
  zoom: 'Ingrandisci', zoomIn: 'Ingrandisci', zoomOut: 'Riduci', closeZoom: 'Chiudi', progress: '{done} di {n} verificate',
  title: 'Verifica della cronologia vaccinale',
  intro: 'Tutte le voci lette, in ordine cronologico. Ogni voce mostra dove è stata letta nel libretto. Nella valutazione entrano solo le voci confermate e corrette.',
  states: { confirmed: 'Confermato', corrected: 'Corretto', needs_review: 'Da verificare', unclear: 'Incerto', rejected: 'Scartato', information_missing: 'Informazioni mancanti' },
  actConfirm: 'Conferma', actCorrect: 'Correggi', actUnclear: 'Incerto', actMissing: 'Info mancanti', actReject: 'Non conta', details: 'Fonte', hide: 'Nascondi fonte',
  page: 'Pagina', noPage: 'nessuna pagina', confidence: 'Affidabilità di lettura', unknownConfidence: 'sconosciuta', extracted: 'Testo letto', why: 'Perché questa voce', region: 'Punto nel libretto',
  regionBy: { ocr: 'riga letta dal dispositivo', claude: 'stimato da Claude – da verificare', pharmacist: 'segnato dalla farmacia' },
  noRegion: 'Punto non noto. Segnarlo sulla pagina prima di poter confermare.',
  selectRegion: 'Segna il punto', selectHint: 'Trascinare un rettangolo attorno a data e vaccino.', cancelSelect: 'Annulla', fullPage: 'Pagina intera',
  reasons: { device: 'Letto sul dispositivo dalla foto (riconoscimento del testo).', claude: 'Letto da Claude dalla foto (rilettura).', transcript: 'Trascrizione di un libretto dimostrativo (nessuna foto).', pharmacist: 'Inserito dalla farmacia dal libretto.' },
  blocked: 'Non ancora confermabile', blockers: { date: 'Data incompleta', vaccine: 'Vaccino mancante', outOfScope: 'Nessuna delle 8 vaccinazioni valutate', documentation: 'Timbro/firma non registrato', legibility: 'Leggibilità aperta', page: 'Pagina mancante', region: 'Punto mancante', text: 'Testo letto mancante' },
  notes: 'Nota', notesPlaceholder: 'facoltativa, registrata con la prossima azione', initialsOptional: 'Sigla (facoltativa)',
  history: 'Cronologia', original: 'Letto in origine', documentation: 'Timbro / firma', readable: 'Leggibile', saveCorrection: 'Conferma correzione', undated: 'senza data',
  used: 'Usato nella valutazione', notUsed: 'Non usato', noImages: 'Nessuna foto: le voci non possono essere ricondotte a un punto del libretto. La verifica si basa sulla trascrizione.',
  noneFound: 'Nessuna vaccinazione documentata trovata', absence: 'L’assenza di voci non prova l’assenza di vaccinazione.',
  handoffBlocked: 'Trasmissione impossibile: confermare, correggere o segnare «Non conta» ogni voce.',
  handoffDone: '{n} voci trasmesse alla valutazione, {x} escluse.', refused: 'Rifiutato dal modulo di controllo',
  exclusion: { REJECTED: 'scartata', REVIEW_REQUIRED: 'da verificare', DUPLICATE_EVENT: 'voce doppia', DATE_AFTER_ASSESSMENT: 'data dopo la data di valutazione', REVIEW_INVALIDATED: 'modificata dopo la verifica' },
  outOfScopeHint: 'Questo vaccino non è tra le 8 vaccinazioni valutate: scegliere «Non conta» (resta visibile).', none: '—', by: 'da',
};
export const TL_TEXT: Record<Lang, TlText> = { de, fr, en, it };

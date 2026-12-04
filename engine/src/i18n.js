/*
 * Texts for every engine code, in German, French and English.
 * The engine never produces sentences, only codes; this file turns codes into words.
 * Rule: same code -> same meaning in every language. Add a key to ALL languages.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VaxI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var T = {
    de: {
      vaccine: { influenza: 'Grippe (Influenza)', covid19: 'Covid-19', tbe: 'FSME (Zeckenenzephalitis)', zoster: 'Herpes Zoster (Gürtelrose)', dtp: 'Diphtherie/Tetanus (± Pertussis, Polio)', pneumo: 'Pneumokokken', meningo: 'Meningokokken', rsv: 'RSV' },
      verdict: {
        GIVE_COVERED: 'Heute impfen – von der Grundversicherung bezahlt',
        GIVE_SELFPAY: 'Heute impfen – selbst bezahlt',
        REFER_DOCTOR: 'An Ärztin/Arzt verweisen',
        NOT_RECOMMENDED: 'Nicht routinemässig empfohlen',
        NOT_DUE: 'Aktuell nicht fällig',
        NEED_INFO: 'Noch eine Angabe nötig'
      },
      reason: { RULES_NOT_APPROVED: 'Regel noch nicht von einer qualifizierten Fachperson freigegeben – keine Entscheidung.', UNRESOLVED_SOURCE_CONFLICT: 'Quellen widersprechen sich – keine Entscheidung.', CANTON_ENTRY_UNVERIFIED: 'Kantonaler Eintrag nicht geprüft – keine Entscheidung.', NO_EVIDENCE: 'Keine Quelle für diese Entscheidung – keine Entscheidung.', HISTORY_UNRESOLVED: 'Impfausweis-Einträge noch nicht geprüft – keine Entscheidung.',
        UNDER_16: 'Unter 16 Jahren: Impfung in der Apotheke nicht vorgesehen.',
        OPTIONAL: 'Keine Risikoindikation: freiwillige Impfung, selbst bezahlt.',
        UP_TO_DATE: 'Laut Impfausweis aktuell.', DONE: 'Laut Impfausweis abgeschlossen.', SERIES_IN_PROGRESS: 'Serie läuft, nächste Dosis noch nicht fällig.',
        MO_IMMUNO: 'Immunschwäche: ärztliche Anordnung nötig.', MO_PREGNANCY: 'Schwangerschaft: ärztliche Anordnung nötig.', MO_POSTEXP: 'Postexpositionelle Impfung: ärztliche Anordnung nötig.',
        MO_NO_BOOKLET: 'Kein Impfausweis (unbekannter Impfstatus): ärztliche Anordnung nötig.', MO_CATCHUP_DTP: 'Nachholen der Grundimmunisierung (Diphtherie/Tetanus/Polio): ärztliche Anordnung nötig.',
        CANTON_NOT_ALLOWED: 'Im Kanton nicht für Apotheken freigegeben.', CANTON_NOT_ALLOWED_FIRST_DOSE: 'Im Kanton nur Folgedosen in der Apotheke – Erstdosis bei Ärztin/Arzt.', CANTON_BELOW_MIN_AGE: 'Unter dem kantonalen Mindestalter für die Apotheke.', CANTON_UNKNOWN: 'Kanton unbekannt.'
      },
      layer: { recommended: 'Empfohlen?', covered: 'Bezahlt (OKP)?', canton: 'Im Kanton in der Apotheke erlaubt?', doctor: 'Ärztliche Anordnung nötig?' },
      value: { yes: 'Ja', no: 'Nein', optional: 'Freiwillig', ask: 'Frage offen', not_in_pharmacy_yet: 'Erst ab 01.01.2027 in der Apotheke', allowed: 'Ja', not_allowed: 'Nein', followup_only: 'Nur Folgedosen', ask_followup: 'Folgedosis?', not_allowed_first_dose: 'Nein (Erstdosis)', below_min_age: 'Nein (Mindestalter)', unknown: 'Unbekannt' },
      question: { PREGNANT: 'Besteht eine Schwangerschaft (oder ist sie möglich)?',
        RISK_FLU: 'Hat die Person eine der Grippe-Risikoerkrankungen (z. B. chronische Herz-, Lungen-, Leber-, Nierenerkrankung, Diabetes mit Organfolgen, BMI ≥ 40, Pflegeheim)?',
        RISK_COVID: 'Hat die Person eine der Covid-19-Risikoerkrankungen gemäss Referenzdokument (z. B. COPD, Leberzirrhose, Niereninsuffizienz, Diabetes mit Spätfolgen, BMI ≥ 35)?',
        RISK_PNEUMO: 'Hat die Person eine der Pneumokokken-Risikoerkrankungen (z. B. Herzinsuffizienz, schwere COPD, Asplenie, Niereninsuffizienz, Zöliakie, Cochleaimplantat)?',
        RISK_RSV_HIGH: 'Hohes Risiko für schwere RSV-Erkrankung (BAG-Bulletin, Tabelle 3 rechts)?',
        RISK_RSV_VERY_HIGH: 'Sehr hohes Risiko für schwere RSV-Erkrankung (BAG-Bulletin, Tabelle 3 links)?',
        RISK_MENINGO: 'Meningokokken-Risikoindikation (z. B. Komplementdefekt, Asplenie, frühere invasive Meningokokkenerkrankung)?',
        IMMUNODEFICIENT: 'Liegt eine Immunschwäche vor oder ist eine immunsuppressive Therapie geplant?',
        HAS_BOOKLET: 'Liegt ein Impfausweis vor?',
        TBE_AREA: 'Hält sich die Person (Kanton Tessin) zeitweise in einem FSME-Risikogebiet auf?',
        FOLLOWUP_DTP: 'Ist es eine Folgedosis (frühere Dosis dokumentiert)?', FOLLOWUP_ZOSTER: 'Ist es die 2. Dosis (1. Dosis dokumentiert)?', FOLLOWUP_PNEUMO: 'Ist es eine Folgedosis?', FOLLOWUP_MENINGO: 'Ist es eine Folgedosis?', FOLLOWUP_TBE: 'Ist es eine Folgedosis?'
      },
      assumption: {},
      status: { UNRESOLVED: 'Offen – Einträge prüfen', UP_TO_DATE: 'Aktuell', BOOSTER_DUE: 'Auffrischung fällig', CATCH_UP: 'Nachholimpfung nötig', SERIES_IN_PROGRESS: 'Serie läuft', DUE: 'Fällig', NOT_ROUTINE: 'Nicht routinemässig', INFO_MISSING: 'Angaben fehlen', DONE: 'Abgeschlossen' },
      note: { HISTORY_UNRESOLVED: 'Ein Eintrag zu dieser Impfung ist nicht bestätigt, nicht dokumentiert, unvollständig datiert, in der Zukunft datiert oder nicht lesbar. Bitte bestätigen, korrigieren oder als «zählt nicht» markieren.', HISTORY_NEEDS_BIRTH_DATE: 'Für die Auswertung des Impfausweises fehlt das vollständige Geburtsdatum.',
        CHECK_BOOKLET_DUE: 'Ob eine Dosis fällig ist, hängt vom Impfausweis ab – bitte scannen.',
        FLU_HIGHDOSE: 'Ab 75 Jahren bzw. ab 65 mit Risikofaktor: Hochdosis-Impfstoff vorzuziehen.',
        ZOSTER_PRODUCT_TYPE: 'Kostenübernahme nur mit dem adjuvantierten Subunit-Impfstoff (2 Dosen).',
        PNEUMO_PCV_ONLY: 'Kostenübernahme nur mit einem Konjugatimpfstoff (PCV).',
        PNEUMO_PPV23_NOT_PCV: 'Frühere Dosis {date} war ein Polysaccharid-Impfstoff (PPV23) – zählt nicht als PCV.',
        PNEUMO_EXTRA_DOSE: 'PCV13/15 zwischen 2023 und 2025 erhalten: einmalige Zusatzdosis vorgesehen.',
        RSV_NOT_COVERED: 'RSV-Impfung für nicht schwangere Erwachsene wird nicht vergütet.',
        REFORM_NOT_YET: 'Vergütung von Apotheken-Impfungen durch die OKP erst ab {reform}.',
        DUE_BEFORE_REFORM: 'Fällig ab {date}, also vor {reform}: in der Apotheke dann noch nicht über die OKP abrechenbar.',
        FRANCHISE_EXEMPT: 'Von der Franchise befreit; Selbstbehalt gilt.',
        CANTON_DIFFERS: 'pharmaSuisse-Übersicht weicht ab – kantonaler Text gilt ({canton}).',
        CANTON_PS_ONLY: 'Für {canton} nur pharmaSuisse-Übersicht geprüft, kein kantonaler Text gefunden.',
        CANTON_OLDER_TEXT: 'Kantonaler Text für {canton} ist älter (Stand {date}) und könnte inzwischen erweitert sein – vor dem Impfen die aktuelle kantonale Regelung prüfen (Quelle T01).',
        CANTON_GENERAL_TEXT: 'Kantonaler Text für {canton} verweist nur allgemein auf den Impfplan und nennt diese Impfung nicht ausdrücklich – Bestätigung über die pharmaSuisse-Übersicht; im Zweifel beim Kantonsapotheker nachfragen.',
        DTP_NONE_DOCUMENTED: 'Keine Tetanus-Impfung dokumentiert.',
        DTP_BASIC_INCOMPLETE: 'Nur {count} Tetanus-Dosen dokumentiert: Grundimmunisierung unvollständig.',
        DTP_BASIC_UNVERIFIED: '{total} Tetanus-Dosen, davon nur {verified} mit Stempel/Unterschrift: Grundimmunisierung prüfen.',
        POLIO_NOT_DOCUMENTED: 'Polio: nur {count} Dosen dokumentiert.',
        PERT_DUE_AT_25: 'Mit 25 Jahren einmalig dTpa (inkl. Pertussis) empfohlen und vergütet.',
        PERT_INFANT_CONTACT: 'Kontakt mit Säuglingen < 6 Monate? Dann dTpa prüfen (nicht vergütet).',
        DT_ONE_DOSE_ENOUGH: 'Verpasste Auffrischungen müssen nicht nachgeholt werden: eine Dosis genügt.',
        TBE_TICINO: 'Kanton Tessin gilt nicht als FSME-Risikogebiet.',
        CHECK_PRODUCT_INFO: 'Genaues Intervall gemäss Fachinformation des verwendeten Impfstoffs prüfen.',
        ZOSTER_LIVE_BEFORE: 'Früherer Lebendimpfstoff: Mindestabstand 2 Monate zur 1. Dosis.',
        MENINGO_RISK_ONLY: 'Ab 20 Jahren nur bei Risikoindikation vergütet.'
      },
      problem: { ENTRY_REJECTED: 'Von der Apotheke als «zählt nicht» markiert: {raw}', ENTRY_DATE_PARTIAL: 'Nur Jahr bekannt ({date}): {raw} – zählt nicht als Datum.', ENTRY_DATE_INVALID: 'Kein gültiges Datum ({date}): {raw}', ENTRY_DATE_FUTURE: 'Datum liegt in der Zukunft ({date}): {raw}', ENTRY_NOT_CONFIRMED: 'Noch nicht von der Apotheke bestätigt: {raw}',
        ENTRY_ILLEGIBLE: 'Eintrag nicht sicher lesbar ({raw}) – bitte bestätigen, nicht raten.',
        ENTRY_UNRECOGNISED: 'Impfstoff nicht erkannt: {raw}',
        ENTRY_UNVERIFIED: 'Ohne Stempel/Bestätigung: {raw} ({how})',
        ENTRY_UNCERTAIN: 'Unsicher gelesen: {raw} – bitte bestätigen.',
        ENTRY_WRONG_PAGE: '{raw} steht auf der falschen Seite – zählt für {vaccine}.',
        ENTRY_TRAVEL: 'Reiseimpfung: {raw} (nicht OKP-pflichtig).'
      },
      calc: {
        CALC_LAST_DOSE: 'Letzte Dosis: {date} ({product}), Alter {age}',
        CALC_DOSE_N: 'Dosis {n}: {date} ({product})',
        CALC_RULE_DT_UNDER25: 'Regel: unter 25 alle 10 Jahre, spätestens mit 25 (dTpa).',
        CALC_RULE_DT_25_64: 'Regel: 25–64 Jahre alle 20 Jahre.',
        CALC_RULE_DT_25_64_IMMUNO: 'Regel: 25–64 Jahre mit Immundefizienz alle 10 Jahre.',
        CALC_RULE_DT_SWITCH65: 'Regel: +20 Jahre fällt nach dem 65. Geburtstag – ab 65 gilt alle 10 Jahre.',
        CALC_RULE_DT_65: 'Regel: ab 65 Jahren alle 10 Jahre.',
        CALC_DUE: '→ Nächste Dosis fällig ab {date}',
        CALC_TBE_DOSE2: 'Dosis 2: {months} Monat nach Dosis 1 → {date}',
        CALC_TBE_DOSE3: 'Dosis 3: {months} Monate nach Dosis 2 ({family}) → {date}',
        CALC_TBE_BOOSTER: 'Auffrischung alle {years} Jahre → {date}',
        CALC_SEASON: 'Aktuelle Saison seit {start}: keine Dosis in dieser Saison dokumentiert.',
        CALC_COVID_INTERVAL: 'Frühestens {months} Monate nach letzter Dosis → {date}',
        CALC_ZOSTER_DOSE2: 'Dosis 2: {months} Monate nach Dosis 1 → {date}',
        CALC_MENB_DOSE2: 'Dosis 2: mind. {months} Monat nach Dosis 1 → {date}'
      },
      how: { none: 'ohne Stempel', patient_report: 'laut Patient/in', copied: 'abgeschrieben' },
      together: { TOGETHER_OK: 'Gleichzeitig möglich: nicht-lebende Impfstoffe, kein Abstand nötig (an verschiedenen Stellen).' }
    },

    fr: {
      vaccine: { influenza: 'Grippe (influenza)', covid19: 'Covid-19', tbe: 'Encéphalite à tiques (FSME)', zoster: 'Zona (herpès zoster)', dtp: 'Diphtérie/tétanos (± coqueluche, polio)', pneumo: 'Pneumocoques', meningo: 'Méningocoques', rsv: 'VRS (RSV)' },
      verdict: {
        GIVE_COVERED: 'Vacciner aujourd’hui – pris en charge par l’assurance de base',
        GIVE_SELFPAY: 'Vacciner aujourd’hui – à la charge du patient',
        REFER_DOCTOR: 'Adresser au médecin',
        NOT_RECOMMENDED: 'Pas recommandé de routine',
        NOT_DUE: 'Pas dû actuellement',
        NEED_INFO: 'Une information manque'
      },
      reason: { RULES_NOT_APPROVED: 'Règle pas encore validée par une personne qualifiée – pas de décision.', UNRESOLVED_SOURCE_CONFLICT: 'Les sources se contredisent – pas de décision.', CANTON_ENTRY_UNVERIFIED: 'Entrée cantonale non vérifiée – pas de décision.', NO_EVIDENCE: 'Aucune source pour cette décision – pas de décision.', HISTORY_UNRESOLVED: 'Entrées du carnet pas encore vérifiées – pas de décision.',
        UNDER_16: 'Moins de 16 ans : vaccination en pharmacie non prévue.',
        OPTIONAL: 'Pas d’indication à risque : vaccination volontaire, à la charge du patient.',
        UP_TO_DATE: 'À jour selon le carnet.', DONE: 'Terminé selon le carnet.', SERIES_IN_PROGRESS: 'Série en cours, prochaine dose pas encore due.',
        MO_IMMUNO: 'Immunodéficience : prescription médicale nécessaire.', MO_PREGNANCY: 'Grossesse : prescription médicale nécessaire.', MO_POSTEXP: 'Vaccination post-exposition : prescription médicale nécessaire.',
        MO_NO_BOOKLET: 'Pas de carnet (statut vaccinal inconnu) : prescription médicale nécessaire.', MO_CATCHUP_DTP: 'Rattrapage de la primovaccination (diphtérie/tétanos/polio) : prescription médicale nécessaire.',
        CANTON_NOT_ALLOWED: 'Non autorisé en pharmacie dans ce canton.', CANTON_NOT_ALLOWED_FIRST_DOSE: 'Doses de suivi uniquement en pharmacie dans ce canton – 1re dose chez le médecin.', CANTON_BELOW_MIN_AGE: 'En dessous de l’âge minimal cantonal pour la pharmacie.', CANTON_UNKNOWN: 'Canton inconnu.'
      },
      layer: { recommended: 'Recommandé ?', covered: 'Pris en charge (AOS) ?', canton: 'Autorisé en pharmacie dans le canton ?', doctor: 'Prescription médicale nécessaire ?' },
      value: { yes: 'Oui', no: 'Non', optional: 'Volontaire', ask: 'Question ouverte', not_in_pharmacy_yet: 'En pharmacie dès le 01.01.2027', allowed: 'Oui', not_allowed: 'Non', followup_only: 'Doses de suivi uniquement', ask_followup: 'Dose de suivi ?', not_allowed_first_dose: 'Non (1re dose)', below_min_age: 'Non (âge minimal)', unknown: 'Inconnu' },
      question: { PREGNANT: 'Y a-t-il une grossesse (ou est-elle possible) ?',
        RISK_FLU: 'La personne a-t-elle une maladie à risque pour la grippe (p. ex. maladie chronique du cœur, des poumons, du foie, des reins, diabète avec atteinte d’organe, IMC ≥ 40, EMS) ?',
        RISK_COVID: 'La personne a-t-elle une maladie à risque Covid-19 selon le document de référence (p. ex. BPCO, cirrhose, insuffisance rénale, diabète avec complications, IMC ≥ 35) ?',
        RISK_PNEUMO: 'La personne a-t-elle une maladie à risque pour les pneumocoques (p. ex. insuffisance cardiaque, BPCO sévère, asplénie, insuffisance rénale, maladie cœliaque, implant cochléaire) ?',
        RISK_RSV_HIGH: 'Risque élevé de forme grave de VRS (Bulletin OFSP, tableau 3, colonne droite) ?',
        RISK_RSV_VERY_HIGH: 'Risque très élevé de forme grave de VRS (Bulletin OFSP, tableau 3, colonne gauche) ?',
        RISK_MENINGO: 'Indication à risque méningocoques (p. ex. déficit du complément, asplénie, antécédent de maladie invasive) ?',
        IMMUNODEFICIENT: 'Y a-t-il une immunodéficience ou un traitement immunosuppresseur prévu ?',
        HAS_BOOKLET: 'Un carnet de vaccination est-il disponible ?',
        TBE_AREA: 'La personne (canton du Tessin) séjourne-t-elle temporairement dans une zone à risque FSME ?',
        FOLLOWUP_DTP: 'S’agit-il d’une dose de suivi (dose antérieure documentée) ?', FOLLOWUP_ZOSTER: 'S’agit-il de la 2e dose (1re dose documentée) ?', FOLLOWUP_PNEUMO: 'S’agit-il d’une dose de suivi ?', FOLLOWUP_MENINGO: 'S’agit-il d’une dose de suivi ?', FOLLOWUP_TBE: 'S’agit-il d’une dose de suivi ?'
      },
      assumption: {},
      status: { UNRESOLVED: 'Ouvert – vérifier les entrées', UP_TO_DATE: 'À jour', BOOSTER_DUE: 'Rappel dû', CATCH_UP: 'Rattrapage nécessaire', SERIES_IN_PROGRESS: 'Série en cours', DUE: 'Dû', NOT_ROUTINE: 'Pas de routine', INFO_MISSING: 'Informations manquantes', DONE: 'Terminé' },
      note: { HISTORY_UNRESOLVED: 'Une entrée pour ce vaccin n’est pas confirmée, pas documentée, datée de façon incomplète, datée dans le futur ou illisible. Veuillez la confirmer, la corriger ou la marquer « ne compte pas ».', HISTORY_NEEDS_BIRTH_DATE: 'La date de naissance complète manque pour évaluer le carnet.',
        CHECK_BOOKLET_DUE: 'Savoir si une dose est due dépend du carnet – merci de le scanner.',
        FLU_HIGHDOSE: 'Dès 75 ans ou dès 65 ans avec facteur de risque : vaccin haute dose à privilégier.',
        ZOSTER_PRODUCT_TYPE: 'Prise en charge uniquement avec le vaccin sous-unitaire adjuvanté (2 doses).',
        PNEUMO_PCV_ONLY: 'Prise en charge uniquement avec un vaccin conjugué (PCV).',
        PNEUMO_PPV23_NOT_PCV: 'La dose du {date} était un vaccin polysaccharidique (PPV23) – ne compte pas comme PCV.',
        PNEUMO_EXTRA_DOSE: 'PCV13/15 reçu entre 2023 et 2025 : dose supplémentaire unique prévue.',
        RSV_NOT_COVERED: 'Le vaccin VRS n’est pas remboursé pour les adultes non enceintes.',
        REFORM_NOT_YET: 'Remboursement par l’AOS des vaccinations en pharmacie seulement dès le {reform}.',
        DUE_BEFORE_REFORM: 'Due dès le {date}, donc avant le {reform} : pas encore facturable à l’AOS en pharmacie.',
        FRANCHISE_EXEMPT: 'Exempté de la franchise ; la quote-part s’applique.',
        CANTON_DIFFERS: 'L’aperçu pharmaSuisse diffère – le texte cantonal prévaut ({canton}).',
        CANTON_PS_ONLY: 'Pour {canton}, seul l’aperçu pharmaSuisse a été vérifié, aucun texte cantonal trouvé.',
        CANTON_OLDER_TEXT: 'Le texte cantonal pour {canton} est plus ancien (état {date}) et a pu être élargi depuis – vérifier la réglementation cantonale actuelle avant de vacciner (source T01).',
        CANTON_GENERAL_TEXT: 'Le texte cantonal pour {canton} renvoie seulement au plan de vaccination et ne nomme pas ce vaccin – confirmation via l’aperçu pharmaSuisse ; en cas de doute, demander au pharmacien cantonal.',
        DTP_NONE_DOCUMENTED: 'Aucune vaccination antitétanique documentée.',
        DTP_BASIC_INCOMPLETE: 'Seulement {count} doses de tétanos documentées : primovaccination incomplète.',
        DTP_BASIC_UNVERIFIED: '{total} doses de tétanos, dont seulement {verified} avec timbre/signature : vérifier la primovaccination.',
        POLIO_NOT_DOCUMENTED: 'Polio : seulement {count} doses documentées.',
        PERT_DUE_AT_25: 'À 25 ans, une dose unique de dTpa (avec coqueluche) est recommandée et remboursée.',
        PERT_INFANT_CONTACT: 'Contact avec des nourrissons < 6 mois ? Vérifier alors le dTpa (non remboursé).',
        DT_ONE_DOSE_ENOUGH: 'Les rappels manqués n’ont pas besoin d’être rattrapés : une dose suffit.',
        TBE_TICINO: 'Le canton du Tessin n’est pas considéré comme zone à risque FSME.',
        CHECK_PRODUCT_INFO: 'Vérifier l’intervalle exact selon l’information professionnelle du vaccin utilisé.',
        ZOSTER_LIVE_BEFORE: 'Vaccin vivant antérieur : intervalle minimal de 2 mois avant la 1re dose.',
        MENINGO_RISK_ONLY: 'Dès 20 ans, remboursé seulement en cas d’indication à risque.'
      },
      problem: { ENTRY_REJECTED: 'Marqué « ne compte pas » par la pharmacie : {raw}', ENTRY_DATE_PARTIAL: 'Seule l’année est connue ({date}) : {raw} – ne compte pas comme date.', ENTRY_DATE_INVALID: 'Date non valable ({date}) : {raw}', ENTRY_DATE_FUTURE: 'Date dans le futur ({date}) : {raw}', ENTRY_NOT_CONFIRMED: 'Pas encore confirmé par la pharmacie : {raw}',
        ENTRY_ILLEGIBLE: 'Entrée pas lisible avec certitude ({raw}) – à confirmer, ne pas deviner.',
        ENTRY_UNRECOGNISED: 'Vaccin non reconnu : {raw}',
        ENTRY_UNVERIFIED: 'Sans timbre/confirmation : {raw} ({how})',
        ENTRY_UNCERTAIN: 'Lecture incertaine : {raw} – à confirmer.',
        ENTRY_WRONG_PAGE: '{raw} est sur la mauvaise page – compte pour {vaccine}.',
        ENTRY_TRAVEL: 'Vaccin de voyage : {raw} (non pris en charge par l’AOS).'
      },
      calc: {
        CALC_LAST_DOSE: 'Dernière dose : {date} ({product}), âge {age}',
        CALC_DOSE_N: 'Dose {n} : {date} ({product})',
        CALC_RULE_DT_UNDER25: 'Règle : avant 25 ans tous les 10 ans, au plus tard à 25 ans (dTpa).',
        CALC_RULE_DT_25_64: 'Règle : 25–64 ans tous les 20 ans.',
        CALC_RULE_DT_25_64_IMMUNO: 'Règle : 25–64 ans avec immunodéficience tous les 10 ans.',
        CALC_RULE_DT_SWITCH65: 'Règle : +20 ans tombe après le 65e anniversaire – dès 65 ans tous les 10 ans.',
        CALC_RULE_DT_65: 'Règle : dès 65 ans tous les 10 ans.',
        CALC_DUE: '→ Prochaine dose due dès le {date}',
        CALC_TBE_DOSE2: 'Dose 2 : {months} mois après la dose 1 → {date}',
        CALC_TBE_DOSE3: 'Dose 3 : {months} mois après la dose 2 ({family}) → {date}',
        CALC_TBE_BOOSTER: 'Rappel tous les {years} ans → {date}',
        CALC_SEASON: 'Saison actuelle depuis le {start} : aucune dose documentée cette saison.',
        CALC_COVID_INTERVAL: 'Au plus tôt {months} mois après la dernière dose → {date}',
        CALC_ZOSTER_DOSE2: 'Dose 2 : {months} mois après la dose 1 → {date}',
        CALC_MENB_DOSE2: 'Dose 2 : au moins {months} mois après la dose 1 → {date}'
      },
      how: { none: 'sans timbre', patient_report: 'selon le/la patient·e', copied: 'recopié' },
      together: { TOGETHER_OK: 'Possible en même temps : vaccins non vivants, aucun intervalle nécessaire (sites différents).' }
    },

    it: {
      vaccine: { influenza: 'Influenza', covid19: 'COVID-19', tbe: 'Encefalite da zecche (FSME/TBE)', zoster: 'Herpes zoster (fuoco di Sant’Antonio)', dtp: 'Difterite/tetano (± pertosse, polio)', pneumo: 'Pneumococchi', meningo: 'Meningococchi', rsv: 'RSV' },
      verdict: {
        GIVE_COVERED: 'Vaccinare oggi – a carico dell’assicurazione di base',
        GIVE_SELFPAY: 'Vaccinare oggi – a carico del paziente',
        REFER_DOCTOR: 'Indirizzare al medico',
        NOT_RECOMMENDED: 'Non raccomandato di routine',
        NOT_DUE: 'Attualmente non dovuto',
        NEED_INFO: 'Manca ancora un’informazione'
      },
      reason: { RULES_NOT_APPROVED: 'Regola non ancora approvata da una persona qualificata – nessuna decisione.', UNRESOLVED_SOURCE_CONFLICT: 'Le fonti si contraddicono – nessuna decisione.', CANTON_ENTRY_UNVERIFIED: 'Voce cantonale non verificata – nessuna decisione.', NO_EVIDENCE: 'Nessuna fonte per questa decisione – nessuna decisione.', HISTORY_UNRESOLVED: 'Voci del libretto non ancora verificate – nessuna decisione.',
        UNDER_16: 'Sotto i 16 anni: vaccinazione in farmacia non prevista.',
        OPTIONAL: 'Nessuna indicazione di rischio: vaccinazione volontaria, a carico del paziente.',
        UP_TO_DATE: 'Aggiornato secondo il libretto.', DONE: 'Completato secondo il libretto.', SERIES_IN_PROGRESS: 'Serie in corso, dose successiva non ancora dovuta.',
        MO_IMMUNO: 'Immunodeficienza: necessaria prescrizione medica.', MO_PREGNANCY: 'Gravidanza: necessaria prescrizione medica.', MO_POSTEXP: 'Vaccinazione post-esposizione: necessaria prescrizione medica.',
        MO_NO_BOOKLET: 'Nessun libretto (stato vaccinale sconosciuto): necessaria prescrizione medica.', MO_CATCHUP_DTP: 'Recupero della vaccinazione di base (difterite/tetano/polio): necessaria prescrizione medica.',
        CANTON_NOT_ALLOWED: 'Non autorizzato in farmacia in questo cantone.', CANTON_NOT_ALLOWED_FIRST_DOSE: 'In questo cantone solo dosi successive in farmacia – prima dose dal medico.', CANTON_BELOW_MIN_AGE: 'Sotto l’età minima cantonale per la farmacia.', CANTON_UNKNOWN: 'Cantone sconosciuto.'
      },
      layer: { recommended: 'Raccomandato?', covered: 'A carico (AOMS)?', canton: 'Autorizzato in farmacia nel cantone?', doctor: 'Prescrizione medica necessaria?' },
      value: { yes: 'Sì', no: 'No', optional: 'Volontario', ask: 'Domanda aperta', not_in_pharmacy_yet: 'In farmacia dal 01.01.2027', allowed: 'Sì', not_allowed: 'No', followup_only: 'Solo dosi successive', ask_followup: 'Dose successiva?', not_allowed_first_dose: 'No (prima dose)', below_min_age: 'No (età minima)', unknown: 'Sconosciuto' },
      question: { PREGNANT: 'C’è una gravidanza (o è possibile)?',
        RISK_FLU: 'La persona ha una malattia a rischio per l’influenza (p. es. malattia cronica del cuore, dei polmoni, del fegato, dei reni, diabete con danni d’organo, IMC ≥ 40, casa di cura)?',
        RISK_COVID: 'La persona ha una malattia a rischio COVID-19 secondo il documento di riferimento (p. es. BPCO, cirrosi, insufficienza renale, diabete con complicanze, IMC ≥ 35)?',
        RISK_PNEUMO: 'La persona ha una malattia a rischio per i pneumococchi (p. es. insufficienza cardiaca, BPCO grave, asplenia, insufficienza renale, celiachia, impianto cocleare)?',
        RISK_RSV_HIGH: 'Rischio elevato di forma grave di RSV (Bollettino UFSP, tabella 3, colonna destra)?',
        RISK_RSV_VERY_HIGH: 'Rischio molto elevato di forma grave di RSV (Bollettino UFSP, tabella 3, colonna sinistra)?',
        RISK_MENINGO: 'Indicazione a rischio meningococchi (p. es. deficit del complemento, asplenia, precedente malattia invasiva)?',
        IMMUNODEFICIENT: 'C’è un’immunodeficienza o è prevista una terapia immunosoppressiva?',
        HAS_BOOKLET: 'È disponibile un libretto delle vaccinazioni?',
        TBE_AREA: 'La persona (Cantone Ticino) soggiorna talvolta in una zona a rischio FSME?',
        FOLLOWUP_DTP: 'Si tratta di una dose successiva (dose precedente documentata)?', FOLLOWUP_ZOSTER: 'Si tratta della 2a dose (1a dose documentata)?', FOLLOWUP_PNEUMO: 'Si tratta di una dose successiva?', FOLLOWUP_MENINGO: 'Si tratta di una dose successiva?', FOLLOWUP_TBE: 'Si tratta di una dose successiva?'
      },
      assumption: {},
      status: { UNRESOLVED: 'Aperto – verificare le voci', UP_TO_DATE: 'Aggiornato', BOOSTER_DUE: 'Richiamo dovuto', CATCH_UP: 'Recupero necessario', SERIES_IN_PROGRESS: 'Serie in corso', DUE: 'Dovuto', NOT_ROUTINE: 'Non di routine', INFO_MISSING: 'Informazioni mancanti', DONE: 'Completato' },
      note: { HISTORY_UNRESOLVED: 'Una voce per questa vaccinazione non è confermata, non è documentata, ha una data incompleta o futura, oppure è illeggibile. Confermarla, correggerla o segnarla come «non conta».', HISTORY_NEEDS_BIRTH_DATE: 'Per valutare il libretto manca la data di nascita completa.',
        CHECK_BOOKLET_DUE: 'Se una dose è dovuta dipende dal libretto – per favore scansionarlo.',
        FLU_HIGHDOSE: 'Dai 75 anni, o dai 65 con fattore di rischio: da preferire il vaccino ad alto dosaggio.',
        ZOSTER_PRODUCT_TYPE: 'A carico solo con il vaccino a subunità adiuvato (2 dosi).',
        PNEUMO_PCV_ONLY: 'A carico solo con un vaccino coniugato (PCV).',
        PNEUMO_PPV23_NOT_PCV: 'La dose del {date} era un vaccino polisaccaridico (PPV23) – non conta come PCV.',
        PNEUMO_EXTRA_DOSE: 'PCV13/15 ricevuto tra il 2023 e il 2025: prevista una dose supplementare unica.',
        RSV_NOT_COVERED: 'La vaccinazione RSV non è rimborsata per gli adulti non in gravidanza.',
        REFORM_NOT_YET: 'Rimborso AOMS delle vaccinazioni in farmacia solo dal {reform}.',
        DUE_BEFORE_REFORM: 'Dovuta dal {date}, quindi prima del {reform}: in farmacia non ancora fatturabile all’AOMS.',
        FRANCHISE_EXEMPT: 'Esente dalla franchigia; si applica l’aliquota percentuale.',
        CANTON_DIFFERS: 'La panoramica pharmaSuisse differisce – prevale il testo cantonale ({canton}).',
        CANTON_PS_ONLY: 'Per {canton} è stata verificata solo la panoramica pharmaSuisse, nessun testo cantonale trovato.',
        CANTON_OLDER_TEXT: 'Il testo cantonale per {canton} è più vecchio (stato {date}) e potrebbe essere stato esteso – verificare la regola cantonale attuale prima di vaccinare (fonte T01).',
        CANTON_GENERAL_TEXT: 'Il testo cantonale per {canton} rinvia solo al piano vaccinale e non nomina questo vaccino – conferma tramite la panoramica pharmaSuisse; in caso di dubbio chiedere al farmacista cantonale.',
        DTP_NONE_DOCUMENTED: 'Nessuna vaccinazione antitetanica documentata.',
        DTP_BASIC_INCOMPLETE: 'Solo {count} dosi di tetano documentate: vaccinazione di base incompleta.',
        DTP_BASIC_UNVERIFIED: '{total} dosi di tetano, di cui solo {verified} con timbro/firma: verificare la vaccinazione di base.',
        POLIO_NOT_DOCUMENTED: 'Polio: solo {count} dosi documentate.',
        PERT_DUE_AT_25: 'A 25 anni è raccomandata e rimborsata una dose unica di dTpa (con pertosse).',
        PERT_INFANT_CONTACT: 'Contatto con lattanti < 6 mesi? Allora verificare la dTpa (non rimborsata).',
        DT_ONE_DOSE_ENOUGH: 'I richiami mancati non devono essere recuperati: basta una dose.',
        TBE_TICINO: 'Il Cantone Ticino non è considerato zona a rischio FSME.',
        CHECK_PRODUCT_INFO: 'Verificare l’intervallo esatto nell’informazione professionale del vaccino utilizzato.',
        ZOSTER_LIVE_BEFORE: 'Precedente vaccino vivo: intervallo minimo di 2 mesi prima della 1a dose.',
        MENINGO_RISK_ONLY: 'Dai 20 anni rimborsato solo con indicazione di rischio.'
      },
      problem: { ENTRY_REJECTED: 'Segnato «non conta» dalla farmacia: {raw}', ENTRY_DATE_PARTIAL: 'Solo l’anno è noto ({date}): {raw} – non conta come data.', ENTRY_DATE_INVALID: 'Data non valida ({date}): {raw}', ENTRY_DATE_FUTURE: 'Data nel futuro ({date}): {raw}', ENTRY_NOT_CONFIRMED: 'Non ancora confermato dalla farmacia: {raw}',
        ENTRY_ILLEGIBLE: 'Voce non leggibile con certezza ({raw}) – confermare, non indovinare.',
        ENTRY_UNRECOGNISED: 'Vaccino non riconosciuto: {raw}',
        ENTRY_UNVERIFIED: 'Senza timbro/conferma: {raw} ({how})',
        ENTRY_UNCERTAIN: 'Lettura incerta: {raw} – confermare.',
        ENTRY_WRONG_PAGE: '{raw} si trova sulla pagina sbagliata – conta per {vaccine}.',
        ENTRY_TRAVEL: 'Vaccino di viaggio: {raw} (non a carico dell’AOMS).'
      },
      calc: {
        CALC_LAST_DOSE: 'Ultima dose: {date} ({product}), età {age}',
        CALC_DOSE_N: 'Dose {n}: {date} ({product})',
        CALC_RULE_DT_UNDER25: 'Regola: sotto i 25 anni ogni 10 anni, al più tardi a 25 anni (dTpa).',
        CALC_RULE_DT_25_64: 'Regola: 25–64 anni ogni 20 anni.',
        CALC_RULE_DT_25_64_IMMUNO: 'Regola: 25–64 anni con immunodeficienza ogni 10 anni.',
        CALC_RULE_DT_SWITCH65: 'Regola: +20 anni cade dopo il 65° compleanno – dai 65 anni ogni 10 anni.',
        CALC_RULE_DT_65: 'Regola: dai 65 anni ogni 10 anni.',
        CALC_DUE: '→ Prossima dose dovuta dal {date}',
        CALC_TBE_DOSE2: 'Dose 2: {months} mese dopo la dose 1 → {date}',
        CALC_TBE_DOSE3: 'Dose 3: {months} mesi dopo la dose 2 ({family}) → {date}',
        CALC_TBE_BOOSTER: 'Richiamo ogni {years} anni → {date}',
        CALC_SEASON: 'Stagione attuale dal {start}: nessuna dose documentata in questa stagione.',
        CALC_COVID_INTERVAL: 'Al più presto {months} mesi dopo l’ultima dose → {date}',
        CALC_ZOSTER_DOSE2: 'Dose 2: {months} mesi dopo la dose 1 → {date}',
        CALC_MENB_DOSE2: 'Dose 2: almeno {months} mese dopo la dose 1 → {date}'
      },
      how: { none: 'senza timbro', patient_report: 'secondo il/la paziente', copied: 'ricopiato' },
      together: { TOGETHER_OK: 'Possibili contemporaneamente: vaccini non vivi, nessun intervallo necessario (siti diversi).' }
    },

    en: {
      vaccine: { influenza: 'Influenza', covid19: 'COVID-19', tbe: 'Tick-borne encephalitis (TBE/FSME)', zoster: 'Shingles (herpes zoster)', dtp: 'Diphtheria/tetanus (± pertussis, polio)', pneumo: 'Pneumococcal', meningo: 'Meningococcal', rsv: 'RSV' },
      verdict: {
        GIVE_COVERED: 'Vaccinate today – paid by basic insurance',
        GIVE_SELFPAY: 'Vaccinate today – patient pays',
        REFER_DOCTOR: 'Refer to a doctor',
        NOT_RECOMMENDED: 'Not routinely recommended',
        NOT_DUE: 'Not due right now',
        NEED_INFO: 'One more answer needed'
      },
      reason: { RULES_NOT_APPROVED: 'Rule not yet approved by a qualified reviewer – no decision.', UNRESOLVED_SOURCE_CONFLICT: 'Sources contradict each other – no decision.', CANTON_ENTRY_UNVERIFIED: 'Cantonal entry not verified – no decision.', NO_EVIDENCE: 'No source for this decision – no decision.', HISTORY_UNRESOLVED: 'Booklet entries not yet checked – no decision.',
        UNDER_16: 'Under 16: pharmacy vaccination not foreseen.',
        OPTIONAL: 'No risk indication: voluntary vaccination, patient pays.',
        UP_TO_DATE: 'Up to date per booklet.', DONE: 'Completed per booklet.', SERIES_IN_PROGRESS: 'Series in progress, next dose not yet due.',
        MO_IMMUNO: 'Immunodeficiency: medical order needed.', MO_PREGNANCY: 'Pregnancy: medical order needed.', MO_POSTEXP: 'Post-exposure vaccination: medical order needed.',
        MO_NO_BOOKLET: 'No booklet (unknown status): medical order needed.', MO_CATCHUP_DTP: 'Catch-up of basic immunisation (diphtheria/tetanus/polio): medical order needed.',
        CANTON_NOT_ALLOWED: 'Not on this canton’s pharmacy list.', CANTON_NOT_ALLOWED_FIRST_DOSE: 'Canton allows follow-up doses only in pharmacies – first dose by a doctor.', CANTON_BELOW_MIN_AGE: 'Below the canton’s minimum age for pharmacies.', CANTON_UNKNOWN: 'Unknown canton.'
      },
      layer: { recommended: 'Recommended?', covered: 'Covered by basic insurance?', canton: 'Allowed in pharmacies in this canton?', doctor: 'Medical order needed?' },
      value: { yes: 'Yes', no: 'No', optional: 'Voluntary', ask: 'Open question', not_in_pharmacy_yet: 'Pharmacy billing from 01.01.2027', allowed: 'Yes', not_allowed: 'No', followup_only: 'Follow-up doses only', ask_followup: 'Follow-up dose?', not_allowed_first_dose: 'No (first dose)', below_min_age: 'No (minimum age)', unknown: 'Unknown' },
      question: { PREGNANT: 'Is the person pregnant (or could they be)?',
        RISK_FLU: 'Does the person have a flu risk condition (e.g. chronic heart, lung, liver or kidney disease, diabetes affecting organs, BMI ≥ 40, nursing home)?',
        RISK_COVID: 'Does the person have a COVID-19 risk condition from the reference document (e.g. COPD, cirrhosis, kidney failure, diabetes with complications, BMI ≥ 35)?',
        RISK_PNEUMO: 'Does the person have a pneumococcal risk condition (e.g. heart failure, severe COPD, asplenia, kidney failure, coeliac disease, cochlear implant)?',
        RISK_RSV_HIGH: 'High risk of severe RSV (BAG bulletin, table 3 right column)?',
        RISK_RSV_VERY_HIGH: 'Very high risk of severe RSV (BAG bulletin, table 3 left column)?',
        RISK_MENINGO: 'Meningococcal risk indication (e.g. complement deficiency, asplenia, previous invasive disease)?',
        IMMUNODEFICIENT: 'Is there an immunodeficiency or a planned immunosuppressive treatment?',
        HAS_BOOKLET: 'Is a vaccination booklet available?',
        TBE_AREA: 'Does the person (canton Ticino) stay at times in a TBE risk area?',
        FOLLOWUP_DTP: 'Is this a follow-up dose (earlier dose documented)?', FOLLOWUP_ZOSTER: 'Is this dose 2 (dose 1 documented)?', FOLLOWUP_PNEUMO: 'Is this a follow-up dose?', FOLLOWUP_MENINGO: 'Is this a follow-up dose?', FOLLOWUP_TBE: 'Is this a follow-up dose?'
      },
      assumption: {},
      status: { UNRESOLVED: 'Open – check entries', UP_TO_DATE: 'Up to date', BOOSTER_DUE: 'Booster due', CATCH_UP: 'Catch-up needed', SERIES_IN_PROGRESS: 'Series in progress', DUE: 'Due', NOT_ROUTINE: 'Not routine', INFO_MISSING: 'Information missing', DONE: 'Completed' },
      note: { HISTORY_UNRESOLVED: 'An entry for this vaccine is not confirmed, not documented, incompletely dated, dated in the future or unreadable. Please confirm, correct or mark it “does not count”.', HISTORY_NEEDS_BIRTH_DATE: 'The full birth date is needed to evaluate the booklet.',
        CHECK_BOOKLET_DUE: 'Whether a dose is due depends on the booklet – please scan it.',
        FLU_HIGHDOSE: 'From 75, or from 65 with a risk factor: high-dose vaccine preferred.',
        ZOSTER_PRODUCT_TYPE: 'Covered only with the adjuvanted subunit vaccine (2 doses).',
        PNEUMO_PCV_ONLY: 'Covered only with a conjugate vaccine (PCV).',
        PNEUMO_PPV23_NOT_PCV: 'Earlier dose {date} was a polysaccharide vaccine (PPV23) – does not count as PCV.',
        PNEUMO_EXTRA_DOSE: 'PCV13/15 received 2023–2025: one additional dose foreseen.',
        RSV_NOT_COVERED: 'RSV vaccination is not reimbursed for non-pregnant adults.',
        REFORM_NOT_YET: 'Basic insurance pays for pharmacy vaccinations only from {reform}.',
        DUE_BEFORE_REFORM: 'Due from {date}, before {reform}: not yet billable to basic insurance in a pharmacy.',
        FRANCHISE_EXEMPT: 'Exempt from the deductible; co-payment applies.',
        CANTON_DIFFERS: 'pharmaSuisse overview differs – cantonal text prevails ({canton}).',
        CANTON_PS_ONLY: 'For {canton} only the pharmaSuisse overview was checked; no cantonal text found.',
        CANTON_OLDER_TEXT: 'The cantonal text for {canton} is older (as of {date}) and may have been extended since – check the current cantonal rule before vaccinating (source T01).',
        CANTON_GENERAL_TEXT: 'The cantonal text for {canton} only refers to the vaccination plan and does not name this vaccine – confirmed via the pharmaSuisse overview; if in doubt, ask the cantonal pharmacist.',
        DTP_NONE_DOCUMENTED: 'No tetanus vaccination documented.',
        DTP_BASIC_INCOMPLETE: 'Only {count} tetanus doses documented: basic immunisation incomplete.',
        DTP_BASIC_UNVERIFIED: '{total} tetanus doses, only {verified} with stamp/signature: check basic immunisation.',
        POLIO_NOT_DOCUMENTED: 'Polio: only {count} doses documented.',
        PERT_DUE_AT_25: 'At 25, one dTpa dose (with pertussis) is recommended and covered.',
        PERT_INFANT_CONTACT: 'Contact with infants under 6 months? Then check dTpa (not covered).',
        DT_ONE_DOSE_ENOUGH: 'Missed boosters do not need to be caught up: one dose is enough.',
        TBE_TICINO: 'Canton Ticino is not a TBE risk area.',
        CHECK_PRODUCT_INFO: 'Check the exact interval in the product information of the vaccine used.',
        ZOSTER_LIVE_BEFORE: 'Earlier live vaccine: minimum 2 months before dose 1.',
        MENINGO_RISK_ONLY: 'From age 20 covered only with a risk indication.'
      },
      problem: { ENTRY_REJECTED: 'Marked “does not count” by the pharmacy: {raw}', ENTRY_DATE_PARTIAL: 'Year only ({date}): {raw} – does not count as a date.', ENTRY_DATE_INVALID: 'Not a valid date ({date}): {raw}', ENTRY_DATE_FUTURE: 'Date in the future ({date}): {raw}', ENTRY_NOT_CONFIRMED: 'Not yet confirmed by the pharmacy: {raw}',
        ENTRY_ILLEGIBLE: 'Entry cannot be read with certainty ({raw}) – confirm, do not guess.',
        ENTRY_UNRECOGNISED: 'Vaccine not recognised: {raw}',
        ENTRY_UNVERIFIED: 'No stamp/confirmation: {raw} ({how})',
        ENTRY_UNCERTAIN: 'Uncertain reading: {raw} – please confirm.',
        ENTRY_WRONG_PAGE: '{raw} is on the wrong page – counts for {vaccine}.',
        ENTRY_TRAVEL: 'Travel vaccine: {raw} (not covered by basic insurance).'
      },
      calc: {
        CALC_LAST_DOSE: 'Last dose: {date} ({product}), age {age}',
        CALC_DOSE_N: 'Dose {n}: {date} ({product})',
        CALC_RULE_DT_UNDER25: 'Rule: under 25 every 10 years, at the latest at 25 (dTpa).',
        CALC_RULE_DT_25_64: 'Rule: age 25–64 every 20 years.',
        CALC_RULE_DT_25_64_IMMUNO: 'Rule: age 25–64 with immunodeficiency every 10 years.',
        CALC_RULE_DT_SWITCH65: 'Rule: +20 years falls after the 65th birthday – from 65 every 10 years.',
        CALC_RULE_DT_65: 'Rule: from 65 every 10 years.',
        CALC_DUE: '→ Next dose due from {date}',
        CALC_TBE_DOSE2: 'Dose 2: {months} month after dose 1 → {date}',
        CALC_TBE_DOSE3: 'Dose 3: {months} months after dose 2 ({family}) → {date}',
        CALC_TBE_BOOSTER: 'Booster every {years} years → {date}',
        CALC_SEASON: 'Current season since {start}: no dose documented this season.',
        CALC_COVID_INTERVAL: 'At the earliest {months} months after last dose → {date}',
        CALC_ZOSTER_DOSE2: 'Dose 2: {months} months after dose 1 → {date}',
        CALC_MENB_DOSE2: 'Dose 2: at least {months} month after dose 1 → {date}'
      },
      how: { none: 'no stamp', patient_report: 'patient report', copied: 'copied in later' },
      together: { TOGETHER_OK: 'Can be given together: non-live vaccines, no interval needed (different sites).' }
    }
  };

  function swissDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : s; }

  function t(lang, group, code, params) {
    var dict = (T[lang] || T.de)[group] || {};
    var s = dict[code];
    if (s === undefined) s = (T.en[group] || {})[code] || code;
    params = params || {};
    return s.replace(/\{(\w+)\}/g, function (_, k) {
      var v = params[k];
      if (v === undefined || v === null) return '';
      if (k === 'vaccine' && T[lang].vaccine[v]) return T[lang].vaccine[v];
      if (k === 'page' && T[lang].vaccine[v]) return T[lang].vaccine[v];
      if (k === 'how' && T[lang].how[v]) return T[lang].how[v];
      if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return swissDate(v);
      return v;
    });
  }

  return { T: T, t: t, swissDate: swissDate, languages: ['de', 'fr', 'en', 'it'] };
});

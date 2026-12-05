/*
 * Texts of the patient explanation window, in plain language (DE/FR/EN/IT).
 * The glossary explains words; it gives no medical advice. Medical content on the sheet comes from the rules
 * (sources cited) and, where fetched, word for word from Infovac. No vaccine is recommended in particular.
 */
import type { Lang } from '../../integration/types';

export interface PatientText {
  windowTitle: string; open: string; blocked: string; close: string;
  intro: string; noAdvice: string;
  possibleTitle: string; noneTitle: string; otherTitle: string;
  costCovered: string; costSelf: string;
  benefitsTitle: string; downsidesTitle: string; benefitsFromInfovac: string; noInfoText: string;
  generalTitle: string; generalIntro: string; generalCost: string; generalPick: string;
  timingTitle: string; fluTiming: string; covidTiming: string; seasonNow: string; seasonSoon: string; tbeTiming: string; dueFrom: string; overdueSince: string;
  togetherTitle: string; togetherYes: string; togetherOne: string;
  glossaryTitle: string; glossary: [string, string][];
  chatTitle: string; chatHint: string; chatPlaceholder: string; suggestTitle: string; suggestions: string[]; ask: string; asking: string; chatOff: string; chatFailed: string;
  you: string; answer: string; refusal: string;
  print: string; qrTitle: string; qrHint: string; qrTooLong: string; savePdf: string; takeHomeNote: string; badLink: string; localOnly: string;
  source: string; endSession: string; sessionEnded: string;
}

export const PATIENT_TEXT: Record<Lang, PatientText> = {
  de: {
    windowTitle: 'Ihre Impf-Information', open: 'Patienten-Fenster öffnen', blocked: 'Das Fenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.', close: 'Fenster schliessen',
    intro: 'Hier steht in einfachen Worten, welche Impfungen für Sie heute möglich sind, was sie nützen, welche Nebenwirkungen vorkommen können und was sie kosten.',
    noAdvice: 'Dieses Blatt empfiehlt keine bestimmte Impfung. Sie entscheiden gemeinsam mit Ihrer Apothekerin, Ihrem Apotheker oder Ihrer Ärztin, Ihrem Arzt.',
    possibleTitle: 'Impfungen, die für Sie heute möglich sind', noneTitle: 'Heute ist keine der besprochenen Impfungen in der Apotheke möglich.', otherTitle: 'Weitere besprochene Impfungen',
    costCovered: 'Kosten: übernimmt die Grundversicherung (Krankenkasse).', costSelf: 'Kosten: bezahlen Sie selbst.',
    generalTitle: 'Allgemeine Informationen zu den Impfungen', generalIntro: 'Allgemeine Informationen für das Gespräch, unabhängig von der persönlichen Beurteilung. Ob eine Impfung heute möglich ist und wer sie bezahlt, zeigt erst die vollständige Beurteilung.', generalCost: 'Die Kosten hängen von Alter, Risiko und Kanton ab und werden in der persönlichen Beurteilung gezeigt.', generalPick: 'Impfung wählen', benefitsTitle: 'Wovor die Impfung schützt (Nutzen)', downsidesTitle: 'Mögliche Nebenwirkungen (Nachteile)', benefitsFromInfovac: 'Text wörtlich von Infovac', noInfoText: 'Ausführliche Informationen zu Krankheit und Nebenwirkungen:',
    timingTitle: 'Wann', fluTiming: 'Die Grippeimpfung wird einmal pro Jahr für die Grippesaison gegeben.', covidTiming: 'Die Covid-19-Impfung wird einmal pro Jahr im Herbst oder Winter gegeben.',
    seasonNow: 'Die Saison (Herbst/Winter) ist jetzt.', seasonSoon: 'Die nächste Saison beginnt im Herbst (ab September).',
    tbeTiming: 'Für einen vollen Schutz braucht es 3 Dosen, danach alle 10 Jahre eine Auffrischung.', dueFrom: 'Fällig ab', overdueSince: 'Überfällig seit',
    togetherTitle: 'Zwei Impfungen am selben Tag?', togetherYes: 'Ja, das ist möglich: Es sind keine Lebendimpfstoffe, deshalb braucht es keinen Abstand. Sie werden an verschiedenen Stellen gespritzt (z. B. linker und rechter Arm).', togetherOne: 'Heute ist nur eine Impfung möglich.',
    glossaryTitle: 'Wörter einfach erklärt',
    glossary: [
      ['Auffrischimpfung (Booster)', 'Eine weitere Dosis nach einiger Zeit, damit der Schutz erhalten bleibt.'],
      ['Grundversicherung (OKP)', 'Die obligatorische Krankenversicherung. Wenn sie bezahlt, zahlen Sie höchstens Franchise und Selbstbehalt.'],
      ['Selbst bezahlen', 'Die Krankenkasse übernimmt die Kosten nicht; Sie bezahlen die Impfung in der Apotheke.'],
      ['Nicht-Lebendimpfstoff', 'Ein Impfstoff ohne vermehrungsfähige Erreger. Er kann die Krankheit nicht auslösen.'],
      ['Risikofaktor', 'Eine Krankheit oder Situation, bei der eine Infektion gefährlicher sein kann, z. B. eine chronische Lungenkrankheit.'],
      ['Nebenwirkung', 'Eine unerwünschte Reaktion nach der Impfung, meist harmlos und kurz, z. B. ein schmerzender Arm.'],
      ['Ärztliche Verordnung', 'Ein Rezept oder Auftrag einer Ärztin oder eines Arztes.'],
      ['Kontraindikation', 'Ein Grund, warum eine Impfung bei einer Person nicht gegeben werden darf.'],
    ],
    chatTitle: 'Fragen stellen', chatHint: 'Antworten kommen nur aus den Informationen auf diesem Blatt. Bitte keine Namen oder persönlichen Daten eingeben. Die Fragen werden zur Beantwortung an einen KI-Dienst (Anthropic) übermittelt und nicht gespeichert.',
    chatPlaceholder: 'Ihre Frage', suggestTitle: 'Häufige Fragen', suggestions: ['Welche Nebenwirkungen sind häufig?', 'Ab wann wirkt die Impfung?', 'Kann ich zwei Impfungen am selben Tag bekommen?', 'Was bedeutet «Auffrischimpfung»?'], ask: 'Fragen', asking: 'Antwort wird gesucht …', chatOff: 'Fragen sind auf diesem Gerät gerade nicht möglich. Bitte fragen Sie die Apothekerin oder den Apotheker.', chatFailed: 'Die Frage konnte nicht beantwortet werden. Bitte nochmals versuchen oder die Apothekerin / den Apotheker fragen.',
    you: 'Frage', answer: 'Antwort',
    refusal: 'Diese Frage kann nicht beantwortet werden: Es gibt dafür nicht genügend verlässliche Daten, oder es lässt sich keine sichere Aussage zu Impfungen machen. Das dient Ihrer Sicherheit und der Transparenz. Bitte wenden Sie sich an Ihre Ärztin oder Ihren Arzt.',
    print: 'Ganze Erklärung drucken', qrTitle: 'Zum Mitnehmen', qrHint: 'Mit der Handy-Kamera scannen (nicht mit der Google-App): Es öffnet sich eine Seite mit dieser Erklärung, die Sie als PDF speichern können. Ihre Angaben stecken nur im Link selbst und werden nirgends gespeichert. Das Handy muss im selben WLAN sein wie dieser Computer.', savePdf: 'Als PDF speichern', takeHomeNote: 'Tippen Sie auf «Als PDF speichern» und wählen Sie dann «Sichern in Dateien» oder «Teilen».', badLink: 'Dieser Link ist ungültig oder unvollständig.', localOnly: 'Hinweis: Diese Seite läuft unter «localhost». Öffnen Sie sie über die Netzwerk-Adresse des Computers, sonst funktioniert der QR-Code auf dem Handy nicht.', qrTooLong: 'Die Fragen und Antworten stehen auf dem gedruckten Blatt.',
    source: 'Quelle', endSession: 'Gespräch beenden', sessionEnded: 'Gespräch beendet. Sie können die Erklärung jetzt drucken.',
  },
  fr: {
    windowTitle: 'Vos informations sur la vaccination', open: 'Ouvrir la fenêtre patient', blocked: 'La fenêtre a été bloquée. Autorisez les fenêtres pop-up pour cette page.', close: 'Fermer la fenêtre',
    intro: 'Voici, en mots simples, les vaccins possibles pour vous aujourd’hui, à quoi ils servent, quels effets secondaires peuvent survenir et ce qu’ils coûtent.',
    noAdvice: 'Cette fiche ne recommande aucun vaccin en particulier. Vous décidez avec votre pharmacien·ne ou votre médecin.',
    possibleTitle: 'Vaccins possibles pour vous aujourd’hui', noneTitle: 'Aucun des vaccins discutés n’est possible en pharmacie aujourd’hui.', otherTitle: 'Autres vaccins discutés',
    costCovered: 'Coût : pris en charge par l’assurance de base (caisse maladie).', costSelf: 'Coût : à vos frais.',
    generalTitle: 'Informations générales sur les vaccins', generalIntro: 'Informations générales pour l’entretien, indépendantes de l’évaluation personnelle. Seule l’évaluation complète indique si une vaccination est possible aujourd’hui et qui la paie.', generalCost: 'Les coûts dépendent de l’âge, du risque et du canton ; ils sont indiqués dans l’évaluation personnelle.', generalPick: 'Choisir un vaccin', benefitsTitle: 'Contre quoi le vaccin protège (bénéfice)', downsidesTitle: 'Effets secondaires possibles (inconvénients)', benefitsFromInfovac: 'Texte repris mot pour mot d’Infovac', noInfoText: 'Informations détaillées sur la maladie et les effets secondaires :',
    timingTitle: 'Quand', fluTiming: 'Le vaccin contre la grippe se fait une fois par an pour la saison de la grippe.', covidTiming: 'Le vaccin contre le Covid-19 se fait une fois par an, en automne ou en hiver.',
    seasonNow: 'La saison (automne/hiver) est maintenant.', seasonSoon: 'La prochaine saison commence en automne (dès septembre).',
    tbeTiming: 'Une protection complète demande 3 doses, puis un rappel tous les 10 ans.', dueFrom: 'À faire dès le', overdueSince: 'En retard depuis le',
    togetherTitle: 'Deux vaccins le même jour ?', togetherYes: 'Oui, c’est possible : ce ne sont pas des vaccins vivants, donc aucun intervalle n’est nécessaire. Ils sont injectés à des endroits différents (p. ex. bras gauche et bras droit).', togetherOne: 'Un seul vaccin est possible aujourd’hui.',
    glossaryTitle: 'Les mots expliqués simplement',
    glossary: [
      ['Rappel (booster)', 'Une dose supplémentaire après un certain temps, pour garder la protection.'],
      ['Assurance de base (AOS)', 'L’assurance maladie obligatoire. Si elle paie, vous payez au plus la franchise et la quote-part.'],
      ['À vos frais', 'La caisse maladie ne prend pas en charge le coût ; vous payez le vaccin en pharmacie.'],
      ['Vaccin non vivant', 'Un vaccin sans agent capable de se multiplier. Il ne peut pas provoquer la maladie.'],
      ['Facteur de risque', 'Une maladie ou une situation dans laquelle une infection peut être plus dangereuse, p. ex. une maladie pulmonaire chronique.'],
      ['Effet secondaire', 'Une réaction non souhaitée après la vaccination, le plus souvent bénigne et brève, p. ex. un bras douloureux.'],
      ['Prescription médicale', 'Une ordonnance ou un mandat d’un·e médecin.'],
      ['Contre-indication', 'Une raison pour laquelle un vaccin ne doit pas être donné à une personne.'],
    ],
    chatTitle: 'Poser des questions', chatHint: 'Les réponses viennent uniquement des informations de cette fiche. N’écrivez ni nom ni donnée personnelle. Les questions sont transmises à un service d’IA (Anthropic) pour y répondre et ne sont pas enregistrées.',
    chatPlaceholder: 'Votre question', suggestTitle: 'Questions fréquentes', suggestions: ['Quels effets secondaires sont fréquents ?', 'À partir de quand le vaccin protège-t-il ?', 'Puis-je recevoir deux vaccins le même jour ?', 'Que signifie « rappel » ?'], ask: 'Demander', asking: 'Recherche de la réponse …', chatOff: 'Les questions ne sont pas possibles sur cet appareil pour le moment. Demandez au pharmacien ou à la pharmacienne.', chatFailed: 'La question n’a pas pu être traitée. Réessayez ou demandez au pharmacien / à la pharmacienne.',
    you: 'Question', answer: 'Réponse',
    refusal: 'Cette question ne peut pas recevoir de réponse : les données fiables sont insuffisantes, ou aucune conclusion sûre sur les vaccins n’est possible. C’est une mesure de sécurité et de transparence. Veuillez consulter votre médecin.',
    print: 'Imprimer toute l’explication', qrTitle: 'À emporter', qrHint: 'Scannez avec l’appareil photo du téléphone (pas avec l’app Google) : une page s’ouvre avec cette explication, que vous pouvez enregistrer en PDF. Vos données se trouvent uniquement dans le lien et ne sont stockées nulle part. Le téléphone doit être sur le même Wi-Fi que cet ordinateur.', savePdf: 'Enregistrer en PDF', takeHomeNote: 'Touchez « Enregistrer en PDF », puis choisissez « Enregistrer dans Fichiers » ou « Partager ».', badLink: 'Ce lien n’est pas valide ou est incomplet.', localOnly: 'Remarque : cette page tourne sous « localhost ». Ouvrez-la via l’adresse réseau de l’ordinateur, sinon le code QR ne fonctionnera pas sur le téléphone.', qrTooLong: 'Les questions et réponses figurent sur la fiche imprimée.',
    source: 'Source', endSession: 'Terminer l’entretien', sessionEnded: 'Entretien terminé. Vous pouvez maintenant imprimer l’explication.',
  },
  en: {
    windowTitle: 'Your vaccination information', open: 'Open patient window', blocked: 'The window was blocked. Please allow pop-ups for this page.', close: 'Close window',
    intro: 'This sheet explains in plain words which vaccinations are possible for you today, what they protect against, which side effects can happen and what they cost.',
    noAdvice: 'This sheet does not recommend any particular vaccine. You decide together with your pharmacist or doctor.',
    possibleTitle: 'Vaccinations possible for you today', noneTitle: 'None of the vaccinations discussed can be given at the pharmacy today.', otherTitle: 'Other vaccinations discussed',
    costCovered: 'Cost: paid by basic health insurance.', costSelf: 'Cost: you pay yourself.',
    generalTitle: 'General information on the vaccines', generalIntro: 'General information for the conversation, independent of the personal assessment. Only the complete assessment shows whether a vaccination is possible today and who pays for it.', generalCost: 'Costs depend on age, risk and canton and are shown in the personal assessment.', generalPick: 'Choose a vaccine', benefitsTitle: 'What the vaccine protects against (benefit)', downsidesTitle: 'Possible side effects (downsides)', benefitsFromInfovac: 'Text word for word from Infovac', noInfoText: 'Detailed information on the disease and side effects:',
    timingTitle: 'When', fluTiming: 'The flu vaccine is given once a year for the flu season.', covidTiming: 'The Covid-19 vaccine is given once a year in autumn or winter.',
    seasonNow: 'The season (autumn/winter) is now.', seasonSoon: 'The next season starts in autumn (from September).',
    tbeTiming: 'Full protection needs 3 doses, then a booster every 10 years.', dueFrom: 'Due from', overdueSince: 'Overdue since',
    togetherTitle: 'Two vaccines on the same day?', togetherYes: 'Yes, that is possible: these are not live vaccines, so no gap is needed. They are injected in different places (for example the left and right arm).', togetherOne: 'Only one vaccination is possible today.',
    glossaryTitle: 'Words explained simply',
    glossary: [
      ['Booster', 'Another dose after some time, so that the protection lasts.'],
      ['Basic health insurance (OKP)', 'The compulsory health insurance in Switzerland. If it pays, you pay at most your deductible and co-payment.'],
      ['Self-pay', 'Health insurance does not cover the cost; you pay for the vaccine at the pharmacy.'],
      ['Non-live vaccine', 'A vaccine without germs that can multiply. It cannot cause the disease.'],
      ['Risk factor', 'An illness or situation in which an infection can be more dangerous, for example a chronic lung disease.'],
      ['Side effect', 'An unwanted reaction after the vaccination, usually mild and short, for example a sore arm.'],
      ['Medical order', 'A prescription or instruction from a doctor.'],
      ['Contraindication', 'A reason why a vaccine must not be given to a person.'],
    ],
    chatTitle: 'Ask a question', chatHint: 'Answers come only from the information on this sheet. Please do not type names or personal details. Questions are sent to an AI service (Anthropic) to be answered and are not stored.',
    chatPlaceholder: 'Your question', suggestTitle: 'Common questions', suggestions: ['Which side effects are common?', 'When does the vaccine start to protect?', 'Can I get two vaccines on the same day?', 'What does “booster” mean?'], ask: 'Ask', asking: 'Looking for the answer …', chatOff: 'Questions are not available on this device right now. Please ask the pharmacist.', chatFailed: 'The question could not be answered. Please try again or ask the pharmacist.',
    you: 'Question', answer: 'Answer',
    refusal: 'This question cannot be answered: there is not enough reliable data, or no reliable conclusion about vaccines can be drawn. This is to keep you safe and the information transparent. Please ask a doctor or physician.',
    print: 'Print the full explanation', qrTitle: 'To take home', qrHint: 'Scan with the phone camera (not the Google app): a page opens with this explanation, which you can save as a PDF. Your details are only inside the link itself and are not stored anywhere. The phone must be on the same Wi-Fi as this computer.', savePdf: 'Save as PDF', takeHomeNote: 'Tap “Save as PDF”, then choose “Save to Files” or “Share”.', badLink: 'This link is not valid or is incomplete.', localOnly: 'Note: this page runs on “localhost”. Open it via the computer’s network address, otherwise the QR code will not work on the phone.', qrTooLong: 'The questions and answers are on the printed sheet.',
    source: 'Source', endSession: 'End conversation', sessionEnded: 'Conversation ended. You can print the explanation now.',
  },
  it: {
    windowTitle: 'Le sue informazioni sulle vaccinazioni', open: 'Apri la finestra paziente', blocked: 'La finestra è stata bloccata. Consentire i pop-up per questa pagina.', close: 'Chiudi la finestra',
    intro: 'Qui trova, in parole semplici, le vaccinazioni possibili per lei oggi, da cosa proteggono, quali effetti collaterali possono verificarsi e quanto costano.',
    noAdvice: 'Questo foglio non raccomanda nessun vaccino in particolare. Decide lei insieme alla sua farmacista, al suo farmacista o al suo medico.',
    possibleTitle: 'Vaccinazioni possibili per lei oggi', noneTitle: 'Oggi nessuna delle vaccinazioni discusse è possibile in farmacia.', otherTitle: 'Altre vaccinazioni discusse',
    costCovered: 'Costi: pagati dall’assicurazione di base (cassa malati).', costSelf: 'Costi: a suo carico.',
    generalTitle: 'Informazioni generali sui vaccini', generalIntro: 'Informazioni generali per il colloquio, indipendenti dalla valutazione personale. Solo la valutazione completa mostra se una vaccinazione è possibile oggi e chi la paga.', generalCost: 'I costi dipendono da età, rischio e cantone e sono indicati nella valutazione personale.', generalPick: 'Scegliere un vaccino', benefitsTitle: 'Da cosa protegge il vaccino (beneficio)', downsidesTitle: 'Possibili effetti collaterali (svantaggi)', benefitsFromInfovac: 'Testo ripreso parola per parola da Infovac', noInfoText: 'Informazioni dettagliate sulla malattia e sugli effetti collaterali:',
    timingTitle: 'Quando', fluTiming: 'Il vaccino antinfluenzale si fa una volta all’anno per la stagione influenzale.', covidTiming: 'Il vaccino contro il Covid-19 si fa una volta all’anno in autunno o in inverno.',
    seasonNow: 'La stagione (autunno/inverno) è adesso.', seasonSoon: 'La prossima stagione inizia in autunno (da settembre).',
    tbeTiming: 'Per una protezione completa servono 3 dosi, poi un richiamo ogni 10 anni.', dueFrom: 'Da fare dal', overdueSince: 'In ritardo dal',
    togetherTitle: 'Due vaccini nello stesso giorno?', togetherYes: 'Sì, è possibile: non sono vaccini vivi, quindi non serve un intervallo. Vengono iniettati in punti diversi (p. es. braccio sinistro e destro).', togetherOne: 'Oggi è possibile una sola vaccinazione.',
    glossaryTitle: 'Le parole spiegate in modo semplice',
    glossary: [
      ['Richiamo (booster)', 'Un’altra dose dopo un certo tempo, perché la protezione duri.'],
      ['Assicurazione di base (AOMS)', 'L’assicurazione malattie obbligatoria. Se paga, lei paga al massimo franchigia e aliquota.'],
      ['A suo carico', 'La cassa malati non copre il costo; il vaccino si paga in farmacia.'],
      ['Vaccino non vivo', 'Un vaccino senza agenti capaci di moltiplicarsi. Non può causare la malattia.'],
      ['Fattore di rischio', 'Una malattia o una situazione in cui un’infezione può essere più pericolosa, p. es. una malattia polmonare cronica.'],
      ['Effetto collaterale', 'Una reazione indesiderata dopo la vaccinazione, di solito lieve e breve, p. es. un braccio dolorante.'],
      ['Prescrizione medica', 'Una ricetta o un incarico di un medico.'],
      ['Controindicazione', 'Un motivo per cui un vaccino non può essere dato a una persona.'],
    ],
    chatTitle: 'Fare domande', chatHint: 'Le risposte vengono solo dalle informazioni di questo foglio. Non inserire nomi o dati personali. Le domande vengono trasmesse a un servizio di IA (Anthropic) per la risposta e non vengono salvate.',
    chatPlaceholder: 'La sua domanda', suggestTitle: 'Domande frequenti', suggestions: ['Quali effetti collaterali sono frequenti?', 'Da quando protegge il vaccino?', 'Posso ricevere due vaccini lo stesso giorno?', 'Che cosa significa «richiamo»?'], ask: 'Chiedi', asking: 'Ricerca della risposta …', chatOff: 'Al momento le domande non sono possibili su questo dispositivo. Chieda alla farmacista o al farmacista.', chatFailed: 'Non è stato possibile rispondere. Riprovi o chieda alla farmacista / al farmacista.',
    you: 'Domanda', answer: 'Risposta',
    refusal: 'A questa domanda non si può rispondere: non ci sono dati affidabili sufficienti, oppure non si può trarre una conclusione sicura sui vaccini. Serve alla sua sicurezza e alla trasparenza. Si rivolga al suo medico.',
    print: 'Stampa tutta la spiegazione', qrTitle: 'Da portare a casa', qrHint: 'Scansionare con la fotocamera del telefono (non con l’app Google): si apre una pagina con questa spiegazione, che può salvare come PDF. I suoi dati sono solo nel link stesso e non vengono salvati da nessuna parte. Il telefono deve essere sulla stessa rete Wi-Fi di questo computer.', savePdf: 'Salva come PDF', takeHomeNote: 'Tocchi «Salva come PDF», poi scelga «Salva su File» o «Condividi».', badLink: 'Questo link non è valido o è incompleto.', localOnly: 'Nota: questa pagina gira su «localhost». La apra tramite l’indirizzo di rete del computer, altrimenti il codice QR non funziona sul telefono.', qrTooLong: 'Domande e risposte sono sul foglio stampato.',
    source: 'Fonte', endSession: 'Termina il colloquio', sessionEnded: 'Colloquio terminato. Ora può stampare la spiegazione.',
  },
};

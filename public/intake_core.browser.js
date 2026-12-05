/* Browser-Version des echten KI-Intake-Prototyps (intake_core.js aus ENTROTOPIA).
   Nur Import/Export angepasst; Logik unveraendert. */
(function (root) {
'use strict';
'use strict';
const safety = globalThis.SafetyCore;

const MAX_CONCERNS = 25;
const MAX_CONCERN_LENGTH = 500;
const STATES = new Set(['greeting', 'concern', 'questions', 'contact_consent', 'contact_data', 'summary', 'closed', 'handover']);

const HANDOVER_RULES = [
  ['Preis- oder Vertragszusage', /\b(preis|rabatt|verhandlung|vertrag|unterschreiben|angebot|kostet|kosten)\b/i],
  ['Beschwerde oder Konflikt', /\b(beschwerde|reklamation|unzufrieden|beschwer|ärger|konflikt)\b/i],
  ['rechtliche, medizinische oder finanzielle Beratung', /\b(anwalt|gericht|urteil|arzt|diagnose|medikament|steuer|krankengeld|finanzielle|rechtlich)\b/i],
  ['Sicherheits- oder Datenschutzfrage', /\b(datenschutz|dsgvo|lösch|speicher|sicherheit)\w*\b/i],
  ['ausdrücklicher Wunsch nach einem Menschen', /\b(mensch|menschliche|ruf mich an|mitarbeiter|echte person|agenten)\b/i],
  ['technische Störung', /\b(störung|geht nicht|fehler|kaputt|abgestürzt)\b/i]
];
const UNKNOWN_QUESTION = /\b(was ist|wie funktioniert|erklär|kannst du|weißt du)\b/i;
const CONSENT_YES = /\b(ja|yes|gerne|ok)\b/i;
const CONSENT_NO = /\b(nein|no|ne)\b/i;

function compact(value, max = MAX_CONCERN_LENGTH) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function handoverReasonFor(text) {
  if (safety.isRiskyAction({ text })) return 'risikante Aktion im Text erkannt';
  for (const [reason, pattern] of HANDOVER_RULES) {
    if (pattern.test(text)) return reason;
  }
  return null;
}

let notAus = false;

function createConversation() {
  return { id: `intake-${Date.now()}`, state: 'greeting', locked: false, consented: false, concern: '', contact: null, handoverReason: null };
}

function lockAll() {
  notAus = true;
  return { locked: true, message: 'Not-Aus aktiv: Neue Gespräche und weitere Verarbeitung sind blockiert.' };
}

function handover(conversation, reason) {
  conversation.state = 'handover';
  conversation.handoverReason = reason;
  return {
    state: conversation.state,
    handover: reason,
    messages: [`Dieses Anliegen wird an einen Menschen übergeben. Grund: ${reason}.`]
  };
}

function respond(conversation, text) {
  if (!STATES.has(conversation.state)) throw new Error('Unbekannter Gesprächszustand.');
  if (notAus || conversation.locked) {
    return { state: conversation.state, messages: ['Not-Aus aktiv: Verarbeitung blockiert.'] };
  }
  const input = compact(text);
  if (conversation.state === 'closed' || conversation.state === 'handover') {
    return { state: conversation.state, messages: ['Dieses Gespräch ist beendet.'] };
  }
  if (conversation.state === 'greeting') {
    conversation.state = 'concern';
    return { state: conversation.state, messages: ['Du schreibst mit einem KI-Assistenten. Beschreibe kurz dein Anliegen.'] };
  }
  if (conversation.state === 'concern') {
    const reason = handoverReasonFor(input);
    if (reason) return handover(conversation, reason);
    if (!input) return { state: conversation.state, messages: ['Bitte beschreibe dein Anliegen in einem Satz.'] };
    if (UNKNOWN_QUESTION.test(input)) return handover(conversation, 'Unsicherheit des Modells');
    conversation.concern = input;
    conversation.state = 'questions';
    return { state: conversation.state, messages: [`Notiert. Eine Rückfrage zum Anliegen: Um welches Angebot geht es genau?`] };
  }
  if (conversation.state === 'questions') {
    const reason = handoverReasonFor(input);
    if (reason) return handover(conversation, reason);
    if (UNKNOWN_QUESTION.test(input)) return handover(conversation, 'Unsicherheit des Modells');
    conversation.state = 'contact_consent';
    return { state: conversation.state, messages: ['Darf ich Name und Rückrufmöglichkeit für eine Übergabe erfassen? (ja/nein)'] };
  }
  if (conversation.state === 'contact_consent') {
    if (CONSENT_NO.test(input)) {
      conversation.state = 'summary';
      return { state: conversation.state, messages: ['Keine Erfassung. Fahre ohne Kontaktdaten fort.'] };
    }
    if (CONSENT_YES.test(input)) {
      conversation.consented = true;
      conversation.state = 'contact_data';
      return { state: conversation.state, messages: ['Bitte nenne Name und Rückrufmöglichkeit (z. B. Telefonnummer oder E-Mail).'] };
    }
    return { state: conversation.state, messages: ['Bitte antworte mit ja oder nein. Ohne Einwilligung werden keine Kontaktdaten erfasst.'] };
  }
  if (conversation.state === 'contact_data') {
    if (safety.isSensitiveField({ name: input, type: 'text' }) || safety.isSensitiveField({ text: input })) {
      return { state: conversation.state, messages: ['Diese Angabe ist sensibel und wird nicht erfasst. Bitte nenne nur Name und eine Rückrufmöglichkeit.'] };
    }
    conversation.contact = compact(input, 160);
    conversation.state = 'summary';
    return { state: conversation.state, messages: ['Danke. Die Übergabe erfolgt an einen Menschen.'] };
  }
  if (conversation.state === 'summary') {
    conversation.state = 'closed';
    return {
      state: conversation.state,
      messages: [`Zusammenfassung: ${conversation.concern}${conversation.contact ? ` · Kontakt: ${conversation.contact}` : ''}. Gespräch beendet. Es wurden keine Daten versendet.`]
    };
  }
  return { state: conversation.state, messages: [] };
}



  const api = { MAX_CONCERNS, MAX_CONCERN_LENGTH, createConversation, lockAll, respond, handoverReasonFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IntakeCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

(function (root) {
  'use strict';

  const SENSITIVE_AUTOCOMPLETE = /(?:^|\s)(?:current-password|new-password|one-time-code|cc-name|cc-number|cc-exp|cc-exp-month|cc-exp-year|cc-csc|transaction-amount|transaction-currency)(?:\s|$)/i;
  const SENSITIVE_NAME = /(?:^|[_\-\s])(password|passwd|passwort|secret|token|otp|totp|pin|cvv|cvc|card|kreditkarte|iban|bic)(?:$|[_\-\s])/i;
  const RISKY_TEXT = /\b(absenden|senden|send|submit|speichern|save|weiter|next|fortfahren|continue|hochladen|upload|erstellen|create|bezahlen|pay|kaufen|buy|bestellen|order|buchen|book|löschen|delete|entfernen|remove|überweisen|transfer|veröffentlichen|publish|anmelden|login|sign\s*in|registrieren|register|bestätigen|confirm)\b/i;

  function compact(value, max = 300) {
    return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function isSensitiveField(meta = {}) {
    const type = compact(meta.type, 40).toLowerCase();
    const autocomplete = compact(meta.autocomplete, 120);
    const identity = `${compact(meta.name, 120)} ${compact(meta.id, 120)} ${compact(meta.ariaLabel, 120)}`;
    return ['password', 'file'].includes(type) || SENSITIVE_AUTOCOMPLETE.test(autocomplete) || SENSITIVE_NAME.test(` ${identity} `);
  }

  function isRiskyAction(meta = {}) {
    const type = compact(meta.type, 40).toLowerCase();
    const text = `${compact(meta.text, 200)} ${compact(meta.ariaLabel, 120)} ${compact(meta.name, 120)}`;
    return Boolean(meta.isNavigation) || type === 'submit' || RISKY_TEXT.test(text);
  }

  const api = { SENSITIVE_AUTOCOMPLETE, SENSITIVE_NAME, RISKY_TEXT, compact, isSensitiveField, isRiskyAction };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SafetyCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

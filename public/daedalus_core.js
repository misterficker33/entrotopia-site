(function (root) {
  'use strict';

  const safety = (typeof module !== 'undefined' && module.exports)
    ? require('./safety_core.js')
    : root.SafetyCore;
  const { compact, isSensitiveField, isRiskyAction } = safety;

  const MAX_STEPS = 100;
  const MAX_WORKFLOWS = 25;
  const MAX_VALUE_LENGTH = 500;
  const ALLOWED_KINDS = new Set(['click', 'input', 'select']);

  function normalizeFallbackHints(input = {}) {
    const hints = {
      name: compact(input.name, 120),
      id: compact(input.id, 120),
      ariaLabel: compact(input.ariaLabel, 120)
    };
    return Object.values(hints).some(Boolean) ? hints : undefined;
  }

  function normalizeStep(input = {}) {
    const kind = compact(input.kind, 20);
    if (!ALLOWED_KINDS.has(kind)) throw new Error('Unbekannter Schritt.');
    const selector = compact(input.selector, 500);
    if (!selector) throw new Error('Selektor fehlt.');
    const step = {
      kind,
      selector,
      label: compact(input.label, 160) || selector,
      value: kind === 'click' ? '' : String(input.value ?? '').slice(0, MAX_VALUE_LENGTH),
      requiresApproval: Boolean(input.requiresApproval),
      fallback: normalizeFallbackHints(input.fallback ?? {})
    };
    const rawStepPath = compact(input.path, 500);
    if (rawStepPath) step.path = rawStepPath.startsWith('/') ? rawStepPath : `/${rawStepPath}`;
    return step;
  }

  function normalizeWorkflow(input = {}) {
    const steps = Array.isArray(input.steps) ? input.steps.slice(0, MAX_STEPS).map(normalizeStep) : [];
    if (!steps.length) throw new Error('Der Ablauf enthält keine Schritte.');
    let origin;
    try {
      const parsedOrigin = new URL(compact(input.origin, 300));
      if (!['http:', 'https:'].includes(parsedOrigin.protocol)) throw new Error('unsupported protocol');
      origin = parsedOrigin.origin;
    } catch (_error) {
      throw new Error('Ungültige Webadresse.');
    }
    const rawPath = compact(input.path, 500) || '/';
    const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    return {
      id: compact(input.id, 100) || (globalThis.crypto?.randomUUID?.() || `workflow-${Date.now()}`),
      name: compact(input.name, 80) || 'Unbenannter Ablauf',
      origin,
      path,
      createdAt: compact(input.createdAt, 40) || new Date().toISOString(),
      steps
    };
  }

  function stepWords(step) {
    const action = step.kind === 'click' ? 'Klick' : step.kind === 'select' ? 'Auswahl' : 'Eingabe';
    return `${action}: ${step.label}${step.requiresApproval ? ' · Freigabe erforderlich' : ''}`;
  }

  const api = { MAX_STEPS, MAX_WORKFLOWS, MAX_VALUE_LENGTH, isSensitiveField, isRiskyAction, normalizeStep, normalizeWorkflow, stepWords };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DaedalusCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

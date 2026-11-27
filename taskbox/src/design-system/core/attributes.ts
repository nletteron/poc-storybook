import type { Attributes } from './types';

export const presenceAttributes = new Set(['required', 'disabled', 'readonly', 'open']);
export function attributeValue(value: unknown): string {
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}
export function serializeAttributes(attributes: Attributes): Record<string, string | null> {
  return Object.fromEntries(Object.entries(attributes).map(([key, value]) => {
    if (!/^[a-z][a-z0-9-]*$/.test(key)) throw new Error(`Attribut invalide : ${key}`);
    return [key, value == null || (presenceAttributes.has(key) && value === false)
      ? null : presenceAttributes.has(key) && value === true ? '' : attributeValue(value)];
  }));
}
export function applyAttributes(target: Element | null, attributes: Attributes) {
  if (!target) return;
  for (const [key, value] of Object.entries(serializeAttributes(attributes))) {
    if (value === null) target.removeAttribute(key);
    else target.setAttribute(key, value);
  }
}

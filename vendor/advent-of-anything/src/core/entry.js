import { addDays, civilDate, validateUnlock } from './clock.js';

export function normalizeEntry(input, config = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new TypeError('Entry must be an object');
  if (typeof input.id !== 'string' || !input.id.trim())
    throw new TypeError('Entry needs a nonempty string id');
  const entry = { ...input };
  for (const key of [
    'label',
    'title',
    'description',
    'url',
    'image',
    'category',
  ]) {
    if (entry[key] !== undefined && typeof entry[key] !== 'string')
      throw new TypeError(`${key} must be a string`);
  }
  for (const key of ['manual', 'alwaysAvailable', 'disabled', 'once']) {
    if (entry[key] !== undefined && typeof entry[key] !== 'boolean')
      throw new TypeError(`${key} must be boolean`);
  }
  if (entry.day !== undefined) {
    if (!Number.isSafeInteger(entry.day) || entry.day < 1)
      throw new RangeError('day must be a positive integer');
    if (!entry.unlockAt) {
      if (!config.start) throw new TypeError('day requires a calendar start');
      entry.unlockAt = addDays(config.start, entry.day - 1);
      if (config.end && civilDate(entry.unlockAt) > civilDate(config.end))
        throw new RangeError('day exceeds calendar end');
    }
  }
  if (entry.unlockAt !== undefined) validateUnlock(entry.unlockAt);
  return Object.freeze(entry);
}

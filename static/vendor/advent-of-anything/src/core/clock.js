const DAY = 86400000;

export function civilDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new TypeError('Expected a YYYY-MM-DD date');
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value)
    throw new RangeError(`Invalid date: ${value}`);
  return +date;
}

export function addDays(start, days) {
  return new Date(civilDate(start) + days * DAY).toISOString().slice(0, 10);
}

export function validateTimeZone(timeZone) {
  new Intl.DateTimeFormat('en', { timeZone }).format(0);
  return timeZone;
}

export function dateInZone(now, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get('year').padStart(4, '0')}-${get('month')}-${get('day')}`;
}

export function validateUnlock(value) {
  if (typeof value !== 'string')
    throw new TypeError('unlockAt must be a string');
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    civilDate(value);
    return value;
  }
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  )
    throw new TypeError(
      'Exact unlock timestamps require Z or an explicit offset',
    );
  civilDate(value.slice(0, 10));
  if (!Number.isFinite(Date.parse(value)))
    throw new RangeError('Invalid unlock timestamp');
  return value;
}

export function datePolicy(entry, context) {
  if (context.manuallyUnlocked || entry.alwaysAvailable) return true;
  if (entry.manual) return false;
  if (!entry.unlockAt) return true;
  return entry.unlockAt.length === 10
    ? dateInZone(context.now, context.timeZone) >= entry.unlockAt
    : context.now >= Date.parse(entry.unlockAt);
}

export function manualPolicy(_entry, context) {
  return context.manuallyUnlocked;
}

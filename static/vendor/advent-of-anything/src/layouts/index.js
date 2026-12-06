export const layouts = [
  'grid',
  'shuffle',
  'responsive',
  'masonry',
  'timeline',
  'custom',
];

export function seededShuffle(items, seed = 'advent') {
  let state = 2166136261;
  for (const char of String(seed))
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  const random = () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function orderEntries(
  entries,
  { layout = 'grid', seed = 'advent' } = {},
) {
  if (!layouts.includes(layout))
    throw new TypeError(`Unknown layout: ${layout}`);
  return layout === 'shuffle' ? seededShuffle(entries, seed) : [...entries];
}

export type Layout =
  'grid' | 'shuffle' | 'responsive' | 'masonry' | 'timeline' | 'custom';
export const layouts: readonly Layout[];
export function seededShuffle<T>(items: readonly T[], seed?: string): T[];
export function orderEntries<T>(
  entries: readonly T[],
  options?: { layout?: Layout; seed?: string },
): T[];

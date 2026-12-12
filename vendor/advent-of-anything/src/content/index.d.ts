import type { Entry, CalendarOptions } from '../core/index.js';
export function parseManifest(
  input: unknown,
  config?: CalendarOptions,
): Readonly<Entry>[];
export function fetchManifest(
  url: string,
  options?: {
    signal?: AbortSignal;
    fetcher?: typeof fetch;
    config?: CalendarOptions;
    maxBytes?: number;
  },
): Promise<Readonly<Entry>[]>;
export function safeURL(value: unknown, base?: string): string | null;
export function renderEntry(entry: Entry, document: Document): HTMLElement;

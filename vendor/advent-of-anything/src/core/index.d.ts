export interface Entry {
  id: string;
  label?: string;
  day?: number;
  unlockAt?: string;
  title?: string;
  description?: string;
  url?: string;
  image?: string;
  category?: string;
  metadata?: unknown;
  linkLabel?: string;
  manual?: boolean;
  alwaysAvailable?: boolean;
  disabled?: boolean;
  once?: boolean;
  reveal?: string;
  layout?: {
    column?: number;
    row?: number;
    columnSpan?: number;
    rowSpan?: number;
  };
}
export interface Progress {
  total: number;
  opened: number;
  currentOpen: number;
  unlocked: number;
  complete: boolean;
}
export interface EntryState {
  entry: Readonly<Entry>;
  locked: boolean;
  disabled: boolean;
  open: boolean;
  opened: boolean;
}
export interface PersistedState {
  schema: 1;
  open: string[];
  seen: string[];
  manual: string[];
}
export interface PersistenceAdapter {
  load(key: string): unknown;
  save(key: string, state: PersistedState): void;
  remove(key: string): void;
}
export interface PolicyContext {
  now: number;
  timeZone: string;
  manuallyUnlocked: boolean;
  preview: boolean;
}
export type UnlockPolicy = (
  entry: Readonly<Entry>,
  context: Readonly<PolicyContext>,
) => boolean;
export interface CalendarOptions {
  id?: string;
  version?: string;
  start?: string;
  end?: string;
  timeZone?: string;
  preview?: boolean;
  clock?: () => number | Date;
  policy?: UnlockPolicy;
  persistence?: PersistenceAdapter;
  entries?: Entry[];
}
export type AdventEventName =
  | 'advent:ready'
  | 'advent:unlock'
  | 'advent:open'
  | 'advent:close'
  | 'advent:progress'
  | 'advent:complete'
  | 'advent:error';
export interface AdventEventDetail {
  calendarId: string | null;
  entryId?: string;
  entry?: Readonly<Entry>;
  progress?: Readonly<Progress>;
  operation?: string;
  error?: unknown;
}
export interface AdventEvent extends Event {
  readonly detail: Readonly<AdventEventDetail>;
}
export class Calendar extends EventTarget {
  constructor(options?: CalendarOptions);
  readonly config: Readonly<CalendarOptions>;
  readonly key: string;
  readonly entries: Readonly<Entry>[];
  readonly progress: Readonly<Progress>;
  get(id: string): Readonly<EntryState> | undefined;
  register(entry: Entry): Readonly<Entry>;
  update(id: string, changes: Partial<Entry>): Readonly<Entry>;
  remove(id: string): boolean;
  open(id: string): boolean;
  close(id: string): boolean;
  unlock(id: string): boolean;
  refresh(): Readonly<Progress>;
  dispose(): void;
  addEventListener(
    type: AdventEventName,
    listener: (event: AdventEvent) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void;
}
export function normalizeEntry(
  entry: Entry,
  config?: CalendarOptions,
): Readonly<Entry>;
export const datePolicy: UnlockPolicy;
export const manualPolicy: UnlockPolicy;
export function addDays(start: string, days: number): string;
export function dateInZone(now: number | Date, timeZone: string): string;
export const eventNames: readonly string[];

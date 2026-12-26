import type {
  Calendar,
  CalendarOptions,
  Entry,
  EntryState,
  AdventEvent,
} from '../core/index.js';
export class AdventDoor extends HTMLElement {
  readonly state: Readonly<EntryState> | undefined;
  open(): boolean;
  close(): boolean;
  toggle(): boolean;
  unlock(): boolean;
}
export class AdventCalendar extends HTMLElement {
  readonly engine: Calendar | undefined;
  configure(options?: CalendarOptions): this;
  register(entry: Entry, content?: HTMLElement): AdventDoor;
  load(
    source: string | Entry[] | { entries: Entry[] },
  ): Promise<Readonly<Entry>[] | undefined>;
}
export function defineComponents(registry?: CustomElementRegistry): void;
declare global {
  interface HTMLElementTagNameMap {
    'advent-calendar': AdventCalendar;
    'advent-door': AdventDoor;
  }
  interface GlobalEventHandlersEventMap {
    'advent:ready': AdventEvent;
    'advent:unlock': AdventEvent;
    'advent:open': AdventEvent;
    'advent:close': AdventEvent;
    'advent:progress': AdventEvent;
    'advent:complete': AdventEvent;
    'advent:error': AdventEvent;
  }
}

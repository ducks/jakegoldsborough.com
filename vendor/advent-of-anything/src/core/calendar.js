import { civilDate, datePolicy, validateTimeZone } from './clock.js';
import { normalizeEntry } from './entry.js';
import { emit } from './events.js';
import { noPersistence } from '../persistence/index.js';

export class Calendar extends EventTarget {
  #entries = new Map();
  #opened = new Set();
  #seen = new Set();
  #manual = new Set();
  #available = new Map();
  #complete = false;
  #disposed = false;
  #ready = false;
  #errors = [];

  constructor(options = {}) {
    super();
    const config = {
      id: 'calendar',
      version: '1',
      timeZone: 'UTC',
      preview: false,
      clock: () => Date.now(),
      policy: datePolicy,
      persistence: noPersistence(),
      ...options,
    };
    if (typeof config.id !== 'string' || !config.id.trim())
      throw new TypeError('Calendar id is required');
    if (typeof config.version !== 'string' || !config.version)
      throw new TypeError('version must be a nonempty string');
    if (
      typeof config.clock !== 'function' ||
      typeof config.policy !== 'function'
    )
      throw new TypeError('clock and policy must be functions');
    for (const method of ['load', 'save', 'remove'])
      if (typeof config.persistence?.[method] !== 'function')
        throw new TypeError(`Persistence requires ${method}()`);
    validateTimeZone(config.timeZone);
    if (config.start) civilDate(config.start);
    if (config.end) {
      civilDate(config.end);
      if (config.start && config.end < config.start)
        throw new RangeError('end precedes start');
    }
    this.config = Object.freeze(config);
    this.key = `advent:${encodeURIComponent(config.id)}:${encodeURIComponent(config.version)}${config.preview ? ':preview' : ''}`;
    try {
      const saved = config.persistence.load(this.key);
      if (saved !== null && saved !== undefined) {
        if (
          saved.schema !== 1 ||
          !['open', 'seen', 'manual'].every(
            (k) =>
              Array.isArray(saved[k]) &&
              saved[k].every((v) => typeof v === 'string'),
          )
        )
          throw new TypeError('Corrupted persisted state');
        this.#opened = new Set(saved.open);
        this.#seen = new Set(saved.seen);
        this.#manual = new Set(saved.manual);
      }
    } catch (error) {
      this.#error(error, 'persistence:load');
    }
    for (const entry of config.entries ?? []) this.register(entry);
    queueMicrotask(() => {
      if (this.#disposed) return;
      this.#ready = true;
      for (const detail of this.#errors) emit(this, 'error', detail);
      this.#errors = [];
      emit(this, 'ready', this.#detail());
    });
  }

  #assert() {
    if (this.#disposed) throw new Error('Calendar has been disposed');
  }
  #detail(entryId) {
    return {
      calendarId: this.config.id,
      entryId,
      entry: entryId ? this.#entries.get(entryId) : undefined,
      progress: this.progress,
    };
  }
  #error(error, operation, entryId) {
    const detail = { calendarId: this.config.id, entryId, operation, error };
    if (this.#ready) emit(this, 'error', detail);
    else this.#errors.push(detail);
  }
  #can(entry) {
    if (entry.disabled) return false;
    if (this.config.preview) return true;
    try {
      const now = +this.config.clock();
      if (!Number.isFinite(now))
        throw new TypeError(
          'Clock must return a valid Date or epoch milliseconds',
        );
      const result = this.config.policy(entry, {
        now,
        timeZone: this.config.timeZone,
        manuallyUnlocked: this.#manual.has(entry.id),
        preview: this.config.preview,
      });
      if (typeof result !== 'boolean')
        throw new TypeError(
          'Unlock policies must return a synchronous boolean',
        );
      return result;
    } catch (error) {
      this.#error(error, 'policy', entry.id);
      return false;
    }
  }
  #save() {
    try {
      this.config.persistence.save(this.key, {
        schema: 1,
        open: [...this.#opened],
        seen: [...this.#seen],
        manual: [...this.#manual],
      });
    } catch (error) {
      this.#error(error, 'persistence:save');
    }
  }
  #progress() {
    emit(this, 'progress', this.#detail());
    const complete = this.progress.complete;
    if (complete && !this.#complete) emit(this, 'complete', this.#detail());
    this.#complete = complete;
  }
  get entries() {
    return [...this.#entries.values()];
  }
  get progress() {
    const ids = [...this.#entries.keys()];
    const opened = ids.filter((id) => this.#seen.has(id)).length;
    return Object.freeze({
      total: ids.length,
      opened,
      currentOpen: ids.filter(
        (id) => this.#opened.has(id) && this.#available.get(id),
      ).length,
      unlocked: ids.filter((id) => this.#available.get(id)).length,
      complete: ids.length > 0 && opened === ids.length,
    });
  }
  get(id) {
    const entry = this.#entries.get(id);
    if (!entry) return undefined;
    return Object.freeze({
      entry,
      locked: !this.#available.get(id),
      disabled: !!entry.disabled,
      open: !!this.#available.get(id) && this.#opened.has(id),
      opened: this.#seen.has(id),
    });
  }
  register(input) {
    this.#assert();
    const entry = normalizeEntry(input, this.config);
    if (this.#entries.has(entry.id))
      throw new Error(`Duplicate entry id: ${entry.id}`);
    this.#entries.set(entry.id, entry);
    this.#available.set(entry.id, this.#can(entry));
    if (!this.#available.get(entry.id)) this.#opened.delete(entry.id);
    this.#progress();
    return entry;
  }
  remove(id) {
    this.#assert();
    if (!this.#entries.delete(id)) return false;
    this.#opened.delete(id);
    this.#seen.delete(id);
    this.#manual.delete(id);
    this.#available.delete(id);
    this.#save();
    this.#progress();
    return true;
  }
  update(id, changes) {
    this.#assert();
    if (!this.#entries.has(id)) throw new Error(`Unknown entry: ${id}`);
    if (changes.id !== undefined && changes.id !== id)
      throw new TypeError('Entry ids are immutable');
    const entry = normalizeEntry(
      { ...this.#entries.get(id), ...changes, id },
      this.config,
    );
    this.#entries.set(id, entry);
    this.refresh();
    this.#progress();
    return entry;
  }
  refresh() {
    this.#assert();
    let changed = false;
    for (const entry of this.entries) {
      const available = this.#can(entry),
        previous = this.#available.get(entry.id);
      this.#available.set(entry.id, available);
      if (available !== previous) {
        changed = true;
        if (available) emit(this, 'unlock', this.#detail(entry.id));
        else if (this.#opened.delete(entry.id))
          emit(this, 'close', this.#detail(entry.id));
      }
    }
    if (changed) {
      this.#save();
      this.#progress();
    }
    return this.progress;
  }
  open(id) {
    this.#assert();
    this.refresh();
    if (
      !this.#entries.has(id) ||
      !this.#available.get(id) ||
      this.#opened.has(id)
    )
      return false;
    this.#opened.add(id);
    this.#seen.add(id);
    this.#save();
    emit(this, 'open', this.#detail(id));
    this.#progress();
    return true;
  }
  close(id) {
    this.#assert();
    if (this.#entries.get(id)?.once || !this.#opened.delete(id)) return false;
    this.#save();
    emit(this, 'close', this.#detail(id));
    this.#progress();
    return true;
  }
  unlock(id) {
    this.#assert();
    if (!this.#entries.has(id)) return false;
    this.#manual.add(id);
    this.#save();
    this.refresh();
    return true;
  }
  dispose() {
    this.#disposed = true;
    this.#errors = [];
  }
}

import { Calendar } from '../core/calendar.js';
import { normalizeEntry } from '../core/entry.js';
import { emit, eventNames } from '../core/events.js';
import {
  memoryPersistence,
  localStoragePersistence,
  sessionStoragePersistence,
  noPersistence,
} from '../persistence/index.js';
import { parseManifest, fetchManifest, renderEntry } from '../content/index.js';
import { orderEntries } from '../layouts/index.js';

let sequence = 0;
const HTMLElementBase = globalThis.HTMLElement ?? class {};
const scheduleAttributes = [
  'start',
  'end',
  'time-zone',
  'preview',
  'persistence',
  'version',
  'id',
];
const doorAttributes = [
  'entry-id',
  'day',
  'unlock-at',
  'manual',
  'always-available',
  'once',
  'disabled',
  'label',
];
const template = `
<style>
:host{display:block;background:var(--advent-background,transparent);color:var(--advent-color,inherit);padding:var(--advent-padding,0)}
.layout{display:grid;grid-template-columns:repeat(var(--advent-columns,4),minmax(0,1fr));gap:var(--advent-gap,1rem);align-items:start}
:host([layout=responsive]) .layout{grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--advent-min-width,160px)),1fr))}
:host([layout=timeline]) .layout{grid-template-columns:minmax(0,1fr);max-width:var(--advent-timeline-width,44rem);border-inline-start:2px solid var(--advent-line-color,#9caeb8);padding-inline-start:1rem}
:host([layout=masonry]) .layout{display:block;columns:var(--advent-columns,3);column-gap:var(--advent-gap,1rem)}
::slotted(advent-door){grid-column:var(--advent-column,auto)/span var(--advent-column-span,1);grid-row:var(--advent-row,auto)/span var(--advent-row-span,1);min-width:0}
:host([layout=timeline]) ::slotted(advent-door){grid-column:1/-1;grid-row:auto}
:host([layout=masonry]) ::slotted(advent-door){display:inline-block;width:100%;break-inside:avoid;margin-bottom:var(--advent-gap,1rem)}
.progress{margin:1rem 0;font-size:.875rem}slot[name=empty]{display:none}:host([data-empty]) slot[name=empty]{display:block}
@media(max-width:640px){.layout{grid-template-columns:repeat(var(--advent-mobile-columns,2),minmax(0,1fr))}:host([layout=masonry]) .layout{columns:var(--advent-mobile-columns,2)}::slotted(advent-door){grid-column:auto!important;grid-row:auto!important}:host([layout=timeline]) .layout{grid-template-columns:1fr}}
</style>
<header part="header"><slot name="heading"></slot><slot name="description"></slot></header>
<p class="progress" part="progress" role="status" aria-live="polite" aria-atomic="true"></p>
<div class="layout" part="layout"><slot></slot></div><slot name="empty">No entries yet.</slot>`;

export class AdventCalendar extends HTMLElementBase {
  static observedAttributes = [
    ...scheduleAttributes,
    'layout',
    'seed',
    'reveal',
    'src',
  ];
  #engine;
  #options = {};
  #observer;
  #timer;
  #fetch;
  #queued = false;
  #reordering = false;
  #nodes = new Map();
  #data = new WeakMap();
  #inheritedReveal = new WeakMap();
  #counter = 0;
  #id = `calendar-${++sequence}`;
  #memory = memoryPersistence();
  #listeners = [];
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = template;
    this.#observer = new MutationObserver((records) => {
      if (this.#reordering) return;
      if (
        records.some(
          (r) =>
            (r.type === 'childList' && r.target === this) ||
            (r.type === 'attributes' &&
              r.target.parentElement === this &&
              doorAttributes.includes(r.attributeName)),
        )
      )
        this.#schedule();
    });
  }
  connectedCallback() {
    this.#observe();
    this.#schedule();
    this.#timer = setInterval(() => {
      this.#engine?.refresh();
      this.#sync();
    }, 1000);
    if (this.hasAttribute('src'))
      queueMicrotask(() => {
        if (this.isConnected)
          this.load(this.getAttribute('src')).catch(() => {});
      });
  }
  disconnectedCallback() {
    clearInterval(this.#timer);
    this.#observer.disconnect();
    this.#fetch?.abort();
    this.#teardown();
  }
  attributeChangedCallback(name, oldValue, value) {
    if (oldValue === value || !this.isConnected) return;
    if (name === 'src') {
      if (value) this.load(value).catch(() => {});
      else this.#fetch?.abort();
    } else if (scheduleAttributes.includes(name)) this.#schedule(true);
    else {
      this.#layout();
      this.#sync();
    }
  }
  #observe() {
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: doorAttributes,
    });
  }
  #schedule(rebuild = false) {
    if (rebuild) this.#teardown();
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      if (this.isConnected) {
        try {
          this.#reconcile();
        } catch (error) {
          this.#error(error);
        }
      }
    });
  }
  #config() {
    const mode = this.getAttribute('persistence') || 'none';
    const adapters = {
      none: noPersistence,
      memory: () => this.#memory,
      local: localStoragePersistence,
      session: sessionStoragePersistence,
    };
    if (!adapters[mode]) throw new TypeError(`Unknown persistence: ${mode}`);
    if (['local', 'session'].includes(mode) && !this.id && !this.#options.id)
      throw new TypeError('Persistent calendars require a stable id');
    return {
      id: this.id || this.#id,
      version: this.getAttribute('version') || '1',
      start: this.getAttribute('start') || undefined,
      end: this.getAttribute('end') || undefined,
      timeZone: this.getAttribute('time-zone') || 'UTC',
      preview: this.hasAttribute('preview'),
      persistence: adapters[mode](),
      ...this.#options,
    };
  }
  #teardown() {
    for (const [name, listener] of this.#listeners)
      this.#engine?.removeEventListener(`advent:${name}`, listener);
    this.#listeners = [];
    for (const node of this.#nodes.values()) node._unbind();
    this.#engine?.dispose();
    this.#engine = undefined;
    this.#nodes.clear();
  }
  #error(error) {
    emit(
      this,
      'error',
      { calendarId: this.id || this.#id, error, operation: 'component' },
      true,
    );
  }
  #read(node, index) {
    const data = this.#data.get(node) || {};
    const id =
      node.getAttribute('entry-id') || data.id || node.id || `entry-${index}`;
    return {
      ...data,
      id,
      label:
        node.getAttribute('label') ||
        data.label ||
        node.getAttribute('day') ||
        undefined,
      day: node.hasAttribute('day')
        ? Number(node.getAttribute('day'))
        : data.day,
      unlockAt: node.getAttribute('unlock-at') || data.unlockAt,
      manual: node.hasAttribute('manual') || !!data.manual,
      alwaysAvailable:
        node.hasAttribute('always-available') || !!data.alwaysAvailable,
      once: node.hasAttribute('once') || !!data.once,
      disabled: node.hasAttribute('disabled') || !!data.disabled,
    };
  }
  #reconcile() {
    const nodes = [...this.children].filter(
      (n) => n.localName === 'advent-door',
    );
    const config = this.#config(),
      ids = new Set();
    const definitions = nodes.map((node) => {
      if (!this.#data.has(node))
        this.#data.set(node, {
          id:
            node.getAttribute('entry-id') ||
            node.id ||
            `entry-${++this.#counter}`,
        });
      const entry = normalizeEntry(this.#read(node, ++this.#counter), config);
      if (ids.has(entry.id)) throw new Error(`Duplicate entry id: ${entry.id}`);
      ids.add(entry.id);
      return [node, entry];
    });
    if (!this.#engine) {
      this.#engine = new Calendar(config);
      for (const name of eventNames) {
        const listener = (event) => {
          this.#sync();
          emit(this, name, event.detail, true);
        };
        this.#engine.addEventListener(`advent:${name}`, listener);
        this.#listeners.push([name, listener]);
      }
    }
    for (const [id, node] of this.#nodes)
      if (!ids.has(id) || !nodes.includes(node)) {
        node._unbind();
        this.#engine.remove(id);
        this.#nodes.delete(id);
      }
    for (const [node, entry] of definitions) {
      const previous = this.#engine.get(entry.id)?.entry;
      if (previous && JSON.stringify(previous) !== JSON.stringify(entry))
        this.#engine.update(entry.id, entry);
      if (!this.#engine.get(entry.id)) this.#engine.register(entry);
      this.#nodes.set(entry.id, node);
      node._bind(this.#engine, entry.id);
    }
    this.toggleAttribute('data-empty', !nodes.length);
    this.#layout();
    this.#sync();
  }
  #layout() {
    if (!this.#engine) return;
    if (this.getAttribute('layout') === 'custom') return;
    try {
      const ordered = orderEntries(this.#engine.entries, {
        layout: this.getAttribute('layout') || 'grid',
        seed: this.getAttribute('seed') || this.#engine.config.id,
      });
      this.#observer.disconnect();
      this.#reordering = true;
      // Only move nodes when their order actually differs; stable order preserves focus.
      const current = [...this.children].filter(
        (n) => n.localName === 'advent-door',
      );
      const desired = ordered.map((e) => this.#nodes.get(e.id));
      if (current.some((node, i) => node !== desired[i])) {
        for (const node of desired) this.append(node);
        for (const [id, node] of this.#nodes) node._bind(this.#engine, id);
      }
    } catch (error) {
      this.#error(error);
    } finally {
      this.#reordering = false;
      if (this.isConnected) this.#observe();
    }
  }
  #sync() {
    if (!this.#engine) return;
    for (const node of this.#nodes.values()) {
      const previous = this.#inheritedReveal.get(node);
      if (
        !node.hasAttribute('reveal') ||
        node.getAttribute('reveal') === previous
      ) {
        const reveal = this.getAttribute('reveal') || 'hinge';
        node.setAttribute('reveal', reveal);
        this.#inheritedReveal.set(node, reveal);
      }
      node._sync();
    }
    const { total, opened } = this.#engine.progress;
    const text = `${opened} of ${total} revealed`;
    const progress = this.shadowRoot.querySelector('.progress');
    if (progress.textContent !== text) progress.textContent = text;
  }
  get engine() {
    return this.#engine;
  }
  configure(options = {}) {
    this.#fetch?.abort();
    const { entries, ...config } = options;
    const validatedEntries = entries
      ? parseManifest(entries, { ...this.#config(), ...config })
      : undefined;
    // Validate before replacing the live engine. Construction has no timers or DOM effects.
    const probe = new Calendar({
      ...this.#config(),
      ...config,
      persistence: noPersistence(),
      entries: validatedEntries ?? [],
    });
    probe.dispose();
    this.#options = { ...this.#options, ...config };
    this.#teardown();
    if (validatedEntries) this.#replace(validatedEntries);
    if (this.isConnected) this.#reconcile();
    return this;
  }
  register(entry, content) {
    const validated = normalizeEntry(entry, this.#config());
    if (
      [...this.children].some(
        (n) =>
          n.localName === 'advent-door' &&
          (this.#data.get(n)?.id === validated.id ||
            n.getAttribute('entry-id') === validated.id),
      )
    )
      throw new Error(`Duplicate entry id: ${validated.id}`);
    const node = this.ownerDocument.createElement('advent-door');
    node.setAttribute('entry-id', validated.id);
    this.#data.set(node, validated);
    if (validated.reveal) node.setAttribute('reveal', validated.reveal);
    const front = this.ownerDocument.createElement('span');
    front.slot = 'front';
    front.textContent = validated.label ?? validated.title ?? validated.id;
    node.append(front);
    if (content) {
      content.slot = 'content';
      node.append(content);
    } else node.append(renderEntry(validated, this.ownerDocument));
    for (const [key, property] of [
      ['column', '--advent-column'],
      ['row', '--advent-row'],
      ['columnSpan', '--advent-column-span'],
      ['rowSpan', '--advent-row-span'],
    ]) {
      const value = validated.layout?.[key];
      if (Number.isInteger(value) && value > 0 && value <= 100)
        node.style.setProperty(property, String(value));
    }
    this.append(node);
    if (this.isConnected) this.#reconcile();
    return node;
  }
  #replace(entries) {
    for (const node of [...this.children])
      if (node.localName === 'advent-door') node.remove();
    this.#teardown();
    for (const entry of entries) this.register(entry);
  }
  async load(source) {
    this.#fetch?.abort();
    const controller = new AbortController();
    this.#fetch = controller;
    try {
      const entries =
        typeof source === 'string' &&
        !source.trim().startsWith('[') &&
        !source.trim().startsWith('{')
          ? await fetchManifest(source, {
              signal: controller.signal,
              config: this.#config(),
            })
          : parseManifest(source, this.#config());
      if (controller.signal.aborted) return;
      this.#replace(entries);
      if (this.isConnected) this.#reconcile();
      return entries;
    } catch (error) {
      if (!controller.signal.aborted) {
        this.#error(error);
        throw error;
      }
    }
  }
}

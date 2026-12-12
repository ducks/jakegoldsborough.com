import { Calendar } from '../core/calendar.js';
import { emit, eventNames } from '../core/events.js';

let sequence = 0;
const HTMLElementBase = globalThis.HTMLElement ?? class {};

const template = `
<style>
:host{display:block;min-width:0;color:var(--advent-door-color,#17242c);font:inherit;--duration:var(--advent-reveal-duration,450ms)}
*{box-sizing:border-box}[hidden]{display:none!important}
.frame{position:relative;display:grid;min-height:var(--advent-door-height,150px);perspective:var(--advent-perspective,1000px);border:var(--advent-door-border,1px solid #c1ccd2);border-radius:var(--advent-door-radius,10px);background:var(--advent-content-background,#fff);isolation:isolate}
.front,.content{grid-area:1/1;min-width:0;border-radius:inherit;transition:transform var(--duration) var(--advent-easing,ease),opacity var(--duration),visibility var(--duration);backface-visibility:hidden}
.front{z-index:2;position:relative;display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:inherit;width:100%;padding:var(--advent-front-padding,1.2rem);border:0;font:inherit;font-weight:700;font-size:var(--advent-label-size,1.6rem);background:var(--advent-door-background,#e8eef2);color:inherit;cursor:pointer;transform-origin:left center;text-align:center}
.content{position:absolute;inset:0;overflow:hidden;z-index:1;padding:var(--advent-content-padding,1rem);opacity:0;visibility:hidden;overflow-wrap:anywhere;color:var(--advent-content-color,#17242c)}
:host([open]) .content{position:relative;inset:auto;overflow:visible;opacity:1;visibility:visible}
:host([open]) .front{position:absolute;inset:0;transform:rotateY(-110deg);opacity:0;visibility:hidden;pointer-events:none}
:host([reveal=flip]) .front{transform-origin:center}:host([reveal=flip][open]) .front{transform:rotateY(180deg)}
:host([reveal=flip]) .content{transform:rotateY(-180deg)}:host([reveal=flip][open]) .content{transform:rotateY(0)}
:host([reveal=slide][open]) .front{transform:translateX(-100%)}:host([reveal=slide]) .frame{overflow:hidden}
:host([reveal=fade][open]) .front,:host([reveal=instant][open]) .front{transform:none}
:host([reveal=instant]){--duration:0ms}
:host([locked]) .front{cursor:not-allowed;filter:var(--advent-locked-filter,saturate(.4))}
:host([disabled]) .front{opacity:.65}.status{display:block;font-size:.875rem;margin-top:.5rem;line-height:1.5;color:var(--advent-status-color,#425466)}
.close{font:inherit;margin-top:.5rem;min-height:44px;padding:.5rem .8rem;color:var(--advent-content-color,#17242c);background:var(--advent-content-background,#fff);border:1px solid currentColor;border-radius:4px;cursor:pointer}
button:focus-visible,.content:focus-visible{outline:3px solid var(--advent-focus-color,#006bdb);outline-offset:4px}
::slotted([slot=content]){max-width:100%;margin:0}::slotted(img){height:auto}
@media(prefers-reduced-motion:reduce){.front,.content{transition:none!important;animation:none!important}}
</style>
<div class="frame" part="frame">
 <button class="front" part="front" type="button" aria-controls="content" aria-describedby="availability"><slot name="front"><span part="label"></span></slot></button>
 <div class="content" id="content" part="content" role="region" tabindex="-1" inert aria-hidden="true"><slot name="content"></slot></div>
</div>
<span class="status" id="availability" part="status indicator"></span>
<button class="close" part="toggle" type="button" hidden></button>`;

export class AdventDoor extends HTMLElementBase {
  static observedAttributes = [
    'open',
    'locked',
    'disabled',
    'once',
    'label',
    'open-label',
    'close-label',
    'locked-label',
    'unlock-at',
    'manual',
    'always-available',
    'preview',
    'time-zone',
  ];
  #engine;
  #entryId;
  #own = false;
  #timer;
  #reflecting = false;
  #listeners = [];
  #id = `door-${++sequence}`;
  #manualLock;
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = template;
    this.shadowRoot
      .querySelector('.front')
      .addEventListener('click', () => this.open());
    this.shadowRoot
      .querySelector('.close')
      .addEventListener('click', () => this.close());
    this.shadowRoot
      .querySelector('slot[name=front]')
      .addEventListener('slotchange', () => this.#render());
  }
  connectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected) return;
      if (this.parentElement?.localName !== 'advent-calendar')
        this.#standalone();
    });
  }
  disconnectedCallback() {
    this._unbind();
  }
  attributeChangedCallback(name, oldValue, value) {
    if (oldValue === value || this.#reflecting || !this.isConnected) return;
    if (name === 'locked') this.#manualLock = value !== null;
    if (name === 'open' && this.#engine) {
      value === null ? this.close() : this.open();
      this.#render();
      return;
    }
    if (
      this.#own &&
      !['label', 'open-label', 'close-label', 'locked-label'].includes(name)
    )
      this.#standalone();
    else this.#render();
  }
  #standalone() {
    const open = this.hasAttribute('open');
    this.#manualLock ??= this.hasAttribute('locked');
    this._unbind();
    try {
      const engine = new Calendar({
        id: this.id || this.#id,
        preview: this.hasAttribute('preview'),
        timeZone: this.getAttribute('time-zone') || 'UTC',
        entries: [
          {
            id: this.#id,
            label:
              this.getAttribute('label') ||
              this.getAttribute('day') ||
              'Reveal',
            unlockAt: this.getAttribute('unlock-at') || undefined,
            manual: this.hasAttribute('manual') || this.#manualLock,
            alwaysAvailable: this.hasAttribute('always-available'),
            disabled: this.hasAttribute('disabled'),
            once: this.hasAttribute('once'),
          },
        ],
      });
      this._bind(engine, this.#id, true);
      if (open) engine.open(this.#id);
    } catch (error) {
      emit(this, 'error', { calendarId: null, entryId: this.#id, error }, true);
    }
  }
  _bind(engine, id, own = false) {
    this._unbind();
    this.#engine = engine;
    this.#entryId = id;
    this.#own = own;
    if (own) {
      for (const name of eventNames) {
        const listener = (event) => {
          this.#render();
          emit(this, name, event.detail, true);
        };
        engine.addEventListener(`advent:${name}`, listener);
        this.#listeners.push([name, listener]);
      }
      this.#timer = setInterval(() => {
        engine.refresh();
        this.#render();
      }, 1000);
    }
    this.#render();
  }
  _unbind() {
    clearInterval(this.#timer);
    for (const [name, listener] of this.#listeners)
      this.#engine?.removeEventListener(`advent:${name}`, listener);
    this.#listeners = [];
    if (this.#own) this.#engine?.dispose();
    this.#engine = undefined;
    this.#own = false;
  }
  _sync() {
    this.#render();
  }
  get state() {
    return this.#engine?.get(this.#entryId);
  }
  open() {
    const changed = this.#engine?.open(this.#entryId) ?? false;
    this.#render();
    return changed;
  }
  close() {
    const changed = this.#engine?.close(this.#entryId) ?? false;
    this.#render();
    return changed;
  }
  toggle() {
    return this.state?.open ? this.close() : this.open();
  }
  unlock() {
    const changed = this.#engine?.unlock(this.#entryId) ?? false;
    this.#render();
    return changed;
  }
  #render() {
    const state = this.state;
    if (!state) return;
    const { entry, open, locked, disabled } = state;
    const root = this.shadowRoot,
      front = root.querySelector('.front'),
      content = root.querySelector('.content'),
      close = root.querySelector('.close');
    const hadFrontFocus = root.activeElement === front;
    const hadContentFocus =
      content.contains(root.activeElement) ||
      [...this.querySelectorAll('[slot=content]')].some((node) =>
        node.contains(this.ownerDocument.activeElement),
      );
    const hadCloseFocus = root.activeElement === close;
    this.#reflecting = true;
    this.toggleAttribute('open', open);
    this.toggleAttribute('locked', locked);
    this.toggleAttribute('disabled', disabled);
    this.#reflecting = false;
    const slotted = [...root.querySelector('slot[name=front]').assignedNodes()]
      .map((n) => n.textContent)
      .join(' ')
      .trim();
    const label =
      this.getAttribute('label') ||
      entry.label ||
      entry.title ||
      slotted ||
      entry.id;
    root.querySelector('[part=label]').textContent = label;
    front.setAttribute(
      'aria-label',
      this.getAttribute('open-label') ||
        `Open ${label}${slotted && !label.toLowerCase().includes(slotted.toLowerCase()) ? `: ${slotted}` : ''}`,
    );
    front.setAttribute('aria-expanded', String(open));
    front.setAttribute('aria-disabled', String(locked || disabled));
    front.disabled = disabled;
    front.inert = open;
    front.setAttribute('aria-hidden', String(open));
    content.inert = !open;
    content.setAttribute('aria-hidden', String(!open));
    content.setAttribute('aria-label', entry.title || label);
    close.hidden = !open || !!entry.once;
    close.textContent = this.getAttribute('close-label') || `Close ${label}`;
    close.setAttribute('aria-expanded', String(open));
    close.setAttribute('aria-controls', 'content');
    root.querySelector('.status').textContent = disabled
      ? 'Unavailable'
      : locked
        ? this.getAttribute('locked-label') ||
          (entry.unlockAt
            ? `Available ${entry.unlockAt}${entry.unlockAt.length === 10 ? ` (${this.#engine.config.timeZone})` : ''}`
            : 'Locked — awaiting release')
        : open
          ? 'Revealed'
          : 'Ready to open';
    if (open && hadFrontFocus)
      (entry.once ? content : close).focus({ preventScroll: true });
    if (!open && (hadContentFocus || hadCloseFocus))
      front.focus({ preventScroll: true });
  }
}

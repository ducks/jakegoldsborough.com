export const eventNames = [
  'ready',
  'unlock',
  'open',
  'close',
  'progress',
  'complete',
  'error',
];

export function emit(target, name, detail, dom = false) {
  const event = new Event(`advent:${name}`, { bubbles: dom, composed: dom });
  Object.defineProperty(event, 'detail', {
    value: Object.freeze(detail),
    enumerable: true,
  });
  target.dispatchEvent(event);
}

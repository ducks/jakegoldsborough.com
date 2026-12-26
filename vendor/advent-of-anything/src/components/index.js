import { AdventDoor } from './advent-door.js';
import { AdventCalendar } from './advent-calendar.js';
export { AdventDoor, AdventCalendar };
export function defineComponents(registry = globalThis.customElements) {
  if (!registry) return;
  if (!registry.get('advent-door')) registry.define('advent-door', AdventDoor);
  if (!registry.get('advent-calendar'))
    registry.define('advent-calendar', AdventCalendar);
}

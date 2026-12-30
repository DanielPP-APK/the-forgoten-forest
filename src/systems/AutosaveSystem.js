import balance from '../data/balance.json';
import { AUTO } from '../core/saves.js';
import { saveTo } from '../core/flow.js';
import { notice, session } from '../core/session.js';

/** Saves regularly, but waits for a fight to end. */
export class AutosaveSystem {
  constructor(context) {
    this.context = context;
    this.elapsed = 0;
  }

  update(seconds) {
    this.elapsed += seconds;
    if (this.elapsed < balance.autosaveSeconds || session.dead || this.context.inCombat()) return;
    this.elapsed = 0;
    if (saveTo(AUTO)) notice('Autosaved');
  }
}

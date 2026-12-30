import balance from '../data/balance.json';
import { AUTO } from '../core/saves.js';
import { saveTo } from '../core/flow.js';
import { notice, session } from '../core/session.js';

export class AutosaveSystem {
  constructor() {
    this.elapsed = 0;
  }

  update(seconds) {
    this.elapsed += seconds;
    if (this.elapsed < balance.autosaveSeconds || session.dead) return;
    this.elapsed = 0;
    if (saveTo(AUTO)) notice('Autosaved');
  }
}

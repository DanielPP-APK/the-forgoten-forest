import enemies from '../data/enemies.json';
import items from '../data/items.json';
import npcs from '../data/npcs.json';
import quests from '../data/quests.json';
import { keyLabel } from '../core/bindings.js';
import { EventBus, listen } from '../core/EventBus.js';
import { assignQuickSlot, giveGold, notice } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { acceptQuest, endOf, finishQuest, isReady, progressOf, recordKill } from './questRules.js';

/** Starts and finishes quests, counts kills, and says when a quest can be handed in. */
export class QuestSystem {
  constructor({ scene, state }) {
    this.state = state;
    this.nextCheck = 0;
    this.ready = new Set(this.readyNow());
    listen(scene, 'quest:accept', ({ id }) => this.accept(id));
    listen(scene, 'quest:finish', ({ id }) => this.finish(id));
    listen(scene, 'enemy:died', ({ type }) => {
      const { gold } = enemies[type];
      if (gold) giveGold(gold.min + Math.floor(Math.random() * (gold.max - gold.min + 1)));
      for (const id of recordKill(quests, state, type)) this.report(id);
    });
  }

  readyNow() {
    return Object.keys(this.state.quests).filter((id) => quests[id] && isReady(quests[id], id, this.state));
  }

  report(id) {
    const goal = progressOf(quests[id], id, this.state).find(({ have }) => have > 0);
    notice(`${goal.text}: ${goal.have}/${goal.count}`);
  }

  accept(id) {
    const quest = quests[id];
    if (acceptQuest(quest, id, this.state, items) !== 'ok') {
      notice('Make some room in your bag first', 'warn');
      return;
    }
    playSound('pickup');
    notice(`New quest: ${quest.name} [${keyLabel('quests')}]`, 'good');
    this.received(quest.gives);
  }

  finish(id) {
    const quest = quests[id];
    const result = finishQuest(quest, id, this.state, items);
    if (result !== 'ok') {
      notice(result === 'full' ? 'Make some room in your bag first' : 'Something is still missing', 'warn');
      return;
    }
    this.ready.delete(id);
    playSound('levelup');
    notice(`Quest finished: ${quest.name}`, 'good');
    if (quest.reward.gold) giveGold(quest.reward.gold);
    this.received(quest.reward.items);
    EventBus.emit('exp:gained', { amount: quest.reward.exp });
  }

  received(things = []) {
    for (const { id, qty } of things) {
      notice(`+${qty} ${items[id].name}`, 'good');
      assignQuickSlot(id);
      EventBus.emit('item:gained', { id });
    }
    EventBus.emit('inventory:changed');
    EventBus.emit('quest:updated');
  }

  update(seconds) {
    this.nextCheck -= seconds;
    if (this.nextCheck > 0) return;
    this.nextCheck = 0.5;
    const ready = this.readyNow();
    for (const id of ready) {
      if (!this.ready.has(id)) notice(`${quests[id].name}: talk to ${npcs[endOf(quests[id])].name}`, 'good');
    }
    this.ready = new Set(ready);
  }
}

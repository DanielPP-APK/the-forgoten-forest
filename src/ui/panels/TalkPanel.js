import npcs from '../../data/npcs.json';
import quests from '../../data/quests.json';
import { EventBus } from '../../core/EventBus.js';
import { session } from '../../core/session.js';
import { isActive, isDone, questsAt } from '../../systems/questRules.js';
import { withName } from '../../systems/nameRules.js';
import { rewardText } from '../questText.js';
import { Panel } from '../Panel.js';

const ROW = 19;
const TEXT_HEIGHT = 76;

/** A conversation: what the villager says, and what you can answer. */
export class TalkPanel extends Panel {
  /** null is the start of the conversation; otherwise { text, note, options }. */
  page = null;

  build() {
    const { name, role } = npcs[this.data.npc];
    const { text, note, options } = this.page ?? this.start();
    this.window(440, TEXT_HEIGHT + 32 + options.length * ROW, `${name}, ${role.toLowerCase()}`);
    const portrait = this.menu.add.image(12, 27, 'npcs', Object.keys(npcs).indexOf(this.data.npc) * 2);
    this.root.add(portrait.setOrigin(0).setScale(2));
    const { name: player } = session.state.player;
    this.text(56, 27, withName(text, player), 'bone', 372);
    if (note) this.text(56, TEXT_HEIGHT + 14, note, 'gold');
    options.forEach(([label, action, tint = 'white'], i) => {
      const y = TEXT_HEIGHT + 27 + i * ROW;
      this.box(12, y, 416, ROW - 2, 'slate_dark', 'stone_dark');
      this.text(20, y + 5, label, tint);
      this.choice(12, y, 416, ROW - 2, action);
    });
  }

  start() {
    const { npc } = this.data;
    const { greetings, topics, shop } = npcs[npc];
    const { state } = session;
    const { ready, offers, active } = questsAt(quests, state, npc);
    const { text } = greetings.findLast(({ after, named }) => (!after || isDone(state, after)) && (!named || state.player.name));
    return {
      text,
      options: [
        ...ready.map((id) => [`? ${quests[id].name}`, () => this.handIn(id), 'moss_light']),
        ...offers.map((id) => [`! ${quests[id].name}`, () => this.offer(id), 'gold']),
        ...active.map((id) => [`About: ${quests[id].name}`, () => this.answer(quests[id].active)]),
        ...(shop ? [['Trade', () => this.menu.push('shop', { shop, name: npcs[npc].name })]] : []),
        ...topics.filter(({ unnamed }) => !unnamed || !state.player.name).map(({ ask, answer }) => [ask, () => this.answer(answer)]),
        ['Goodbye', () => this.menu.close()]
      ]
    };
  }

  show(page) {
    this.page = page;
    this.focused = 0;
    this.redraw();
  }

  answer(text) {
    this.show({ text, options: [['Back', () => this.show(null)]] });
  }

  offer(id) {
    const { offer, active, reward } = quests[id];
    this.show({
      text: offer,
      note: `Reward: ${rewardText(reward)}`,
      options: [
        ['I will do it', () => {
          EventBus.emit('quest:accept', { id });
          if (isActive(session.state, id)) this.answer(active);
          else this.show(null);
        }, 'gold'],
        ['Not now', () => this.show(null)]
      ]
    });
  }

  handIn(id) {
    EventBus.emit('quest:finish', { id });
    if (!isDone(session.state, id)) {
      this.show(null);
      return;
    }
    const { done, reward } = quests[id];
    this.show({ text: done, note: `You received: ${rewardText(reward)}`, options: [['Back', () => this.show(null)]] });
  }
}

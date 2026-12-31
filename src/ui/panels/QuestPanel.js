import npcs from '../../data/npcs.json';
import quests from '../../data/quests.json';
import { EventBus } from '../../core/EventBus.js';
import { session } from '../../core/session.js';
import { endOf, isActive, isDone, progressOf } from '../../systems/questRules.js';
import { goalText, rewardText } from '../questText.js';
import { withName } from '../../systems/nameRules.js';
import { Panel } from '../Panel.js';

const ROW = 18;
const HEIGHT = 254;
const VISIBLE = 11;
const INFO = 200;

/** Active and finished quests on the left, the chosen one on the right. */
export class QuestPanel extends Panel {
  hotkey = 'quests';
  selected = null;
  first = 0; // the quest at the top of the list

  build() {
    const { state } = session;
    const known = Object.keys(quests).filter((id) => state.quests[id]);
    const list = [...known.filter((id) => isActive(state, id)), ...known.filter((id) => isDone(state, id))];
    this.window(460, HEIGHT, 'Quests');
    if (list.length === 0) {
      this.text(12, 28, 'You have no quests yet. Talk to people with a "!" above their head.', 'fog', 430);
      return;
    }
    if (!list.includes(this.selected)) this.selected = list.includes(state.trackedQuest) ? state.trackedQuest : list[0];
    this.list = list;
    this.scrollTo(list.indexOf(this.selected));
    list.slice(this.first, this.first + VISIBLE).forEach((id, i) => {
      const y = 25 + i * ROW;
      this.box(12, y, 180, ROW - 1, id === this.selected ? 'slate' : 'slate_dark');
      const tint = isDone(state, id) ? 'stone_light' : quests[id].kind === 'main' ? 'gold' : 'white';
      this.text(18, y + 5, quests[id].name, tint);
      if (id === state.trackedQuest) this.text(180, y + 5, '*', 'gold');
      this.choice(12, y, 180, ROW - 1, () => this.track(id), { quest: id });
    });
    if (list.length > VISIBLE) {
      const last = Math.min(list.length, this.first + VISIBLE);
      this.text(18, HEIGHT - 26, `${this.first + 1} to ${last} of ${list.length}`, 'stone_light');
    }
    this.focused = list.indexOf(this.selected) - this.first;
    this.details(this.selected, state);
  }

  /** Move the list as little as possible, so that this row can be seen. */
  scrollTo(index) {
    this.first = Math.max(index - VISIBLE + 1, Math.min(this.first, index));
    this.first = Math.max(0, Math.min(this.first, this.list.length - VISIBLE));
  }

  select(step) {
    if (!this.list) return;
    const index = Math.max(0, Math.min(this.list.length - 1, this.list.indexOf(this.selected) + step));
    this.selected = this.list[index];
    this.redraw();
  }

  move(_dx, dy) {
    if (dy) this.select(dy);
  }

  wheel(step) {
    this.select(step);
  }

  focus(index) {
    super.focus(index);
    const { quest } = this.choices[this.focused] ?? {};
    if (quest) this.selected = quest;
  }

  track(id) {
    if (!isActive(session.state, id)) return;
    session.state.trackedQuest = id;
    EventBus.emit('quest:updated');
    this.redraw();
  }

  details(id, state) {
    const quest = quests[id];
    const done = isDone(state, id);
    this.box(INFO, 25, 248, HEIGHT - 37, 'black', 'stone_dark');
    const left = INFO + 8;
    this.text(left, 33, quest.name, 'white');
    this.text(left, 45, `${quest.kind === 'main' ? 'Main story' : 'Side quest'}, from ${npcs[quest.giver].name}`, 'stone_light');
    this.text(left, 61, withName(done ? quest.done : quest.active, state.player.name), 'bone', 232);
    if (done) {
      this.text(left, HEIGHT - 26, 'Finished', 'moss_light');
      return;
    }
    const goals = progressOf(quest, id, state);
    const top = HEIGHT - 66 - goals.length * 12;
    goals.forEach((goal, i) => {
      const met = goal.have >= goal.count;
      this.text(left, top + i * 12, `${met ? 'OK' : ' -'} ${goalText(goal)}`, met ? 'moss_light' : 'gold');
    });
    this.text(left, HEIGHT - 62, `Then talk to ${npcs[endOf(quest)].name}`, 'fog');
    this.text(left, HEIGHT - 47, `Reward: ${rewardText(quest.reward)}`, 'gold', 232);
    this.text(left, HEIGHT - 24, id === state.trackedQuest ? '* Shown on screen' : 'E or click: show on screen', 'stone_light');
  }
}

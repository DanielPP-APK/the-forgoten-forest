import { byPhase } from '../../systems/bossRules.js';

// See matron.js for how attacks work. `fight` also offers dash(angle, distance, seconds),
// room(angle, distance), dim(part) and mirror().

/** Copies of what the player holds. BossSystem picks the entry from `kinds` in bosses.json. */
const echoes = {
  /** Wide swings. The second one turns to where the player went. */
  sword(fight, rule) {
    const swing = () => {
      const { x, y } = fight.boss;
      fight.say('swing');
      fight.add({ kind: 'cone', look: 'name', x, y, angle: fight.aim(), arc: rule.arc, radius: rule.radius, warn: rule.warn, active: rule.active, damage: rule.damage });
    };
    return repeat(fight, rule, swing);
  },

  /** Long thrusts, one after another. */
  spear(fight, rule) {
    const thrust = () => {
      const { x, y } = fight.boss;
      fight.say('swing');
      fight.add({ kind: 'line', look: 'name', x, y, angle: fight.aim(), length: rule.length, width: rule.width, warn: rule.warn, active: rule.active, damage: rule.damage });
    };
    return repeat(fight, rule, thrust);
  },

  /** Three arrows at a time. Thin lines show where they will fly. */
  bow(fight, rule) {
    const shoot = () => {
      const { x, y } = fight.boss;
      const aim = fight.aim();
      for (const turn of [-rule.gap, 0, rule.gap]) {
        const angle = aim + turn;
        fight.add({ kind: 'line', look: 'name', x, y, angle, length: rule.reach, width: 5, warn: rule.warn, active: 0 });
        fight.later(rule.warn, () => fight.add({ kind: 'shot', look: 'name', x, y, angle, radius: rule.size, speed: rule.speed, reach: rule.reach, damage: rule.damage }));
      }
      fight.later(rule.warn, () => fight.say('shoot'));
    };
    return repeat(fight, rule, shoot);
  }
};

/** Start an action several times. Returns when the last one is over. */
function repeat(fight, { times, again, warn, active }, action) {
  action();
  for (let i = 1; i < times; i++) fight.later(i * again, action);
  return (times - 1) * again + warn + active;
}

/** The Unremembered: it has no face and no way of its own to fight, so it takes yours. */
export const unremembered = {
  attacks: {
    /** It rushes along a line. Near the end it does so twice. */
    dash(fight, rule) {
      const warn = byPhase(rule.warn, fight.phase);
      const times = byPhase(rule.times, fight.phase);
      return repeat(fight, { ...rule, warn, times, again: warn + rule.active + rule.pause }, () => {
        const { x, y } = fight.boss;
        const angle = fight.aim();
        fight.add({ kind: 'line', look: 'name', x, y, angle, length: rule.length, width: rule.width, warn, active: rule.active, damage: rule.damage });
        fight.later(warn, () => {
          fight.say('veil');
          fight.dash(angle, fight.room(angle, rule.length), rule.active);
        });
      });
    },

    /** Lanterns fall from the ceiling: every third one on the player, the others anywhere. They burn for a while. */
    lanterns(fight, rule) {
      const count = byPhase(rule.count, fight.phase);
      const fall = (aimed) => {
        const { boss, arena } = fight;
        const [from, angle, far] = aimed ? [boss, fight.aim(), fight.gap()] : [arena, fight.random() * Math.PI * 2, Math.sqrt(fight.random()) * (arena.radius - rule.radius)];
        const place = { kind: 'circle', look: 'fire', x: from.x + Math.cos(angle) * far, y: from.y + Math.sin(angle) * far, warn: rule.warn };
        fight.add({ ...place, radius: rule.radius, active: rule.active, damage: rule.damage });
        fight.add({ ...place, radius: rule.fireSize, active: rule.fireSeconds, damage: rule.fireDamage, repeats: true });
        fight.later(rule.warn, () => fight.say('thud'));
      };
      let next = 0;
      return repeat(fight, { ...rule, times: count, again: rule.every }, () => fall(next++ % 3 === 0));
    },

    /** Takes the words out of your mouth: no spells for a few seconds. */
    curse(fight, rule) {
      const { x, y } = fight.boss;
      fight.say('whisper');
      fight.add({
        kind: 'cone', look: 'name', x, y, angle: fight.aim(), arc: rule.arc, radius: rule.radius,
        warn: rule.warn, active: rule.active, damage: rule.damage, effect: 'nameless'
      });
      return rule.warn + rule.active;
    },

    echo: (fight, rule) => echoes[rule.kind](fight, rule)
  },

  secondPhase(fight) {
    fight.mirror();
  },

  thirdPhase(fight, { dimTo, ownLight }) {
    fight.dim(dimTo);
    fight.glow(ownLight);
  }
};

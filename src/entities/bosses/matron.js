import { byPhase } from '../../systems/bossRules.js';

// Each attack places hazards and returns how many seconds it takes. `rule` comes from bosses.json.
// `fight` offers: boss, phase, aim(), add(hazard), later(seconds, action), say(sound).

/** The Briar Matron: slow, but her roots reach the whole grove. */
export const matron = {
  attacks: {
    /** Straight roots that spread out like fingers. */
    roots(fight, rule) {
      const count = byPhase(rule.lines, fight.phase);
      const grow = () => {
        const { x, y } = fight.boss;
        const aim = fight.aim();
        fight.say('roots');
        for (let i = 0; i < count; i++) {
          fight.add({
            kind: 'line', look: 'thorn', x, y, angle: aim + (i - (count - 1) / 2) * rule.gap,
            length: rule.length, width: rule.width, warn: rule.warn, active: rule.active, damage: rule.damage
          });
        }
      };
      grow();
      if (fight.phase === 1) return rule.warn + rule.active;
      fight.later(rule.again, grow);
      return rule.warn + rule.active + rule.again;
    },

    /** A fan of thorns with gaps to stand in. The second wave fills the gaps of the first. */
    volley(fight, rule) {
      const { x, y } = fight.boss;
      const aim = fight.aim();
      const waves = byPhase(rule.waves, fight.phase);
      const gap = rule.spread / (rule.shots - 1);
      fight.add({ kind: 'cone', look: 'thorn', x, y, angle: aim, arc: rule.spread + gap, radius: 60, warn: rule.warn, active: 0 });
      for (let wave = 0; wave < waves; wave++) {
        fight.later(rule.warn + wave * rule.again, () => {
          fight.say('shoot');
          const count = rule.shots - wave;
          for (let i = 0; i < count; i++) {
            fight.add({
              kind: 'shot', look: 'thorn', x, y, angle: aim + (i - (count - 1) / 2) * gap, radius: rule.size + 3,
              speed: rule.speed, reach: rule.reach, damage: rule.damage, poisonChance: rule.poisonChance
            });
          }
        });
      }
      return rule.warn + (waves - 1) * rule.again + 0.2;
    },

    /** Vines all around her: step back. */
    sweep(fight, rule) {
      const { x, y } = fight.boss;
      fight.add({ kind: 'circle', look: 'thorn', x, y, radius: rule.radius, warn: rule.warn, active: rule.active, damage: rule.damage });
      return rule.warn + rule.active;
    }
  },

  secondPhase(fight, { ring }) {
    const { x, y, radius, far } = fight.arena;
    fight.add({
      kind: 'outside', look: 'thorn', x, y, radius, far, start: radius, to: ring.to, seconds: ring.seconds,
      warn: 1.2, damage: ring.damage, repeats: true
    });
  }
};

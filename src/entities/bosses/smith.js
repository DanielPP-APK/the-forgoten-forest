import { byPhase } from '../../systems/bossRules.js';

function slam(fight, rule) {
  const { boss, phase } = fight;
  const aim = fight.aim();
  const ahead = Math.min(rule.ahead, fight.gap());
  const x = boss.x + Math.cos(aim) * ahead;
  const y = boss.y + Math.sin(aim) * ahead;
  fight.add({ kind: 'circle', look: 'fire', x, y, radius: rule.radius, warn: rule.warn, active: rule.active, damage: rule.damage });
  fight.later(rule.warn, () => fight.say('thud'));
  const cracks = byPhase(rule.cracks, phase);
  if (cracks === 0) return rule.warn + rule.active;
  // In the dark the floor breaks open afterwards. The place where the hammer fell is where they start.
  fight.later(rule.warn, () => {
    for (let i = 0; i < cracks; i++) {
      fight.add({
        kind: 'line', look: 'fire', x, y, angle: aim + ((i + 0.5) / cracks) * Math.PI * 2, length: rule.crackLength, width: rule.crackWidth,
        warn: rule.crackWarn, active: rule.active, damage: rule.crackDamage
      });
    }
  });
  return rule.warn + rule.crackWarn + rule.active;
}

/** The Hollow Smith: heavy blows close by, and a chain for whoever keeps away. */
export const smith = {
  attacks: {
    slam,

    /** A wide splash of molten metal. Some of it keeps burning on the floor. */
    arc(fight, rule) {
      const { x, y } = fight.boss;
      const angle = fight.aim();
      fight.say('ember');
      fight.add({ kind: 'cone', look: 'fire', x, y, angle, arc: rule.arc, radius: rule.radius, warn: rule.warn, active: rule.active, damage: rule.damage });
      const count = byPhase(rule.embers, fight.phase);
      for (let i = 0; i < count; i++) {
        const turn = angle + ((i + 0.5) / count - 0.5) * rule.arc;
        const far = rule.radius * (0.45 + 0.45 * fight.random());
        fight.add({
          kind: 'circle', look: 'fire', x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far, radius: rule.emberSize,
          warn: rule.warn, active: rule.emberSeconds, damage: rule.emberDamage, repeats: true
        });
      }
      return rule.warn + rule.active;
    },

    /** Pulls the player close, and then the hammer comes down. */
    chain(fight, rule, attacks) {
      const { x, y } = fight.boss;
      fight.say('clang');
      fight.add({
        kind: 'line', look: 'chain', x, y, angle: fight.aim(), length: rule.length, width: rule.width,
        warn: rule.warn, active: rule.active, damage: rule.damage, pull: rule.pull
      });
      const until = rule.warn + rule.slamAfter;
      fight.later(until, () => slam(fight, attacks.slam));
      return until + attacks.slam.warn + attacks.slam.active;
    }
  },

  secondPhase(fight, { hammerLight }) {
    fight.lights(false);
    fight.glow(hammerLight);
  }
};

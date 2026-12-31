// Sheet layout of a boss:
// idle 0-1, walk 2-5, windup 6, attack 7-8, hurt 9. Then die 0-2.
export const POSES = [
  { bob: 0 }, { bob: 1 },
  { step: 1 }, { step: 0, bob: 1 }, { step: -1 }, { step: 0, bob: 1 },
  { bob: 3, crouch: true },
  { stretch: 3, step: 1, bite: true }, { stretch: 3, step: -1, bite: true },
  { bob: 1, hurt: true }
];

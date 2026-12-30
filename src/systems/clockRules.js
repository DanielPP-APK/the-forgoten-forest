// Time is stored as total game minutes since midnight before day 1.
const DAY = 1440;

export const dayOf = (minutes) => Math.floor(minutes / DAY) + 1;
export const minuteOfDay = (minutes) => ((minutes % DAY) + DAY) % DAY;

export function timeText(minutes) {
  const minute = Math.floor(minuteOfDay(minutes) / 10) * 10; // steps of ten read calmly
  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
}

export function phaseAt(minutes, { dawn, day, dusk, night }) {
  const minute = minuteOfDay(minutes);
  if (minute >= night || minute < dawn) return 'night';
  if (minute < day) return 'dawn';
  return minute < dusk ? 'day' : 'dusk';
}

/** 0 in full daylight, 1 in the deepest night. */
export function darknessAt(minutes, times) {
  const minute = minuteOfDay(minutes);
  switch (phaseAt(minutes, times)) {
    case 'night': return 1;
    case 'dawn': return 1 - (minute - times.dawn) / (times.day - times.dawn);
    case 'dusk': return (minute - times.dusk) / (times.night - times.dusk);
    default: return 0;
  }
}

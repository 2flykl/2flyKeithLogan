export const chapters = [
  [0, 'The Great Escape', 0x293453],
  [160, 'Special Delivery', 0x482943],
  [958, 'Frostbite Express', 0x153d58],
  [1470, 'Carnival Chaos', 0x58274c],
  [2162, 'The Clockwork Giant', 0x31233e],
  [3025, 'North Star Express', 0x184659],
  [3438, 'Christmas Square', 0x633544]
];
export const chapterAt = distance => chapters.findLastIndex(([start]) => distance >= start);
export const plazas = ['Lantern Hollow', 'Carousel Heights', 'Starfall Valley'];

export function spirit(s) {
  const deliveries = Math.min(45, s.delivered * 4) + Math.min(15, (s.finaleGifts || 0) * 5);
  const snow = Math.min(15, s.smashes);
  const giant = s.mission.boss.eyes * 5;
  const showers = s.mission.showers.reduce((sum, taps) => sum + Math.min(10, taps * 2), 0);
  return Math.min(100, deliveries + snow + giant + showers + Math.min(10,(s.mission.bonusDrops||0)*2));
}

export function launchShower(s, index) {
  const m = s.mission;
  m.shower = index;
  m.rainJump = true;
  m.rainTaps = 0;
  s.cash = Math.max(5, s.cash);
  s.speed = 57;
  s.y = .15;
  s.vy = 31;
  s.invincible = 2.6;
  m.aim = null;
  m.group = null;
  m.reaction = 0;
  m.watch = null;
}

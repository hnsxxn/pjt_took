export const milestones = [0, 1, 3, 7, 14, 30, 60, 100, 365]
export const stage = (days) => milestones.filter((n) => n <= days).length - 1
export const dayKST = (ms) => Math.floor((ms + 9 * 3600000) / 86400000)
export function grow(days, last, day) {
  return last === null || last < day
    ? { days: days + 1, last: day }
    : { days, last }
}

export const categories = [
  {
    slot: 'land',
    name: '숲',
    items: { cabin: '작은 오두막', tent: '노을 텐트', mushrooms: '버섯 마을' },
  },
  {
    slot: 'tree',
    name: '나무',
    items: { lights: '반딧불 전구', ribbon: '복숭아 리본', stars: '별 모빌' },
  },
  {
    slot: 'animal',
    name: '동물',
    items: { rabbit: '산토끼', fox: '아기 여우', cat: '고양이' },
  },
]
export const emptyGarden = () => ({ owned: [], wear: {}, time: -1, season: -1 })
export function decorate(g, { action, slot, item, time, season }) {
  if (action === 'scenery') {
    if (![-1, 0, 1, 2].includes(time) || ![-1, 0, 1, 2, 3].includes(season))
      throw '풍경을 다시 골라 주세요.'
    return { ...g, time, season }
  }
  const box = categories.find((b) => b.slot === slot)
  if (
    !box ||
    action !== 'place' ||
    (item !== null &&
      (!Object.hasOwn(box.items, item) || !g.owned.includes(item)))
  )
    throw '보유한 장식만 놓을 수 있어요.'
  return { ...g, wear: { ...g.wear, [slot]: item } }
}

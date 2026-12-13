export const milestones = [0, 1, 3, 7, 14, 30, 60, 100, 365]
export const stage = (days) => milestones.filter((n) => n <= days).length - 1
export const dayKST = (ms) => Math.floor((ms + 9 * 3600000) / 86400000)
export function grow(days, last, day) {
  return last === null || last < day
    ? { days: days + 1, last: day }
    : { days, last }
}

export const sku = 'took_leaves_3'
export const packSize = 3
export const boxes = [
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
export const remaining = (box, g) =>
  Object.keys(box.items).filter((id) => !g.owned.includes(id))
export function decorate(
  g,
  { action, slot, item, count, time, season },
  random,
) {
  if (action === 'scenery') {
    if (![-1, 0, 1, 2].includes(time) || ![-1, 0, 1, 2, 3].includes(season))
      throw '풍경을 다시 골라 주세요.'
    return { ...g, time, season }
  }
  const box = boxes.find((b) => b.slot === slot)
  if (!box) throw '상자를 다시 골라 주세요.'
  const next = { ...g, wear: { ...g.wear } }
  if (action === 'openBox') {
    const pool = remaining(box, g)
    if (count !== g.owned.length) throw '보관함을 다시 확인해 주세요.'
    if (!pool.length) throw '모두 모았어요.'
    if (g.leaves < 1) throw '잎새가 부족해요.'
    item = pool[random(pool.length)]
    next.owned = [...g.owned, item]
    next.leaves--
  } else if (
    action !== 'place' ||
    (item !== null &&
      (!Object.hasOwn(box.items, item) || !g.owned.includes(item)))
  )
    throw '보유한 장식만 놓을 수 있어요.'
  next.wear[slot] = item
  return next
}

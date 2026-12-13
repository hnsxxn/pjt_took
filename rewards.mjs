// Shared by the client and the server. Only the server chooses the price and day.
export const slots = { head: '머리', neck: '소품', sky: '배경' }
export const catalog = [
  ['sprout', '새싹', 'head', 1],
  ['hat', '겨울 모자', 'head', 3],
  ['phones', '헤드폰', 'head', 4],
  ['beret', '베레모', 'head', 3],
  ['cap', '꿈잠 모자', 'head', 4],
  ['scarf', '목도리', 'neck', 3],
  ['bag', '편지 가방', 'neck', 4],
  ['bow', '리본', 'neck', 2],
  ['flower', '들꽃', 'neck', 2],
  ['forest', '산책길', 'sky', 3],
  ['sunset', '저녁빛', 'sky', 4],
  ['moon', '달빛 창가', 'sky', 4],
].map(([id, name, slot, cost]) => ({ id, name, slot, cost }))
export const pack = { price: 1100, points: 12 }
export const dayKST = (ms) => Math.floor((ms + 9 * 3600000) / 86400000)
export function initial() {
  return { balance: 0, owned: [], wear: {}, days: 0, visit: null, first: null }
}
export function reward(current, kind, day) {
  if (current[kind] !== null && current[kind] >= day) return current
  const next = { ...current, [kind]: day, balance: current.balance + 1 }
  if (kind === 'first') {
    next.days++
    if (next.days === 3) next.balance += 2
    if (next.days === 7) next.balance += 4
  }
  return next
}
export function change(current, item, action) {
  const product = catalog.find((p) => p.id === item)
  if (!product) throw '소품을 확인해 주세요.'
  const { slot, cost } = product
  const next = { ...current, wear: { ...current.wear } }
  if (action === 'remove') {
    if (next.wear[slot] === item) delete next.wear[slot]
    return next
  }
  if (!next.owned.includes(item)) {
    if (action !== 'redeem') throw '먼저 소품을 받아 주세요.'
    if (current.balance < cost) throw '모은 점이 부족해요.'
    next.balance -= cost
    next.owned = [...next.owned, item]
  }
  next.wear[slot] = item
  return next
}
export function summary(current, day) {
  const { balance, owned, wear, days } = current
  return {
    balance,
    owned,
    wear,
    days,
    visited: current.visit === day,
    sent: current.first === day,
  }
}

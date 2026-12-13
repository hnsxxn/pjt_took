export const milestones = [0, 1, 3, 7, 14, 30, 60, 100, 365]
export const stage = (days) => milestones.filter((n) => n <= days).length - 1
export const dayKST = (ms) => Math.floor((ms + 9 * 3600000) / 86400000)
export function grow(days, last, day) {
  return last === null || last < day
    ? { days: days + 1, last: day }
    : { days, last }
}

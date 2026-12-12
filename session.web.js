const name =
  'took.rn.' + (new URLSearchParams(location.search).has('second') ? 'b' : 'a')
export const read = () => localStorage.getItem(name)
export const save = (v) =>
  v ? localStorage.setItem(name, v) : localStorage.removeItem(name)
export const endpoint = '/api'
export const seen = () => localStorage.getItem(name + '.intro')
export const finish = () => localStorage.setItem(name + '.intro', '1')

import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
let child, url
const password = randomUUID()
async function api(action, key = '', args = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ action, ...args }),
    signal: AbortSignal.timeout(5000),
  })
  assert.equal(response.status, 200)
  return response.json()
}
const signup = async (username) =>
  (await api('signup', '', { username, password, consent: true })).key
const send = (key, body, room, k = randomUUID()) =>
  api('send', key, { body, room, k })
before(async () => {
  child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0', DB: ':memory:' },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const [buf] = await once(child.stdout, 'data', {
    signal: AbortSignal.timeout(6000),
  })
  url =
    'http://127.0.0.1:' +
    Number(buf.toString().trim().split(':').pop()) +
    '/api'
})
after(() => child?.kill())
import { decorate, emptyGarden, boxes, remaining } from '../forest.mjs'
import { checkOrder } from '../play.mjs'
test('equal unowned pool, full boxes, stale requests, slots', () => {
  let g = { ...emptyGarden(), leaves: 10 }
  for (const box of boxes) {
    const action = { action: 'openBox', slot: box.slot }
    for (let i = 3; i > 0; i--) {
      const count = g.owned.length
      g = decorate(g, { ...action, count }, (n) => {
        assert.equal(n, i)
        return n - 1
      })
      assert.equal(remaining(box, g).length, i - 1)
      assert.throws(() => decorate(g, { ...action, count }, () => 0))
    }
    assert.throws(() =>
      decorate(g, { ...action, count: g.owned.length }, () => 0),
    )
  }
  assert.equal(g.leaves, 1)
  assert.equal(new Set(g.owned).size, 9)
  assert.throws(() =>
    decorate(g, { action: 'place', slot: 'tree', item: 'fox' }),
  )
})
test('purchase requires matching owner and finalized, unconsumed single unit', () => {
  const valid = {
    obfuscatedExternalAccountId: 'me',
    purchaseState: 0,
    consumptionState: 0,
  }
  checkOrder(valid, 'me')
  for (const diff of [
    { purchaseState: 2 },
    { consumptionState: 1 },
    { quantity: 2 },
    { obfuscatedExternalAccountId: 'other' },
  ])
    assert.throws(() => checkOrder({ ...valid, ...diff }, 'me'))
})
test('daily leaves, concurrent opening, scenery, ownership, persistence and privacy', async () => {
  const a = await signup('gardener'),
    b = await signup('gardener2')
  const args = { slot: 'animal', count: 0, leaves: 999 }
  assert.ok((await api('credit', a, { receipt: 'badtoken' })).error)
  assert.ok((await api('openBox', a, args)).error)
  assert.equal((await send(a, '첫 문장')).forest.leaves, 0)
  const { room } = await send(b, '반가워')
  assert.ok((await api('openBox', a, args)).error)
  await api('end', a, { room })
  const pair = await Promise.all([
    api('openBox', a, args),
    api('openBox', a, args),
  ])
  assert.equal(pair.filter((x) => x.error).length, 1)
  const { forest: g } = pair.find((x) => !x.error)
  assert.equal(g.leaves, 0)
  assert.equal(g.owned.length, 1)
  assert.equal(g.wear.animal, g.owned[0])
  assert.deepEqual((await api('state', b)).forest.owned, [])
  assert.ok((await api('place', b, { slot: 'animal', item: g.owned[0] })).error)
  await api('place', a, { slot: 'animal', item: null })
  assert.equal((await api('state', a)).forest.wear.animal, null)
  await api('place', a, { slot: 'animal', item: g.owned[0] })
  await api('scenery', a, { time: 2, season: 1 })
  const fresh = await api('login', '', { username: 'gardener', password })
  const { forest: s } = await api('state', fresh.key)
  assert.deepEqual([s.time, s.season, s.wear.animal], [2, 1, g.owned[0]])
  await delay(700)
  await send(fresh.key, '또')
  const chat = await send(b, '다시')
  assert.equal(chat.forest.leaves, 1)
  assert.equal((await api('state', fresh.key)).forest.leaves, 0)
  await api('delete', fresh.key)
  assert.deepEqual(
    (await api('state', await signup('gardener'))).forest.owned,
    [],
  )
})
import { dayKST, grow, stage, milestones } from '../forest.mjs'
test('KST, pauses, daily limit and stages', () => {
  const day = dayKST(Date.parse('2026-12-13T14:59:59Z'))
  assert.equal(dayKST(Date.parse('2026-12-13T15:00:00Z')), day + 1)
  assert.equal(grow(1, day, day).days, 1)
  assert.equal(grow(1, day, day + 8).days, 2)
  assert.deepEqual(milestones.map(stage), [0, 1, 2, 3, 4, 5, 6, 7, 8])
  assert.equal(stage(364), 7)
})
test('private forest grows on exchange, one anonymous flower per room, persists until deletion', async () => {
  const a = await signup('seedling'),
    b = await signup('meadow')
  assert.equal((await send(a, '안녕')).forest.days, 0)
  let { room, forest } = await send(b, '반가워')
  assert.equal(forest.days, 1)
  assert.equal((await api('state', a)).forest.days, 1)
  assert.equal((await api('end', a, { room, gift: true })).forest.flowers, 0)
  assert.ok((await api('end', a, { room, gift: true })).error)
  assert.equal((await api('state', b)).forest.flowers, 1)
  await delay(700)
  await send(a, '다시')
  const next = await send(b, '또')
  assert.equal(next.forest.days, 1)
  await api('block', b, { room: next.room, gift: true })
  assert.equal((await api('state', a)).forest.flowers, 0)
  const fresh = await api('login', '', { username: 'meadow', password })
  assert.equal((await api('state', fresh.key)).forest.flowers, 1)
  await api('delete', fresh.key)
  assert.equal((await api('state', await signup('meadow'))).forest.days, 0)
})
test('consent, login, session rotation and logout', async () => {
  const username = 'alpha'
  assert.ok((await api('signup', '', { username, password })).error)
  const key = await signup(username)
  assert.ok(key)
  assert.ok(
    (await api('login', '', { username, password: randomUUID() })).error,
  )
  const fresh = await api('login', '', { username, password })
  assert.ok(fresh.key)
  assert.equal((await api('state', key)).expired, true)
  await api('logout', fresh.key)
  assert.equal((await api('state', fresh.key)).expired, true)
})
test('rejects empty and contact messages, cancels queue', async () => {
  const key = await signup('beta')
  for (const text of [' ', 'https://example.org', '010-0000-0000'])
    assert.ok((await send(key, text)).error)
  assert.ok((await send(key, '하루')).wait)
  assert.equal((await api('cancel', key)).wait, undefined)
})
test('two first lines, participant isolation, retry, report and termination', async () => {
  const a = await signup('dawn'),
    b = await signup('dusk'),
    c = await signup('noon')
  const body = '안녕'.repeat(340)
  assert.ok((await send(a, body)).wait)
  const { room, messages } = await send(b, '반가워')
  assert.deepEqual(
    messages.map((m) => m.body),
    [body, '반가워'],
  )
  assert.equal((await api('state', c)).messages, undefined)
  assert.ok((await send(c, '안녕', room)).error)
  await delay(700)
  const k = randomUUID()
  await send(a, '오늘', room, k)
  assert.equal((await send(a, '오늘', room, k)).messages.length, 3)
  assert.ok(
    !(await api('report', b, { room, id: messages[0].id, reason: '테스트' }))
      .error,
  )
  await api('end', a, { room })
  await delay(700)
  assert.ok((await send(b, '종료 후', room)).error)
  assert.equal((await api('state', b)).room, undefined)
})
test('block works both ways and deletion revokes session', async () => {
  const a = await signup('pine'),
    b = await signup('leaf')
  await send(a, '안녕')
  const { room } = await send(b, '하루')
  await api('block', a, { room })
  await delay(700)
  assert.ok((await send(b, '둘')).wait)
  assert.ok((await send(a, '하나')).wait)
  await api('delete', a)
  assert.equal((await api('state', a)).expired, true)
  assert.ok((await api('login', '', { username: 'pine', password })).error)
})

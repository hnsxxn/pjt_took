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
test('edit removes the first draft, retries are idempotent and keys stay private', async () => {
  const a = await signup('brook'),
    b = await signup('vale')
  const first = randomUUID(),
    revised = randomUUID()
  assert.ok((await send(a, '초안', undefined, first)).wait)
  assert.ok((await send(a, '초안', undefined, first)).wait)
  assert.ok(!(await api('cancel', a)).wait)
  await delay(700)
  await send(a, '고친 문장', undefined, revised)
  const chat = await send(b, '인사')
  assert.deepEqual(
    chat.messages.map((m) => m.body),
    ['고친 문장', '인사'],
  )
  assert.equal(chat.messages[0].clientKey, null)
  assert.equal((await api('cancel', a)).room, chat.room)
  assert.equal((await api('state', a)).messages[0].clientKey, revised)
  await api('end', b, { room: chat.room })
  await delay(700)
  assert.ok(!(await send(a, '고친 문장', undefined, revised)).wait)
})
import { decorate, emptyGarden } from '../forest.mjs'
test('previously owned decorations can still be placed and removed', () => {
  const old = { ...emptyGarden(), owned: ['fox'] }
  const placed = decorate(old, { action: 'place', slot: 'animal', item: 'fox' })
  assert.equal(placed.wear.animal, 'fox')
  assert.equal(
    decorate(placed, { action: 'place', slot: 'animal', item: null }).wear
      .animal,
    null,
  )
  assert.throws(() =>
    decorate(old, { action: 'place', slot: 'animal', item: 'cat' }),
  )
})
test('no currency, draws or purchases, scenery remains private and persists', async () => {
  const a = await signup('gardener'),
    b = await signup('visitor')
  for (const action of ['openBox', 'credit', 'place'])
    assert.ok(
      (await api(action, a, { slot: 'animal', item: 'fox', count: 0 })).error,
    )
  assert.ok((await api('scenery', a, { time: 3, season: 0 })).error)
  await api('scenery', a, { time: 1, season: 2 })
  const fresh = await api('login', '', { username: 'gardener', password })
  const { forest: s } = await api('state', fresh.key)
  assert.deepEqual([s.time, s.season], [1, 2])
  assert.equal((await api('state', b)).forest.time, -1)
  assert.ok(!('leaves' in s) && !('playId' in s))
  await send(fresh.key, '안녕')
  const chat = await send(b, '반가워')
  assert.equal(chat.forest.days, 1)
  assert.ok(!('leaves' in chat.forest))
  await api('end', b, { room: chat.room })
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

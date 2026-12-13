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
import { initial, dayKST, reward, catalog } from '../rewards.mjs'
test('KST midnight, nonconsecutive milestones and daily caps', () => {
  const day = dayKST(Date.parse('2026-12-13T14:59:59Z'))
  assert.equal(dayKST(Date.parse('2026-12-13T15:00:00Z')), day + 1)
  let s = initial()
  for (let i = 0; i < 7; i++) {
    for (const kind of ['visit', 'first']) {
      s = reward(s, kind, day + i * 2)
      assert.equal(reward(s, kind, day + i * 2), s)
    }
    assert.equal(s.balance, [2, 4, 8, 10, 12, 14, 20][i])
  }
  assert.equal(
    catalog.reduce((n, p) => n + p.cost, 0),
    37,
  )
})
test('private wardrobe, retries, funds, valid first lines and relogin', async () => {
  const username = 'closet'
  const key = await signup(username)
  assert.ok((await send(key, ' ')).error)
  assert.equal((await api('state', key)).closet.balance, 0)
  const visits = await Promise.all([api('visit', key), api('visit', key)])
  for (const v of visits) assert.equal(v.closet.balance, 1)
  for (const action of ['wear', 'redeem'])
    assert.ok((await api(action, key, { item: 'cap', cost: 0 })).error)
  for (const action of ['redeem', 'redeem', 'remove', 'wear']) {
    const { closet: c } = await api(action, key, { item: 'sprout' })
    assert.equal(c.balance, 0)
    assert.deepEqual(c.owned, ['sprout'])
    assert.equal(c.wear.head, action === 'remove' ? undefined : 'sprout')
  }
  await api('trial', key, { points: 12 })
  assert.equal((await send(key, '오늘')).closet.balance, 1)
  assert.ok((await api('visit', key)).error)
  await api('cancel', key)
  await delay(700)
  assert.equal((await send(key, '다시')).closet.balance, 1)
  await api('cancel', key)
  const fresh = await api('login', '', { username, password })
  assert.equal((await api('state', fresh.key)).closet.wear.head, 'sprout')
  assert.deepEqual(
    (await api('state', await signup('otheruser'))).closet.owned,
    [],
  )
  await api('delete', fresh.key)
  assert.deepEqual(
    (await api('state', await signup(username))).closet.owned,
    [],
  )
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

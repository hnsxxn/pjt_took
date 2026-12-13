import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
test('pilot hours, aggregate queue statistics and continued access to an active room', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'took-pilot-'))
  const env = {
    ...process.env,
    PORT: '0',
    HOST: '127.0.0.1',
    DB: join(dir, 'test.db'),
    TOOK_PILOT: '1',
  }
  const child = spawn(process.execPath, ['server.mjs'], { env })
  t.after(async () => {
    child.kill()
    await once(child, 'exit')
    rmSync(dir, { recursive: true, force: true })
  })
  const [buf] = await once(child.stdout, 'data', {
    signal: AbortSignal.timeout(8000),
  })
  const url =
    'http://127.0.0.1:' +
    Number(buf.toString().trim().split(':').pop()) +
    '/api'
  const cli = (...args) =>
    JSON.parse(execFileSync(process.execPath, ['server.mjs', ...args], { env }))
  const api = async (action, key = '', args = {}) =>
    (
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: key },
        body: JSON.stringify({ action, ...args }),
      })
    ).json()
  const signup = async (username) =>
    (
      await api('signup', '', {
        username,
        password: randomUUID(),
        consent: true,
      })
    ).key
  const send = (key, room) =>
    api('send', key, { body: '반가워요', k: randomUUID(), room })
  const a = await signup('river'),
    b = await signup('tide'),
    c = await signup('valley')
  assert.ok((await send(a)).error)
  assert.ok(cli('pilot-open', '20').open)
  await send(a)
  const { room } = await send(b)
  assert.ok(room)
  await send(c)
  const report = cli('pilot-stats')
  assert.equal(report.requests, 3)
  assert.equal(report.connected, 2)
  assert.equal(report.waiting, 1)
  assert.ok(report.medianSeconds >= 0)
  assert.equal(cli('pilot-close').waiting, 0)
  assert.ok(!(await api('state', c)).wait)
  await delay(700)
  assert.ok((await send(c)).error)
  assert.equal((await send(a, room)).messages.length, 3)
  assert.ok(!(await api('end', a, { room })).room)
})

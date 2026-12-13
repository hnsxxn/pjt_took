import { dayKST, grow, emptyGarden, decorate } from './forest.mjs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import {
  randomBytes,
  randomInt,
  createHash,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
process.umask(0o077)
const db = new DatabaseSync(process.env.DB || 'took.db')
const run = (s, ...p) => db.prepare(s).run(...p),
  one = (s, ...p) => db.prepare(s).get(...p),
  all = (s, ...p) => db.prepare(s).all(...p)
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,token TEXT UNIQUE,seen INTEGER,agreed INTEGER,last INTEGER DEFAULT 0,banned INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS accounts(uid INTEGER PRIMARY KEY, handle TEXT UNIQUE, salt TEXT, digest BLOB, expires INTEGER);
CREATE TABLE IF NOT EXISTS closets(uid INTEGER PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS forests(uid INTEGER PRIMARY KEY,days INTEGER DEFAULT 0,last INTEGER,flowers INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS gardens(uid INTEGER PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders(digest TEXT PRIMARY KEY,uid INTEGER,credits INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS order_user ON orders(uid);
CREATE TABLE IF NOT EXISTS queue(u PRIMARY KEY,body,t);
CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY,a,b,started,ended);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,r,u,body,t,k,UNIQUE(u,k));
CREATE TABLE IF NOT EXISTS blocks(u,v,UNIQUE(u,v));
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,u,v,reason,evidence,t,status DEFAULT '접수');
CREATE TABLE IF NOT EXISTS pilot(id INTEGER PRIMARY KEY CHECK(id=1),start INTEGER,stop INTEGER,requests INTEGER,waits TEXT);
CREATE TABLE IF NOT EXISTS audit(t,action,target);`)
// Upgrade existing private test databases without dropping queued messages.
if (!all('PRAGMA table_info(queue)').some((c) => c.name === 'clientKey'))
  db.exec('ALTER TABLE queue ADD COLUMN clientKey TEXT')
const now = () => Date.now(),
  hash = (t) => createHash('sha256').update(t).digest('hex')
const pilotMode = process.env.TOOK_PILOT === '1'
const pilot = () => one('SELECT * FROM pilot WHERE id=1')
function stats() {
  const session = pilot()
  if (!session) return { open: false }
  const samples = JSON.parse(session.waits).sort((a, b) => a - b)
  const n = samples.length
  const median = n ? (samples[n / 2 - 1] + samples[n / 2]) / 2000 : null
  return {
    open: session.stop > now(),
    requests: session.requests,
    connected: n,
    rooms: n / 2,
    medianSeconds: median,
    p90Seconds: n ? samples[Math.ceil(0.9 * n) - 1] / 1000 : null,
    waiting: one('SELECT COUNT(*) AS n FROM queue').n,
  }
}
function clean() {
  const t = now()
  if (pilotMode) {
    run('DELETE FROM pilot WHERE stop<?', t - 86400000)
    if (!(pilot()?.stop > t)) run('DELETE FROM queue')
  }
  run(
    'DELETE FROM queue WHERE u IN (SELECT id FROM users WHERE seen<?)',
    t - 45000,
  )
  run(
    'UPDATE rooms SET ended=? WHERE ended IS NULL AND (a IN (SELECT id FROM users WHERE seen<?) OR b IN (SELECT id FROM users WHERE seen<?))',
    t,
    t - 180000,
    t - 180000,
  )
  run(
    'DELETE FROM messages WHERE r IN (SELECT id FROM rooms WHERE ended<?)',
    t - 86400000,
  )
  run('DELETE FROM rooms WHERE ended<?', t - 86400000)
  run('DELETE FROM reports WHERE t<?', t - 604800000)
}
if (process.argv[2]) {
  const [action, n] = process.argv.slice(2),
    id = Number(n)
  clean()
  if (['pilot-open', 'pilot-close', 'pilot-stats'].includes(action)) {
    if (!pilotMode) throw Error('Set TOOK_PILOT=1 on both CLI and server.')
    db.exec('BEGIN IMMEDIATE')
    if (action === 'pilot-open') {
      if (!Number.isInteger(id) || id < 1 || id > 120 || pilot()?.stop > now())
        throw Error(
          'Close the previous session first. Duration must be 1–120 minutes.',
        )
      run('DELETE FROM queue')
      run(
        "INSERT OR REPLACE INTO pilot VALUES(1,?,?,0,'[]')",
        now(),
        now() + id * 60000,
      )
    }
    if (action === 'pilot-close') {
      run('UPDATE pilot SET stop=MIN(stop,?)', now())
      run('DELETE FROM queue')
    }
    console.log(JSON.stringify(stats()))
    db.exec('COMMIT')
    process.exit()
  }
  if (action === 'reports') console.table(all('SELECT * FROM reports'))
  else if (action === 'audit') console.table(all('SELECT * FROM audit'))
  else if (['ban', 'restore'].includes(action) && Number.isSafeInteger(id)) {
    run('UPDATE users SET banned=? WHERE id=?', Number(action === 'ban'), id)
    if (action === 'ban') {
      run('DELETE FROM queue WHERE u=?', id)
      run(
        'UPDATE rooms SET ended=? WHERE ended IS NULL AND (a=? OR b=?)',
        now(),
        id,
        id,
      )
    }
  } else throw Error('reports | audit | ban ID | restore ID')
  run('INSERT INTO audit VALUES(?,?,?)', now(), action, n || '')
  process.exit()
}
clean()
setInterval(clean, 30000)
const active = (u) =>
  one('SELECT * FROM rooms WHERE ended IS NULL AND (a=? OR b=?)', u, u)
function forest(u) {
  return (
    one('SELECT days,last,flowers FROM forests WHERE uid=?', u) ?? {
      days: 0,
      last: null,
      flowers: 0,
    }
  )
}
function water(u, t) {
  const { days, last } = forest(u)
  const next = grow(days, last, dayKST(t))
  if (next.days !== days)
    run(
      'INSERT INTO forests(uid,days,last) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET days=excluded.days,last=excluded.last',
      u,
      next.days,
      next.last,
    )
}
function garden(u) {
  const raw = one('SELECT data FROM gardens WHERE uid=?', u)
  return raw ? JSON.parse(raw.data) : emptyGarden()
}
function state(u) {
  const r = active(u),
    q = one('SELECT * FROM queue WHERE u=?', u)
  return {
    forest: { ...forest(u), ...garden(u) },
    agreed: !!one('SELECT agreed FROM users WHERE id=?', u).agreed,
    room: r?.id,
    wait: q && { body: q.body, seconds: Math.floor((now() - q.t) / 1000) },
    messages:
      r &&
      all(
        'SELECT id,u=? AS mine,body,t,CASE WHEN u=? THEN k END AS clientKey FROM messages WHERE r=? ORDER BY id',
        u,
        u,
        r.id,
      ),
  }
}
const attempts = new Map()
function api(
  token,
  {
    action,
    gift,
    slot,
    item,
    time,
    season,
    body,
    k,
    room,
    id,
    reason,
    username,
    password,
    consent,
    remember,
  },
) {
  if (action === 'signup' || action === 'login') {
    const handle =
      typeof username === 'string' ? username.trim().toLowerCase() : ''
    if (!/^[a-z0-9_]{4,24}$/.test(handle))
      throw '아이디는 영문, 숫자, 밑줄로 4~24자까지 입력해 주세요.'
    if (
      typeof password !== 'string' ||
      password.trim().length < 8 ||
      password.length > 128
    )
      throw '비밀번호는 8~128자로 입력해 주세요.'
    const t = now()
    for (const [name, a] of attempts) if (a.until < t) attempts.delete(name)
    const a = attempts.get(handle) || { n: 0, until: t + 60000 }
    if (++a.n > 8) throw '잠시 후 다시 시도해 주세요.'
    attempts.set(handle, a)
    const account = one('SELECT * FROM accounts WHERE handle=?', handle)
    const salt = account?.salt || randomBytes(16).toString('hex')
    const digest = scryptSync(password, salt, 64, {
      N: 32768,
      maxmem: 67108864,
    })
    const key = randomBytes(32).toString('hex')
    const expires = t + (remember === true ? 30 : 1) * 86400000
    let uid
    if (action === 'signup') {
      if (consent !== true) throw '성인 확인과 이용 동의가 필요해요.'
      if (account) throw '이미 사용 중인 아이디예요.'
      uid = run(
        'INSERT INTO users(token,seen,agreed) VALUES(?,?,?)',
        hash(key),
        t,
        t,
      ).lastInsertRowid
      run(
        'INSERT INTO accounts VALUES(?,?,?,?,?)',
        uid,
        handle,
        salt,
        digest,
        expires,
      )
    } else {
      if (!account || !timingSafeEqual(account.digest, digest))
        throw '아이디 또는 비밀번호를 확인해 주세요.'
      uid = account.uid
      if (one('SELECT banned FROM users WHERE id=?', uid).banned)
        throw '이용이 제한된 계정이에요.'
      run('UPDATE users SET token=?,seen=? WHERE id=?', hash(key), t, uid)
      run('UPDATE accounts SET expires=? WHERE uid=?', expires, uid)
    }
    attempts.delete(handle)
    return { key }
  }
  const user = one(
    'SELECT users.* FROM users JOIN accounts ON uid=users.id WHERE token=? AND expires>?',
    hash(token),
    now(),
  )
  if (!user) return { expired: true }
  if (user.banned) throw '이용이 제한된 계정이에요.'
  const u = user.id,
    t = now(),
    r = active(u)
  if (pilotMode && !(pilot()?.stop > t)) run('DELETE FROM queue')
  run('UPDATE users SET seen=? WHERE id=?', t, u)
  if (action === 'state') return state(u)
  if (action === 'agree') {
    run('UPDATE users SET agreed=? WHERE id=?', t, u)
    return state(u)
  }
  if (action === 'logout') {
    run('DELETE FROM queue WHERE u=?', u)
    if (r) run('UPDATE rooms SET ended=? WHERE id=?', t, r.id)
    run('UPDATE users SET token=NULL WHERE id=?', u)
    return { expired: true }
  }
  if (action === 'delete') {
    run('DELETE FROM gardens WHERE uid=?', u)
    run('UPDATE orders SET uid=NULL WHERE uid=?', u)
    run('DELETE FROM forests WHERE uid=?', u)
    run('DELETE FROM closets WHERE uid=?', u)
    run('DELETE FROM accounts WHERE uid=?', u)
    if (r) {
      run('UPDATE rooms SET ended=? WHERE id=?', t, r.id)
      run('DELETE FROM messages WHERE r=?', r.id)
    }
    run('DELETE FROM messages WHERE u=?', u)
    run('DELETE FROM queue WHERE u=?', u)
    run('UPDATE users SET token=NULL,agreed=NULL,seen=NULL WHERE id=?', u)
    return { expired: true }
  }
  if (!user.agreed) throw '성인 확인과 동의가 필요해요.'
  if (['place', 'scenery'].includes(action)) {
    if (r || one('SELECT u FROM queue WHERE u=?', u))
      throw '대화를 마친 뒤 꾸며 주세요.'
    const saved = decorate(garden(u), { action, slot, item, time, season })
    run(
      'INSERT INTO gardens(uid,data) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data',
      u,
      JSON.stringify(saved),
    )
    return state(u)
  }
  if (action === 'openBox' || action === 'credit') throw '종료된 기능이에요.'
  if (action === 'cancel') {
    run('DELETE FROM queue WHERE u=?', u)
    return state(u)
  }
  if (action === 'send') {
    if (
      typeof body !== 'string' ||
      !body.trim() ||
      typeof k !== 'string' ||
      !k.length ||
      k.length > 80
    )
      throw '내용을 입력해 주세요.'
    body = body.trim()
    if (
      /https?:|www\.|[\w-]\.[a-z]{2,}|@|(?:\d[ .-]*){8}|카톡|카카오톡|오픈채팅|인스타|[가-힣](?:로|길)\s*\d+|조건만남|성매매|꺼져|병신/i.test(
        body,
      )
    )
      throw '연락처, 주소, 링크, 욕설 등은 보내지 말아 주세요.'
    if (one('SELECT id FROM messages WHERE u=? AND k=?', u, k)) return state(u)
    if (!room && (r || one('SELECT u FROM queue WHERE u=?', u))) return state(u)
    if (pilotMode && !room && !(pilot()?.stop > t))
      throw '지금은 매칭 시간이 아니에요. 안내받은 시간에 다시 만나요.'
    if (t - user.last < 650) throw '조금만 천천히 보내 주세요.'
    run('UPDATE users SET last=? WHERE id=?', t, u)
    if (!room) {
      if (pilotMode) run('UPDATE pilot SET requests=requests+1')
      const pool = all(
        `SELECT q.* FROM queue q JOIN users x ON x.id=q.u WHERE q.u<>? AND x.seen>? AND x.banned=0 AND NOT EXISTS(SELECT 1 FROM blocks WHERE (u=? AND v=q.u) OR (u=q.u AND v=?)) ORDER BY q.t LIMIT 5`,
        u,
        t - 45000,
        u,
        u,
      )
      if (!pool.length)
        run(
          'INSERT INTO queue(u,body,t,clientKey) VALUES(?,?,?,?)',
          u,
          body,
          t,
          k,
        )
      else {
        const q = pool[randomInt(pool.length)]
        if (pilotMode)
          run(
            'UPDATE pilot SET waits=?',
            JSON.stringify([
              ...JSON.parse(pilot().waits),
              Math.max(0, t - q.t),
              0,
            ]),
          )
        water(u, t)
        water(q.u, t)
        const rid = run(
          'INSERT INTO rooms(a,b,started) VALUES(?,?,?)',
          q.u,
          u,
          t,
        ).lastInsertRowid
        run('DELETE FROM queue WHERE u=?', q.u)
        run(
          'INSERT INTO messages(r,u,body,t,k) VALUES(?,?,?,?,?),(?,?,?,?,?)',
          rid,
          q.u,
          q.body,
          t,
          q.clientKey,
          rid,
          u,
          body,
          t,
          k,
        )
      }
    } else {
      if (r?.id !== room) throw '이미 종료된 대화예요.'
      run(
        'INSERT INTO messages(r,u,body,t,k) VALUES(?,?,?,?,?)',
        room,
        u,
        body,
        t,
        k,
      )
    }
  } else {
    if (!r || room !== r.id) throw '이미 종료된 대화예요.'
    const v = r.a === u ? r.b : r.a
    if (action === 'report') {
      const m = one(
        'SELECT body FROM messages WHERE id=? AND r=? AND u=?',
        id,
        room,
        v,
      )
      if (
        !m ||
        typeof reason !== 'string' ||
        !reason.trim() ||
        reason.length > 200
      )
        throw '신고 내용을 확인해 주세요.'
      if (one('SELECT id FROM reports WHERE u=? AND t>?', u, t - 1000))
        throw '잠시 후 다시 시도해 주세요.'
      run(
        'INSERT INTO reports(u,v,reason,evidence,t) VALUES(?,?,?,?,?)',
        u,
        v,
        reason,
        m.body,
        t,
      )
      run('UPDATE users SET last=? WHERE id=?', t, u)
    }
    if (action === 'end' && gift === true) {
      run('UPDATE forests SET flowers=MIN(12,flowers+1) WHERE uid=?', v)
    }
    if (action === 'block')
      run('INSERT OR IGNORE INTO blocks VALUES(?,?)', u, v)
    if (['block', 'end'].includes(action))
      run('UPDATE rooms SET ended=? WHERE id=?', t, room)
  }
  return state(u)
}
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const path = req.url.split('?')[0]
  if (req.method === 'GET') {
    if (path === '/')
      return res
        .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        .end(
          readFileSync('index.html', 'utf8').replace(
            'BUILD_ID',
            String(globalThis.buildId),
          ),
        )
    if (path === '/version') return res.end(String(globalThis.buildId))
    const files = {
      '/type.woff2': ['fonts/PretendardVariable.woff2', 'font/woff2'],
      '/bundle.js': ['bundle.js', 'application/javascript'],
      '/rest.png': ['rest.png', 'image/png'],
    }
    if (!Object.hasOwn(files, path) || !existsSync(files[path][0]))
      return res.writeHead(404).end()
    res.setHeader('Content-Type', files[path][1])
    return res.end(readFileSync(files[path][0]))
  }
  res.setHeader('Content-Type', 'application/json')
  try {
    if (
      path != '/api' ||
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json'
    )
      throw '잘못된 요청'
    let raw = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      if (Buffer.byteLength(raw) > 8 * 1024 * 1024) throw '너무 긴 요청'
    }
    const token = req.headers.authorization || ''
    const input = JSON.parse(raw)
    db.exec('BEGIN IMMEDIATE')
    const data = api(token, input)
    db.exec('COMMIT')
    res.end(JSON.stringify(data))
  } catch (e) {
    if (db.isTransaction) db.exec('ROLLBACK')
    res.end(
      JSON.stringify({
        error: typeof e === 'string' ? e : '요청을 처리하지 못했어요.',
      }),
    )
  }
}).listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || '127.0.0.1',
  function () {
    console.log('took:' + this.address().port)
  },
)

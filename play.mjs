import { createSign, createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { sku } from './forest.mjs'
const { TOOK_PLAY_KEY, TOOK_PLAY_SECRET, TOOK_PLAY_PACKAGE } = process.env
export const playId = (u) =>
  TOOK_PLAY_KEY && TOOK_PLAY_PACKAGE && TOOK_PLAY_SECRET
    ? createHmac('sha256', TOOK_PLAY_SECRET)
        .update('took:' + u)
        .digest('hex')
    : null
const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url')
export function checkOrder(order, account) {
  if (
    !account ||
    order.purchaseState !== 0 ||
    order.consumptionState !== 0 ||
    order.obfuscatedExternalAccountId !== account ||
    (order.quantity ?? 1) !== 1
  )
    throw '결제 상태와 계정을 확인해 주세요.'
}
export async function verifyPlay(receipt, u) {
  const account = playId(u)
  if (
    !account ||
    typeof receipt !== 'string' ||
    !/^[a-zA-Z0-9_.:-]{10,2048}$/.test(receipt)
  )
    throw '구매를 확인할 수 없어요.'
  const { client_email, private_key } = JSON.parse(
    readFileSync(TOOK_PLAY_KEY, 'utf8'),
  )
  const url = 'https://oauth2.googleapis.com/token'
  const now = Math.floor(Date.now() / 1000)
  const jwt =
    encode({ alg: 'RS256', typ: 'JWT' }) +
    '.' +
    encode({
      iss: client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: url,
      iat: now,
      exp: now + 600,
    })
  const signature = createSign('RSA-SHA256')
    .update(jwt)
    .sign(private_key, 'base64url')
  const auth = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(3500),
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt + '.' + signature,
    }),
  })
  if (!auth.ok) throw '스토어 연결을 확인해 주세요.'
  const { access_token } = await auth.json()
  const res = await fetch(
    'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' +
      encodeURIComponent(TOOK_PLAY_PACKAGE) +
      '/purchases/products/' +
      sku +
      '/tokens/' +
      encodeURIComponent(receipt),
    {
      headers: { Authorization: 'Bearer ' + access_token },
      signal: AbortSignal.timeout(4000),
    },
  )
  if (!res.ok) throw '스토어에서 결제 내역을 찾을 수 없어요.'
  checkOrder(await res.json(), account)
}

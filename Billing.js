import { useState, useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import { sku } from './forest.mjs'
export function useBilling(account, run, notify) {
  const [store, ready] = useState(null)
  const latest = useRef()
  latest.current = { run, notify }
  useEffect(() => {
    if (!account || Platform.OS !== 'android') return
    let live = true,
      updated,
      failed,
      iap
    const pending = new Set()
    async function settle(p) {
      if (
        !live ||
        p.productId !== sku ||
        p.purchaseState !== 'purchased' ||
        !p.purchaseToken ||
        pending.has(p.purchaseToken)
      )
        return
      pending.add(p.purchaseToken)
      try {
        if (!(await latest.current.run('credit', { receipt: p.purchaseToken })))
          throw Error()
        await iap.finishTransaction({ purchase: p, isConsumable: true })
        if (live) latest.current.notify('잎새 충전을 확인했어요.')
      } catch {
        if (live)
          latest.current.notify('구매 확인 중이에요. 다시 숲을 열어 주세요.')
      } finally {
        pending.delete(p.purchaseToken)
      }
    }
    async function load() {
      iap = require('expo-iap')
      await iap.initConnection()
      if (!live) return
      updated = iap.purchaseUpdatedListener(settle)
      failed = iap.purchaseErrorListener(() =>
        latest.current.notify('구매를 완료하지 않았어요.'),
      )
      for (const p of await iap.getAvailablePurchases()) await settle(p)
      const products = await iap.fetchProducts({ skus: [sku], type: 'in-app' })
      const item = products?.find((p) => p.id === sku)
      if (live && item)
        ready({
          price: item.displayPrice,
          buy: () =>
            iap.requestPurchase({
              type: 'in-app',
              request: {
                android: { skus: [sku], obfuscatedAccountIdAndroid: account },
              },
            }),
        })
    }
    load().catch(() => {
      if (live) latest.current.notify('스토어 연결을 확인해 주세요.')
    })
    return () => {
      live = false
      updated?.remove()
      failed?.remove()
      iap?.endConnection?.().catch(() => {})
    }
  }, [account])
  return store
}

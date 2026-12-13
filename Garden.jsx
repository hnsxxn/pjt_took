import React, { useState, useRef } from 'react'
import { View, Text, Pressable } from 'react-native'
import { boxes, remaining, packSize } from './forest.mjs'
import { Icon } from './Decor'
import { useBilling } from './Billing'
export function Garden({ garden: g, run, demo, dark }) {
  const [index, choose] = useState(0),
    [panel, open] = useState(''),
    [message, note] = useState('')
  const busy = useRef(false)
  const store = useBilling(g.playId, run, note)
  const box = boxes[index],
    pool = remaining(box, g),
    slot = box.slot
  const ink = dark ? '#F6F3E6' : '#38513D',
    soft = dark ? '#344336' : '#E7EDDF',
    paper = dark ? '#2B332C' : '#fff'
  const row = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  }
  const txt = (t, b = false, c = ink, size = 14) => (
    <Text
      style={{
        fontSize: size,
        textAlign: 'center',
        color: c,
        fontWeight: b ? '700' : '400',
        lineHeight: size * 1.48,
      }}
    >
      {t}
    </Text>
  )
  const button = (title, fn, active = false, grow = false) => (
    <Pressable
      key={title}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={fn}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 10,
        borderRadius: 23,
        justifyContent: 'center',
        backgroundColor: active ? '#456447' : soft,
        opacity: pressed ? 0.6 : 1,
        flex: grow ? 1 : undefined,
      })}
    >
      {txt(title, true, active ? 'white' : ink)}
    </Pressable>
  )
  async function act(action, params) {
    if (busy.current) return
    busy.current = true
    try {
      const data = await run(action, params)
      if (!data) throw Error()
      note(
        action === 'openBox'
          ? box.items[data.forest.wear[slot]] + ' 획득 · 숲에 놓았어요.'
          : action === 'trial'
            ? '체험용 잎새 3개를 받았어요.'
            : '내 숲에 반영했어요.',
      )
      open('')
    } catch {
      note('변경되지 않았어요. 숲을 다시 확인해 주세요.')
    } finally {
      busy.current = false
    }
  }
  const select = (p) => {
    open(panel === p ? '' : p)
    note('')
  }
  return (
    <View
      style={{
        width: '100%',
        gap: 7,
        padding: 12,
        borderRadius: 24,
        backgroundColor: paper,
      }}
    >
      <View style={row}>
        <View style={row}>
          <Icon id="box" size={34} />
          {txt('꾸미기 상자', true, ink, 16)}
        </View>
        {button('잎새 ' + g.leaves + '개  ＋', () => select('shop'))}
      </View>
      {panel === 'shop' ? (
        <>
          {txt('하루 첫 대화를 나누면 잎새 1개가 생겨요.')}
          {txt(
            '상자당 잎새 1개 · 남은 후보 3종은 각 ⅓, 2종은 각 ½, 1종은 확정이에요.',
            false,
            ink,
            12,
          )}
          {demo
            ? button('잎새 3개 체험 충전', () => act('trial', {}), true)
            : store &&
                boxes.reduce((n, b) => n + Object.keys(b.items).length, 0) -
                  g.owned.length -
                  g.leaves >=
                  packSize
              ? button(
                  '잎새 3개 · ' + store.price,
                  () =>
                    store.buy().catch(() => note('구매를 완료하지 않았어요.')),
                  true,
                )
              : txt(
                  store
                    ? '남은 상자보다 많이 충전할 수 없어요.'
                    : '잎새 3개 · 1,100원 예상 · 구매 준비 중',
                )}
          {txt(
            demo
              ? '체험용 잎새는 결제와 계정 저장이 없어요.'
              : '무료 잎새로도 모든 장식을 모을 수 있어요.',
            false,
            ink,
            12,
          )}
          {button('상자로 돌아가기', () => select('shop'))}
        </>
      ) : (
        <>
          <View style={row}>
            {boxes.map((b, i) =>
              button(
                b.name,
                () => {
                  choose(i)
                  note('')
                  open('')
                },
                i === index,
                true,
              ),
            )}
          </View>
          <View style={row}>
            {Object.keys(box.items).map((id) => {
              const owned = g.owned.includes(id),
                placed = g.wear[slot] === id
              const chance =
                pool.length === 3 ? '⅓' : pool.length === 2 ? '50%' : '100%'
              return (
                <Pressable
                  key={id}
                  disabled={!owned}
                  accessibilityRole="button"
                  accessibilityLabel={box.items[id]}
                  onPress={() =>
                    act('place', { slot, item: placed ? null : id })
                  }
                  style={{
                    flex: 1,
                    borderRadius: 15,
                    alignItems: 'center',
                    paddingVertical: 6,
                    backgroundColor: placed ? soft : 'transparent',
                  }}
                >
                  <View style={{ opacity: owned ? 1 : 0.68 }}>
                    <Icon id={id} size={44} />
                  </View>
                  {txt(box.items[id], true, ink, 12)}
                  {txt(
                    placed ? '배치됨 · 빼기' : owned ? '놓기' : chance,
                    false,
                    ink,
                    12,
                  )}
                </Pressable>
              )
            })}
          </View>
          {pool.length === 0
            ? txt('이 상자의 장식을 모두 모았어요.')
            : g.leaves
              ? button(
                  box.name + ' 상자 열기 · 잎새 1개',
                  () => act('openBox', { slot, count: g.owned.length }),
                  true,
                )
              : button('잎새 모으기', () => select('shop'))}
          {txt('미보유 장식 중 하나가 같은 확률로 나와요.', false, ink, 12)}
        </>
      )}
      {!!message && (
        <View accessibilityLiveRegion="polite">{txt(message, true)}</View>
      )}
    </View>
  )
}

import React, { useState } from 'react'
import {
  View,
  Text,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  catalog,
  slots,
  pack,
  initial,
  summary,
  reward,
  change,
} from './rewards.mjs'
import { Tookie } from './Tookie'
const row = { flexDirection: 'row', alignItems: 'center' },
  center = { alignItems: 'center', justifyContent: 'center' }
const green = '#445C43',
  sand = '#e8b26e'
export function Closet({ data, run, close, dark = false, demo = false }) {
  const [tab, tabTo] = useState('head'),
    [pick, select] = useState(''),
    [shop, open] = useState(false),
    [busy, wait] = useState(false),
    [message, note] = useState('')
  const { width } = useWindowDimensions()
  const wide = Math.min(380, width - 40)
  const ink = dark ? '#faf5e7' : '#313d31',
    sub = dark ? '#c0cbbd' : '#6b7368',
    paper = dark ? '#323a31' : '#ffffff',
    bg = dark ? '#212621' : '#F8F7F3',
    highlight = dark ? '#425840' : '#e3eddb'
  const label = (s, size = 14, color = ink, bold = false) => (
    <Text
      style={{
        color,
        fontSize: size,
        fontWeight: bold ? '700' : '400',
        letterSpacing: -0.35,
        lineHeight: size * 1.46,
        textAlign: 'center',
      }}
    >
      {s}
    </Text>
  )
  const button = (name, fn, content, style = {}, disabled = false) => (
    <Pressable
      key={name}
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={busy || disabled}
      onPress={fn}
      style={({ pressed }) => ({
        ...center,
        minHeight: 44,
        opacity: pressed || disabled ? 0.56 : 1,
        ...style,
      })}
    >
      {content}
    </Pressable>
  )
  const action = (title, fn, disabled = false) =>
    button(
      title,
      fn,
      label(title, 16, '#fff', true),
      { backgroundColor: green, borderRadius: 25, minHeight: 51 },
      disabled,
    )
  const entry = catalog.find((o) => o.id === pick)
  const current = data.wear[tab],
    equipped = entry && current === pick,
    owned = data.owned.includes(pick)
  const look = entry ? { ...data.wear, [tab]: pick } : data.wear
  const changeTab = (key) => {
    tabTo(key)
    select('')
    note('')
  }
  async function apply() {
    if (!entry) return
    wait(true)
    try {
      const ok = await run(equipped ? 'remove' : owned ? 'wear' : 'redeem', {
        item: pick,
      })
      if (ok) {
        note(equipped ? '기본 모습으로 돌아왔어요.' : entry.name + ' 착용 완료')
        select('')
      } else note('저장하지 못했어요. 다시 열어 확인해 주세요.')
    } finally {
      wait(false)
    }
  }
  const left = Math.max(0, (entry?.cost || 0) - data.balance)
  const go = () => {
    open(false)
    note('')
    select('')
  }
  const objective = data.days < 3 ? 3 : data.days < 7 ? 7 : 0
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View
        style={{
          ...row,
          width: wide,
          alignSelf: 'center',
          justifyContent: 'space-between',
          height: 62,
        }}
      >
        {button('뒤로', shop ? go : close, label('‹', 32), {
          width: 42,
          alignItems: 'flex-start',
        })}
        {label(shop ? '점 모으기' : '내 툭이', 18, ink, true)}
        {button(
          '내 점',
          () => {
            note('')
            open(true)
          },
          <View
            style={{
              ...row,
              backgroundColor: paper,
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              gap: 6,
            }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: sand,
              }}
            />
            {label(data.balance + '점', 14, ink, true)}
          </View>,
        )}
      </View>
      <ScrollView
        key={shop ? 'points' : 'room'}
        contentContainerStyle={{ alignItems: 'center', paddingBottom: 26 }}
      >
        <View style={{ width: wide, gap: 12 }}>
          {demo && label('체험용 옷장  ·  결제 및 계정 저장 없음', 12, sub)}
          {!shop ? (
            <>
              <View style={{ borderRadius: 25, overflow: 'hidden' }}>
                <Tookie wear={look} size={wide} />
              </View>
              {label(
                message ||
                  (entry && !equipped
                    ? entry.name + ' 미리보기'
                    : '나에게만 보이는 오늘의 모습이에요.'),
                13,
                sub,
              )}
              <View style={{ ...row, gap: 6 }}>
                {Object.entries(slots).map(([key, title]) =>
                  button(
                    title,
                    () => changeTab(key),
                    label(
                      title,
                      15,
                      tab === key ? (dark ? '#fff' : green) : sub,
                      tab === key,
                    ),
                    {
                      backgroundColor: tab === key ? highlight : 'transparent',
                      borderRadius: 24,
                      flex: 1,
                    },
                  ),
                )}
              </View>
              <View style={{ ...row, flexWrap: 'wrap', gap: 9 }}>
                {catalog
                  .filter((o) => o.slot === tab)
                  .map((o) => {
                    const selected = pick === o.id,
                      wearing = current === o.id
                    const caption = wearing
                      ? '착용 중'
                      : data.owned.includes(o.id)
                        ? '보유'
                        : o.cost + '점'
                    return button(
                      o.name,
                      () => {
                        select(selected ? '' : o.id)
                        note('')
                      },
                      <>
                        <View
                          style={{
                            borderRadius: 10,
                            overflow: 'hidden',
                            marginBottom: 3,
                          }}
                        >
                          <Tookie
                            wear={{ [tab]: o.id }}
                            mini={tab !== 'sky'}
                            size={
                              tab === 'sky'
                                ? Math.max(58, (wide - 18) / 3 - 16)
                                : 60
                            }
                          />
                        </View>
                        {label(o.name, 13, ink, true)}
                        {label(
                          caption,
                          12,
                          wearing ? (dark ? '#c3e6b2' : green) : sub,
                          wearing,
                        )}
                      </>,
                      {
                        width: (wide - 20) / 3,
                        minHeight: 116,
                        backgroundColor: selected ? highlight : paper,
                        borderColor: selected
                          ? dark
                            ? '#afc6a8'
                            : green
                          : 'transparent',
                        borderWidth: 1.5,
                        borderRadius: 18,
                        paddingVertical: 7,
                      },
                    )
                  })}
              </View>
              {entry
                ? action(
                    equipped
                      ? '벗기'
                      : owned
                        ? '착용하기'
                        : left
                          ? left + '점 더 필요해요'
                          : entry.cost + '점으로 받고 착용하기',
                    apply,
                    !owned && left > 0,
                  )
                : null}
              {button(
                '점 모으기',
                () => {
                  note('')
                  open(true)
                },
                label('점 모으기   ›', 15, ink, true),
                { backgroundColor: paper, borderRadius: 24 },
              )}
            </>
          ) : (
            <>
              <View
                style={{
                  ...center,
                  backgroundColor: paper,
                  padding: 18,
                  borderRadius: 22,
                  gap: 8,
                }}
              >
                <Tookie wear={data.wear} size={90} mini />
                {label('이야기한 날  ' + data.days + '일', 19, ink, true)}
                {label('하루 쉬어도 모은 점은 그대로예요.', 13, sub)}
              </View>
              {[
                [data.visited, '옷장 들르기', '하루 1점'],
                [data.sent, '첫 문장 보내기', '하루 1점'],
                [
                  !objective,
                  objective
                    ? '총 ' + objective + '일 이야기하기'
                    : '누적 7일 달성',
                  objective
                    ? '추가 ' + (objective === 3 ? 2 : 4) + '점'
                    : '모두 받음',
                ],
              ].map(([done, title, cost]) => (
                <View
                  key={title}
                  style={{
                    ...row,
                    justifyContent: 'space-between',
                    padding: 16,
                    borderRadius: 17,
                    backgroundColor: paper,
                  }}
                >
                  {label(title, 14, ink, true)}
                  {label(done ? '✓  받았어요' : cost, 13, sub)}
                </View>
              ))}
              {label(
                '한국 시간 자정 기준 · 메시지 수와 공감 수는 무관해요.',
                12,
                sub,
              )}
              <View
                style={{
                  backgroundColor: highlight,
                  padding: 19,
                  borderRadius: 22,
                  gap: 9,
                }}
              >
                {label('작은 주머니', 18, ink, true)}
                {label(
                  pack.points +
                    '점  ·  ' +
                    pack.price.toLocaleString('ko-KR') +
                    '원 예상',
                  15,
                  ink,
                  true,
                )}
                {label(
                  '꿈잠 모자 + 편지 가방 + 달빛 창가\n두 활동을 5일 하면 무료로 12점을 모아요.',
                  13,
                  sub,
                )}
                {demo
                  ? action(
                      data.trial ? '12점 체험 완료' : '무료로 12점 체험하기',
                      async () => {
                        if (await run('trial', {})) go()
                      },
                      data.trial,
                    )
                  : label('상품 기획 중 · 실제 구매 불가', 13, sub)}
              </View>
              {button('옷장으로', go, label('옷장으로', 15, ink, true))}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export function ClosetDemo() {
  const [state, set] = useState(() => reward(initial(), 'visit', 1))
  const [trial, used] = useState(false)
  function run(action, { item }) {
    if (action === 'trial') {
      if (trial) return false
      set({ ...state, balance: state.balance + pack.points })
      used(true)
    } else set(change(state, item, action))
    return true
  }
  return (
    <Closet
      demo
      data={{ ...summary(state, 1), trial }}
      run={run}
      close={() => window.location.assign('/?embedded')}
    />
  )
}

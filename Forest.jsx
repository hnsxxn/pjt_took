import { Sponsor } from './Sponsor'
import { Text, Glyph } from './UI'
import { Meadow } from './Meadow'
import { Details } from './Decor'
import { Garden } from './Garden'
import { emptyGarden } from './forest.mjs'
import React, { useEffect, useRef, useState } from 'react'
import {
  View,
  Image,
  Animated,
  AccessibilityInfo,
  Platform,
  Pressable,
  ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Svg, Path, Circle, G, Ellipse } from './shapes'
import { stage, milestones } from './forest.mjs'
import { useBreeze } from './Breeze'
const photos = [
  require('./art/day.jpg'),
  require('./art/dusk.jpg'),
  require('./art/night.jpg'),
]
const trees = [
  require('./art/oak.png'),
  require('./art/bloom.png'),
  require('./art/maple.png'),
  require('./art/winter.png'),
]
const abs = { position: 'absolute' },
  fill = { ...abs, width: '100%', height: '100%', top: 0, left: 0 }
const cream = '#F8F7F3',
  green = '#405B45'
const names = [
  '씨앗 하나',
  '첫 새싹',
  '잎이 펼쳐졌어요',
  '어린 묘목',
  '가지를 뻗는 나무',
  '한 그루의 나무',
  '작은 숲',
  '나비가 쉬는 숲',
  '한 해를 품은 숲',
]
function useWind() {
  const wave = useRef(new Animated.Value(0)).current
  useEffect(() => {
    let live = true
    const leg = (toValue) =>
      Animated.timing(wave, {
        toValue,
        duration: 3400,
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      })
    const loop = Animated.loop(Animated.sequence([leg(1), leg(0)]))
    const set = (stop) => {
      if (!live) return
      loop.stop()
      loop.reset()
      if (!stop) loop.start()
    }
    AccessibilityInfo.isReduceMotionEnabled().then(set)
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set)
    return () => {
      live = false
      loop.stop()
      sub.remove()
    }
  }, [])
  return wave
}
export function Sprout({ size = 35, level = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx={50} cy={91} rx={18} ry={5} fill="#805A30" opacity={0.28} />
      {level > 0 && (
        <G>
          <Path
            d="M50 90 Q43 54 58 39"
            stroke="#476440"
            strokeWidth={5}
            fill="none"
          />
          <Path d="M49 65Q15 66 7 30Q47 31 49 65" fill="#41683B" />
          <Path d="M51 50Q48 12 93 9Q89 44 51 50" fill="#81A548" />
          <Path
            d="M51 49L76 24M47 62L19 40"
            stroke="#BDD477"
            strokeWidth={1.8}
          />
          {level > 1 && (
            <Path
              d="M49 79Q61 49 89 59Q78 82 49 79M47 42Q21 37 24 11Q51 13 47 42"
              fill="#608C42"
            />
          )}
        </G>
      )}
      <Circle cx={50} cy={84} r={level ? 6 : 10} fill="#F4B859" />
      <Circle cx={47} cy={80} r={2.4} fill="#FFF5CD" />
    </Svg>
  )
}
function Bloom({ i }) {
  const x = [62, 32, 69, 23, 40, 74, 14, 55, 84, 47, 29, 66][i]
  return (
    <View style={{ ...abs, left: x + '%', top: 75 + (i % 3) * 5 + '%' }}>
      <Svg width={23} height={34} viewBox="0 0 24 36">
        <Path
          d="M12 34Q7 21 12 12M10 28L19 20"
          stroke="#466639"
          fill="none"
          strokeWidth={2}
        />
        {[0, 72, 144, 216, 288].map((r) => (
          <Ellipse
            key={r}
            transform={'rotate(' + r + ' 12 12)'}
            cx={12}
            cy={6}
            rx={4.5}
            ry={5.5}
            fill={i % 2 ? '#FFB79C' : '#FFF9DF'}
          />
        ))}
        <Circle cx={12} cy={12} r={4} fill="#F3A637" />
      </Svg>
    </View>
  )
}
export function Scene({
  data = {},
  dark = false,
  time = data.time ?? -1,
  season = data.season ?? -1,
  fade = false,
  cabin = data.wear?.land === 'cabin',
}) {
  const [now, clock] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => clock(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  const hour = now.getHours(),
    period =
      time >= 0 ? time : dark || hour < 6 || hour >= 20 ? 2 : hour >= 17 ? 1 : 0
  const month = now.getMonth() + 1
  const kind =
    season >= 0
      ? season
      : month < 3 || month === 12
        ? 3
        : month < 6
          ? 1
          : month < 9
            ? 0
            : 2
  const wave = useWind()
  const motion = (a, b) =>
    wave.interpolate({ inputRange: [0, 1], outputRange: [a, b] })
  const n = stage(data.days || 0)
  const tree = (x, y, w, key) => (
    <Animated.View
      key={key}
      style={{
        ...abs,
        width: w + '%',
        height: w + '%',
        left: x - w / 2 + '%',
        top: y - w * 0.93 + '%',
        transformOrigin: '50% 93%',
        transform: [{ rotate: motion('-1.7deg', '1.7deg') }],
      }}
    >
      <Image
        source={trees[kind]}
        resizeMode="stretch"
        style={{ ...fill, opacity: period === 2 ? 0.78 : 1 }}
      />
    </Animated.View>
  )

  return (
    <View pointerEvents="none" style={{ ...fill, overflow: 'hidden' }}>
      <Image source={photos[period]} style={fill} resizeMode="stretch" />
      <Meadow period={period} />
      {fade && (
        <Image
          source={dark ? require('./art/dark.png') : require('./art/cream.png')}
          resizeMode="stretch"
          style={{ ...fill, height: '32%' }}
        />
      )}
      {n >= 6 && tree(24, 76, 24, 'second')}
      {n >= 8 && tree(78, 78, 32, 'third')}
      {cabin && (
        <View
          style={{
            ...abs,
            left: '65%',
            top: '54%',
            width: '26%',
            height: '27%',
          }}
        >
          <Animated.View
            style={{
              ...abs,
              top: '8%',
              left: '68%',
              width: 10,
              height: 10,
              borderRadius: 8,
              backgroundColor: '#FFFAE6',
              opacity: motion(0.7, 0),
              transform: [
                { translateY: motion(0, -16) },
                { translateX: motion(0, 10) },
                { scale: motion(1, 2.8) },
              ],
            }}
          />
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Ellipse
              cx={49}
              cy={88}
              rx={48}
              ry={6}
              fill="#1E3934"
              opacity={0.38}
            />
            <Path d="M65 48V15H76V48" fill="#604439" />
            <Path d="M11 53L39 24L88 55V88H11Z" fill="#9A5F3D" />
            <Path d="M11 53L36 24L60 54V88H11Z" fill="#DA974F" />
            <Path d="M2 54L31 20H69L98 55H57L34 29L10 56Z" fill="#663932" />
            <Path d="M34 24L68 24L93 50H59Z" fill="#B7593E" />
            <Path d="M18 63H31V88H18Z" fill="#633929" />
            <Path d="M38 59H53V75H38ZM66 60H81V75H66Z" fill="#FFE693" />
            <Path
              d="M45 59V75M38 67H53M73 60V75M66 67H81"
              stroke="#865438"
              strokeWidth={2}
            />
            <Circle cx={35} cy={46} r={5} fill="#FFF2BA" />
          </Svg>
        </View>
      )}
      {n < 3 ? (
        <Animated.View
          style={{
            ...abs,
            top: n === 0 ? '48%' : n === 1 ? '54%' : '50%',
            width: '100%',
            height: n === 0 ? '27%' : n === 1 ? '21%' : '25%',
            alignItems: 'center',
            transformOrigin: '50% 84%',
            transform: [{ rotate: motion('-2.5deg', '2.5deg') }],
          }}
        >
          <Sprout size="100%" level={n} />
        </Animated.View>
      ) : (
        tree(50, 73, [0, 0, 0, 25, 37, 52, 52, 54, 58][n], 'main')
      )}
      <Details wear={data.wear} motion={motion} n={n} />

      {Array.from({ length: data.flowers || 0 }, (_, i) => (
        <Bloom i={i} key={i} />
      ))}
      {n >= 7 && (
        <Animated.View
          style={{
            ...abs,
            top: '49%',
            left: '19%',
            transform: [
              { translateY: motion(0, -16) },
              { translateX: motion(0, 24) },
            ],
          }}
        >
          <Svg width={26} height={22} viewBox="0 0 26 22">
            <Path
              d="M13 12C-6 -14 0 30 13 13C25 29 33 -12 13 12"
              fill="#FFB34F"
            />
          </Svg>
        </Animated.View>
      )}
      {Array.from({ length: period === 2 ? 12 : 5 }, (_, i) => (
        <Animated.View
          key={'light' + i}
          style={{
            ...abs,
            top: 51 + ((i * 13) % 37) + '%',
            left: 6 + ((33 * i) % 89) + '%',
            backgroundColor: '#FFF3AE',
            width: 3 + (i % 3),
            height: 3 + (i % 3),
            borderRadius: 5,
            opacity: i % 2 ? motion(0.2, 1) : motion(1, 0.15),
            transform: [{ translateY: motion(0, -10 - i) }],
          }}
        />
      ))}
    </View>
  )
}
export function Drop() {
  const wave = useWind()
  return (
    <Animated.View
      style={{
        alignSelf: 'center',
        opacity: wave.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, 1, 0],
        }),
        transform: [
          {
            translateY: wave.interpolate({
              inputRange: [0, 1],
              outputRange: [-18, 7],
            }),
          },
        ],
      }}
    >
      <Svg width={24} height={32} viewBox="0 0 24 32">
        <Path
          d="M12 1C12 7 2 14 2 20A10 10 0 0 0 22 20C22 14 12 7 12 1"
          fill="#83B4B4"
        />
      </Svg>
    </Animated.View>
  )
}
export function Forest({ data, close, run, demo = false, dark = false }) {
  const [sample, set] = useState(() => ({
    ...emptyGarden(),
    days: 30,
    flowers: 3,
    time: 0,
    season: 0,
  }))
  const garden = demo ? sample : data || emptyGarden()
  const [preview, show] = useState(false),
    [index, seek] = useState(5),
    [time, light] = useState(garden.time),
    [season, plant] = useState(garden.season)
  const [sound, toggle] = useState(false),
    [error, note] = useState('')
  const play = useBreeze()
  const ink = dark ? '#FCFAF1' : '#304233',
    muted = dark ? '#C8D4C5' : '#647365',
    paper = dark ? '#354137' : '#FFF',
    soft = dark ? '#2B322B' : '#E9EDE4'
  const line = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }
  const label = (t, size = 15, strong = false, color = ink) => (
    <Text
      style={{
        color,
        fontSize: size,
        lineHeight: size * 1.5,
        fontWeight: strong ? '600' : '400',
        textAlign: 'center',
      }}
    >
      {t}
    </Text>
  )
  const icon = (name, glyph, press, active = false) => (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      onPress={press}
      style={({ pressed }) => ({
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: active ? green : paper,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Glyph name={glyph} color={active ? 'white' : ink} />
    </Pressable>
  )
  const button = (name, fn, primary = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={fn}
      style={({ pressed }) => ({
        ...line,
        gap: 8,
        justifyContent: 'center',
        minHeight: primary ? 52 : 44,
        borderRadius: 18,
        backgroundColor: primary ? green : 'transparent',
        alignSelf: 'stretch',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {label(name, primary ? 16 : 14, true, primary ? 'white' : muted)}
      {name === '숲 미리보기' && (
        <View style={{ position: 'absolute', right: 20 }}>
          <Glyph name="next" color="white" size={20} />
        </View>
      )}
    </Pressable>
  )
  const segment = (title, values, selected, change) => (
    <View style={{ gap: 7, alignSelf: 'stretch' }}>
      <Text style={{ fontSize: 14, color: muted, fontWeight: '600' }}>
        {title}
      </Text>
      <View
        style={{ ...line, backgroundColor: soft, borderRadius: 17, padding: 4 }}
      >
        {values.map(([key, name]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={name}
            aria-pressed={key === selected}
            accessibilityState={{ selected: key === selected }}
            onPress={() => change(key)}
            style={({ pressed }) => ({
              flex: 1,
              justifyContent: 'center',
              minHeight: 44,
              borderRadius: 14,
              backgroundColor: selected === key ? paper : 'transparent',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            {label(name, 14, key === selected, selected === key ? ink : muted)}
          </Pressable>
        ))}
      </View>
    </View>
  )
  const days = preview ? milestones[index] : garden.days || 0
  function cancel() {
    show(false)
    note('')
    light(garden.time)
    plant(garden.season)
  }
  async function save() {
    if (demo) set({ ...garden, time, season })
    else if (!(await run('scenery', { time, season }))) {
      note('풍경을 저장하지 못했어요. 다시 시도해 주세요.')
      return
    }
    note('')
    show(false)
  }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: dark ? '#212621' : cream }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 32,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 410,
            alignItems: 'center',
            gap: preview ? 12 : 19,
          }}
        >
          <View style={{ ...line, width: '100%', height: 66 }}>
            {icon('뒤로', 'back', preview ? cancel : close)}
            {label(preview ? '숲 미리보기' : '나의 숲', 18, true)}
            {icon(
              sound ? '소리 끄기' : '소리 켜기',
              sound ? 'sound' : 'muted',
              async () => {
                try {
                  await play(!sound)
                  toggle(!sound)
                  note('')
                } catch {
                  note('지금은 소리를 재생할 수 없어요.')
                }
              },
              sound,
            )}
          </View>
          <View
            style={{
              width: '100%',
              aspectRatio: preview ? 1.32 : 1,
              overflow: 'hidden',
              borderRadius: 29,
            }}
          >
            <View
              style={{
                width: '100%',
                aspectRatio: 1,
                position: 'absolute',
                bottom: preview ? '-8%' : 0,
              }}
            >
              <Scene
                data={
                  preview ? { ...garden, days, flowers: days ? 3 : 0 } : garden
                }
                time={preview ? time : garden.time}
                season={preview ? season : garden.season}
                dark={dark}
              />
            </View>
          </View>
          {!!error && label(error, 14, false, muted)}
          {preview ? (
            <>
              <View style={{ ...line, width: '100%' }}>
                {icon('이전 단계', 'back', () => seek((index + 8) % 9))}
                <View>
                  {label(names[index], 18, true)}
                  {label(
                    days ? days + '일째 모습' : '처음의 모습',
                    13,
                    false,
                    muted,
                  )}
                </View>
                {icon('다음 단계', 'next', () => seek((index + 1) % 9))}
              </View>
              {segment(
                '시간대',
                [
                  [-1, '자동'],
                  [0, '낮'],
                  [1, '노을'],
                  [2, '밤'],
                ],
                time,
                light,
              )}
              {segment(
                '계절',
                [
                  [-1, '자동'],
                  [1, '봄'],
                  [0, '여름'],
                  [2, '가을'],
                  [3, '겨울'],
                ],
                season,
                plant,
              )}
              {label('시간대와 계절만 바뀌어요.', 13, false, muted)}
              {button('이 풍경 적용하기', save, true)}
              {button('내 숲으로', cancel)}
            </>
          ) : (
            <>
              <View style={{ gap: 7, paddingTop: 9 }}>
                {label(names[stage(days)], 22, true)}
                {label(
                  demo
                    ? '체험용 숲이에요. 자유롭게 풍경을 바꿔 보세요.'
                    : garden.flowers
                      ? '누군가 남긴 고마움이 꽃으로 피었어요.'
                      : days
                        ? '함께 이야기한 날이 ' + days + '일 쌓였어요.'
                        : '첫 대화를 나누면 새싹이 돋아요.',
                  15,
                  false,
                  muted,
                )}
              </View>
              {button('숲 미리보기', () => show(true), true)}
              <Garden garden={garden} dark={dark} run={run} />
              <Sponsor demo={demo} dark={dark} />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

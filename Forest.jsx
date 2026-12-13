import { Details, Meadow } from './Decor'
import { Garden } from './Garden'
import { emptyGarden, decorate, packSize } from './forest.mjs'
import React, { useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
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
      <Meadow motion={motion} />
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
            top: 53 + ((i * 17) % 34) + '%',
            left: 6 + ((23 * i) % 91) + '%',
            backgroundColor: '#FFF3AE',
            width: 5,
            height: 5,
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
export function Forest({
  data = { days: 0, flowers: 0 },
  close,
  run,
  demo = false,
  dark = false,
}) {
  const [preview, show] = useState(false),
    [index, seek] = useState(5),
    [time, light] = useState(demo ? 0 : -1),
    [season, plant] = useState(demo ? 0 : -1)
  const [sound, toggle] = useState(false),
    [error, note] = useState(false)
  const [sample, setSample] = useState(() => ({
    ...emptyGarden(),
    days: 30,
    flowers: 3,
    time: 0,
    season: 0,
    leaves: 3,
  }))
  const garden = demo ? sample : { ...emptyGarden(), leaves: 0, ...data }
  const [notice, inform] = useState('')
  async function update(action, params) {
    if (!demo) return run(action, params)
    const next =
      action === 'trial'
        ? { ...sample, leaves: sample.leaves + packSize }
        : decorate(sample, { action, ...params }, (n) =>
            Math.floor(Math.random() * n),
          )
    setSample(next)
    return { forest: next }
  }
  const play = useBreeze()
  const current = preview
    ? { ...garden, days: milestones[index], flowers: index > 0 ? 3 : 0 }
    : garden
  const ink = dark ? '#FAF8EF' : green
  const label = (t, size = 14, bold = false, color = ink) => (
    <Text
      style={{
        fontSize: size,
        fontWeight: bold ? '700' : '400',
        color,
        textAlign: 'center',
        lineHeight: size * 1.55,
      }}
    >
      {t}
    </Text>
  )
  const btn = (name, fn, active = false, title = name) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected: active }}
      onPress={fn}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 12,
        borderRadius: 24,
        backgroundColor: active ? green : 'transparent',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {label(title, 14, true, active ? 'white' : ink)}
    </Pressable>
  )
  const row = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: dark ? '#212621' : cream }}
    >
      <ScrollView
        contentContainerStyle={{
          alignItems: 'center',
          paddingHorizontal: 18,
          paddingBottom: 28,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 430,
            gap: 8,
            alignItems: 'center',
          }}
        >
          <View style={{ ...row, height: 60 }}>
            {btn('뒤로', close, false, '‹  돌아가기')}
            {label(preview ? '숲 미리보기' : '나의 숲', 17, true)}
            {btn(
              sound ? '소리 끄기' : '소리 켜기',
              async () => {
                try {
                  await play(!sound)
                  toggle(!sound)
                  note(false)
                } catch {
                  note(true)
                }
              },
              sound,
            )}
          </View>
          {error && label('지금은 소리를 재생할 수 없어요.')}
          <View
            style={{
              width: '100%',
              maxWidth: 345,
              aspectRatio: 1,
              overflow: 'hidden',
              borderRadius: 32,
            }}
          >
            <Scene
              data={current}
              dark={dark}
              time={preview ? time : garden.time}
              season={preview ? season : garden.season}
            />
          </View>
          {preview ? (
            <View style={row}>
              {btn('이전 단계', () => seek((index + 8) % 9), false, '〈')}
              <View>
                {label(names[index], 19, true)}
                {label(
                  current.days ? current.days + '일째 모습' : '처음의 모습',
                  13,
                )}
              </View>
              {btn('다음 단계', () => seek((index + 1) % 9), false, '〉')}
            </View>
          ) : (
            <>
              <View style={row}>
                {label(names[stage(garden.days)], 18, true)}
                {btn(
                  '숲 미리보기',
                  () => {
                    plant(garden.season)
                    light(garden.time)
                    show(true)
                  },
                  false,
                )}
              </View>
              {label(
                demo
                  ? '체험용 숲 · 결제와 계정 저장 없이 꾸며 보세요.'
                  : garden.flowers
                    ? '누군가 남긴 고마움이 꽃으로 피었어요.'
                    : garden.days
                      ? '함께 이야기한 날 ' +
                        garden.days +
                        '일 · 하루 첫 대화에 잎새 1개'
                      : '첫 대화를 나누면 새싹이 돋고 잎새 1개를 받아요.',
                13,
              )}
            </>
          )}
          {preview && (
            <>
              <View
                style={{
                  ...row,
                  backgroundColor: dark ? '#374037' : '#E7ECE1',
                  borderRadius: 30,
                }}
              >
                {['아침', '노을', '밤'].map((name, i) => (
                  <React.Fragment key={i}>
                    {btn(name, () => light(i), time === i)}
                  </React.Fragment>
                ))}
              </View>
              <View style={row}>
                {['봄', '여름', '가을', '겨울'].map((name, i) => (
                  <React.Fragment key={i}>
                    {btn(
                      name,
                      () => plant([1, 0, 2, 3][i]),
                      season === [1, 0, 2, 3][i],
                    )}
                  </React.Fragment>
                ))}
              </View>
              {btn(
                '이 풍경 적용하기',
                async () => {
                  if (await update('scenery', { time, season })) {
                    show(false)
                    inform('')
                  } else inform('저장에 실패했어요.')
                },
                true,
              )}
              {btn('자동 시간 · 계절', () => {
                light(-1)
                plant(-1)
              })}
              {label('성장 일수와 예시 꽃은 저장되지 않아요.', 12)}
              {btn('내 숲으로', () => {
                show(false)
                inform('')
                light(-1)
                plant(-1)
              })}
            </>
          )}
          {!!notice && label(notice, 13)}
          {!preview && (
            <Garden garden={garden} dark={dark} demo={demo} run={update} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

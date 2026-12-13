import React, { useEffect, useState } from 'react'
import { AccessibilityInfo, View } from 'react-native'
import { Svg, Path, Circle, G, Ellipse } from './shapes'

function ease(t, a, b) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
const letters = [
  'M63 24C43 24 42 54 61 54C80 54 82 24 63 24Z',
  'M99 23C79 23 78 53 97 53C116 53 118 23 99 23Z',
  'M125 10Q123 32 123 53M144 24Q135 33 123 39M130 36Q139 52 146 52',
]

export function Mark({ width, dark, t = 1, sprout = false }) {
  const ink = dark ? '#F6EFE3' : '#445C43',
    gold = '#E8B26E'
  const carry = ease(t, 0.07, 0.31),
    lower = ease(t, 0.28, 0.49),
    release = ease(t, 0.49, 0.58)
  const back = ease(t, 0.55, 0.93),
    bow = lower - ease(t, 0.52, 0.7)
  const x = 68 + 75 * carry - 121 * back
  const y =
    27 + 6 * bow - 2 * Math.sin(carry * Math.PI) - 3 * Math.sin(back * Math.PI)
  const reach = ease(t, 0.57, 0.68)
  const handX = x + 20 + 5 * lower - 14 * release + 8 * reach
  const handY =
    27 +
    28 * lower -
    32 * reach -
    2 * Math.sin(carry * Math.PI) -
    3 * Math.sin(back * Math.PI)
  // The palm supports the dot until it slips sideways. Only the last 3 units are free.
  const dotX = 88 + 75 * carry + 5 * lower + 2 * release
  const dotY = 18 + 28 * lower + 3 * release - 2 * Math.sin(carry * Math.PI)
  const press = ease(t, 0.54, 0.58) - ease(t, 0.58, 0.68)
  const lean = 3 * (carry - back) + 4 * bow
  return (
    <View
      accessible
      accessibilityLabel="took."
      style={{ alignSelf: 'center', width, height: (width * 66) / 184 }}
    >
      <Svg width={width} height={(width * 66) / 184} viewBox="0 0 184 66">
        {letters.map((d, i) => {
          const start = [0.83, 0.75, 0.66][i],
            reveal = ease(t, start, start + 0.16)
          return (
            <Path
              key={i}
              d={d}
              opacity={reveal}
              transform={'translate(0 ' + 5 * (1 - reveal) + ')'}
              stroke={ink}
              strokeWidth={8.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )
        })}
        <G
          fill="none"
          stroke={ink}
          strokeWidth={7.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Path
            d={`M${x} ${y} C${x - 13} ${y + 17 - 5 * bow} ${x - 10} 54 ${x} 54 C${x + 11} 54 ${x + 11} ${y + 13} ${x} ${y}`}
          />
          <Path
            d={`M${x - 17} ${y - 5 - 4 * bow} Q${x - 11} ${y - 7 - 3 * bow} ${x} ${y} C${x + 8} ${y + 2} ${handX - 8} ${handY + 5} ${handX} ${handY}`}
          />
        </G>
        <Circle cx={x + 1 + lean} cy={y - 13} r={7.4} fill={gold} />
        {sprout && (
          <G transform={'translate(170 47) scale(' + ease(t, 0.7, 1) + ')'}>
            <Path
              d="M0 0 Q-4 -14 2 -20"
              stroke={ink}
              strokeWidth={2.1}
              fill="none"
            />
            <Path d="M0 -10Q-11 -10 -11 -21Q-1 -20 0 -10" fill="#638657" />
            <Path d="M0 -16Q0 -28 10 -29Q11 -18 0 -16" fill="#A4BD72" />
          </G>
        )}
        <Ellipse
          cx={dotX}
          cy={dotY + press * 0.5}
          rx={5.6 + press * 0.8}
          ry={5.6 - press * 0.6}
          fill={gold}
        />
      </Svg>
    </View>
  )
}

export function Intro({ dark, replay }) {
  const [t, frame] = useState(0)
  useEffect(() => {
    let live = true,
      id
    function run(reduced) {
      if (!live) return
      cancelAnimationFrame(id)
      if (reduced) {
        frame(1)
        return
      }
      let start
      function tick(now) {
        if (!live) return
        start ??= now
        const progress = Math.min(1, (now - start) / 1620)
        frame(progress)
        if (progress < 1) id = requestAnimationFrame(tick)
      }
      id = requestAnimationFrame(tick)
    }
    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(false))
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', run)
    return () => {
      live = false
      cancelAnimationFrame(id)
      sub.remove()
    }
  }, [replay])
  return (
    <View pointerEvents="none" style={{ alignSelf: 'center' }}>
      <Mark sprout width={178} dark={dark} t={t} />
    </View>
  )
}

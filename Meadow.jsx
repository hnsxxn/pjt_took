import React, { memo, useEffect, useState } from 'react'
import { AccessibilityInfo, AppState, Image, View } from 'react-native'
import { Svg, Path } from './shapes'
import patches from './grass'

// Match the hill in tools/paint.py. Each leaf has a fixed root, a soft
// middle and a tip that follows a travelling gust, with more lift nearby.
function seedField() {
  let seed = 734
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const rows = Array.from({ length: 12 }, () => [])
  for (let i = 0; i < 1550; i++) {
    const x = Math.round(rand() * 1640 - 20)
    const ridge = 1200 + 65 * Math.cos((x - 80) / 243) + 0.045 * (x - 800)
    const z = rand()
    const y = Math.round(ridge + z * (1650 - ridge))
    const height = (24 + rand() * 45) * (0.65 + z * 0.91)
    rows[Math.floor(z * 3) * 4 + Math.floor(rand() * 4)].push({
      x,
      y,
      height,
      width: 3.6 + rand() * 5.3,
      lean: rand() * 0.4 - 0.08,
      offset: x * 0.0049 + y * 0.003 + rand() * 0.35,
      flex: 0.58 + rand() * 0.46,
    })
  }
  return rows
}
const field = seedField()
const tones = [
  ['#416B42', '#8BAC53', '#BDCF6A', '#F9ED9C'],
  ['#825D45', '#BC864E', '#E0AC62', '#F8CE85'],
  ['#1F3646', '#38596A', '#57797A', '#A0BEB4'],
]
const round = (v) => Math.round(v * 2) / 2
function sweep(leaves, t) {
  let d = ''
  for (const { x, y, height: h, width: w, lean, offset: p, flex } of leaves) {
    const wind =
      0.49 * Math.sin(t * 1.72 - p) +
      0.17 * Math.sin(t * 2.68 - p * 1.63) +
      0.083 * Math.cos(t * 3.5 - p * 2.3)
    const bend = lean + flex * wind
    const tx = round(x + h * bend),
      ty = round(y - h * (1 - 0.32 * bend * bend))
    const mid = x + h * (0.13 * lean + 0.25 * bend),
      my = round(y - h * 0.58)
    d +=
      'M' +
      x +
      ' ' +
      y +
      'Q' +
      round(mid - w * 0.42) +
      ' ' +
      my +
      ' ' +
      tx +
      ' ' +
      ty +
      'Q' +
      round(mid + w * 0.52) +
      ' ' +
      my +
      ' ' +
      round(x + w) +
      ' ' +
      y +
      'Z'
  }
  return d
}
const still = field.map((blades) => sweep(blades, 0))
const Grass = memo(function Grass({ period }) {
  const [paths, draw] = useState(still)
  useEffect(() => {
    let live = true,
      reduced = true,
      visible = AppState.currentState !== 'background',
      id,
      last = 0
    const tick = (now) => {
      if (!live || !visible || reduced) return
      if (now - last >= 1000 / 24 - 1) {
        last = now
        draw(field.map((b) => sweep(b, now * 0.001)))
      }
      id = requestAnimationFrame(tick)
    }
    function refresh() {
      cancelAnimationFrame(id)
      if (!live) return
      if (reduced) draw(still)
      else if (visible) id = requestAnimationFrame(tick)
    }
    const set = (v) => {
      reduced = v
      refresh()
    }
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      set,
    )
    const state = AppState.addEventListener('change', (v) => {
      visible = v === 'active'
      refresh()
    })
    AccessibilityInfo.isReduceMotionEnabled().then(set, () => set(false))
    return () => {
      live = false
      cancelAnimationFrame(id)
      motion.remove()
      state.remove()
    }
  }, [])
  return (
    <View
      style={{ position: 'absolute', width: '100%', height: '36%', bottom: 0 }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 1024 1600 576"
        preserveAspectRatio="none"
      >
        {paths.map((d, i) => (
          <Path
            key={i}
            d={d}
            fill={tones[period][i % 4]}
            opacity={0.65 + Math.floor(i / 4) * 0.085}
          />
        ))}
      </Svg>
    </View>
  )
})
export const Meadow = memo(function Meadow({ period }) {
  const pct = (v) => v / 16 + '%'
  return (
    <>
      <View
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          opacity: [0.58, 0.4, 0.15][period],
        }}
      >
        {patches.map(([source, x, y, w, h], i) => (
          <Image
            accessible={false}
            key={i}
            source={source}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              left: pct(x),
              top: pct(y),
              width: pct(w),
              height: pct(h),
            }}
          />
        ))}
      </View>
      <Grass period={period} />
    </>
  )
})

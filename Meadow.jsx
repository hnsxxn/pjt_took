import React, { useEffect, useMemo, useRef } from 'react'
import {
  Animated,
  AccessibilityInfo,
  Easing,
  Platform,
  View,
} from 'react-native'
import patches from './grass'
const steps = Array.from({ length: 49 }, (_, i) => i / 48)
export function Meadow({ period }) {
  const phase = useRef(new Animated.Value(0)).current
  useEffect(() => {
    let live = true
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration: 12600,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }),
    )
    function set(reduced) {
      if (!live) return
      loop.stop()
      loop.reset()
      phase.setValue(0)
      if (!reduced) loop.start()
    }
    AccessibilityInfo.isReduceMotionEnabled().then(set)
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set)
    return () => {
      live = false
      loop.stop()
      sub.remove()
    }
  }, [phase])
  const blades = useMemo(
    () =>
      patches.map(([source, x, y, w, h], i) => {
        const depth = Math.floor(i / 7)
        const offset = (x / 1600) * 5.2 + depth * 0.52
        const skewX = phase.interpolate({
          inputRange: steps,
          outputRange: steps.map((t) => {
            const a = t * 2 * Math.PI
            const wind =
              Math.sin(2 * a - offset) +
              0.38 * Math.sin(3 * a - 1.56 * offset) +
              0.18 * Math.cos(5 * a + depth)
            return wind * (0.68 + depth * 0.46) + 'deg'
          }),
        })
        const pct = (v) => v / 16 + '%'
        return (
          <Animated.Image
            key={i}
            resizeMode="stretch"
            source={source}
            style={{
              position: 'absolute',
              left: pct(x),
              top: pct(y),
              width: pct(w),
              height: pct(h),
              transformOrigin: '50% 82%',
              transform: [{ skewX }],
            }}
          />
        )
      }),
    [phase],
  )
  return (
    <View
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: [1, 0.69, 0.23][period],
      }}
    >
      {blades}
    </View>
  )
}

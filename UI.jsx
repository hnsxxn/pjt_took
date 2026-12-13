import React from 'react'
import {
  Text as NativeText,
  TextInput as Input,
  Platform,
  StyleSheet,
} from 'react-native'
import { Svg, Path } from './shapes'
function type(style) {
  const { fontWeight = '400', fontSize = 15 } = StyleSheet.flatten(style) || {}
  const strong = Number(fontWeight) >= 600 || fontWeight === 'bold'
  return [
    { letterSpacing: -fontSize * 0.021, includeFontPadding: false },
    style,
    Platform.OS === 'web'
      ? { fontFamily: 'Took, sans-serif', fontWeight: strong ? '600' : '400' }
      : {
          fontFamily: strong ? 'TookSemi' : 'TookRegular',
          fontWeight: 'normal',
        },
  ]
}
export const Text = ({ style, ...props }) => (
  <NativeText {...props} style={type(style)} />
)
export const TextInput = ({ style, ...props }) => (
  <Input {...props} style={type(style)} />
)
const icons = {
  up: 'M12 20V6M5.5 12.5 12 6l6.5 6.5',
  back: 'M15.5 5L8.5 12l7 7',
  next: 'M8.5 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7',
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q5 6 0 12',
  muted: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  leaf: 'M5 18C1 6 14 7 19 3c2 11-3 18-12 15M4 21l10-11',
}
export function Glyph({ name, color = '#415943', size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={icons[name]}
        fill="none"
        stroke={color}
        strokeWidth={name === 'up' ? 2 : 1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

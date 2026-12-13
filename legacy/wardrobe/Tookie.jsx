import React from 'react'
import { Svg, Path, Circle, Ellipse, G } from '../../shapes'
const leaf = '#496147',
  ink = '#513a32',
  cream = '#fff4da',
  rose = '#b95943'
function Star({ x, y, r = 1, color = cream }) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${r})`}
      d="M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8"
      fill={color}
    />
  )
}
function Scenery({ sky }) {
  const night = sky === 'moon',
    pink = sky === 'sunset',
    out = sky === 'forest'
  const colors = night
    ? ['#34445e', '#485776', '#5d6a82', '#9093a1']
    : pink
      ? ['#f6d6bd', '#e7ab88', '#d48e76', '#f1bf98']
      : out
        ? ['#dfebd8', '#c2d7ad', '#92b596', '#c3d7ac']
        : ['#f6eedf', '#ede3d1', '#dedbc0', '#efe4cc']
  return (
    <G>
      <Path fill={colors[0]} d="M0 0H340V200H0Z" />
      {night ? (
        <Path d="M259 22A22 22 0 1 0 282 51Q249 55 259 22" fill="#ffdf96" />
      ) : (
        <Circle
          cx="267"
          cy="49"
          r={pink ? 28 : 21}
          fill={pink ? '#fff3cd' : '#ffffffa0'}
        />
      )}
      {night ? (
        [
          [34, 61],
          [91, 31],
          [219, 55],
          [303, 82],
          [133, 72],
          [250, 93],
          [311, 27],
          [62, 100],
        ].map(([x, y], i) => (
          <Star key={i} x={x} y={y} r={i % 2 ? 0.46 : 0.8} />
        ))
      ) : (
        <Path
          d="M22 54Q22 44 36 44C41 21 69 24 73 41Q94 40 97 54ZM223 77Q229 67 243 68Q259 50 273 69Q288 68 292 77Z"
          fill="#ffffff9c"
        />
      )}
      <Path d="M0 96Q56 86 128 123T340 87V200H0Z" fill={colors[1]} />
      <Path d="M0 113Q89 158 189 129T340 113V200H0Z" fill={colors[2]} />
      <Path d="M0 156Q95 137 187 147T340 143V200H0Z" fill={colors[3]} />
      {[29, 60, 298, 316].map((x, i) => (
        <G
          key={x}
          transform={`translate(${x} ${154 + (i % 2) * 7}) scale(${out ? 1.2 : 0.68})`}
        >
          <Path
            d="M0 0Q-8 -37 -25 -35Q-34 -27 -5 -8Q-20 -69 -4 -65Q5 -64 0 -19Q11 -50 20 -41Q29 -31 0 0"
            fill={night ? '#505d71' : pink ? '#ba765f' : '#819878'}
          />
          <Circle cx="-4" cy="-65" r="4" fill="#efb25f" />
        </G>
      ))}
      <Ellipse cx="170" cy="173" rx="65" ry="7" fill="#503f3020" />
    </G>
  )
}
function Head({ id }) {
  if (id === 'sprout')
    return (
      <G>
        <Path
          d="M169 56Q174 44 166 35"
          stroke={leaf}
          strokeWidth="3"
          fill="none"
        />
        <Path d="M170 43Q147 43 148 25Q169 24 170 43" fill="#6d934f" />
        <Path d="M170 48Q171 27 192 32Q187 49 170 48" fill="#89ad62" />
      </G>
    )
  if (id === 'hat')
    return (
      <G>
        <Circle cx="165" cy="41" r="9" fill="#e5a17c" />
        <Path d="M142 69Q145 43 167 44Q190 42 197 67" fill={rose} />
        <Path
          d="M142 68Q169 62 197 66"
          stroke="#d77858"
          strokeWidth="11"
          strokeLinecap="round"
        />
      </G>
    )
  if (id === 'cap')
    return (
      <G>
        <Path
          d="M142 71Q163 6 212 66Q192 54 194 72Q173 53 142 71"
          fill="#485979"
        />
        <Circle cx="211" cy="67" r="8" fill={cream} />
        <Star x={170} y={52} r={0.7} />
      </G>
    )
  if (id === 'phones')
    return (
      <G>
        <Path
          d="M140 81V73C140 37 200 37 200 73V81"
          stroke="#46594c"
          strokeWidth="6"
          fill="none"
        />
        {[140, 200].map((x) => (
          <Ellipse
            key={x}
            cx={x}
            cy="81"
            rx="9"
            ry="14"
            fill="#75936a"
            stroke="#405b48"
            strokeWidth="3"
          />
        ))}
      </G>
    )
  if (id === 'beret')
    return (
      <G transform="rotate(-14 170 57)">
        <Path
          d="M167 46L165 38"
          stroke="#914650"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Ellipse cx="170" cy="55" rx="32" ry="13" fill="#c57370" />
        <Path
          d="M148 62H192"
          stroke="#a35856"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </G>
    )
  return null
}
function Neck({ id }) {
  if (id === 'scarf')
    return (
      <G>
        <Path
          d="M184 109Q205 125 226 120L224 132Q202 139 181 116"
          fill="#ce7256"
        />
        <Path
          d="M151 105Q169 114 190 105"
          stroke={rose}
          strokeWidth="13"
          strokeLinecap="round"
          fill="none"
        />
      </G>
    )
  if (id === 'bag')
    return (
      <G>
        <Path
          d="M146 102L190 148L201 105"
          fill="none"
          stroke="#be8554"
          strokeWidth="4"
        />
        <Path
          d="M177 134H211V159Q195 164 177 159Z"
          fill={cream}
          stroke="#b08b62"
          strokeWidth="2"
        />
        <Path
          d="M178 136L194 148L210 136"
          stroke="#b08b62"
          strokeWidth="2"
          fill="none"
        />
        <Circle cx="194" cy="148" r="3" fill="#c77c49" />
      </G>
    )
  if (id === 'bow')
    return (
      <G>
        <Path
          d="M170 110Q144 88 149 111T170 110Q193 89 191 110T170 110"
          fill="#ad5366"
        />
        <Circle cx="170" cy="110" r="6" fill="#f2a498" />
      </G>
    )
  if (id === 'flower')
    return (
      <G>
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <Ellipse
            key={d}
            cx="182"
            cy="102"
            rx="4"
            ry="6"
            transform={`rotate(${d} 182 110)`}
            fill="#fffbdb"
          />
        ))}
        <Circle cx="182" cy="110" r="5" fill="#f4a13a" />
      </G>
    )
  return null
}
export function Tookie({ wear = {}, size = 320, mini = false }) {
  const sleepy = wear.head === 'cap'
  return (
    <Svg
      width={size}
      height={mini ? size : (size * 200) / 340}
      viewBox={mini ? '90 17 160 160' : '0 0 340 200'}
    >
      {!mini && <Scenery sky={wear.sky} />}
      <G>
        <Path
          d="M170 111C145 137 148 163 168 163C192 163 194 137 170 111"
          fill="none"
          stroke={leaf}
          strokeWidth="16"
          strokeLinejoin="round"
        />
        <Path
          d="M111 99C137 84 151 139 229 95"
          fill="none"
          stroke={leaf}
          strokeWidth="18"
          strokeLinecap="round"
        />
        <Circle cx="170" cy="78" r="27" fill="#f2b766" />
        {[161, 179].map((x) =>
          sleepy ? (
            <Path
              key={x}
              d={`M${x - 4} 78q4 6 8 0`}
              fill="none"
              stroke={ink}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          ) : (
            <Circle key={x} cx={x} cy="78" r="2.5" fill={ink} />
          ),
        )}
        <Path
          d="M165 85Q170 90 175 85"
          fill="none"
          stroke={ink}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {[153, 187].map((x) => (
          <Ellipse key={x} cx={x} cy="84" rx="4" ry="2.7" fill="#e98f60" />
        ))}
        <Head id={wear.head} />
        <Neck id={wear.neck} />
        {wear.head === 'phones' && (
          <Path
            d="M215 55v-14l13-3v12m-13 5a4 3 0 1 1-1-2m14-3a4 3 0 1 1-1-2"
            stroke={leaf}
            strokeWidth="2.5"
            fill="none"
          />
        )}
      </G>
    </Svg>
  )
}

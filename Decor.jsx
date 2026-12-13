import React from 'react'
import { View, Animated } from 'react-native'
import { Svg, Path, Circle, Ellipse, G } from './shapes'

const face = (
  <G fill="#382D27">
    <Circle cx={39} cy={55} r={2.6} />
    <Circle cx={61} cy={55} r={2.6} />
    <Path d="M47 58Q50 56 53 58L50 61Z" />
    <Path
      d="M44 62Q47 65 50 61Q53 65 56 62"
      fill="none"
      stroke="#573D32"
      strokeWidth={1.4}
    />
  </G>
)
export function Icon({ id, size = '100%' }) {
  const animal = ['rabbit', 'cat', 'fox'].includes(id)
  const color =
    id === 'rabbit' ? '#FFFAE9' : id === 'fox' ? '#D86B30' : '#776058'
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {animal && (
        <G>
          <Ellipse
            cx={50}
            cy={90}
            rx={36}
            ry={5}
            fill="#3E4936"
            opacity={0.22}
          />
          {id !== 'rabbit' && (
            <Path
              d="M60 78Q78 84 84 56Q104 39 93 75Q88 96 56 87Z"
              fill={color}
            />
          )}
          {id === 'fox' && (
            <Path d="M84 58Q90 43 97 47L94 63Z" fill="#FFF1CA" />
          )}
          <Ellipse cx={50} cy={72} rx={20} ry={20} fill={color} />
          <Ellipse cx={50} cy={78} rx={13} ry={12} fill="#FFF0D6" />
          {id === 'rabbit' ? (
            <G>
              {[35, 65].map((x) => (
                <G key={x} transform={'rotate(' + (x - 50) + ' ' + x + ' 37)'}>
                  <Ellipse cx={x} cy={25} rx={9} ry={24} fill={color} />
                  <Ellipse cx={x} cy={24} rx={4} ry={16} fill="#E8AE9B" />
                </G>
              ))}
            </G>
          ) : (
            <Path d="M23 48L21 15L45 33H56L80 15L77 49Z" fill={color} />
          )}
          <Ellipse cx={50} cy={51} rx={29} ry={22} fill={color} />
          {id === 'fox' && (
            <Path
              d="M19 49Q40 47 50 60Q60 47 81 49Q71 73 50 74Q29 73 19 49"
              fill="#FFE8C4"
            />
          )}
          {id === 'cat' && (
            <Path
              d="M42 30L45 42L50 32L55 42L59 30M28 57L8 54M29 62L10 66M71 57L92 54M71 62L90 66"
              stroke="#423B34"
              strokeWidth={3}
              fill="none"
            />
          )}
          {id === 'cat' && (
            <Ellipse cx={50} cy={56} rx={19} ry={11} fill="#E9C9A9" />
          )}
          {face}
          {[31, 69].map((x) => (
            <Ellipse key={x} cx={x} cy={61} rx={4} ry={2.4} fill="#E99F86" />
          ))}
        </G>
      )}
      {id === 'tent' && (
        <G>
          <Path d="M5 82L34 20L69 24L98 82Z" fill="#B96439" />
          <Path d="M5 82L34 20L67 82Z" fill="#FFCE7C" />
          <Path d="M18 82L34 44L52 82Z" fill="#76422D" />
          <Path d="M26 83L34 59L45 83" fill="#FFE8AD" />
          <Path
            d="M34 20V5L55 11L34 16"
            fill="#E5634D"
            stroke="#775038"
            strokeWidth={2}
          />
        </G>
      )}
      {id === 'mushrooms' &&
        [
          [34, 74, 1],
          [74, 85, 0.72],
          [13, 93, 0.5],
        ].map(([x, y, s]) => (
          <G
            key={x}
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
          >
            <Ellipse cx={0} cy={-15} rx={12} ry={23} fill="#FFF0CD" />
            <Path
              d="M-31 -23Q-13 -84 20 -50Q43 -20 22 -20Q-18 -14 -31 -23"
              fill="#D95C40"
            />
            <Circle cx={-5} cy={-45} r={6} fill="#FFF2CB" />
            <Circle cx={16} cy={-33} r={4} fill="#FFF2CB" />
            <Circle cx={-17} cy={-30} r={3} fill="#FFF2CB" />
          </G>
        ))}
      {id === 'ribbon' && (
        <G>
          <Path
            d="M48 42L20 84L38 80L44 96L52 45L62 94L69 80L86 86L53 42"
            fill="#B1433B"
          />
          <Path
            d="M50 40Q-2 -12 6 52Q10 79 50 43Q93 81 95 42Q96 -8 50 40"
            fill="#ED8466"
          />
          <Circle cx={50} cy={42} r={11} fill="#FFD089" />
        </G>
      )}
      {['lights', 'stars'].includes(id) && (
        <G>
          <Path
            d="M6 25 Q50 70 94 25"
            fill="none"
            stroke="#816340"
            strokeWidth={2}
          />
          {[11, 30, 50, 70, 89].map((x, i) => {
            const y = 48 - (x - 50) ** 2 / 88
            return id === 'lights' ? (
              <G key={i}>
                <Circle cx={x} cy={y} r={11} fill="#FFE982" opacity={0.45} />
                <Circle
                  cx={x}
                  cy={y}
                  r={5.5}
                  fill="#FFF8A2"
                  stroke="#E8A340"
                  strokeWidth={1.5}
                />
              </G>
            ) : (
              <G key={i}>
                <Path
                  d={'M' + x + ' ' + y + 'v17'}
                  stroke="#A17640"
                  strokeWidth={1.5}
                />
                <Path
                  transform={'translate(' + x + ' ' + (y + 20) + ')'}
                  d="M0 -11L3 -3L10 0L3 3L0 11L-3 3L-10 0L-3 -3Z"
                  fill="#FFDA70"
                  stroke="#CB8335"
                />
              </G>
            )
          })}
        </G>
      )}
      {id === 'cabin' && (
        <G>
          <Path d="M14 48L50 14L86 48V87H14Z" fill="#DF9954" />
          <Path d="M4 50L50 6L96 50H82L50 22L18 50Z" fill="#8A4231" />
          <Path d="M26 86V56H46V86" fill="#743F27" />
          <Path d="M54 54H74V74H54Z" fill="#FFED94" />
        </G>
      )}
      {id === 'box' && (
        <G>
          <Path d="M12 41H88V91H12Z" fill="#C17843" />
          <Path d="M7 23H93V47H7Z" fill="#EBB76A" />
          <Path d="M44 23H56V91H44Z" fill="#FFE4A6" />
          <Path
            d="M50 23Q18 26 22 2Q45 2 50 23Q56 2 79 2Q80 26 50 23"
            fill="#698654"
          />
        </G>
      )}
    </Svg>
  )
}
export function Details({ wear = {}, n, motion }) {
  const pos = (x, y, w) => ({
    position: 'absolute',
    left: x + '%',
    top: y + '%',
    width: w + '%',
    height: w + '%',
  })
  const w =
    wear.tree === 'ribbon'
      ? n < 3
        ? 7
        : n < 5
          ? 10
          : 14
      : n < 3
        ? 15
        : n === 3
          ? 19
          : n === 4
            ? 26
            : 35
  return (
    <>
      {wear.land && wear.land !== 'cabin' && (
        <View style={pos(66, 58, 25)}>
          <Icon id={wear.land} />
        </View>
      )}
      {wear.tree && (
        <Animated.View
          style={{
            ...pos(
              50 - w / 2,
              [66, 63, 61, 58, 51, 40, 40, 39, 37][n] - w / 2,
              w,
            ),
            transform: [{ rotate: motion('-2deg', '2deg') }],
          }}
        >
          <Icon id={wear.tree} />
        </Animated.View>
      )}
      {wear.animal && (
        <Animated.View
          style={{
            ...pos(19, 64, 19),
            transform: [{ scaleY: motion(0.98, 1.02) }],
          }}
        >
          <Icon id={wear.animal} />
        </Animated.View>
      )}
    </>
  )
}
export function Meadow({ motion }) {
  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: '-2%',
        left: '-4%',
        width: '108%',
        height: '20%',
        transform: [
          { skewX: motion('-5deg', '7deg') },
          { translateX: motion(-2, 2) },
        ],
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 80"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 61 }, (_, i) => {
          const x = i * 7,
            y = 30 + ((i * 19) % 43)
          return (
            <G key={i} opacity={0.76}>
              <Path
                d={
                  'M' + x + ' 82q-1 -13 -9 ' + (y - 82) + 'q11 15 9 ' + (82 - y)
                }
                fill={i % 2 ? '#7D964D' : '#466B48'}
              />
              {i % 4 === 0 && (
                <Ellipse
                  cx={x - 9}
                  cy={y}
                  rx={2.7}
                  ry={3.2}
                  fill={i % 3 ? '#FFF3CC' : '#EFB056'}
                />
              )}
            </G>
          )
        })}
      </Svg>
    </Animated.View>
  )
}

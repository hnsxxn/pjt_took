import React from 'react'
import { Pressable, View } from 'react-native'
import { categories } from './forest.mjs'
import { Text } from './UI'
import { Icon } from './Decor'
export function Garden({ garden, run, dark }) {
  if (!garden.owned.length) return null
  return (
    <View style={{ width: '100%', gap: 12 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: '600',
          color: dark ? '#FAF8EF' : '#38513D',
        }}
      >
        내 장식
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {categories.flatMap(({ slot, items }) =>
          Object.entries(items)
            .filter(([id]) => garden.owned.includes(id))
            .map(([id, name]) => {
              const on = garden.wear[slot] === id
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={name}
                  accessibilityState={{ selected: on }}
                  onPress={() => run('place', { slot, item: on ? null : id })}
                  style={{
                    backgroundColor: on ? '#DCEAD5' : '#FFF',
                    borderRadius: 18,
                    padding: 10,
                    alignItems: 'center',
                    minWidth: 88,
                  }}
                >
                  <Icon id={id} size={42} />
                  <Text style={{ fontSize: 13, color: '#38513D' }}>{name}</Text>
                </Pressable>
              )
            }),
        )}
      </View>
    </View>
  )
}

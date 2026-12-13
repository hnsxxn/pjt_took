import React from 'react'
import { Linking, Pressable, View } from 'react-native'
import { Text, Glyph } from './UI'
import campaign from './sponsor.json'

// A single bundled sponsorship. No remote scripts, identifiers or tracking.
export function Sponsor({ demo, dark }) {
  const [failed, fail] = React.useState(false)
  const sample = demo && !campaign.enabled
  if (
    !sample &&
    (!campaign.enabled ||
      !campaign.label ||
      !campaign.title ||
      !/^https:\/\//.test(campaign.url) ||
      !(
        Date.parse(campaign.starts) <= Date.now() &&
        Date.now() < Date.parse(campaign.ends)
      ))
  )
    return null
  const ink = dark ? '#E5EADD' : '#455848'
  const Card = sample ? View : Pressable
  return (
    <Card
      {...(sample
        ? {}
        : {
            accessibilityRole: 'link',
            onPress: () =>
              Linking.openURL(campaign.url).catch(() => fail(true)),
          })}
      style={{
        alignSelf: 'stretch',
        minHeight: 62,
        marginTop: 8,
        padding: 14,
        borderRadius: 16,
        backgroundColor: dark ? '#30382F' : '#ECEEE8',
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: ink,
          borderWidth: 1,
          borderColor: dark ? '#81907A' : '#BBC6B6',
          borderRadius: 6,
          paddingHorizontal: 6,
          paddingVertical: 3,
        }}
      >
        {sample ? '광고 예시' : '광고'}
      </Text>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontSize: 12, color: ink }}>
          {sample ? '가상 캠페인' : campaign.label}
        </Text>
        <Text style={{ fontSize: 14, fontWeight: '600', color: ink }}>
          {sample
            ? '동네 책방에서 만나는 저녁 낭독회'
            : failed
              ? '링크를 열 수 없어요.'
              : campaign.title}
        </Text>
      </View>
      {!sample && <Glyph name="next" size={18} color={ink} />}
    </Card>
  )
}

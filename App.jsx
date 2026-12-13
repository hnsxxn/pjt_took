import { useType } from './Type'
import { Text, Glyph, TextInput } from './UI'
import { Forest, Scene, Drop } from './Forest'
import Welcome from './Welcome'
import { Mark } from './Logo'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
  Modal,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { read, save, endpoint } from './session'

const rules =
  '만 19세 이상 비공개 테스트입니다. 연락처 공유, 광고, 욕설과 성적 유도는 금지돼요. 실제 본인 인증은 제공되지 않으며 신고는 실시간 처리되지 않아요.'
const privacy =
  '자동 로그인 선택 시 이 기기에 인증키를 저장해요. 서버에 아이디와 비밀번호 해시, 동의 시각, 대화, 숲 성장 일수와 마지막 성장일, 꽃 수, 풍경 설정과 기존 장식의 배치 정보를 저장해요. 종료한 대화는 24시간 후, 신고한 문장과 사유는 7일 후 삭제해요. 탈퇴 시 계정·숲 정보와 이전 옷장 기록, 인증키와 본인의 일반 메시지를 삭제해요. 민감한 정보는 입력하지 마세요.'
const row = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
}
async function post(key, action, params = {}) {
  const ctrl = new AbortController(),
    timer = setTimeout(() => ctrl.abort(), 10000)
  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: key },
      body: JSON.stringify({ action, ...params }),
      signal: ctrl.signal,
    })
    if (!result.ok) throw Error()
    return await result.json()
  } finally {
    clearTimeout(timer)
  }
}
export default function App() {
  const [token, enter] = useState(null)
  const loaded = useType()
  if (!loaded) return null
  return (
    <SafeAreaProvider>
      {token ? (
        <Took token={token} exit={() => enter('')} />
      ) : (
        <Welcome
          initial={token === null ? 'splash' : 'login'}
          enter={enter}
          post={post}
          rules={rules}
          privacy={privacy}
        />
      )}
    </SafeAreaProvider>
  )
}
function Took({ token, exit }) {
  const [focused, focus] = useState(false)

  const [dark, theme] = useState(false),
    [s, set] = useState({}),
    [draft, write] = useState(''),
    [panel, show] = useState(''),
    [error, notify] = useState(''),
    [reason, explain] = useState(''),
    [sending, setSending] = useState(false),
    [extended, extend] = useState(0)
  const active = useRef(false),
    seq = useRef(0),
    poll = useRef(false),
    pending = useRef(null),
    log = useRef(),
    last = useRef({}),
    mid = useRef(),
    timer = useRef()
  const bg = dark ? '#212621' : '#F8F7F3',
    ink = dark ? '#F6EFE3' : '#30382F',
    paper = dark ? '#30382F' : '#FFFFFF',
    sub = dark ? '#DDE6D7' : '#687169',
    accent = '#536C52'
  const chat = !!s.room,
    w = s.wait
  function note(t) {
    notify(t)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => notify(''), 3500)
  }
  async function run(action, params = {}) {
    const check = action === 'state'
    if (active.current || (check && poll.current)) return
    if (check) poll.current = true
    else {
      active.current = true
      seq.current++
    }
    const id = seq.current
    try {
      let data = await post(token, action, {
        room: last.current.room,
        ...params,
      })
      if (id !== seq.current) return
      if (data.expired) {
        if ((await read()) === token) await save('')
        exit()
        return
      }
      if (data.error) {
        note(data.error)
        return
      }
      if (
        action === 'send' ||
        (check &&
          pending.current &&
          (data.wait ||
            data.room !== pending.current.room ||
            data.messages?.some((m) => m.clientKey === pending.current.k)))
      ) {
        const sent = pending.current?.body
        pending.current = null
        write((text) => (text === sent ? '' : text))
      }
      if (last.current.wait && !data.wait && !data.room && action === 'state') {
        write(last.current.wait.body)
        note('대기가 끝나 첫 문장을 돌려놓았어요.')
      }
      if (action === 'report') note('신고를 접수했어요.')
      if (last.current.room !== data.room) {
        if (last.current.room && !data.expired)
          note(
            data.forest?.flowers > last.current.forest?.flowers
              ? '숲에 고마움이 담긴 꽃이 피었어요.'
              : params.gift
                ? '고마운 마음을 전했어요.'
                : '대화가 끝났어요.',
          )
        show('')
        write('')
      }
      if (!data.wait) extend(0)
      last.current = data
      set(data)
      return data
    } catch {
      note('연결을 확인하고 다시 시도해 주세요.')
    } finally {
      if (check) poll.current = false
      else active.current = false
    }
  }
  useEffect(() => {
    run('state')
    const t = setInterval(() => {
      let x = last.current
      if (x.room || x.wait || x.agreed === undefined) run('state')
    }, 1000)
    return () => {
      clearInterval(t)
      clearTimeout(timer.current)
    }
  }, [])
  function send() {
    if (!draft.trim()) return note('한 글자 이상 적어 주세요.')
    if (active.current || sending) return
    if (pending.current?.body !== draft || pending.current?.room !== s.room) {
      pending.current = {
        body: draft,
        k: Date.now() + '-' + Math.random(),
        room: s.room,
      }
    }
    setSending(true)
    run('send', pending.current).finally(() => setSending(false))
  }
  async function editFirst() {
    const result = await run('cancel')
    if (result && !result.room && !result.wait) {
      pending.current = null
      write(w.body)
    }
  }
  const text = (value, size = 14, color = sub, bold = false) => (
    <Text
      style={{
        color,
        fontSize: size,
        lineHeight: Math.round(size * 1.53),
        textAlign: 'center',
        fontWeight: bold ? '700' : '400',
        letterSpacing: -0.3,
      }}
    >
      {value}
    </Text>
  )
  const btn = (label, onPress, primary = false, name = label) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.6 : 1,
        backgroundColor: primary ? accent : 'transparent',
        minHeight: 44,
        minWidth: 44,
        paddingHorizontal: primary ? 17 : 9,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      {text(label, 15, primary ? 'white' : ink, true)}
    </Pressable>
  )
  const logo = (width) => <Mark width={width} dark={dark} />
  const ready = !!draft.trim() && !sending && !!s.agreed
  const form = (
    <View
      style={{
        width: '100%',
        maxWidth: 440,
        alignSelf: 'center',
        marginVertical: chat ? 12 : 0,
      }}
    >
      <View
        style={{
          ...row,
          height: 56,
          borderRadius: 28,
          paddingLeft: 21,
          paddingRight: 5,
          backgroundColor: paper,
          borderColor: focused ? '#A8B591' : dark ? '#485146' : '#E7EBE4',
          borderWidth: 1,
          boxShadow: focused
            ? '0px 6px 24px rgba(83,108,82,0.14)'
            : '0px 5px 22px rgba(48,56,47,0.07), 0px 1px 3px rgba(48,56,47,0.04)',
        }}
      >
        <TextInput
          accessibilityLabel="메시지"
          value={draft}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onChangeText={write}
          returnKeyType="send"
          onSubmitEditing={send}
          submitBehavior="submit"
          placeholder={chat ? '메시지 입력' : '무슨 말이든 좋아요.'}
          placeholderTextColor={sub}
          selectionColor="#A8B591"
          style={{
            flex: 1,
            minWidth: 0,
            color: ink,
            fontSize: 16,
            letterSpacing: -0.3,
            padding: 0,
            height: 44,
            marginRight: 8,
            ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="보내기"
          disabled={!ready}
          accessibilityState={{ disabled: !ready, busy: sending }}
          onPress={send}
          style={({ pressed }) => ({
            height: 44,
            width: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: pressed ? 0.92 : 1 }],
            backgroundColor: ready ? '#41634A' : dark ? '#4C5D4D' : '#E7EFE5',
          })}
        >
          <Glyph
            name="up"
            color={ready || dark ? '#FFFFFF' : '#52715A'}
            size={24}
          />
        </Pressable>
      </View>
    </View>
  )
  const openForest = () => show('forest')
  const sheet = (
    <View
      style={{
        backgroundColor: paper,
        padding: 22,
        borderRadius: 24,
        width: '100%',
        maxWidth: 400,
        gap: 12,
      }}
    >
      {text(panel, 21, ink, true)}
      {panel === '대화를 마칠까요?' && (
        <>
          {text('고마운 마음을 담아 상대의 숲에 꽃 한 송이를 남길 수 있어요.')}
          {btn(
            '꽃을 남기고 종료',
            () => {
              show('')
              run('end', { gift: true })
            },
            true,
          )}
          {btn('그냥 종료', () => {
            show('')
            run('end')
          })}
        </>
      )}
      {panel === '설정' && (
        <>
          {!chat && !w && btn('나의 숲', openForest)}
          {btn(dark ? '라이트 모드' : '다크 모드', () => {
            theme(!dark)
            show('')
          })}
          {btn('이용 및 개인정보 안내', () => show('이용 안내'))}
          {btn('로그아웃', () => {
            show('')
            run('logout')
          })}
          {btn('테스트 계정 삭제', () => show('계정을 삭제할까요?'))}
        </>
      )}
      {panel === '이용 안내' && (
        <>
          {text(rules)}
          {text(privacy)}
        </>
      )}
      {panel === '계정을 삭제할까요?' && (
        <>
          {text(privacy)}
          {btn(
            '삭제하기',
            () => {
              show('')
              run('delete')
            },
            true,
          )}
        </>
      )}
      {panel === '차단할까요?' && (
        <>
          {text('대화가 끝나고 이 계정과 다시 연결되지 않아요.')}
          {btn(
            '차단하고 종료',
            () => {
              show('')
              run('block')
            },
            true,
          )}
        </>
      )}
      {panel === '메시지 신고' && (
        <>
          {text('선택한 문장과 사유를 저장해요. 차단은 별도로 할 수 있어요.')}
          <TextInput
            accessibilityLabel="신고 사유"
            placeholder="신고 사유"
            placeholderTextColor={sub}
            maxLength={200}
            value={reason}
            onChangeText={explain}
            style={{
              color: ink,
              borderColor: sub,
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
            }}
          />
          {btn(
            '신고하기',
            () => {
              if (reason.trim()) {
                show('')
                run('report', { id: mid.current, reason })
              }
            },
            true,
          )}
        </>
      )}
      {btn('닫기', () => show(''))}
    </View>
  )
  if (panel === 'forest' && !w && !chat)
    return (
      <Forest run={run} data={s.forest} dark={dark} close={() => show('')} />
    )
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 0,
          height: chat ? '66%' : '49%',
          width: '100%',
          opacity: chat ? 0.56 : w ? 0.48 : 1,
        }}
      >
        <Scene data={s.forest} dark={dark} fade />
      </View>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, paddingHorizontal: 19 }}
      >
        <View style={{ ...row, height: 64 }}>
          {logo(65)}
          <View style={{ ...row, gap: 4 }}>
            {!chat && !w && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="나의 숲"
                onPress={openForest}
                style={{ ...row, minHeight: 44, paddingHorizontal: 10, gap: 5 }}
              >
                <Glyph name="leaf" color={ink} size={18} />
                {text('나의 숲', 13, ink, true)}
              </Pressable>
            )}
            <Pressable
              accessibilityLabel="설정"
              accessibilityRole="button"
              onPress={() => show('설정')}
              hitSlop={5}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: 'transparent',
                opacity: pressed ? 0.6 : 1,
              })}
            >
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: ink,
                  }}
                />
              ))}
            </Pressable>
          </View>
        </View>
        {chat ? (
          <>
            <View style={row}>
              {text('오늘의 대화', 16, ink, true)}
              {btn('차단', () => show('차단할까요?'))}
              {btn('대화 종료', () => show('대화를 마칠까요?'))}
            </View>
            <ScrollView
              style={{ flex: 1 }}
              ref={log}
              onContentSizeChange={() =>
                log.current?.scrollToEnd({ animated: false })
              }
            >
              {s.messages.map((m) => (
                <Pressable
                  key={m.id}
                  disabled={!!m.mine}
                  onPress={() => {
                    mid.current = m.id
                    explain('')
                    show('메시지 신고')
                  }}
                  style={{
                    maxWidth: '82%',
                    alignSelf: m.mine ? 'flex-end' : 'flex-start',
                    paddingVertical: 11,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    borderBottomRightRadius: m.mine ? 6 : 20,
                    borderBottomLeftRadius: m.mine ? 20 : 6,
                    marginVertical: 5,
                    backgroundColor: m.mine
                      ? dark
                        ? '#485845'
                        : '#DDE6D7'
                      : paper,
                  }}
                >
                  <Text style={{ fontSize: 16, lineHeight: 24, color: ink }}>
                    {m.body}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View
              style={{
                alignSelf: 'center',
                backgroundColor: paper,
                borderRadius: 14,
                paddingHorizontal: 10,
                paddingVertical: 3,
              }}
            >
              {text('상대의 말풍선을 누르면 신고할 수 있어요.', 12)}
            </View>
            {form}
          </>
        ) : w ? (
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingBottom: 64,
            }}
          >
            <Drop />
            {text('누군가를 찾고 있어요', 20, ink, true)}
            {text(
              Math.floor(w.seconds / 60) +
                '분 ' +
                (w.seconds % 60) +
                '초 · 연결 전에는 글이 공개되지 않아요.',
              13,
            )}
            {w.seconds >= 30 &&
              text('잠시 자리를 비우려면 대기를 취소해 주세요.', 13)}
            <View style={{ padding: 16 }}>{text(w.body, 16, ink)}</View>
            {w.seconds - extended >= 90 &&
              btn('더 기다리기', () => extend(w.seconds), true)}
            <View style={{ ...row, justifyContent: 'center', gap: 12 }}>
              {btn('문장 수정', editFirst, true)}
              {btn('기다리기 취소', () => run('cancel'))}
            </View>
          </ScrollView>
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              paddingBottom: 64,
            }}
          >
            {form}
          </View>
        )}
        {!!error && (
          <View
            accessibilityLiveRegion="polite"
            style={{
              position: 'absolute',
              ...(chat || w ? { bottom: 72 } : { top: 80 }),
              left: 18,
              right: 18,
              padding: 12,
              backgroundColor: '#405B45',
              borderRadius: 20,
            }}
          >
            {text(error, 14, 'white')}
          </View>
        )}
      </KeyboardAvoidingView>
      <Modal
        visible={!!panel}
        transparent
        onRequestClose={() => show('')}
        animationType="fade"
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            backgroundColor: '#231b1666',
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          {sheet}
        </ScrollView>
      </Modal>
    </SafeAreaView>
  )
}

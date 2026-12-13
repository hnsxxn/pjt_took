import { Text, Glyph, TextInput } from './UI'
import React, { useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  AppState,
  View,
  Image,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Intro, Mark } from './Logo'
import { Svg, Path, Circle, G } from './shapes'
import { read, save, seen, finish } from './session'

const green = '#445C43',
  ink = '#30382F',
  sub = '#657064'
const center = { alignItems: 'center', justifyContent: 'center' }
const row = { flexDirection: 'row', alignItems: 'center' }
const copy = {
  color: sub,
  fontSize: 15,
  lineHeight: 25,
  letterSpacing: -0.45,
  textAlign: 'center',
}
const title = {
  ...copy,
  fontSize: 26,
  lineHeight: 36,
  fontWeight: '700',
  color: ink,
  letterSpacing: -1,
}
function useLoop(period) {
  const [phase, setPhase] = useState(null)
  useEffect(() => {
    let live = true,
      active = AppState.currentState !== 'background',
      reduce = true,
      frame,
      last,
      elapsed = 0
    function tick(now) {
      if (!live || !active || reduce) return
      if (last !== undefined) elapsed += Math.min(64, now - last)
      last = now
      setPhase((elapsed % period) / period)
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      if (!live) return
      cancelAnimationFrame(frame)
      last = undefined
      if (reduce) setPhase(null)
      else if (active) frame = requestAnimationFrame(tick)
    }
    function preference(value) {
      reduce = value
      sync()
    }
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      preference,
    )
    const app = AppState.addEventListener('change', (state) => {
      active = state === 'active'
      sync()
    })
    AccessibilityInfo.isReduceMotionEnabled().then(preference, () =>
      preference(false),
    )
    return () => {
      live = false
      cancelAnimationFrame(frame)
      motion.remove()
      app.remove()
    }
  }, [period])
  return phase
}

function Illustration({ second }) {
  const phase = useLoop(second ? 4600 : 6200)
  // The dot starts at the apex, slows near each hand, and follows the dotted arc back.
  const side = phase === null ? 0 : Math.sin(phase * 2 * Math.PI)
  const left = Math.max(0, -side) ** 6,
    right = Math.max(0, side) ** 6
  function dot(i, reply) {
    const offset = (phase || 0) - (reply ? 0.5 : 0) - i * 0.078
    const lift =
      phase === null
        ? 0
        : Math.sin(Math.PI * Math.max(0, Math.min(1, offset / 0.29))) ** 2
    return (
      <Circle
        cx={(reply ? 129 : 59) + i * 19}
        cy={(reply ? 97 : 44) - 2.6 * lift}
        r={5 + 0.32 * lift}
        opacity={phase === null ? 1 : 0.66 + 0.34 * lift}
        fill={reply ? '#F6EFE3' : '#879C72'}
      />
    )
  }

  return (
    <Svg width={224} height={146} viewBox="0 0 224 146">
      {second ? (
        <G>
          <Path
            d="M41 15H116A23 23 0 0 1 139 38V50A23 23 0 0 1 116 73H57L34 86 37 73Q17 71 17 50V39Q17 15 41 15"
            fill="#fff"
          />
          <Path
            d="M110 68H181Q207 68 207 93V104Q207 122 188 125L190 138 168 125H110Q87 125 87 103V91Q87 68 110 68"
            fill={green}
          />
          {[0, 1, 2].map((i) => (
            <G key={i}>
              {dot(i, false)}
              {dot(i, true)}
            </G>
          ))}
        </G>
      ) : (
        <G>
          <Path
            d={`M24 78Q37 69 56 82C39 107 47 123 57 123S76 110 56 82Q70 89 91 ${69 - left * 3}`}
            fill="none"
            stroke={green}
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d={`M133 ${69 - right * 3}Q151 85 168 82C148 110 157 123 167 123S185 108 168 82Q185 69 200 78`}
            fill="none"
            stroke="#A8B591"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={58 + left * 1.4} cy={59 + left} r="13" fill="#E8B26E" />
          <Circle
            cx={166 - right * 1.4}
            cy={59 + right}
            r="13"
            fill="#C99782"
          />
          <Path
            d="M84 38Q112 11 140 38"
            stroke="#A8B591"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="2 7"
            fill="none"
          />
          <Circle
            cx={112 + 28 * side}
            cy={24.5 + 13.5 * side * side}
            r="7"
            fill="#E8B26E"
          />
        </G>
      )}
    </Svg>
  )
}
function Button({ label, press, plain = false, busy = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={busy}
      onPress={press}
      style={({ pressed }) => ({
        ...center,
        minHeight: plain ? 44 : 52,
        borderRadius: 18,
        flexDirection: 'row',
        gap: 6,
        backgroundColor: plain ? 'transparent' : green,
        opacity: pressed || busy ? 0.65 : 1,
      })}
    >
      <Text
        style={{
          color: plain ? green : 'white',
          fontWeight: '600',
          fontSize: plain ? 15 : 16,
        }}
      >
        {busy && !plain ? '잠시만요…' : label}
      </Text>
      {!plain && !busy && ['다음', '시작하기'].includes(label) && (
        <View style={{ position: 'absolute', right: 20 }}>
          <Glyph name="next" color="white" size={20} />
        </View>
      )}
    </Pressable>
  )
}
function Check({ label, value, set }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => set(!value)}
      style={{ ...row, minHeight: 41, gap: 10 }}
    >
      <View
        style={{
          ...center,
          width: 21,
          height: 21,
          borderWidth: 1,
          borderRadius: 7,
          borderColor: value ? green : '#a2aa9e',
          backgroundColor: value ? green : 'transparent',
        }}
      >
        {value && <Glyph name="check" color="white" size={17} />}
      </View>
      <Text style={{ fontSize: 14, color: ink, flex: 1, lineHeight: 21 }}>
        {label}
      </Text>
    </Pressable>
  )
}
export default function Welcome({ post, enter, initial, privacy, rules }) {
  const [page, go] = useState(() =>
      Platform.OS === 'web' &&
      initial === 'splash' &&
      new URLSearchParams(window.location.search).has('intro')
        ? 'first'
        : initial,
    ),
    [username, user] = useState(''),
    [password, pass] = useState(''),
    [auto, remember] = useState(false),
    [consent, agree] = useState(false),
    [busy, wait] = useState(false),
    [error, warn] = useState(''),
    [details, expand] = useState(false)
  const register = page === 'signup',
    intro = page === 'first' || page === 'second',
    second = page === 'second'
  useEffect(() => {
    if (page !== 'splash') return
    let active = true
    async function start() {
      try {
        const token = await read(),
          done = await seen()
        if (token) {
          const data = await post(token, 'state')
          if (!active) return
          if (data.agreed && !data.expired && !data.error) {
            enter(token)
            return
          }
          await save('')
          if (data.error) warn(data.error)
        }
        if (active) go(done ? 'login' : 'first')
      } catch {
        if (active) {
          warn('자동 로그인에 실패했어요. 연결을 확인해 주세요.')
          go('login')
        }
      }
    }
    const timer = setTimeout(start, 2090)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])
  function change(next) {
    warn('')
    pass('')
    agree(false)
    expand(false)
    go(next)
  }
  async function complete() {
    await finish()
    change('login')
  }
  async function auth() {
    if (busy) return
    if (!username.trim() || !password)
      return warn('아이디와 비밀번호를 입력해 주세요.')
    if (register && !consent)
      return warn('만 19세 이상 확인 및 이용 동의가 필요해요.')
    wait(true)
    warn('')
    try {
      const result = await post('', page, {
        username,
        password,
        remember: auto,
        consent,
      })
      if (!result.key) return warn(result.error || '다시 시도해 주세요.')
      await finish()
      await save(auto ? result.key : '')
      enter(result.key)
    } catch {
      warn('연결을 확인한 뒤 다시 시도해 주세요.')
    } finally {
      wait(false)
    }
  }
  const inputStyle = {
    backgroundColor: '#FFFFFF',
    color: ink,
    fontSize: 16,
    paddingHorizontal: 18,
    height: 53,
    borderRadius: 17,
    borderColor: '#e2e6dc',
    borderWidth: 1,
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F7F3' }}>
      <StatusBar barStyle="dark-content" />
      <Image
        accessible={false}
        source={require('./mist.png')}
        resizeMode="stretch"
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />
      {page === 'splash' ? (
        <View style={{ flex: 1, ...center }}>
          <Intro dark={false} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            key={page}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
          >
            <View
              style={{
                flexGrow: 1,
                width: '100%',
                maxWidth: 444,
                paddingHorizontal: 26,
                paddingVertical: 22,
              }}
            >
              {intro ? (
                <>
                  <View style={{ ...row, justifyContent: 'space-between' }}>
                    <Mark width={73} />
                    <Button label="바로 로그인" plain press={complete} />
                  </View>
                  <View style={{ ...center, flexGrow: 1, paddingVertical: 32 }}>
                    <Illustration key={page} second={second} />
                    <Text style={{ ...title, marginTop: 33, marginBottom: 15 }}>
                      {second
                        ? '첫 문장을 보내면\n두 사람의 하루가 열려요'
                        : '오늘의 한 조각을\n여기에 툭, 놓아보세요'}
                    </Text>
                    <Text style={copy}>
                      {second
                        ? '한 사람과 무작위로 연결되면\n첫 문장이 오가고 내 숲이 자라요.\n대화는 언제든 끝낼 수 있어요.'
                        : '기쁜 일도, 마음에 걸린 일도 괜찮아요.\n이름을 밝히지 않고 다른 한 사람과\n오늘 있었던 일을 나누는 곳이에요.'}
                    </Text>
                  </View>
                  <View
                    style={{
                      ...row,
                      justifyContent: 'center',
                      gap: 6,
                      paddingBottom: 26,
                    }}
                  >
                    {[false, true].map((v) => (
                      <View
                        key={String(v)}
                        style={{
                          height: 7,
                          width: v === second ? 22 : 7,
                          backgroundColor: v === second ? green : '#c6cdbf',
                          borderRadius: 5,
                        }}
                      />
                    ))}
                  </View>
                  <Button
                    label={second ? '시작하기' : '다음'}
                    press={second ? complete : () => go('second')}
                  />
                  {second ? (
                    <Button label="이전" plain press={() => go('first')} />
                  ) : (
                    <View style={{ height: 44 }} />
                  )}
                </>
              ) : (
                <View
                  style={{ flexGrow: 1, justifyContent: 'center', gap: 12 }}
                >
                  <Mark width={106} />
                  <Text style={{ ...title, marginVertical: 12, fontSize: 23 }}>
                    {register ? '회원가입' : '로그인'}
                  </Text>
                  <TextInput
                    accessibilityLabel="아이디"
                    placeholder={
                      register ? '아이디 · 영문, 숫자, 밑줄 4~24자' : '아이디'
                    }
                    placeholderTextColor={sub}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    value={username}
                    onChangeText={user}
                    style={inputStyle}
                  />
                  <TextInput
                    accessibilityLabel="비밀번호"
                    placeholder={register ? '비밀번호 · 8자 이상' : '비밀번호'}
                    placeholderTextColor={sub}
                    autoComplete={
                      register ? 'new-password' : 'current-password'
                    }
                    secureTextEntry
                    value={password}
                    onChangeText={pass}
                    style={inputStyle}
                    returnKeyType="done"
                    onSubmitEditing={auth}
                  />
                  <Check label="자동 로그인" value={auto} set={remember} />
                  {register && (
                    <View>
                      <Text
                        style={{ ...copy, fontSize: 13, textAlign: 'left' }}
                      >
                        비공개 테스트용입니다. 다른 서비스에서 쓰는 비밀번호는
                        사용하지 마세요.
                      </Text>
                      <Button
                        label={
                          details ? '안내 접기' : '이용 및 개인정보 안내 보기'
                        }
                        plain
                        press={() => expand(!details)}
                      />
                      {details && (
                        <Text
                          style={{ ...copy, fontSize: 13, textAlign: 'left' }}
                        >
                          {rules + '\n' + privacy}
                        </Text>
                      )}
                      <Check
                        label={
                          '만 19세 이상이며 이용 및 개인정보\n처리에 동의합니다.'
                        }
                        value={consent}
                        set={agree}
                      />
                    </View>
                  )}
                  {!!error && (
                    <Text
                      accessibilityLiveRegion="polite"
                      style={{ ...copy, color: '#963f29', fontSize: 14 }}
                    >
                      {error}
                    </Text>
                  )}
                  <Button
                    label={register ? '가입하고 시작하기' : '로그인'}
                    press={auth}
                    busy={busy}
                  />
                  <Button
                    label={register ? '로그인으로 돌아가기' : '회원가입'}
                    plain
                    busy={busy}
                    press={() => change(register ? 'login' : 'signup')}
                  />
                </View>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  )
}

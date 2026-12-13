import { useFonts } from 'expo-font'
export function useType() {
  const [ready, error] = useFonts({
    TookRegular: require('./fonts/Pretendard-Regular.otf'),
    TookSemi: require('./fonts/Pretendard-SemiBold.otf'),
  })
  return ready || !!error
}

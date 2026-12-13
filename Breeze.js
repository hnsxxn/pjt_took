import { useAudioPlayer } from 'expo-audio'
export function useBreeze() {
  const player = useAudioPlayer(require('./art/breeze.mp3'))
  return (on) => {
    player.loop = true
    if (on) player.play()
    else player.pause()
  }
}

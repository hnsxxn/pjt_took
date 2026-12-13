import { useEffect, useRef } from 'react'
export function useBreeze() {
  const ref = useRef(null)
  useEffect(() => () => ref.current?.pause(), [])
  return (on) => {
    const player = (ref.current ??= new Audio(require('./art/breeze.mp3')))
    player.loop = true
    if (on) return player.play()
    player.pause()
  }
}

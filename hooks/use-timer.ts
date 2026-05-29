import { useEffect, useRef } from 'react'

export function useInterval(callback: () => void, active: boolean) {
  const cb = useRef(callback)
  useEffect(() => { cb.current = callback }, [callback])
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => cb.current(), 1000)
    return () => clearInterval(id)
  }, [active])
}
